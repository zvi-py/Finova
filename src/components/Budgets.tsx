/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  PiggyBank, 
  Settings, 
  Trash2, 
  Plus, 
  Trophy, 
  Calendar,
  X,
  CheckCircle,
  RefreshCw
} from "lucide-react";
import { Budget, SavingGoal } from "../types";

interface BudgetsProps {
  budgets: Budget[];
  savingGoals: SavingGoal[];
  onUpdateBudget: (category: string, limit: number) => Promise<boolean>;
  onAddGoal: (goal: {
    title: string;
    targetAmount: number;
    deadline: string;
    category: string;
  }) => Promise<boolean>;
  onDepositGoal: (id: string, amount: number) => Promise<boolean>;
  onDeleteGoal: (id: string) => Promise<boolean>;
}

export default function Budgets({
  budgets,
  savingGoals,
  onUpdateBudget,
  onAddGoal,
  onDepositGoal,
  onDeleteGoal,
}: BudgetsProps) {
  // Budget Limit editor
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [newLimitValue, setNewLimitValue] = useState("");
  const [isUpdatingLimit, setIsUpdatingLimit] = useState(false);

  // Goal Form State
  const [goalTitle, setGoalTitle] = useState("");
  const [goalTarget, setGoalTarget] = useState("");
  const [goalDeadline, setGoalDeadline] = useState("2026-12-31");
  const [goalCategory, setGoalCategory] = useState("Unassigned");
  const [isAddingGoal, setIsAddingGoal] = useState(false);

  // Deposit Form State for specific goals
  const [depositGoalId, setDepositGoalId] = useState<string | null>(null);
  const [depositAmt, setDepositAmt] = useState("");
  const [isDepositing, setIsDepositing] = useState(false);

  // Trigger limit update
  const handleLimitSave = async (category: string) => {
    if (!newLimitValue || Number(newLimitValue) <= 0) return;
    setIsUpdatingLimit(true);
    const success = await onUpdateBudget(category, Number(newLimitValue));
    if (success) {
      setEditingCategory(null);
      setNewLimitValue("");
    }
    setIsUpdatingLimit(false);
  };

  // Submit Goal
  const handleAddGoalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle || !goalTarget || Number(goalTarget) <= 0) return;

    setIsAddingGoal(true);
    const success = await onAddGoal({
      title: goalTitle,
      targetAmount: Number(goalTarget),
      deadline: goalDeadline,
      category: goalCategory,
    });
    if (success) {
      setGoalTitle("");
      setGoalTarget("");
      setGoalCategory("Unassigned");
    }
    setIsAddingGoal(false);
  };

  // Trigger deposit into savings pot
  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositGoalId || !depositAmt || Number(depositAmt) <= 0) return;

    setIsDepositing(true);
    const success = await onDepositGoal(depositGoalId, Number(depositAmt));
    if (success) {
      setDepositGoalId(null);
      setDepositAmt("");
    }
    setIsDepositing(false);
  };

  return (
    <div className="space-y-6 font-sans animate-fade-in">
      
      {/* Title Header */}
      <div>
        <h2 className="text-lg font-bold tracking-tight text-[#1c1311] flex items-center gap-2">
          Limits & Goal Planners
        </h2>
        <p className="text-xs text-[#7a605c]">
          Set threshold limits on spending categories and build dynamic goal milestones.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left: Monthly budget ledger categories */}
        <div className="pop-card-3d p-6 bg-white">
          <h3 className="text-xs font-bold text-[#1c1311] mb-2 uppercase font-mono tracking-wider">Primary Category Ledgers</h3>
          <p className="text-xs text-[#7a605c] mb-6">
            Adjust threshold levels to run live budget alerts and recalculate your Integrity Score.
          </p>

          <div className="space-y-5">
            {budgets.map((b) => {
              const spentRatio = b.limit > 0 ? (b.spent / b.limit) * 100 : 0;
              const isOver = b.spent > b.limit;
              const isClose = b.spent >= b.limit * 0.8 && b.spent <= b.limit;

              return (
                <div id={`budget-card-${b.category}`} key={b.category} className="space-y-2 group">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#1c1311]">{b.category}</span>
                      {isOver ? (
                        <span className="bg-red-500/10 text-red-750 text-[9px] px-2.5 py-0.5 rounded-full border border-red-500/20 font-mono tracking-wide font-extrabold uppercase">
                          OVER LIMIT
                        </span>
                      ) : isClose ? (
                        <span className="bg-amber-500/10 text-amber-750 text-[9px] px-2.5 py-0.5 rounded-full border border-amber-500/20 font-mono tracking-wide font-extrabold uppercase">
                          EXHAUSTING
                        </span>
                      ) : (
                        <span className="bg-[#2e6151]/10 text-[#2e6151] text-[9px] px-2.5 py-0.5 rounded-full border border-[#2e6151]/20 font-mono tracking-wide font-extrabold uppercase">
                          SAFE
                        </span>
                      )}
                    </div>
                    
                    {/* Editing mode trigger */}
                    {editingCategory === b.category ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={newLimitValue}
                          onChange={(e) => setNewLimitValue(e.target.value)}
                          placeholder="Limit"
                          className="w-20 text-[11px] px-2.5 py-1 rounded-full bg-white border border-[#ddb892]/50 text-neutral-850 font-mono"
                        />
                        <button
                          onClick={() => handleLimitSave(b.category)}
                          disabled={isUpdatingLimit}
                          className="px-3 py-1 text-[10px] bg-[#1c1311] hover:bg-neutral-850 text-white rounded-full font-bold transition cursor-pointer"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingCategory(null)}
                          className="p-1 text-[#7a605c] hover:text-[#1c1311] cursor-pointer"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[#7a605c] text-[11px]">
                          <strong>₹{b.spent.toLocaleString("en-IN")}</strong> of ₹{b.limit.toLocaleString("en-IN")}
                        </span>
                        <button
                          onClick={() => {
                            setEditingCategory(b.category);
                            setNewLimitValue(b.limit.toString());
                          }}
                          className="opacity-0 group-hover:opacity-100 p-1 rounded-full hover:bg-white/60 text-[#7a605c] hover:text-[#1c1311] transition-all shrink-0 cursor-pointer"
                          title="Adjust Limit"
                        >
                          <Settings size={12} />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Progressive trackbar following sunset gradients */}
                  <div className="w-full h-2.5 bg-white rounded-full overflow-hidden border border-[#ddb892]/20">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        isOver
                          ? "bg-[#c24b2d]"
                          : isClose
                          ? "bg-[#e16e4a]"
                          : "bg-[#2e6151]"
                      }`}
                      style={{ width: `${Math.min(100, spentRatio)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right column: Goal planners & adding new saving milestone */}
        <div className="space-y-6 lg:col-span-1">
          
          {/* Form Goal */}
          <div className="pop-card-3d p-6 bg-white">
            <h3 className="text-xs font-bold text-[#1c1311] mb-4 flex items-center gap-1.5 uppercase font-mono tracking-wider">
              <Trophy size={15} className="text-[#e16e4a]" /> Create Savings Milestone
            </h3>

            <form onSubmit={handleAddGoalSubmit} className="space-y-3">
              <div>
                <label className="text-[10px] font-mono text-[#7a605c] uppercase tracking-widest block mb-1">Milestone Name</label>
                <input
                  type="text"
                  required
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  placeholder="e.g. Goa Club Getaway, Royal Enfield Meteor"
                  className="w-full text-xs px-3.5 py-2.5 rounded-full bg-white/45 border-white text-neutral-850 placeholder-[#7a605c]/50 focus:outline-none focus:border-[#e16e4a]/60 shadow-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-mono text-[#7a605c] uppercase tracking-widest block mb-1">Target (₹)</label>
                  <input
                    type="number"
                    required
                    value={goalTarget}
                    onChange={(e) => setGoalTarget(e.target.value)}
                    placeholder="75000"
                    className="w-full text-xs px-3.5 py-2.5 rounded-full bg-white/45 border-white text-neutral-850 focus:outline-none font-mono shadow-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-[#7a605c] uppercase tracking-widest block mb-1">Deadline Date</label>
                  <input
                    type="date"
                    required
                    value={goalDeadline}
                    onChange={(e) => setGoalDeadline(e.target.value)}
                    className="w-full text-xs px-3.5 py-2 rounded-full bg-white/45 border-white text-neutral-850 focus:outline-none font-mono shadow-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono text-[#7a605c] uppercase tracking-widest block mb-1">Category Theme</label>
                <input
                  type="text"
                  value={goalCategory}
                  onChange={(e) => setGoalCategory(e.target.value)}
                  placeholder="e.g. Travel, Tech, Emergency Fund"
                  className="w-full text-xs px-3.5 py-2.5 rounded-full bg-white/45 border-white text-neutral-850 focus:outline-none shadow-xs"
                />
              </div>

              <button
                type="submit"
                disabled={isAddingGoal}
                className="w-full py-2.5 h-10 btn-puffy-peach text-xs font-bold transition flex items-center justify-center gap-1.5 mt-2 cursor-pointer"
              >
                {isAddingGoal ? <RefreshCw className="animate-spin text-white" size={12} /> : <Plus size={14} className="text-white" />}
                Add Asset Goal Block
              </button>
            </form>
          </div>
        </div>

      </div>

      {/* Goal Cards center layout */}
      <div className="space-y-4 pt-4">
        <h3 className="text-xs font-bold text-[#1c1311] uppercase tracking-wider font-mono">Active Target Cash Goals</h3>
        <p className="text-xs text-[#7a605c]">
          Real-time compound trajectories mapped onto target timeline dates.
        </p>

        {savingGoals.length === 0 ? (
          <div className="py-12 text-center text-[#7a605c] bg-white/30 border border-[#ddb892]/40 border-dashed rounded-[2.2rem]">
            No active goal milestones established. Add a target goal block above!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {savingGoals.map((g) => {
              const ratio = g.targetAmount > 0 ? (g.currentAmount / g.targetAmount) * 100 : 0;
              const formattedRatio = Math.round(ratio);

              // Calculate monthly savings rate required to hit target
              const deadlineDate = new Date(g.deadline);
              const currentDate = new Date();
              const diffTime = deadlineDate.getTime() - currentDate.getTime();
              const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
              const diffMonths = Math.max(1, Math.ceil(diffDays / 30.4));
              const remainingAmt = Math.max(0, g.targetAmount - g.currentAmount);
              const monthlyPacing = Math.round(remainingAmt / diffMonths);

              return (
                <div id={`goal-pot-${g.id}`} key={g.id} className="pop-card-3d p-6 bg-white transition-all flex flex-col justify-between">
                  
                  <div>
                    {/* Upper detail */}
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-mono text-[#e16e4a] bg-white border border-[#ddb892]/30 px-3 py-1 rounded-full uppercase font-bold shadow-xs">
                          {g.category}
                        </span>
                        <h4 className="text-sm font-bold text-[#1c1311] mt-3">{g.title}</h4>
                      </div>
                      <button
                        onClick={() => {
                          onDeleteGoal(g.id);
                        }}
                        id={`delete-goal-${g.id}`}
                        className="text-[#7a605c] hover:text-rose-500 p-2 hover:bg-rose-500/5 rounded-full transition cursor-pointer"
                        title="Delete Goal"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>

                    {/* Progress details */}
                    <div className="my-4 space-y-2">
                      <div className="flex justify-between text-xs font-mono">
                        <span className="text-[#e16e4a] font-bold text-[11px]">Pacing: <strong className="font-bold">{formattedRatio}%</strong></span>
                        <span className="text-[#7a605c] text-[11px]">
                          <strong>₹{g.currentAmount.toLocaleString("en-IN")}</strong> of ₹{g.targetAmount.toLocaleString("en-IN")}
                        </span>
                      </div>
                      
                      {/* Progressive slider bar */}
                      <div className="w-full h-2.5 bg-white rounded-full overflow-hidden border border-[#ddb892]/25">
                        <div
                          className="h-full bg-gradient-to-r from-[#e16e4a] to-[#f39e76]"
                          style={{ width: `${Math.min(100, ratio)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Calculations & deposit option */}
                  <div className="space-y-4 pt-4 border-t border-neutral-900/5">
                    <div className="flex items-center gap-1 text-[11px] text-[#7a605c] font-mono">
                      <Calendar size={12} className="text-[#e16e4a]" />
                      <span>due: <strong>{g.deadline}</strong></span>
                      <span className="text-[#ddb892]/60">|</span>
                      <span>Requires: <strong className="text-[#2e6151] font-bold">₹{monthlyPacing.toLocaleString("en-IN")}/mo</strong></span>
                    </div>

                    {/* Deposit form slider */}
                    {depositGoalId === g.id ? (
                      <form onSubmit={handleDepositSubmit} className="flex gap-2">
                        <input
                          type="number"
                          required
                          value={depositAmt}
                          onChange={(e) => setDepositAmt(e.target.value)}
                          placeholder="Deposit amt (₹)"
                          className="w-full text-xs px-3.5 py-1.5 rounded-full bg-white border border-[#ddb892]/40 text-[#1c1311] font-mono focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={isDepositing}
                          className="px-4 py-1.5 bg-[#e16e4a] text-white font-bold text-xs rounded-full hover:bg-amber-600 transition cursor-pointer shadow-xs"
                        >
                          Send
                        </button>
                        <button
                          type="button"
                          onClick={() => setDepositGoalId(null)}
                          className="px-2 text-xs text-[#7a605c] hover:text-[#1c1311] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </form>
                    ) : (
                      <button
                        onClick={() => setDepositGoalId(g.id)}
                        id={`deposit-btn-${g.id}`}
                        className="w-full py-2 rounded-full text-xs font-bold bg-white hover:bg-[#eddcd4]/30 text-[#e16e4a] transition-all border border-[#e16e4a]/15 shadow-xs cursor-pointer"
                      >
                        + Deposit Cash into Savings Pot
                      </button>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
