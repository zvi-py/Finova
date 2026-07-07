/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { 
  TrendingUp, 
  TrendingDown, 
  ShieldAlert, 
  IndianRupee, 
  PiggyBank, 
  CheckCircle, 
  AlertTriangle,
  Flame,
  Volume2
} from "lucide-react";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell
} from "recharts";
import { Transaction, SpendingPrediction, FinancialHealth, AIInsight } from "../types";

interface OverviewProps {
  transactions: Transaction[];
  predictions: SpendingPrediction | null;
  health: FinancialHealth | null;
  insights: AIInsight[];
  income: number;
  targetSavings: number;
  onNavigateToChat: (prompt: string) => void;
  triggerVoiceSpeech: (text: string) => void;
  isSpeaking: boolean;
  onRefreshData?: () => void;
}

// Warm clay, terracotta and sand color spectrum matching Reference Image 2 and 3
const CATEGORY_COLORS: { [key: string]: string } = {
  Food: "#e16e4a",          // warm terracotta
  Travel: "#f39e76",        // warm sunlit clay
  Shopping: "#b58d72",      // desert sand
  Bills: "#2e6151",         // rich organic forest green
  Education: "#eddcd4",     // soft light sand cream
  Entertainment: "#e28743", // soft sunlit rust orange
  Health: "#3a221f",        // warm dark chocolate charcoal
  Other: "#a58e86",         // muted clay-brown
};

