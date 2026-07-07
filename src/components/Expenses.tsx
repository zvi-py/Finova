/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from "react";
import { 
  Plus, 
  Trash2, 
  Search, 
  Filter, 
  Upload, 
  AlertTriangle, 
  CheckCircle, 
  TrendingDown, 
  TrendingUp, 
  RefreshCw,
  FolderSync
} from "lucide-react";
import { Transaction, TransactionCategory } from "../types";

interface ExpensesProps {
  transactions: Transaction[];
  onAddTransaction: (tx: {
    amount: number;
    description: string;
    date: string;
    category?: string;
    type: "income" | "expense";
  }) => Promise<boolean>;
  onDeleteTransaction: (id: string) => Promise<boolean>;
  onUploadCSV: (rows: any[]) => Promise<number>;
}

export default function Expenses({
  transactions,
  onAddTransaction,
  onDeleteTransaction,
  onUploadCSV,
}: ExpensesProps) {
  // Local state for manual transaction add form
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [category, setCategory] = useState(""); // empty means trigger AI classify!
  const [type, setType] = useState<"income" | "expense">("expense");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedType, setSelectedType] = useState<string>("All");

  // CSV Drag Zone Simulators
  const [isDragging, setIsDragging] = useState(false);
  const [csvFeedback, setCsvFeedback] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Submit manual transaction
  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount || Number(amount) <= 0) return;

    setIsSubmitting(true);
    const success = await onAddTransaction({
      amount: Number(amount),
      description,
      date,
      category: category || undefined, // empty string means server applies Gemini class
      type,
    });

    if (success) {
      setDescription("");
      setAmount("");
      setCategory("");
      setCsvFeedback("Transaction added successfully and tracked in metrics.");
      setTimeout(() => setCsvFeedback(null), 4000);
    }
    setIsSubmitting(false);
  };

  // Simulated drop zones for standard bank statements
  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processFile(files[0]);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const processFile = (file: File) => {
    if (!file.name.endsWith(".csv")) {
      setCsvFeedback("Error: Invalid bank standard layout. Only .csv files are supported.");
      return;
    }

    setCsvFeedback(`Processing ${file.name}... parsing statement headers.`);
    setIsUploading(true);

    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result as string;
      const rows = text.split("\n").map(line => line.split(","));
      
      // Expected structure: Date, Description, Amount
      const cleanRows: any[] = [];
      rows.forEach((row, idx) => {
        if (idx === 0) return; // skip header
        if (row.length >= 3 && row[1] && row[2]) {
          cleanRows.push([
            row[0]?.trim(), // date
            row[1]?.trim().replace(/"/g, ""), // desc
            row[2]?.trim().replace(/"/g, "") // amount
          ]);
        }
      });

      if (cleanRows.length === 0) {
        setCsvFeedback("Corrupt statement template. Ensure Date, Description, Amount matches.");
        setIsUploading(false);
        return;
      }

      const imported = await onUploadCSV(cleanRows);
      setCsvFeedback(`Success! Statement parsed. Imported & classified ${imported} transactions in real-time.`);
      setIsUploading(false);
      setTimeout(() => setCsvFeedback(null), 6500);
    };
    reader.readAsText(file);
  };

  // Loads a gorgeous high-fidelity mockup CSV
  const handleLoadSampleCSV = async () => {
    setIsUploading(true);
    setCsvFeedback("Simulating client CSV Drag Zone Upload of Statement...");

    const sampleStatement = [
      ["2026-05-18", "Ola Cab Ride Premium", "450"],
      ["2026-05-17", "FabIndia Handloom Dress", "3200"],
      ["2026-05-16", "Myntra Premium Designer Top", "1800"],
      ["2026-05-15", "Vercel India Hosting Charge", "1500"],
      ["2026-05-14", "Blue Tokai Special Coffee Roast", "480"],
      ["2026-05-10", "Airtel Fiber Broadband Bill", "1199"],
    ];

    setTimeout(async () => {
      const importedCount = await onUploadCSV(sampleStatement);
      setCsvFeedback(`Loaded branch statement. Parsed and AI categorized ${importedCount} transactions natively on the server!`);
      setIsUploading(false);
      setTimeout(() => setCsvFeedback(null), 6500);
    }, 1500);
  };

  // Filter transactions
  const filteredTxs = transactions.filter((tx) => {
    const matchesSearch =
      tx.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === "All" || tx.category === selectedCategory;
    const matchesType = selectedType === "All" || tx.type === selectedType;

    return matchesSearch && matchesCategory && matchesType;
  });

  const categories: TransactionCategory[] = [
    "Food",
    "Travel",
    "Shopping",
    "Bills",
    "Education",
    "Entertainment",
    "Health",
    "Other",
  ];

  return (
    <div className="space-y-6 font-sans animate-fade-in">
      
      {/* Upper Title Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-[#1c1311] flex items-center gap-2">
            Ledger & AI Auto-Categorizer
          </h2>
          <p className="text-xs text-[#7a605c]">
            View transaction logs, add discrete entries, or upload bank statement sheets.
          </p>
        </div>
        
        {/* Bulk Action load mock */}
        <button
          onClick={handleLoadSampleCSV}
          disabled={isUploading}
          className="px-5 py-2.5 rounded-full text-xs font-semibold font-mono bg-[#1c1311] hover:bg-[#2e1f1c] text-white shadow-md hover:shadow-lg transition flex items-center gap-2 cursor-pointer"
        >
          {isUploading ? <RefreshCw className="animate-spin text-white" size={14} /> : <FolderSync size={14} />}
          TEST BANK STATEMENT CSV PARSER
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: Add manually & Drag zone */}
        <div className="space-y-6 lg:col-span-1">
          
          {/* Form manual */}
          <div className="pop-card-3d p-5 bg-white">
            <h3 className="text-xs font-bold text-[#1c1311] mb-4 flex items-center gap-1.5 uppercase font-mono tracking-wider">
              <Plus size={15} className="text-[#e16e4a]" /> Track New Entry
            </h3>

            <form onSubmit={handleManualSubmit} className="space-y-4">
              
              {/* Type toggle */}
              <div>
                <span className="text-[10px] font-mono text-[#7a605c] uppercase tracking-widest block mb-1.5">Journal Classification</span>
                <div className="grid grid-cols-2 gap-2 bg-[#ede0d4]/60 p-1 rounded-full border border-[#ddb892]/20">
                  <button
                    type="button"
                    onClick={() => { setType("expense"); if(category === "Income") setCategory(""); }}
                    className={`py-1.5 rounded-full text-xs font-mono font-medium transition-all cursor-pointer ${
                      type === "expense" ? "bg-white text-[#e16e4a] font-bold shadow-xs" : "text-[#7a605c]"
                    }`}
                  >
                    Expense (-)
                  </button>
                  <button
                    type="button"
                    onClick={() => { setType("income"); setCategory("Income"); }}
                    className={`py-1.5 rounded-full text-xs font-mono font-medium transition-all cursor-pointer ${
                      type === "income" ? "bg-white text-[#2e6151] font-bold shadow-xs" : "text-[#7a605c]"
                    }`}
                  >
                    Income (+)
                  </button>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-[10px] font-mono text-[#7a605c] uppercase tracking-widest block mb-1">Descriptor</label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Myntra Wear, FabIndia Dress, Ola Cabs"
                  className="w-full text-xs px-3.5 py-2.5 rounded-full bg-white/45 border-white text-neutral-850 placeholder-[#7a605c]/50 focus:outline-none focus:border-[#e16e4a]/60 shadow-xs"
                />
              </div>

              {/* Amount & Date Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-mono text-[#7a605c] uppercase tracking-widest block mb-1">Amount (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="2500"
                    className="w-full text-xs px-3.5 py-2.5 rounded-full bg-white/45 border-white text-neutral-850 placeholder-[#7a605c]/50 focus:outline-none focus:border-[#e16e4a]/60 font-mono shadow-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-[#7a605c] uppercase tracking-widest block mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-full bg-white/45 border-white text-neutral-850 focus:outline-none focus:border-[#e16e4a]/60 font-mono shadow-xs"
                  />
                </div>
              </div>

              {/* Category selector */}
              {type === "expense" && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10px] font-mono text-[#7a605c] uppercase tracking-widest block">Category Ledger</label>
                    <span className="text-[9px] text-[#e16e4a] font-mono tracking-wide flex items-center gap-0.5 font-bold">
                      Auto-fill if blank
                    </span>
                  </div>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full text-xs px-3 py-2.5 rounded-full bg-white/45 border-white text-neutral-850 focus:outline-none focus:border-[#e16e4a]/60 cursor-pointer shadow-xs"
                  >
                    <option value="">Leave blank (Let Gemini AI classify)</option>
                    {categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Submit button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 h-10 btn-puffy-peach text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="animate-spin text-white" size={13} />
                    Classifying with Gemini...
                  </>
                ) : (
                  <>
                    <Plus size={14} className="text-white" />
                    Process Transaction
                  </>
                )}
              </button>
            </form>
          </div>

          {/* CSV Drag Drop Zone */}
          <div 
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            className={`p-6 transition-all duration-300 relative cursor-pointer pop-card-3d ${
              isDragging 
                ? "bg-[#e16e4a]/10 border-2 border-[#e16e4a]" 
                : "bg-white"
            }`}
            onClick={() => fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={onFileChange} 
              accept=".csv" 
              className="hidden" 
            />
            <Upload className="mx-auto text-[#e16e4a] mb-3 animate-bounce" size={24} />
            <h4 className="text-xs font-bold text-[#1c1311]">Drag & Drop Bank Statement</h4>
            <p className="text-[10px] text-[#7a605c] mt-1 max-w-xs mx-auto font-sans leading-relaxed">
              Upload statements holding <code className="text-[#e16e4a] font-mono">Date, Description, Amount</code> structures.
            </p>
            <div className="mt-3 inline-flex items-center gap-1 text-[9px] font-mono text-[#e16e4a] px-3 py-1 bg-[#e16e4a]/5 rounded-full border border-[#e16e4a]/10">
              Auto-Classify active
            </div>
          </div>

          {/* CSV Parser State indicators */}
          {csvFeedback && (
            <div className={`p-4 rounded-[1.5rem] border text-[11px] leading-relaxed font-sans shadow-md ${
              csvFeedback.toLowerCase().includes("error") || csvFeedback.toLowerCase().includes("corrupt")
                ? "bg-red-500/10 border-red-500/20 text-red-700"
                : csvFeedback.toLowerCase().includes("success") || csvFeedback.toLowerCase().includes("imported") || csvFeedback.toLowerCase().includes("loaded")
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-800"
                : "bg-white/50 border-[#ddb892]/20 text-[#3a221f]"
            }`}>
              {csvFeedback}
            </div>
          )}

        </div>

        {/* Right column: Interactive Ledger with searchable rows */}
        <div className="space-y-4 lg:col-span-2">
          
          {/* Controls filter bars */}
          <div className="glass-light p-4 rounded-[2rem] md:rounded-full border-white/50 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
            
            {/* Search inputs */}
            <div className="relative w-full md:w-64">
              <Search className="absolute left-4 top-3 text-[#7a605c]" size={14} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ledger entries..."
                className="w-full text-xs pl-10 pr-4 py-2 rounded-full bg-white/70 border-[#ddb892]/20 text-neutral-850 placeholder-[#7a605c]/50 focus:outline-none focus:border-[#e16e4a]/50"
              />
            </div>

            {/* Selector Filters */}
            <div className="flex gap-2.5">
              
              {/* Type selector */}
              <div className="flex items-center gap-1 text-[#7a605c] text-xs">
                <Filter size={11} />
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="bg-white/70 border border-[#ddb892]/20 rounded-full px-3 py-1.5 text-xs text-[#3a221f] focus:outline-none focus:border-[#e16e4a]/50"
                >
                  <option value="All">All Types</option>
                  <option value="expense">Expense (-)</option>
                  <option value="income">Income (+)</option>
                </select>
              </div>

              {/* Category selector */}
              <div className="flex items-center gap-1 text-[#7a605c] text-xs">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-white/70 border border-[#ddb892]/20 rounded-full px-3 py-1.5 text-xs text-[#3a221f] focus:outline-none focus:border-[#e16e4a]/50"
                >
                  <option value="All">All Categories</option>
                  <option value="Income">Income Only</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

            </div>

          </div>

          {/* Table list */}
          <div className="glass-light rounded-[2.2rem] border-white/50 overflow-hidden shadow-lg">
            <div className="overflow-x-auto min-h-96 max-h-[500px] overflow-y-auto pr-1">
              <table className="w-full min-w-[500px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-neutral-900/5 bg-white/30 text-[10px] font-mono text-[#7a605c] uppercase tracking-wider">
                    <th className="p-4 pl-6">Date</th>
                    <th className="p-4">Description</th>
                    <th className="p-4">Category</th>
                    <th className="p-4 text-right">Amount</th>
                    <th className="p-4 text-center pr-6">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-900/5 text-xs">
                  {filteredTxs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-20 text-center text-[#7a605c] font-sans font-light">
                        No transactions found matching active search indices.
                      </td>
                    </tr>
                  ) : (
                    filteredTxs.map((tx) => (
                      <tr 
                        id={`tx-row-${tx.id}`}
                        key={tx.id} 
                        className={`hover:bg-white/40 transition-all ${
                          tx.isAnomaly ? "bg-red-500/5" : ""
                        }`}
                      >
                        <td className="p-4 pl-6 font-mono text-[11px] text-[#7a605c]">
                          {tx.date}
                        </td>
                        <td className="p-4">
                          <div className="flex flex-col">
                            <span className="font-bold text-[#1c1311]">{tx.description}</span>
                            {tx.isAnomaly && (
                              <span className="inline-flex items-center gap-0.5 text-[9px] text-[#e16e4a] font-mono mt-1 font-bold">
                                <AlertTriangle size={9} /> ANOMALY OUTLIER DETECTED
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-medium font-sans border ${
                            tx.type === "income" 
                              ? "bg-[#2e6151]/10 text-[#2e6151] border-[#2e6151]/20"
                              : "bg-white text-[#7a605c] border-[#ddb892]/20"
                          }`}>
                            {tx.category}
                          </span>
                        </td>
                        <td className={`p-4 text-right font-mono font-bold ${
                          tx.type === "income" ? "text-[#2e6151]" : "text-[#1c1311]"
                        }`}>
                          {tx.type === "income" ? "+" : "-"}₹{tx.amount.toLocaleString("en-IN")}
                        </td>
                        <td className="p-4 text-center pr-6">
                          <button
                            onClick={() => {
                              onDeleteTransaction(tx.id);
                            }}
                            id={`delete-tx-${tx.id}`}
                            className="p-1.5 rounded-full text-[#7a605c] hover:text-rose-500 hover:bg-rose-500/10 transition-all shrink-0 cursor-pointer"
                            title="Delete transaction record"
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Table Footer Stats Summary */}
            <div className="p-4 px-6 bg-white/40 border-t border-neutral-900/5 flex items-center justify-between text-xs text-[#7a605c] font-mono">
              <span>Showing {filteredTxs.length} items</span>
              <div className="flex gap-4">
                <span>Inflows: <strong className="text-[#2e6151]">₹{filteredTxs.filter(t=>t.type==='income').reduce((s,t)=>s+t.amount, 0).toLocaleString("en-IN")}</strong></span>
                <span>Outflows: <strong className="text-[#e16e4a]">₹{filteredTxs.filter(t=>t.type==='expense').reduce((s,t)=>s+t.amount, 0).toLocaleString("en-IN")}</strong></span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
