/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { 
  LayoutDashboard, 
  WalletCards, 
  PieChart as ChartIcon, 
  TrendingUp, 
  Bot, 
  Network,
  LogOut,
  Menu,
  X
} from "lucide-react";
import { User } from "../types";

interface SidebarProps {
  currentTab: string;
  setTab: (tab: string) => void;
  user: User;
  onLogout: () => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export default function Sidebar({ currentTab, setTab, user, onLogout, mobileOpen, setMobileOpen }: SidebarProps) {

  const menuItems = [
    { id: "overview", label: "Vibe Dashboard & Stats", icon: LayoutDashboard },
    { id: "expenses", label: "Spend Tracker & Log", icon: WalletCards },
    { id: "budgets", label: "Goals & Milestones", icon: ChartIcon },
    { id: "investment", label: "Rich Kids Simulator", icon: TrendingUp },
    { id: "advisor", label: "AI Fin-Bestie Chat", icon: Bot },
    { id: "architecture", label: "Quests & Side Hustles", icon: Network },
  ];

  return (
    <>
      {/* Backdrop for Mobile */}
      {mobileOpen && (
        <div 
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 z-45 bg-black/50 backdrop-blur-xs"
        />
      )}

      {/* Sidebar Containers */}
      <aside
        id="app-sidebar"
        className={`fixed top-0 bottom-0 left-0 z-48 w-72 bg-[#170f0e] border-r border-[#2b1a18] text-[#e8ded6] flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          {/* Logo Brand */}
          <div className="p-6 border-b border-[#2b1a18] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 flex items-center justify-center shrink-0">
                <img 
                  src="/assets/aistudio/image_92d1a0da.png" 
                  alt="ZXLL Logo" 
                  className="w-9 h-9 object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)] hover:scale-105 transition-transform duration-200" 
                />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white tracking-tight leading-none">
                  Zxll_
                </h1>
                <p className="text-[10px] text-[#e16e4a] font-mono tracking-wider font-semibold uppercase mt-0.5">
                  living companion.api
                </p>
              </div>
            </div>
          </div>

          {/* User Profile Summary */}
          <div className="px-6 py-5 border-b border-[#2b1a18]/70 bg-[#251816]/75">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#17100e] flex items-center justify-center border border-[#e16e4a]/20 text-[#f39e76] font-mono font-bold text-xs">
                {user.name.split(" ").map(n => n[0]).join("")}
              </div>
              <div className="overflow-hidden">
                <p id="user-display-name" className="text-sm font-semibold text-white truncate">{user.name}</p>
                <span className="text-xs text-[#f39e76]/70 font-mono truncate block lowercase">{user.email}</span>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-[#e8ded6]/80 bg-[#17100e] px-3.5 py-2.5 rounded-full border border-white/5 font-mono">
              <span className="flex items-center gap-1">income: <strong className="text-[#f39e76]">₹{user.monthlyIncome.toLocaleString("en-IN")}</strong></span>
              <span className="w-1 h-3 bg-[#2b1a18]" />
              <span className="flex items-center gap-1">goal: <strong className="text-white">₹{user.targetSavings.toLocaleString("en-IN")}</strong></span>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="p-4 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  id={`nav-item-${item.id}`}
                  key={item.id}
                  onClick={() => {
                    setTab(item.id);
                    setMobileOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-full text-sm font-medium transition-all duration-200 border cursor-pointer ${
                    isActive
                      ? "bg-[#e16e4a] text-white border-[#e16e4a]/20 font-semibold shadow-md shadow-[#e16e4a]/10"
                      : "text-[#e8ded6]/70 border-transparent hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon size={16} className={isActive ? "text-white" : "text-[#e8ded6]/60"} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footers */}
        <div className="p-4 border-t border-[#2b1a18] bg-[#1a1110]">
          <div className="flex items-center justify-between text-xs text-[#e8ded6]/50 px-2 mb-2 font-mono">
            <span>Status: Active</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#f39e76] animate-pulse" />
          </div>
          <button
            onClick={onLogout}
            id="sidebar-logout-btn"
            className="w-full flex items-center gap-3 px-4 py-3 rounded-full text-sm font-medium text-rose-300/80 hover:bg-rose-950/20 hover:text-rose-200 transition-all font-mono cursor-pointer"
          >
            <LogOut size={14} />
            reset demo run
          </button>
        </div>
      </aside>
    </>
  );
}