export default function Overview({
  transactions,
  predictions,
  health,
  insights,
  income,
  targetSavings,
  onNavigateToChat,
  triggerVoiceSpeech,
  isSpeaking,
  onRefreshData
}: OverviewProps) {
  // May aggregated totals
  const mayExpenses = transactions
    .filter((tx) => tx.type === "expense" && tx.date.startsWith("2026-05"))
    .reduce((sum, tx) => sum + tx.amount, 0);

  const mayIncomes = transactions
    .filter((tx) => tx.type === "income" && tx.date.startsWith("2026-05"))
    .reduce((sum, tx) => sum + tx.amount, 0) || income;

  const currentSavings = mayIncomes - mayExpenses;
  const savingsPacing = Math.round((currentSavings / targetSavings) * 100);

  // Category Pie Data for currently active May costs
  const categoryTotals: { [key: string]: number } = {};
  transactions
    .filter((tx) => tx.type === "expense" && tx.date.startsWith("2026-05"))
    .forEach((tx) => {
      categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + tx.amount;
    });

  const pieData = Object.keys(categoryTotals).map((cat) => ({
    name: cat,
    value: categoryTotals[cat],
  }));

  // Identify anomalies
  const anomalies = transactions.filter((tx) => tx.isAnomaly);

  // Generate some simulated financial health quotes
  const averageMonthlySpend = Math.round(
    transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0) / 3
  );

  return (
    <div className="space-y-6 animate-fade-in relative">
      
      {/* Absolute Decorative 3D Spheres for floating background depth (Images 2 and 3) */}
      <div className="absolute top-[-100px] left-[-40px] w-48 h-48 rounded-full bg-gradient-to-tr from-[#f39e76]/15 to-transparent blur-xl pointer-events-none" />
      <div className="absolute right-[5%] top-[10%] w-36 h-36 rounded-full bg-[#e16e4a]/10 blur-2xl pointer-events-none" />

      {/* Upper Brand Welcome Header - High contrast peach layout */}
      <div id="overview-welcome" className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-[#e16e4a] via-[#f39e76] to-[#fda4af] p-6 rounded-[2.5rem] text-white border border-white/40 shadow-xl relative overflow-hidden">
        {/* Floating Gloss Sphere inside header */}
        <div className="absolute right-[-20px] top-[-20px] w-32 h-32 rounded-full bg-white/10 blur-xl pointer-events-none" />
        <div className="z-10">
          <span className="text-xs font-mono bg-white/20 text-white px-2.5 py-1 rounded-full font-bold uppercase tracking-widest">
            AI CO-PILOT ACTIVE
          </span>
          <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white flex items-center gap-2 mt-2 font-sans lowercase">
            finova vibe tracker.
          </h2>
          <p className="text-sm text-white/95 mt-1 font-sans">
            Hey bestie! No complex corporate jargon here—just real-time stats, AI warnings, and automated wealth builders.
          </p>
        </div>
        
        <div className="flex items-center gap-3 z-10">
          <div className="text-right">
            <span className="text-xs text-white/80 font-mono block tracking-wider uppercase">VIBE STATUS</span>
            <span className="text-sm font-bold text-white font-mono lowercase">sync'd & stunting</span>
          </div>
          <div className="w-3 h-3 rounded-full bg-[#184e3a] border-2 border-white animate-pulse" />
        </div>
      </div>

      {/* Primary KPI Metrics Row - Pop 3D Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI: Monthly inflow */}
        <div id="kpi-income" className="pop-card-3d p-5 flex items-center justify-between relative group">
          <div>
            <span className="text-xs text-[#7a605c] font-mono uppercase tracking-wider block font-bold">Inflow Allowance</span>
            <div className="text-3xl font-extrabold text-[#1c1311] mt-1 tracking-tight">₹{mayIncomes.toLocaleString("en-IN")}</div>
            <span className="text-xs text-green-700 font-semibold mt-1 block">Getting that secure bag</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-green-500/10 text-green-700 flex items-center justify-center border border-green-500/20 shadow-xs shrink-0">
            <IndianRupee size={20} className="stroke-[2.5]" />
          </div>
        </div>

        {/* KPI: Expenses Spent */}
        <div id="kpi-expenses" className="pop-card-3d p-5 flex items-center justify-between relative">
          <div>
            <span className="text-xs text-[#7a605c] font-mono uppercase tracking-wider block font-bold">Total Damage</span>
            <div className="text-3xl font-extrabold text-[#1c1311] mt-1 tracking-tight">₹{mayExpenses.toLocaleString("en-IN")}</div>
            <span className="text-xs text-[#e16e4a] font-semibold mt-1 block flex items-center gap-1">
              Avg ₹{(averageMonthlySpend > 0 ? averageMonthlySpend : 1850).toLocaleString("en-IN")}/mo
            </span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-rose-500/10 text-[#e16e4a] flex items-center justify-center border border-rose-500/20 shadow-xs shrink-0">
            <TrendingDown size={20} className="stroke-[2.5]" />
          </div>
        </div>

        {/* KPI: Savings */}
        <div id="kpi-savings" className="pop-card-3d p-5 flex items-center justify-between relative">
          <div>
            <span className="text-xs text-[#7a605c] font-mono uppercase tracking-wider block font-bold">Goal Piggybanks</span>
            <div className="text-3xl font-extrabold text-[#1c1311] mt-1 tracking-tight">₹{currentSavings.toLocaleString("en-IN")}</div>
            <span className="text-xs text-teal-700 font-semibold mt-1 block">
              {savingsPacing >= 100 
                ? "fully slaying your goal" 
                : `${savingsPacing}% of target locked`}
            </span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-teal-500/10 text-teal-700 flex items-center justify-center border border-teal-500/20 shadow-xs shrink-0 font-semibold">
            <PiggyBank size={20} className="stroke-[2]" />
          </div>
        </div>

        {/* KPI: Outliers */}
        <div id="kpi-anomalies" className="pop-card-3d p-5 flex items-center justify-between relative">
          <div>
            <span className="text-xs text-[#7a605c] font-mono uppercase tracking-wider block font-bold">Sus Purchases</span>
            <div className="text-3xl font-extrabold text-[#1c1311] mt-1 tracking-tight">
              {anomalies.length} {anomalies.length === 1 ? "Sus item" : "Sus items"}
            </div>
            <span className={`text-xs font-semibold mt-1 block ${anomalies.length > 0 ? "text-amber-600 animate-pulse" : "text-emerald-700"}`}>
              {anomalies.length > 0 ? "Financial boundary breach" : "Aesthetic content clean"}
            </span>
          </div>
          <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
            anomalies.length > 0 ? "bg-amber-500/10 text-amber-600 border border-amber-500/20 shadow-md" : "bg-neutral-100 text-neutral-800 border"
          }`}>
            <ShieldAlert size={20} className="stroke-[2]" />
          </div>
        </div>

      </div>

      {/* Main Analysis Block: Vibe Score & Predictions (3D Floating style Panels) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Core Financial Vibe check Score (Slang version) */}
        <div className="pop-card-3d p-6 lg:col-span-1 flex flex-col justify-between bg-gradient-to-b from-white to-neutral-50/10 relative">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <h3 className="text-sm font-mono uppercase text-[#7a605c] tracking-wider block font-black">Gen-Z Vibe Meter</h3>
              <span className="text-xs font-mono bg-[#e16e4a] px-3 py-1 rounded-full text-white font-bold select-none shadow">
                AI CO-PILOT
              </span>
            </div>
            
            <div className="my-6 flex flex-col items-center justify-center relative">
              <div className="relative w-44 h-44 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="88"
                    cy="88"
                    r="75"
                    stroke="rgba(0,0,0,0.03)"
                    strokeWidth="11"
                    fill="transparent"
                  />
                  <circle
                    cx="88"
                    cy="88"
                    r="75"
                    stroke="url(#health-grad-new)"
                    strokeWidth="11"
                    fill="transparent"
                    strokeDasharray={471.2}
                    strokeDashoffset={471.2 - (471.2 * (health?.score || 75)) / 100}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                  />
                  <defs>
                    <linearGradient id="health-grad-new" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#e16e4a" />
                      <stop offset="60%" stopColor="#fe9e76" />
                      <stop offset="100%" stopColor="#fda4af" />
                    </linearGradient>
                  </defs>
                </svg>
                
                <div className="absolute text-center flex flex-col justify-center items-center">
                  <span className="text-5xl font-black font-mono tracking-tighter text-[#1c1311]">
                    {health?.score || "75"}/100
                  </span>
                  <span className="text-xs font-bold text-[#e16e4a] uppercase tracking-widest mt-1 font-mono">
                    SLAY RATING
                  </span>
                </div>
              </div>

              {/* Status Indicator bubble */}
              <div className="mt-4 flex items-center gap-1.5 px-3.5 py-1.5 bg-neutral-950 rounded-full border border-neutral-800 text-xs font-mono text-white shadow-lg cursor-pointer">
                <CheckCircle size={12} className="text-amber-300 fill-amber-300" />
                Vibe: <span className="font-bold text-amber-300">
                  {(health?.score || 72) >= 80 ? "Slaying (Bussin)" : (health?.score || 72) >= 60 ? "Main Character" : "Lowkey Broke"}
                </span>
              </div>
            </div>

            {/* AI Advisor Context comment */}
            <div className="p-4 rounded-2.5xl bg-neutral-50 border border-neutral-150 text-sm text-neutral-800 relative shadow-inner">
              <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-neutral-200">
                <span className="text-xs text-[#e16e4a] font-mono tracking-wider flex items-center gap-1.5 font-bold uppercase">
                  <Flame size={11} className="text-[#e16e4a]" /> Advisor's Reality Check
                  {health?.geminiRateLimited && (
                    <span className="flex items-center gap-1">
                      <span className="text-[9px] bg-amber-500/10 text-amber-600 border border-amber-500/20 px-2 py-0.5 rounded-full lowercase animate-pulse ml-1.5 font-mono">
                        quota fallback active
                      </span>
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          const btn = e.currentTarget;
                          btn.disabled = true;
                          btn.innerText = "resetting...";
                          try {
                            const res = await fetch("/api/gemini/reset", { method: "POST" });
                            if (res.ok && onRefreshData) {
                              onRefreshData();
                            }
                          } catch (err) {
                            console.error("Failed to reset gemini rate limit:", err);
                            btn.disabled = false;
                            btn.innerText = "retry ↻";
                          }
                        }}
                        className="text-[9px] bg-neutral-900 text-amber-300 hover:text-white border border-neutral-700 px-1.5 py-0.5 rounded-full lowercase transition font-mono cursor-pointer"
                        title="Manually clear the circuit breaker cooldown and retry Gemini"
                      >
                        retry ↻
                      </button>
                    </span>
                  )}
                </span>
                <button 
                  onClick={() => triggerVoiceSpeech(health?.breakdown || "Your finances look stable.")} 
                  id="tts-read-health"
                  className="p-1.5 rounded-full bg-[#1c1311] text-white hover:bg-neutral-800 transition cursor-pointer flex items-center justify-center shadow-md active:translate-y-0.5"
                  title="Listen to AI analysis"
                >
                  <Volume2 size={11} className={isSpeaking ? "text-amber-300 animate-bounce" : ""} />
                </button>
              </div>
              <p className="leading-relaxed text-neutral-700 font-light italic text-xs md:text-sm">
                "{health?.breakdown 
                   ? health.breakdown.replace("financial health score", "money vibe").replace("adherence", "slay speed")
                   : "Analyzing your recent statements, bestie. Stand by..."}"
              </p>
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-neutral-100 space-y-1.5">
            <span className="text-xs font-mono text-neutral-500 uppercase block tracking-wider font-extrabold">
              Quick Money hacks:
            </span>
            {health?.suggestions?.map((suggestion, index) => (
              <div key={index} className="flex gap-2 text-xs text-[#5c4a47] leading-comfortable font-sans">
                <span className="text-[#e16e4a] font-bold">★</span>
                <span>{suggestion.replace("Emergency savings", "Anti-broke fund").replace("budget", "pocket limit")}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Prediction Plotting Console (Regression ML Visualisation) */}
        <div className="pop-card-3d p-6 lg:col-span-2 flex flex-col justify-between bg-white min-w-0">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-neutral-100 pb-4 mb-4">
              <div>
                <h3 className="text-base font-bold text-neutral-900 flex items-center gap-1.5">
                  Wealth Predictor & AI Outlook
                </h3>
                <p className="text-xs text-[#7a605c] font-sans mt-0.5">
                  Predictive timeline: Running simulated Ordinary Least Squares trends based on historical dates.
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-neutral-700 bg-neutral-100 px-3 py-1 rounded-full font-mono border">
                  Match: <strong className="text-[#e16e4a]">{predictions?.confidenceScore}%</strong>
                </span>
                <span className={`text-xs font-mono px-3 py-1 rounded-full border ${
                  predictions?.trend === "up" 
                    ? "bg-red-50 text-red-700 border-red-200" 
                    : "bg-green-50 text-green-700 border-green-200"
                }`}>
                  Trend: <strong className="uppercase">{predictions?.trend === "up" ? "Climbing" : "Dropping"}</strong>
                </span>
              </div>
            </div>

            {/* Recharts Area Chart colored in sunset peach tones */}
            <div className="h-48 md:h-56 w-full my-3">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={predictions?.forecastData || []}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="gradient-area-sunset" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#e16e4a" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#f39e76" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis 
                    dataKey="month" 
                    stroke="#7a605c" 
                    fontSize={11} 
                    fontFamily="monospace"
                    tickLine={false}
                  />
                  <YAxis 
                    stroke="#7a605c" 
                    fontSize={11} 
                    fontFamily="monospace"
                    tickLine={false}
                    tickFormatter={(v) => `₹${v.toLocaleString("en-IN")}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1c1311",
                      border: "none",
                      borderRadius: "16px",
                      color: "#ffdcd4",
                      fontSize: "12px",
                      fontFamily: "monospace",
                      boxShadow: "0 10px 20px rgba(0,0,0,0.15)"
                    }}
                    formatter={(val) => [`₹${Number(val).toLocaleString("en-IN")}`, "Projected Spend"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#e16e4a"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#gradient-area-sunset)"
                    dot={{ fill: "#e16e4a", strokeWidth: 1.5, r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-rose-50 border border-[#e16e4a]/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <span className="text-xs font-mono text-[#e16e4a] tracking-wider uppercase font-bold">ESTIMATED NEXT MONTH OUTLOOK</span>
              <p className="text-sm text-[#3a221f]">
                Predicted expenditures for June: <strong className="text-neutral-900 text-sm font-mono font-black">₹{Number(predictions?.nextMonthExpense || 2150).toLocaleString("en-IN")}</strong>
              </p>
            </div>
            <button
              onClick={() => onNavigateToChat("Explain the math behind my next month's predicted finances line by line.")}
              className="py-2.5 px-4 btn-puffy-dark text-xs font-mono tracking-tight cursor-pointer"
            >
              Examine Prediction Model ↦
            </button>
          </div>
        </div>

      </div>

      {/* Grid: Category Breakdown & SUS purchase checker */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Allocations Card */}
        <div className="pop-card-3d p-6 bg-white min-w-0">
          <div className="border-b border-neutral-100 pb-3 mb-4">
            <h3 className="text-sm font-mono uppercase text-[#7a605c] tracking-wider block font-bold">Spending Allocations Breakdown</h3>
            <p className="text-sm text-[#7a605c] mt-0.5">Where is the allowance actually vanishing to?</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            {pieData.length === 0 ? (
              <div className="h-44 flex items-center justify-center text-xs text-neutral-400 bg-neutral-50 rounded-2xl border-2 border-dashed border-neutral-200">
                No active records. Grab some cafes to start!
              </div>
            ) : (
              <div className="h-44 w-full flex justify-center items-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name] || "#a58e86"} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(val) => [`₹${Number(val).toLocaleString("en-IN")}`, "Spent"]}
                      contentStyle={{ backgroundColor: "#1c1311", borderRadius: "14px", border: "none", color: "#ffffff" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Allocation Legend */}
            <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
              {pieData.map((item, index) => {
                const color = CATEGORY_COLORS[item.name] || "#a58e86";
                return (
                  <div key={index} className="flex items-center justify-between text-xs p-2 hover:bg-neutral-50 rounded-xl transition-all border border-transparent hover:border-neutral-100">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                      <span className="text-[#3c2a27] font-sans font-semibold">{item.name}</span>
                    </div>
                    <span className="font-mono text-[#7a605c] font-bold">₹{item.value.toLocaleString("en-IN")}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* SUS Warning radar */}
        <div className="pop-card-3d p-6 bg-white flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2 pb-3 border-b border-neutral-100">
              <h3 className="text-xs font-mono uppercase text-[#e16e4a] tracking-wider block font-black flex items-center gap-1.5 animate-pulse">
                <ShieldAlert className="text-[#e16e4a]" size={16} /> SUS Purchase Alert Radar
              </h3>
              <span className="text-[9px] font-mono bg-[#e16e4a]/10 text-[#e16e4a] px-2.5 py-0.5 rounded-full border border-[#e16e4a]/25 font-bold uppercase">
                ACTIVE RADAR
              </span>
            </div>
            <p className="text-xs text-[#7a605c] mb-4">
              We flag abnormal transactions exceeding standard deviations limit. Real-time budget protection.
            </p>

            <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
              {anomalies.length === 0 ? (
                <div className="py-8 flex flex-col items-center justify-center text-center bg-[#2e6151]/5 border border-dashed border-[#2e6151]/20 rounded-2xl p-4">
                  <CheckCircle className="text-[#2e6151] mb-2" size={24} />
                  <p className="text-xs text-neutral-900 font-bold">100% Slay Mode</p>
                  <p className="text-[11px] text-[#7a605c] mt-1 max-w-sm font-sans">
                    No suspicious luxury spikes recorded. You've been maintaining absolute boundaries and lowkey keeping targets intact!
                  </p>
                </div>
              ) : (
                anomalies.map((tx) => (
                  <div key={tx.id} className="p-3 bg-rose-500/[0.04] hover:bg-rose-500/[0.08] transition-all rounded-2xl border border-rose-100 flex gap-3 items-start">
                    <div className="p-2 bg-rose-100 rounded-xl text-[#e16e4a] shrink-0 mt-0.5 border border-rose-200">
                      <AlertTriangle size={15} />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-neutral-900 font-sans">{tx.description}</span>
                        <span className="font-mono font-black text-[#e16e4a]">₹{tx.amount.toLocaleString("en-IN")}</span>
                      </div>
                      <p className="text-[11px] text-neutral-600 mt-1 leading-normal font-sans">
                        {tx.anomalyReason 
                          ? tx.anomalyReason.replace("breached standard deviation", "lowkey breached normal parameters") 
                          : "This splurge is way larger than typical items, bestie. Investigate immediately."}
                      </p>
                      <button
                        onClick={() => onNavigateToChat(`Why was "${tx.description}" of ₹${tx.amount} flagged as a SUS purchase? Explain if it broke standard parameters.`)}
                        className="text-[10.5px] text-[#e16e4a] font-mono hover:underline mt-1.5 flex items-center gap-0.5 cursor-pointer font-bold"
                      >
                        Ask AI Bestie to audit ↦
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-neutral-100 flex items-center justify-between text-[11px] text-[#7a605c] font-mono">
            <span>Deviation Threshold: 1.8σ standard parameters</span>
            <span className="text-[#e16e4a] cursor-pointer hover:underline font-bold" onClick={() => onNavigateToChat("What does 3 sigma or deviation mean in student savings statistics?")}>
              Learn statistics ↦
            </span>
          </div>
        </div>

      </div>

      {/* Gamified Bottom Quick Shortcut items */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        <div 
          onClick={() => onNavigateToChat("Draft a custom Y2K 30-day saving quest to lock extra cash.")}
          className="pop-card-3d hover:bg-neutral-50/50 p-4 cursor-pointer transition-all flex items-center gap-3.5"
        >
          <div className="p-2.5 bg-rose-500/10 text-[#e16e4a] rounded-full border border-rose-500/20 shadow-xs">
            <TrendingUp size={16} className="stroke-[2.5]" />
          </div>
          <div>
            <h4 className="text-xs font-black text-neutral-900">Slay 30-Day Plan</h4>
            <p className="text-[10px] text-[#7a605c] mt-0.5">Let Finova wire up a customized savings timeline.</p>
          </div>
        </div>

        <div 
          onClick={() => onNavigateToChat("Recommend exactly how much I should deposit each week to hit our active savings targets.")}
          className="pop-card-3d hover:bg-neutral-50/50 p-4 cursor-pointer transition-all flex items-center gap-3.5"
        >
          <div className="p-2.5 bg-amber-500/10 text-amber-600 rounded-full border border-amber-500/20 shadow-xs">
            <CheckCircle size={16} />
          </div>
          <div>
            <h4 className="text-xs font-black text-neutral-900">Weekly Pacing Model</h4>
            <p className="text-[10px] text-[#7a605c] mt-0.5">Auto-calculate pacing to hit goals before deadline.</p>
          </div>
        </div>

        <div 
          onClick={() => onNavigateToChat("Explain why compound interest is the ultimate wealth cheat code for young adults.")}
          className="pop-card-3d hover:bg-neutral-50/50 p-4 cursor-pointer transition-all flex items-center gap-3.5"
        >
          <div className="p-2.5 bg-teal-500/10 text-teal-700 rounded-full border border-teal-500/20 shadow-xs">
            <Flame size={16} className="fill-teal-100" />
          </div>
          <div>
            <h4 className="text-xs font-black text-neutral-900">Wealth Cheat Codes</h4>
            <p className="text-[10px] text-[#7a605c] mt-0.5 font-sans">Learn how interest compounding locks early wealth.</p>
          </div>
        </div>

      </div>

    </div>
  );
}
