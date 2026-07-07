/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Flame, 
  Search, 
  TrendingUp, 
  CheckCircle, 
  X, 
  Award,
  DollarSign,
  Smartphone,
  Gem,
  Heart,
  Dog,
  ShoppingBag,
  Cpu
} from "lucide-react";

interface HustleMatch {
  title: string;
  payout: string;
  icon: React.ReactNode;
  difficulty: "Easy Peasy" | "Medium Grind" | "Pro Slay";
  description: string;
  relatableMemes: string;
}

export default function ArchitectureDocs() {
  const [activeTab, setActiveTab] = useState<"matcher" | "quests">("matcher");
  
  // Hustle matcher quiz state
  const [timeAvailable, setTimeAvailable] = useState<string>("few");
  const [obsession, setObsession] = useState<string>("socials");
  const [matchedHustle, setMatchedHustle] = useState<HustleMatch | null>(null);
  const [isSimulatingHustle, setIsSimulatingHustle] = useState(false);
  const [claimedValue, setClaimedValue] = useState<number | null>(null);

  // Quest challenge check state
  const [quests, setQuests] = useState([
    { id: 1, text: "Starbucks Detox (No expensive gourmet coffees for 5 days)", completed: false, slayPoints: 15, moneySaved: 1200 },
    { id: 2, text: "Cook at Home (Deliveries are literally draining your budget)", completed: false, slayPoints: 25, moneySaved: 1500 },
    { id: 3, text: "Walk or Metro instead of hailing premium premium cabs", completed: false, slayPoints: 20, moneySaved: 800 },
    { id: 4, text: "Sell 3 unused clothing items online", completed: false, slayPoints: 35, moneySaved: 2500 },
    { id: 5, text: "Screen Time Lockout (No online window shopping for 24h)", completed: false, slayPoints: 15, moneySaved: 600 },
  ]);

  const slayLevel = Math.min(
    100,
    Math.round((quests.filter(q => q.completed).reduce((acc, q) => acc + q.slayPoints, 0) / 110) * 100)
  );

  const totalSimulatedSavings = quests
    .filter(q => q.completed)
    .reduce((acc, q) => acc + q.moneySaved, 0);

  const calculateHustleMatch = () => {
    setIsSimulatingHustle(true);
    setClaimedValue(null);
    
    // Simulate real calculations & match-making 3D delay
    setTimeout(() => {
      let result: HustleMatch = {
        title: "Faceless Theme-Page Curator",
        payout: "₹25,000 - ₹50,000 / mo",
        icon: <Smartphone className="text-pink-500" size={24} />,
        difficulty: "Medium Grind",
        description: "Clip viral financial wisdom or aesthetic life quotes, add lo-fi instrumental rhythms, and post them as Reels/Shorts. Monetize with brand partnerships!",
        relatableMemes: "No face reveal required, just pure aesthetic hustle vibes."
      };

      if (obsession === "fashion") {
        result = {
          title: "Vintage & Thrift Archive Curator",
          payout: "₹35,000 - ₹75,000 / mo",
          icon: <ShoppingBag className="text-amber-500" size={24} />,
          difficulty: "Medium Grind",
          description: "Scour local thrift links for vintage leather jackets, baggy aesthetic cargos, and oversized tees, take clean photography, and list them online.",
          relatableMemes: "Literally getting paid to curate clothes and ship lifestyle parcel packages."
        };
      } else if (obsession === "games") {
        result = {
          title: "AI Notion Template Systems Architect",
          payout: "₹40,000 - ₹95,000 / mo",
          icon: <Cpu className="text-teal-500" size={24} />,
          difficulty: "Pro Slay",
          description: "Build clean 3D-styled aesthetic workspace systems or study planners for high school or college students. Sell directly via social channels.",
          relatableMemes: "Passive income yields while you relax during lectures."
        };
      } else if (obsession === "pets") {
        result = {
          title: "Premium Neighborhood Pet Butler",
          payout: "₹15,000 - ₹30,000 / mo",
          icon: <Dog className="text-blue-500" size={24} />,
          difficulty: "Easy Peasy",
          description: "Walk friendly hypoallergenic pets for busy high-net-worth neighbors. Play lofi tracks to keep them relaxed and share funny daily updates.",
          relatableMemes: "Get paid to play with ultra fluffy pets while active in your workspace."
        };
      } else if (timeAvailable === "intense" && obsession === "socials") {
        result = {
          title: "Micro-Influencer Brand Matchmaker",
          payout: "₹50,000 - ₹1,20,000 / mo",
          icon: <Gem className="text-purple-500" size={24} />,
          difficulty: "Pro Slay",
          description: "Act as an outsourced agency manager, matching tiny boutique skin-care brands with fast-growing micro-influencers. You pocket a 20% slice of every sponsorship contract signed.",
          relatableMemes: "Corporate meetings? Never heard of them. We handle contracts via DMs."
        };
      }

      setMatchedHustle(result);
      setIsSimulatingHustle(false);
    }, 1200);
  };

  const handleClaimSavingsSimulated = (payoutRange: string) => {
    // Extract lower number in the payout string
    const minVal = parseInt(payoutRange.replace(/[^0-9]/g, "")) || 300;
    setClaimedValue(minVal);
    
    // Auto deposit this in virtual localStorage representation of goals for satisfying persistence!
    try {
      const stored = localStorage.getItem("finova_claimed_hustles") || "[]";
      const list = JSON.parse(stored);
      list.push({ date: new Date().toLocaleDateString(), title: matchedHustle?.title, amount: minVal });
      localStorage.setItem("finova_claimed_hustles", JSON.stringify(list));
    } catch (e) {
      console.warn("Storage limits:", e);
    }
  };

  const toggleQuest = (id: number) => {
    setQuests(prev => prev.map(q => q.id === id ? { ...q, completed: !q.completed } : q));
  };

  return (
    <div className="space-y-6 font-sans animate-fade-in relative">
      
      {/* Decorative Warm Background Bubbles for 3D Gravity depth feeling */}
      <div className="absolute right-[-4%] top-[-8%] w-36 h-36 rounded-full bg-gradient-to-tr from-[#f39e76]/40 to-amber-200/20 blur-xl pointer-events-none" />
      <div className="absolute left-[30%] bottom-[-5%] w-48 h-48 rounded-full bg-[#e16e4a]/15 blur-2xl pointer-events-none" />

      {/* Modern High-Gravity Title Banner (Image 3 Inspiration) */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white/40 p-6 rounded-[2rem] border border-white/60 shadow-md">
        <div>
          <span className="text-[10px] font-mono text-[#e16e4a] tracking-widest font-extrabold uppercase">⚡ FINOVA TEEN WEALTH GAME-ZONE</span>
          <h2 className="text-2xl font-bold tracking-tight text-[#1c1311] flex items-center gap-2 mt-1">
            Quests & Side Hustles Center <Flame className="text-[#e16e4a] fill-[#e16e4a]" size={22} />
          </h2>
          <p className="text-xs text-[#7a605c] mt-0.5 font-sans">
            Level up your savings game, dodge expensive toxic spikes, and discover your personalized Gen-Z micro-economy.
          </p>
        </div>
        
        {/* Visual Level indicator pill */}
        <div className="flex items-center gap-3 px-4 py-2.5 bg-amber-50 rounded-full border border-amber-200/50 shadow-xs">
          <Award className="text-amber-500 fill-amber-100" size={18} />
          <div>
            <div className="text-[10px] text-amber-800 uppercase font-bold tracking-wider leading-none">Vibe Check Tier</div>
            <div className="text-xs font-bold text-neutral-900 mt-0.5">
              {slayLevel >= 80 ? "👑 Finova Overlord (Bussin)" : slayLevel >= 40 ? "🔥 Wealth Hustler (Slay)" : "🌱 Budding Budgeter (Lowkey Broke)"}
            </div>
          </div>
        </div>
      </div>

      {/* Selectors capsules */}
      <div className="flex gap-2 p-1 bg-[#ede0d4]/45 rounded-full border border-[#ddb892]/20 w-fit">
        <button
          onClick={() => setActiveTab("matcher")}
          className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === "matcher" ? "bg-[#1c1311] text-white shadow-md" : "text-[#7a605c] hover:text-[#1c1311]"
          }`}
        >
          <Search size={13} /> Side Hustle Matcher
        </button>
        <button
          onClick={() => setActiveTab("quests")}
          className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === "quests" ? "bg-[#1c1311] text-white shadow-md" : "text-[#7a605c] hover:text-[#1c1311]"
          }`}
        >
          <Flame size={13} /> Active Savings Quests
        </button>
      </div>

      {/* Module Content */}
      <div className="grid grid-cols-1 gap-6">
        
        {/* Tab 1: Side Hustle Matcher (Micro Quiz) */}
        {activeTab === "matcher" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left: Survey Controls - Pop 3D Card style */}
            <div className="pop-card-3d p-6 lg:col-span-5 space-y-6">
              <div className="border-b border-neutral-100 pb-3">
                <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-1.5">
                  Custom Hustle Maker
                </h3>
                <p className="text-[11px] text-[#7a605c] mt-0.5">We review your obsessiveness & free periods to pick your optimal match.</p>
              </div>

              {/* Obsession Choice Button Grid */}
              <div className="space-y-3">
                <label className="text-[11px] font-bold text-neutral-800 uppercase tracking-wider block font-mono">1. What are you hopelessly obsessed with?</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setObsession("socials")}
                    className={`p-3 rounded-2xl border text-xs text-left transition-all flex flex-col justify-between font-sans ${
                      obsession === "socials" 
                        ? "bg-rose-50/75 border-rose-300 text-rose-800 font-bold" 
                        : "bg-white/50 border-neutral-200 hover:bg-neutral-50"
                    }`}
                  >
                    <Smartphone size={16} className={obsession === "socials" ? "text-rose-500" : "text-[#7a605c]"} />
                    <span className="mt-2 text-[11px]">Social Media Reels</span>
                  </button>
                  <button
                    onClick={() => setObsession("fashion")}
                    className={`p-3 rounded-2xl border text-xs text-left transition-all flex flex-col justify-between font-sans ${
                      obsession === "fashion" 
                        ? "bg-amber-50/75 border-amber-300 text-amber-800 font-bold" 
                        : "bg-white/50 border-neutral-200 hover:bg-neutral-50"
                    }`}
                  >
                    <ShoppingBag size={16} className={obsession === "fashion" ? "text-amber-500" : "text-[#7a605c]"} />
                    <span className="mt-2 text-[11px]">Thrifting & Fashion</span>
                  </button>
                  <button
                    onClick={() => setObsession("games")}
                    className={`p-3 rounded-2xl border text-xs text-left transition-all flex flex-col justify-between font-sans ${
                      obsession === "games" 
                        ? "bg-teal-50/75 border-teal-300 text-teal-800 font-bold" 
                        : "bg-white/50 border-neutral-200 hover:bg-neutral-50"
                    }`}
                  >
                    <Cpu size={16} className={obsession === "games" ? "text-teal-400" : "text-[#7a605c]"} />
                    <span className="mt-2 text-[11px]">Notion & AI Tools</span>
                  </button>
                  <button
                    onClick={() => setObsession("pets")}
                    className={`p-3 rounded-2xl border text-xs text-left transition-all flex flex-col justify-between font-sans ${
                      obsession === "pets" 
                        ? "bg-blue-50/75 border-blue-300 text-blue-800 font-bold" 
                        : "bg-white/50 border-neutral-200 hover:bg-neutral-50"
                    }`}
                  >
                    <Dog size={16} className={obsession === "pets" ? "text-blue-500" : "text-[#7a605c]"} />
                    <span className="mt-2 text-[11px]">Hypoallergenic Dogs</span>
                  </button>
                </div>
              </div>

              {/* Hours Selector Capsule */}
              <div className="space-y-3">
                <label className="text-[11px] font-bold text-neutral-800 uppercase tracking-wider block font-mono">2. How much free time bestie got?</label>
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => setTimeAvailable("few")}
                    className={`px-4 py-2.5 rounded-full text-xs text-left border transition-all ${
                      timeAvailable === "few" 
                        ? "bg-neutral-950 text-white border-neutral-950 font-semibold" 
                        : "bg-white/60 border-neutral-200 hover:bg-neutral-50"
                    }`}
                  >
                    1-2 hours / day (Lowkey chill window)
                  </button>
                  <button
                    onClick={() => setTimeAvailable("intense")}
                    className={`px-4 py-2.5 rounded-full text-xs text-left border transition-all ${
                      timeAvailable === "intense" 
                        ? "bg-neutral-950 text-white border-neutral-950 font-semibold" 
                        : "bg-white/60 border-neutral-200 hover:bg-neutral-50"
                    }`}
                  >
                    3-5 hours+ / day (Main Character grind mode)
                  </button>
                </div>
              </div>

              {/* Submit puffy 3D button */}
              <button
                onClick={calculateHustleMatch}
                disabled={isSimulatingHustle}
                className="w-full py-3 px-5 btn-puffy-peach text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSimulatingHustle ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin"></span>
                    Running Quantum Vibe Matcher...
                  </>
                ) : (
                  <>
                    Find My Perfect Side Hustle Match ↦
                  </>
                )}
              </button>
            </div>

            {/* Right: Hustle Match Showcase Card */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              {matchedHustle ? (
                <div className="pop-card-3d p-6 relative overflow-hidden flex-1 flex flex-col justify-between bg-gradient-to-b from-white to-amber-50/15 border-2 border-[#e16e4a]/10">
                  
                  {/* Decorative glass highlight sphere inside card to give that 3D Glass feel matching referencing image 3 */}
                  <div className="absolute top-[-30px] right-[-30px] w-32 h-32 rounded-full bg-gradient-to-tr from-[#f39e76]/30 to-[#e16e4a]/20 opacity-80 blur-lg pointer-events-none" />

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono bg-neutral-900 text-white px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
                        ★ YOUR MATCHED CODE
                      </span>
                      <span className={`text-[10.5px] font-mono px-3 py-1 rounded-full border ${
                        matchedHustle.difficulty === "Easy Peasy" 
                          ? "bg-green-50 text-green-700 border-green-200" 
                          : matchedHustle.difficulty === "Medium Grind"
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-purple-50 text-purple-700 border-purple-200"
                      }`}>
                        Difficulty: {matchedHustle.difficulty}
                      </span>
                    </div>

                    <div className="flex items-center gap-4.5 pt-2">
                      <div className="w-14 h-14 rounded-2xl bg-white border border-neutral-100 shadow-lg flex items-center justify-center shrink-0">
                        {matchedHustle.icon}
                      </div>
                      <div>
                        <h4 className="text-lg font-bold text-neutral-900">{matchedHustle.title}</h4>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-xs text-neutral-500 font-mono">Expected Income:</span>
                          <span className="text-xs font-bold font-mono text-[#2e6151] bg-[#2e6151]/15 px-2 py-0.5 rounded-md">{matchedHustle.payout}</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white/70 p-4 rounded-2xl border border-neutral-100 shadow-inner mt-4">
                      <span className="text-[9.5px] font-mono bg-neutral-200 text-neutral-700 px-2 py-0.5 rounded-md font-semibold tracking-wide uppercase">HOW IT WORKS</span>
                      <p className="text-xs text-neutral-800 leading-relaxed mt-2 font-normal">
                        {matchedHustle.description}
                      </p>
                    </div>

                    <div className="p-3 bg-neutral-900 rounded-xl text-[10.5px] text-amber-100 font-mono leading-normal flex items-center gap-2 italic">
                      <span>Relatable:</span>
                      <span className="text-neutral-200">{matchedHustle.relatableMemes}</span>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-neutral-100 mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="text-[10px] text-neutral-500 block">Simulate Claim payout & send to goals</span>
                      <span className="text-xs font-bold text-neutral-900">Virtual Deposit simulation</span>
                    </div>

                    {claimedValue ? (
                      <div className="px-5 py-3 rounded-full bg-green-50 border border-green-200 flex items-center gap-2 text-xs text-green-700 font-semibold animate-bounce shadow">
                        <CheckCircle size={15} /> Added virtual ₹{claimedValue.toLocaleString("en-IN")} to Goal Pots!
                      </div>
                    ) : (
                      <button
                        onClick={() => handleClaimSavingsSimulated(matchedHustle.payout)}
                        className="py-3 px-5 btn-puffy-dark text-xs font-bold shrink-0 cursor-pointer"
                      >
                        ⚡ Claim Virtual Deposit & Map to Goals
                      </button>
                    )}
                  </div>

                </div>
              ) : (
                <div className="pop-card-3d p-8 relative overflow-hidden flex-1 flex flex-col justify-center items-center text-center bg-white/40 border-2 border-dashed border-neutral-200">
                  <div className="w-16 h-16 rounded-full bg-amber-50 border border-amber-100 text-amber-500 flex items-center justify-center animate-pulse mb-4 shadow">
                    <Gem size={24} />
                  </div>
                  <h4 className="text-xs font-extrabold text-neutral-900 uppercase tracking-widest">Awaiting Interest Survey Input</h4>
                  <p className="text-xs text-[#7a605c] mt-1.5 max-w-sm font-sans">
                    Pick your obsessiveness and hourly limits on the left block, and click match to compute the perfect Y2K high-growth micro-economy!
                  </p>
                </div>
              )}
            </div>

          </div>
        )}

        {/* Tab 2: Gamified Savings Quests */}
        {activeTab === "quests" && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Left Column: List of quests */}
            <div className="pop-card-3d p-6 md:col-span-8 space-y-4">
              <div className="border-b border-neutral-100 pb-3 flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-bold text-neutral-900">🔥 Live Gen-Z Weekly Challenges</h3>
                  <p className="text-[11px] text-[#7a605c] mt-0.5">Toggle challenges to simulate instant daily habit wealth generation.</p>
                </div>

                <span className="text-[10px] font-mono bg-[#2e6151]/10 text-[#2e6151] border border-[#2e6151]/20 px-2.5 py-1 rounded-full font-bold">
                  Total Saved: ₹{totalSimulatedSavings.toLocaleString("en-IN")}
                </span>
              </div>

              {/* Checklist Entries */}
              <div className="space-y-3">
                {quests.map((quest) => (
                  <div 
                    key={quest.id} 
                    onClick={() => toggleQuest(quest.id)}
                    className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between gap-4 select-none ${
                      quest.completed 
                        ? "bg-green-50/70 border-green-400 text-green-950 shadow-inner" 
                        : "bg-white/80 border-neutral-100 hover:bg-neutral-50 shadow-sm"
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                        quest.completed 
                          ? "bg-green-500 border-green-500 text-white" 
                          : "border-neutral-300 bg-white"
                      }`}>
                        {quest.completed && <CheckCircle size={10} className="stroke-[3]" />}
                      </div>
                      <span className={`text-xs font-semibold ${quest.completed ? "line-through text-green-800" : "text-neutral-800"}`}>
                        {quest.text}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] font-mono bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">
                        +{quest.slayPoints} Slay PTS
                      </span>
                      <span className="text-[10px] font-mono bg-[#2e6151]/15 text-[#2e6151] font-bold px-2 py-0.5 rounded-full">
                        +₹{quest.moneySaved.toLocaleString("en-IN")} Save
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Interactive Score Card & Status Gauge (Vision Pro Glass Style) */}
            <div className="pop-card-3d p-6 md:col-span-4 flex flex-col justify-between bg-neutral-950 text-white border-none shadow-neutral-950/20">
              
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-white/10">
                  <span className="text-[10px] font-mono text-amber-300 font-bold uppercase tracking-widest flex items-center gap-1">
                    <Award size={12} /> XP PROGRESSION
                  </span>
                  <span className="text-[10.5px] font-mono text-neutral-400">Streak: 6 days</span>
                </div>

                <div className="space-y-3 pt-2 text-center">
                  <h3 className="text-4xl font-black font-mono tracking-tighter text-amber-300">
                    {quests.filter(q => q.completed).reduce((acc, q) => acc + q.slayPoints, 0)}
                  </h3>
                  <p className="text-[11px] text-neutral-300 uppercase tracking-wider font-extrabold font-mono leading-none">Total Slay Points</p>
                  
                  {/* Glass Interactive Progress Bar */}
                  <div className="group relative w-full h-4 bg-white/10 rounded-full overflow-hidden border border-white/5 shadow-inner mt-4">
                    <div 
                      className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-amber-400 to-[#e16e4a] rounded-full transition-all duration-700 ease-out" 
                      style={{ width: `${slayLevel}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-neutral-400 font-mono mt-1">
                    <span>0 XP</span>
                    <span>Level Pacing: {slayLevel}%</span>
                    <span>110 XP max</span>
                  </div>
                </div>

                <div className="bg-white/5 p-4 rounded-2xl border border-white/5 mt-4 space-y-2">
                  <span className="text-[10px] font-mono text-amber-300 font-bold block uppercase">🔥 CURRENT PERKS</span>
                  <p className="text-[11px] text-neutral-200 leading-relaxed">
                    You've simulation-unlocked <strong>Y2K interest multipliers</strong> on active goals. Keep checking completed quests daily to dodge luxury spikes!
                  </p>
                </div>
              </div>

              <div className="pt-6 border-t border-white/15 text-center mt-6">
                <span className="text-[10px] uppercase text-neutral-400 block tracking-widest font-mono">FINOVA GAMIFICATION CORE</span>
                <span className="text-xs font-bold text-[#f39e76]">1 quest checklist updates scores.</span>
              </div>

            </div>

          </div>
        )}

      </div>

    </div>
  );
}
