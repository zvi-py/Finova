/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { 
  TrendingUp, 
  IndianRupee, 
  Percent, 
  CalendarDays,
  ShieldCheck
} from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, Legend } from "recharts";

export default function InvestmentSimulator() {
  const [monthlyInvest, setMonthlyInvest] = useState(5000);
  const [expectedReturn, setExpectedReturn] = useState(12); // compounded mutual funds model standard
  const [years, setYears] = useState(10);
  const [profileType, setProfileType] = useState<"bonds" | "index" | "growth" | "speculative">("index");

  // Quick preset triggers
  const handleProfileChange = (type: "bonds" | "index" | "growth" | "speculative") => {
    setProfileType(type);
    if (type === "bonds") {
      setExpectedReturn(5.5); // Fixed income bonds
    } else if (type === "index") {
      setExpectedReturn(10); // Standard S&P Index
    } else if (type === "growth") {
      setExpectedReturn(15); // Tech stock growth basket
    } else if (type === "speculative") {
      setExpectedReturn(22); // Aggressive high-growth models
    }
  };

  // SIP Math model calculation
  const calculations = useMemo(() => {
    const data: { year: string; principal: number; totalWealth: number; interestEarned: number }[] = [];
    const monthlyRate = expectedReturn / 100 / 12;
    const totalMonths = years * 12;

    let totalPrincipal = 0;
    let totalWealth = 0;

    for (let month = 1; month <= totalMonths; month++) {
      totalPrincipal += monthlyInvest;
      
      // Future value of standard annuity due compounding equation
      totalWealth = (totalWealth + monthlyInvest) * (1 + monthlyRate);

      // Record coordinates annually + final month coordinate
      if (month % 12 === 0 || month === totalMonths) {
        const yr = Math.round(month / 12);
        data.push({
          year: `Yr ${yr}`,
          principal: Math.round(totalPrincipal),
          totalWealth: Math.round(totalWealth),
          interestEarned: Math.round(Math.max(0, totalWealth - totalPrincipal)),
        });
      }
    }

    const finalPrincipal = totalPrincipal;
    const finalWealth = Math.round(totalWealth);
    const finalCompoundInterest = Math.round(Math.max(0, finalWealth - finalPrincipal));

    return {
      chartData: data,
      finalPrincipal,
      finalWealth,
      finalCompoundInterest,
    };
  }, [monthlyInvest, expectedReturn, years]);

  return (
    <div className="space-y-6 font-sans animate-fade-in">
      
      {/* Title */}
      <div>
        <h2 className="text-lg font-bold tracking-tight text-[#1c1311] flex items-center gap-2">
          Rich Kids Compound Interest Simulator
        </h2>
        <p className="text-xs text-[#7a605c]">
          Simulate standard Systematic Investment Plans (SIP) compounding yields to unlock financial freedom early.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Adjustments */}
        <div className="pop-card-3d p-6 bg-white lg:col-span-1 space-y-6">
          <h3 className="text-xs font-bold text-[#1c1311] border-b border-neutral-900/5 pb-3 flex items-center gap-1.5 uppercase font-mono tracking-wider">
            Simulator Controls
          </h3>

          {/* Quick Portfolio preset */}
          <div>
            <span className="text-[10px] font-mono text-[#7a605c] uppercase tracking-widest block mb-2.5 font-bold">Simulate Allocator Basket</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleProfileChange("bonds")}
                className={`py-2 px-1 rounded-xl text-xs font-semibold font-sans border transition-all cursor-pointer ${
                  profileType === "bonds"
                    ? "bg-[#1c1311] text-white border-transparent"
                    : "bg-white/50 text-[#7a605c] border-[#ddb892]/20 hover:bg-[#eddcd4]/20"
                }`}
              >
                Safe Bonds (5.5%)
              </button>
              <button
                type="button"
                onClick={() => handleProfileChange("index")}
                className={`py-2 px-1 rounded-xl text-xs font-semibold font-sans border transition-all cursor-pointer ${
                  profileType === "index"
                    ? "bg-[#1c1311] text-white border-transparent"
                    : "bg-white/50 text-[#7a605c] border-[#ddb892]/20 hover:bg-[#eddcd4]/20"
                }`}
              >
                S&P 500 Index (10%)
              </button>
              <button
                type="button"
                onClick={() => handleProfileChange("growth")}
                className={`py-2 px-1 rounded-xl text-xs font-semibold font-sans border transition-all cursor-pointer ${
                  profileType === "growth"
                    ? "bg-[#1c1311] text-white border-transparent"
                    : "bg-white/50 text-[#7a605c] border-[#ddb892]/20 hover:bg-[#eddcd4]/20"
                }`}
              >
                Growth Tech (15%)
              </button>
              <button
                type="button"
                onClick={() => handleProfileChange("speculative")}
                className={`py-2 px-1 rounded-xl text-xs font-semibold font-sans border transition-all cursor-pointer ${
                  profileType === "speculative"
                    ? "bg-[#1c1311] text-white border-transparent"
                    : "bg-white/50 text-[#7a605c] border-[#ddb892]/20 hover:bg-[#eddcd4]/20"
                }`}
              >
                Aggressive (22%)
              </button>
            </div>
          </div>

          {/* Sliders with terracotta colors */}
          <div className="space-y-4 pt-2">
            
            {/* Monthly value */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#7a605c] font-sans flex items-center gap-1 text-[11px]"><IndianRupee size={13} className="text-[#e16e4a]" /> Monthly Installment</span>
                <span className="font-mono text-[#e16e4a] font-bold">₹{monthlyInvest.toLocaleString("en-IN")}</span>
              </div>
              <input
                type="range"
                min="500"
                max="100000"
                step="500"
                value={monthlyInvest}
                onChange={(e) => setMonthlyInvest(Number(e.target.value))}
                className="w-full h-1.5 bg-[#ede0d4] rounded-lg appearance-none cursor-pointer accent-[#e16e4a]"
              />
            </div>

            {/* Growth value */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#7a605c] font-sans flex items-center gap-1 text-[11px]"><Percent size={13} className="text-[#e16e4a]" /> Expected Return</span>
                <span className="font-mono text-[#e16e4a] font-bold">{expectedReturn}%</span>
              </div>
              <input
                type="range"
                min="2"
                max="30"
                step="0.5"
                value={expectedReturn}
                onChange={(e) => { setExpectedReturn(Number(e.target.value)); setProfileType("bonds"); }} // customize
                className="w-full h-1.5 bg-[#ede0d4] rounded-lg appearance-none cursor-pointer accent-[#e16e4a]"
              />
            </div>

            {/* Years values */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#7a605c] font-sans flex items-center gap-1 text-[11px]"><CalendarDays size={13} className="text-[#e16e4a]" /> Horizonal Window</span>
                <span className="font-mono text-[#e16e4a] font-bold">{years} Years</span>
              </div>
              <input
                type="range"
                min="1"
                max="35"
                step="1"
                value={years}
                onChange={(e) => setYears(Number(e.target.value))}
                className="w-full h-1.5 bg-[#ede0d4] rounded-lg appearance-none cursor-pointer accent-[#e16e4a]"
              />
            </div>

          </div>

          {/* Safe advise advice note */}
          <div className="p-4 rounded-2xl bg-white/40 border border-[#ddb892]/25 text-[10px] text-[#7a605c] leading-relaxed flex items-start gap-2.5">
            <ShieldCheck size={15} className="text-[#2e6151] shrink-0 mt-0.5" />
            <p>
              Note: Simulated yields are strictly for educational modeling purposes. Real capital yields vary based on dynamic market assets indexes.
            </p>
          </div>

        </div>

        {/* Right Area: Interactive Compound Charts */}
        <div className="pop-card-3d p-6 bg-white lg:col-span-2 flex flex-col justify-between min-w-0">
          
          <div>
            <h3 className="text-xs font-bold text-[#1c1311] mb-2 font-sans uppercase tracking-wider font-mono">Compounded Growth Curve</h3>
            <p className="text-xs text-[#7a605c] mb-6 font-sans">
              Visualizing cumulative interest earned vs invested principal over your path.
            </p>

            {/* Recharts Area Plot SIP */}
            <div className="h-60 w-full mb-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={calculations.chartData}
                  margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorPrincipal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7a605c" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#7a605c" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorWealth" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#e16e4a" stopOpacity={0.35}/>
                      <stop offset="95%" stopColor="#e16e4a" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis 
                    dataKey="year" 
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
                    contentStyle={{ backgroundColor: "#faf3ed", borderRadius: "1.2rem", border: "1px solid #e16e4a", color: "#1c1311", fontSize: "11px", fontFamily: "monospace" }}
                    formatter={(val) => [`₹${Number(val).toLocaleString("en-IN")}`, "Wealth"]}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }} />
                  <Area
                    name="Invested Principal"
                    type="monotone"
                    dataKey="principal"
                    stroke="#7a605c"
                    strokeWidth={1}
                    fillOpacity={1}
                    fill="url(#colorPrincipal)"
                  />
                  <Area
                    name="Compounded Net Wealth"
                    type="monotone"
                    dataKey="totalWealth"
                    stroke="#e16e4a"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorWealth)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Outputs display indices */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-neutral-900/5 pt-6">
            <div className="bg-[#ede0d4]/40 p-4 rounded-2xl border border-[#ddb892]/20">
              <span className="text-[10px] font-mono text-[#7a605c] uppercase block tracking-wider font-bold">Total Investments</span>
              <div className="text-base font-bold font-mono text-[#1c1311] mt-1">
                ₹{calculations.finalPrincipal.toLocaleString("en-IN")}
              </div>
              <p className="text-[9px] text-[#7a605c] mt-0.5">Sum of standard deposits</p>
            </div>

            <div className="bg-[#ede0d4]/40 p-4 rounded-2xl border border-[#ddb892]/20">
              <span className="text-[10px] font-mono text-[#7a605c] uppercase block tracking-wider font-bold">Est. Compounded Yield</span>
              <div className="text-base font-bold font-mono text-[#e16e4a] mt-1">
                +₹{calculations.finalCompoundInterest.toLocaleString("en-IN")}
              </div>
              <p className="text-[9px] text-[#e16e4a] mt-0.5 font-bold">Net interest multiplier</p>
            </div>

            <div className="bg-[#ede0d4]/40 p-4 rounded-2xl border border-[#ddb892]/20">
              <span className="text-[10px] font-mono text-[#7a605c] uppercase block tracking-wider font-bold">Total Mapped Wealth</span>
              <div className="text-base font-bold font-mono text-[#2e6151] mt-1">
                ₹{calculations.finalWealth.toLocaleString("en-IN")}
              </div>
              <p className="text-[9px] text-[#2e6151] mt-0.5 font-bold">Final balance projected</p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
