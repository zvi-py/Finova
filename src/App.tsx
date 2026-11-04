/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Overview from "./components/Overview";
import Expenses from "./components/Expenses";
import Budgets from "./components/Budgets";
import InvestmentSimulator from "./components/InvestmentSimulator";
import AdvisorChat from "./components/AdvisorChat";
import ArchitectureDocs from "./components/ArchitectureDocs";
import { User, Transaction, Budget, SavingGoal, AIInsight, SpendingPrediction, FinancialHealth, ChatMessage } from "./types";
import { Gem, ArrowRight, User as UserIcon, LogIn, Lock, AlertCircle, Volume2, Bot, Upload, CheckCircle2, FileText, BrainCircuit, Heart, Activity, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const getTourPositionClass = (step: number) => {
  if (step === 0) {
    // Backdrop blur overlay and center position on all screens
    return "fixed inset-0 flex items-center justify-center p-4 z-50 bg-[#1c1311]/40 backdrop-blur-xs animate-fade-in";
  }
  
  // Always mobile-responsive: fits at the bottom of the screen on small screens
  const mobileBase = "fixed bottom-4 left-4 right-4 z-50 animate-fade-in";
  
  switch (step) {
    case 1:
      // Executive Overview: Bottom right of screen near main dashboard stats
      return `${mobileBase} md:bottom-6 md:right-6 md:left-auto md:w-[350px]`;
    case 2:
      // Ledger / Transaction list: Aligns bottom left, just next to the sidebar
      return `${mobileBase} md:bottom-6 md:left-[300px] md:right-auto md:w-[350px]`;
    case 3:
      // Budgets / Savings Goals: Aligns top right to be right next to budget bars
      return `${mobileBase} md:top-24 md:bottom-auto md:right-6 md:left-auto md:w-[350px]`;
    case 4:
      // SIP Investment compound projections: Aligns bottom right near slider bars
      return `${mobileBase} md:bottom-6 md:right-6 md:left-auto md:w-[350px]`;
    case 5:
      // AI Financial Coach chatbot console: Aligns top right next to chatbot workspace
      return `${mobileBase} md:top-24 md:bottom-auto md:right-6 md:left-auto md:w-[350px]`;
    default:
      return `${mobileBase} md:bottom-6 md:right-6 md:left-auto md:w-[350px]`;
  }
};

export default function App() {
  const [currentTab, setTab] = useState<string>("overview");
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [tourStep, setTourStep] = useState<number>(-1); // -1 means tour is not active
  
  // Custom onboarding wizard steps: "landing" | "setup" | "analyzing" | "dna"
  const [onboardStep, setOnboardStep] = useState<"landing" | "setup" | "analyzing" | "dna">("landing");
  const [showOnboardGuide, setShowOnboardGuide] = useState<boolean>(false);
  const [guideActiveTab, setGuideActiveTab] = useState<"overview" | "profile" | "csv" | "features">("overview");
  const [scanProgress, setScanProgress] = useState<number>(0);
  const [scanTextIndex, setScanTextIndex] = useState<number>(0);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [anomalyCountDetected, setAnomalyCountDetected] = useState<number>(1);
  const [assignedArchetype, setAssignedArchetype] = useState<string>("Emotional Weekend Spender");

  // Custom auth forms state
  const [authMode, setAuthMode] = useState("register");
  const [authEmail, setAuthEmail] = useState("Zxll@finova.in");
  const [authPassword, setAuthPassword] = useState("password123");
  const [authName, setAuthName] = useState("Zxll");
  const [incomeInput, setIncomeInput] = useState("6000");
  const [targetInput, setTargetInput] = useState("1500");
  const [authError, setAuthError] = useState<string | null>(null);

  // States
  const [user, setUser] = useState<User | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [predictions, setPredictions] = useState<SpendingPrediction | null>(null);
  const [health, setHealth] = useState<FinancialHealth | null>(null);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [savingGoals, setSavingGoals] = useState<SavingGoal[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);

  // Tour Steps Data Definition for Interactive Guided Walkthrough
  const tourSteps = [
    {
      title: `Welcome to ${user?.name || "Zxll"}'s Sandbox! 🌟`,
      text: `Hey! Welcome to your interactive Finova Companion. We've set up a preloaded playground with a monthly budget of ₹${(user?.monthlyIncome || 6000).toLocaleString("en-IN")} and target savings of ₹${(user?.targetSavings || 1500).toLocaleString("en-IN")}. Let's do a quick 1-minute walkthrough!`,
      tab: "overview",
      buttonText: "Let's Go! →"
    },
    {
      title: "1. Executive Overview 📊",
      text: "Track your live Financial Health Score (currently 81), safe-to-spend balance, and anomaly predictions here. Hover over any metric or chart for real-time visual analytics!",
      tab: "overview",
      buttonText: "Next: Expenses 📝"
    },
    {
      title: "2. Smart Transaction Ledger 📝",
      text: "View your ledger in the 'Expenses' tab. Transactions are categorized automatically. Add a test coffee purchase of ₹150 to see your dashboard adjust instantly!",
      tab: "expenses",
      buttonText: "Next: Budgets 🎯"
    },
    {
      title: "3. Category Limits & Goals 💰",
      text: "Set strict limits on spending categories and save for goals. Try making a ₹500 virtual deposit to watch your milestone progress bar fill up in real time!",
      tab: "budgets",
      buttonText: "Next: SIP Simulator 📈"
    },
    {
      title: "4. SIP Wealth Simulator 📈",
      text: "Slide the controls to visualize compounding interest on pocket savings over 5 to 20 years. Observe how small monthly changes multiply into major long-term rewards!",
      tab: "investment",
      buttonText: "Next: AI Coach 🤖"
    },
    {
      title: "5. Grounded AI Financial Coach 💬",
      text: "Have personal finance questions? Ask our AI financial guide. Try clicking one of the suggested prompts to see the coach calculate an answer directly from your live ledger data!",
      tab: "advisor",
      buttonText: "Finish & Playground! 🎉"
    }
  ];

  const handleNextTour = () => {
    const nextStep = tourStep + 1;
    if (nextStep < tourSteps.length) {
      setTab(tourSteps[nextStep].tab);
      setTourStep(nextStep);
    } else {
      setTourStep(-1);
      setTab("overview");
      if (typeof window !== "undefined" && window.innerWidth < 1024) {
        setMobileOpen(false);
      }
    }
  };

  // Speech Voice State
  const [isSpeaking, setIsSpeaking] = useState(false);
  const synthRef = typeof window !== "undefined" ? window.speechSynthesis : null;

  // Load backend statistics
  const fetchAllData = async () => {
    try {
      const [txRes, predRes, healthRes, insRes, goalsRes, budRes] = await Promise.all([
        fetch("/api/transactions"),
        fetch("/api/predictions"),
        fetch("/api/health-score"),
        fetch("/api/insights"),
        fetch("/api/goals"),
        fetch("/api/budgets")
      ]);

      if (txRes.ok) setTransactions(await txRes.json());
      if (predRes.ok) setPredictions(await predRes.json());
      if (healthRes.ok) setHealth(await healthRes.json());
      if (insRes.ok) setInsights(await insRes.json());
      if (goalsRes.ok) setSavingGoals(await goalsRes.json());
      if (budRes.ok) setBudgets(await budRes.json());
    } catch (err) {
      console.error("Failed to gather API data streams:", err);
    }
  };

  // Attempt login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: authEmail, password: authPassword }),
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
        setIsLoggedIn(true);
      } else {
        setAuthError(data.error || "Authentication login challenge failed.");
      }
    } catch {
      setAuthError("Failed to reach auth gateway.");
    }
  };

  // Register Custom account
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!authName || !authEmail) {
      return setAuthError("Name and Email are required properties.");
    }
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: authName,
          email: authEmail,
          password: authPassword,
          monthlyIncome: Number(incomeInput),
          targetSavings: Number(targetInput)
        }),
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
        setIsLoggedIn(true);
      } else {
        setAuthError(data.error || "Registration validation error.");
      }
    } catch {
      setAuthError("Auth registration server link issues.");
    }
  };

  // Quick Guest Login Bypass & Onboarding
  const handleGuestLogin = async () => {
    setAuthError(null);
    try {
      const res = await fetch("/api/auth/onboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: authName || "Zxll",
          monthlyIncome: Number(incomeInput) || 6000,
          targetSavings: Number(targetInput) || 1500,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
        setIsLoggedIn(true);
        setTourStep(0); // Trigger tour instantly!
        setTab("overview"); // Reset to Overview tab
      } else {
        setAuthError(data.error || "Failed to initialize guest onboarding sandbox.");
      }
    } catch {
      // client-side fail-safe fallback
      setUser({
        id: "user_1",
        name: authName || "Zxll",
        email: "Zxll@finova.in",
        monthlyIncome: Number(incomeInput) || 6000,
        targetSavings: Number(targetInput) || 1500,
        joinedAt: new Date().toISOString().split("T")[0],
      });
      setIsLoggedIn(true);
      setTourStep(0); // Trigger tour instantly!
      setTab("overview"); // Reset to Overview tab
    }
  };

  // Fetch metrics data on successful auth
  useEffect(() => {
    if (isLoggedIn) {
      fetchAllData();
    }
  }, [isLoggedIn]);

  // Automated sequential AI scan animation for Onboarding Step 2
  useEffect(() => {
    if (onboardStep === "analyzing") {
      setScanProgress(0);
      setScanTextIndex(0);
      
      // Determine Archetype based on setup inputs for high customized accuracy
      const allowance = Number(incomeInput) || 6000;
      const savings = Number(targetInput) || 1500;
      const targetPercent = (savings / allowance) * 100;
      
      if (targetPercent < 15) {
        setAssignedArchetype("Emotional Weekend Spender");
        setAnomalyCountDetected(3);
      } else if (targetPercent >= 33) {
        setAssignedArchetype("Disciplined Pocket Hero");
        setAnomalyCountDetected(0);
      } else if (allowance < 3000) {
        setAssignedArchetype("Slaying Thrifter");
        setAnomalyCountDetected(1);
      } else {
        setAssignedArchetype("Balanced Vibe Builder");
        setAnomalyCountDetected(1);
      }

      const progressInterval = setInterval(() => {
        setScanProgress((prev) => {
          if (prev >= 100) {
            clearInterval(progressInterval);
            // Move to DNA Reveal step automatically!
            setTimeout(() => {
              setOnboardStep("dna");
            }, 700);
            return 100;
          }
          const increment = Math.floor(Math.random() * 12) + 6;
          const nextVal = Math.min(prev + increment, 100);
          
          // Step milestones
          if (nextVal < 25) setScanTextIndex(0);
          else if (nextVal < 50) setScanTextIndex(1);
          else if (nextVal < 80) setScanTextIndex(2);
          else setScanTextIndex(3);
          
          return nextVal;
        });
      }, 200);
      
      return () => clearInterval(progressInterval);
    }
  }, [onboardStep, incomeInput, targetInput]);

  // Handle manual transactions add
  const handleAddTransaction = async (tx: {
    amount: number;
    description: string;
    date: string;
    category?: string;
    type: "income" | "expense";
  }) => {
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tx),
      });
      if (res.ok) {
        await fetchAllData(); // Refresh everything instantly!
        return true;
      }
    } catch (e) {
      console.error("Add transaction endpoint error:", e);
    }
    return false;
  };

  // Delete transaction record
  const handleDeleteTransaction = async (id: string) => {
    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await fetchAllData();
        return true;
      }
    } catch (e) {
      console.error("Delete transaction action failed:", e);
    }
    return false;
  };

  // Update specific category budget threshold
  const handleUpdateBudget = async (category: string, limit: number) => {
    try {
      const res = await fetch("/api/budgets", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, limit }),
      });
      if (res.ok) {
        await fetchAllData();
        return true;
      }
    } catch (e) {
      console.error("Budget ledger adjustment error:", e);
    }
    return false;
  };

  // Add saving goal mission
  const handleAddGoal = async (goal: {
    title: string;
    targetAmount: number;
    deadline: string;
    category: string;
  }) => {
    try {
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(goal),
      });
      if (res.ok) {
        await fetchAllData();
        return true;
      }
    } catch (e) {
      console.error("Failed to add saving goal:", e);
    }
    return false;
  };

  // Deposit funds into specific savings goal pot
  const handleDepositGoal = async (id: string, amount: number) => {
    try {
      const res = await fetch(`/api/goals/${id}/deposit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });
      if (res.ok) {
        await fetchAllData();
        return true;
      }
    } catch (e) {
      console.error("Deposit to savings goal transaction failed:", e);
    }
    return false;
  };

  // Delete saving goal
  const handleDeleteGoal = async (id: string) => {
    try {
      const res = await fetch(`/api/goals/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await fetchAllData();
        return true;
      }
    } catch (e) {
      console.error("Goal removal action crashed:", e);
    }
    return false;
  };

  // CSV Statement parallelized uploading
  const handleUploadCSV = async (rows: any[]) => {
    try {
      const res = await fetch("/api/transactions/upload-csv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csvRows: rows }),
      });
      if (res.ok) {
        const data = await res.json();
        await fetchAllData();
        return data.processedCount || 0;
      }
    } catch (e) {
      console.error("CSV list processing gateway failed:", e);
    }
    return 0;
  };

  // Chatbot conversation triggers
  const handleSendChatMessage = async (message: string) => {
    // Append client message
    const userMsg: ChatMessage = {
      id: `chat_${Date.now()}_u`,
      role: "user",
      content: message,
      timestamp: new Date().toLocaleTimeString(),
    };
    setChatHistory((prev) => [...prev, userMsg]);

    try {
      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          history: chatHistory.map((h) => ({ role: h.role, content: h.content })),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const modelMsg: ChatMessage = {
          id: `chat_${Date.now()}_m`,
          role: "model",
          content: data.response,
          timestamp: new Date().toLocaleTimeString(),
        };
        setChatHistory((prev) => [...prev, modelMsg]);
        return data.response;
      }
    } catch (e) {
      console.error("Failed to reach Chatbot proxy gateway:", e);
    }
    return "Gateway Connection error. Please check server logs.";
  };

  // Reset conversation log
  const handleClearHistory = () => {
    setChatHistory([]);
  };

  // Text-To-Speech Playback voice assistant simulation
  const triggerVoiceSpeech = async (text: string) => {
    if (!synthRef) {
      console.warn("Speech Synthesis API is not supported in this frame environment.");
      return;
    }

    if (isSpeaking) {
      synthRef.cancel();
      setIsSpeaking(false);
      return;
    }

    setIsSpeaking(true);

    // Call server synthesizer first to see if high-quality neural models are ready
    try {
      const res = await fetch("/api/voice/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (data.success && data.audio) {
        const audioSrc = `data:audio/wav;base64,${data.audio}`;
        const audio = new Audio(audioSrc);
        audio.onended = () => setIsSpeaking(false);
        await audio.play();
        return;
      }
    } catch {
      console.warn("Neural audio synthesis failed. Booting standard client-side WebSpeech synthesizer...");
    }

    // Fallback to standard integrated client voice synthesis
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.volume = 1;
    utterance.rate = 1;
    utterance.pitch = 1.05;

    // Load clear english speaking voice
    const voices = synthRef.getVoices();
    const cleanVoice = voices.find(v => v.lang.startsWith("en-US") || v.lang.startsWith("en-GB"));
    if (cleanVoice) utterance.voice = cleanVoice;

    utterance.onend = () => {
      setIsSpeaking(false);
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
    };

    synthRef.speak(utterance);
  };

  const stopVoiceSpeech = () => {
    if (synthRef) {
      synthRef.cancel();
    }
    setIsSpeaking(false);
  };

  // Quick Chat Shortcut Helper
  const handleNavigateToChat = (prompt: string) => {
    setTab("advisor");
    setTimeout(() => {
      handleSendChatMessage(prompt);
    }, 150);
  };

  if (!isLoggedIn || !user) {
    return (
      <div className="min-h-screen flex flex-col justify-between relative overflow-hidden font-sans text-neutral-800 bg-[#FAF8F5] p-4 md:p-8 select-none">
        
        {/* Soft background floating gradient orbs breathing (12% low opacity) */}
        <div className="absolute w-[400px] h-[400px] md:w-[650px] md:h-[650px] rounded-full bg-gradient-to-br from-[#D4900A]/10 via-[#C85D3A]/8 to-transparent top-[-10%] right-[-5%] filter blur-[100px] pointer-events-none animate-pulse" style={{ animationDuration: "12s" }} />
        <div className="absolute w-[350px] h-[350px] md:w-[550px] md:h-[550px] rounded-full bg-gradient-to-tr from-[#2D6A4F]/8 via-[#D4900A]/5 to-transparent bottom-[-10%] left-[-5%] filter blur-[80px] pointer-events-none" />

        {/* --- Gorgeous Orange Moving Graphics (Gharpis) --- */}
        {/* 1. Symmetrical Large glassmorphic floating orange bubbles (Left & Right) */}
        <motion.div
          animate={{
            y: [0, -25, 0],
            x: [0, 12, 0],
            rotate: [0, 120, 240, 360],
          }}
          transition={{
            duration: 14,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute top-[18%] left-[6%] w-24 h-24 md:w-36 md:h-36 rounded-[40%_60%_70%_30%_/_40%_50%_60%_50%] bg-gradient-to-br from-amber-400/20 via-[#e16e4a]/25 to-[#ff9e7d]/10 backdrop-blur-xs border border-orange-500/20 shadow-lg shadow-orange-500/10 pointer-events-none z-10 hidden sm:block"
        />

        <motion.div
          animate={{
            y: [0, 25, 0],
            x: [0, -12, 0],
            rotate: [360, 240, 120, 0],
          }}
          transition={{
            duration: 16,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1,
          }}
          className="absolute top-[18%] right-[6%] w-24 h-24 md:w-36 md:h-36 rounded-[60%_40%_30%_70%_/_50%_40%_50%_60%] bg-gradient-to-bl from-amber-400/20 via-[#e16e4a]/25 to-[#ff9e7d]/10 backdrop-blur-xs border border-orange-500/20 shadow-lg shadow-orange-500/10 pointer-events-none z-10 hidden sm:block"
        />

        {/* 2. Symmetrical Floating glowing orange-rings with inner orbs (Left & Right) */}
        <motion.div
          animate={{
            y: [0, 30, 0],
            x: [0, 15, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 11,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2.5,
          }}
          className="absolute bottom-[25%] left-[8%] w-20 h-20 md:w-32 md:h-32 rounded-full border-2 border-dashed border-[#e16e4a]/30 flex items-center justify-center pointer-events-none z-10 hidden sm:flex"
        >
          <motion.div
            animate={{ scale: [0.95, 1.05, 0.95] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            className="w-10 h-10 md:w-16 md:h-16 rounded-full bg-gradient-to-bl from-amber-400 to-[#e16e4a] shadow-xl shadow-orange-500/25 opacity-60 flex items-center justify-center"
          >
            <span className="text-white text-[11px] font-extrabold font-mono">₹</span>
          </motion.div>
        </motion.div>

        <motion.div
          animate={{
            y: [0, 30, 0],
            x: [0, -15, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 11,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.5,
          }}
          className="absolute bottom-[25%] right-[8%] w-20 h-20 md:w-32 md:h-32 rounded-full border-2 border-dashed border-[#e16e4a]/30 flex items-center justify-center pointer-events-none z-10 hidden sm:flex"
        >
          <motion.div
            animate={{ scale: [0.95, 1.05, 0.95] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            className="w-10 h-10 md:w-16 md:h-16 rounded-full bg-gradient-to-tr from-[#e16e4a] to-amber-400 shadow-xl shadow-orange-500/25 opacity-60 flex items-center justify-center"
          >
            <span className="text-white text-[11px] font-extrabold font-mono">₹</span>
          </motion.div>
        </motion.div>

        {/* 3. Symmetrical Small flying orange sparks/particles */}
        <motion.div
          animate={{
            y: [0, -20, 0],
            opacity: [0.3, 0.9, 0.3],
            scale: [0.9, 1.2, 0.9],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.5,
          }}
          className="absolute top-[22%] left-[22%] pointer-events-none z-10"
        >
          <div className="w-4 h-4 bg-gradient-to-tr from-[#e16e4a] to-yellow-500 rounded-full blur-[1px] shadow-lg shadow-orange-500/40" />
        </motion.div>

        <motion.div
          animate={{
            y: [0, -20, 0],
            opacity: [0.3, 0.9, 0.3],
            scale: [0.9, 1.2, 0.9],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1.5,
          }}
          className="absolute top-[22%] right-[22%] pointer-events-none z-10"
        >
          <div className="w-4 h-4 bg-gradient-to-tr from-amber-500 to-[#e16e4a] rounded-full blur-[1px] shadow-lg shadow-orange-500/40" />
        </motion.div>

        <motion.div
          animate={{
            y: [0, 18, 0],
            opacity: [0.3, 0.8, 0.3],
            scale: [1.1, 0.8, 1.1],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2.5,
          }}
          className="absolute bottom-[45%] left-[25%] pointer-events-none z-10"
        >
          <div className="w-3.5 h-3.5 bg-gradient-to-tr from-[#e16e4a] to-yellow-500 rounded-full blur-[1px] shadow-lg shadow-amber-500/40" />
        </motion.div>

        <motion.div
          animate={{
            y: [0, 18, 0],
            opacity: [0.3, 0.8, 0.3],
            scale: [1.1, 0.8, 1.1],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 3.5,
          }}
          className="absolute bottom-[45%] right-[25%] pointer-events-none z-10"
        >
          <div className="w-3.5 h-3.5 bg-gradient-to-tr from-yellow-500 to-[#e16e4a] rounded-full blur-[1px] shadow-lg shadow-amber-500/40" />
        </motion.div>

        {/* 4. Symmetrical Elegant rising abstract bar/chart segments (Left & Right) */}
        <motion.div
          animate={{
            height: ["70px", "120px", "70px"],
            y: [0, -8, 0],
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute bottom-[10%] left-[12%] w-3.5 bg-gradient-to-t from-[#e16e4a]/10 to-[#e16e4a]/35 rounded-full blur-[1px] pointer-events-none z-10 hidden md:block"
        />
        <motion.div
          animate={{
            height: ["100px", "160px", "100px"],
            y: [0, -12, 0],
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1,
          }}
          className="absolute bottom-[10%] left-[13.5%] w-3.5 bg-gradient-to-t from-amber-500/10 to-amber-500/35 rounded-full blur-[1px] pointer-events-none z-10 hidden md:block"
        />

        <motion.div
          animate={{
            height: ["100px", "160px", "100px"],
            y: [0, -12, 0],
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.5,
          }}
          className="absolute bottom-[10%] right-[13.5%] w-3.5 bg-gradient-to-t from-amber-500/10 to-amber-500/35 rounded-full blur-[1px] pointer-events-none z-10 hidden md:block"
        />
        <motion.div
          animate={{
            height: ["70px", "120px", "70px"],
            y: [0, -8, 0],
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1.5,
          }}
          className="absolute bottom-[10%] right-[12%] w-3.5 bg-gradient-to-t from-[#e16e4a]/10 to-[#e16e4a]/35 rounded-full blur-[1px] pointer-events-none z-10 hidden md:block"
        />

        {/* Global Transparent Navigation bar */}
        <header className="max-w-7xl w-full mx-auto py-5 flex items-center justify-between z-30 px-4">
          <div className="flex items-center gap-2.5">
            <img 
              src="/assets/aistudio/image_92d1a0da.png" 
              alt="ZXLL Dollar Heart Logo" 
              className="w-8 h-8 object-contain drop-shadow-md" 
            />
            <span className="text-xl font-bold tracking-widest text-[#1A1A18] font-serif uppercase">
              ZXLL<span className="text-[#D4900A]">.</span>
            </span>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={handleGuestLogin}
              className="text-[11px] font-bold tracking-widest px-6 py-3 rounded-full bg-neutral-900 text-white hover:bg-[#2D6A4F] transition-all duration-300 shadow-md cursor-pointer uppercase font-mono flex items-center gap-2"
            >
              <span>Start Interactive Demo</span>
              <span className="text-amber-400">→</span>
            </button>
          </div>
        </header>

        {/* Dynamic Wizard Switching Router Area with Framer Motion transitions */}
        <main className="flex-1 flex items-center justify-center py-6 md:py-12 z-20 w-full max-w-7xl mx-auto px-4">
          <AnimatePresence mode="wait">
            
            {/* SCREEN 1 — THE LANDING PAGE */}
            {onboardStep === "landing" && (
              <motion.div
                key="landing"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.55, ease: "easeOut" }}
                className="w-full flex flex-col items-center text-center space-y-12 max-w-4xl"
              >
                {/* Hero Headlines */}
                <div className="space-y-4">
                  <h1 className="text-4xl md:text-7xl font-light tracking-tight text-[#1A1A18] font-serif leading-none lowercase">
                    know your money. <br />
                    <span className="font-semibold text-[#2D6A4F] italic">change your life.</span>
                  </h1>
                  <p className="text-sm md:text-lg text-[#6B6B65] max-w-2xl mx-auto font-sans leading-relaxed">
                    A behavioral finance AI built for teenagers & youngsters. We analyze your pocket money, identify spending personalities, predict cash risks, and coach you to financial wellness.
                  </p>
                </div>

                {/* Single Get a Demo CTA */}
                <div className="flex flex-col items-center justify-center gap-4 w-full max-w-md px-4">
                  <button
                    onClick={handleGuestLogin}
                    className="w-full px-10 py-5 bg-[#2D6A4F] text-white hover:bg-[#1f4a36] font-extrabold text-sm tracking-widest rounded-full transition-all duration-300 flex items-center justify-center gap-3 shadow-xl hover:translate-y-[-2px] uppercase font-mono cursor-pointer active:translate-y-0"
                  >
                    <span>Start Interactive Walkthrough</span>
                    <span className="text-amber-400">→</span>
                  </button>
                  <p className="text-[10px] font-mono uppercase text-[#7a605c] tracking-widest text-center mt-1">
                    Guided step-by-step walkthrough of all features
                  </p>
                </div>

                {/* Dashboard Preview Mockup Section */}
                <div className="relative w-full max-w-3xl mt-8 pt-8">
                  <div className="absolute inset-0 bg-gradient-to-t from-[#FAF8F5] via-transparent to-transparent z-10 bottom-0 pointer-events-none" />
                  <div className="glass-light p-6 rounded-[2.5rem] border border-[#E8E4DC] shadow-2xl flex flex-col space-y-6 select-none opacity-80 scale-95 origin-bottom transition duration-500 hover:scale-[0.97] hover:opacity-100">
                    <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                        <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                        <span className="text-[10px] font-mono text-neutral-400 ml-2">preview://finova_dashboard_preview</span>
                      </div>
                      <span className="text-[10px] font-mono bg-[#2D6A4F]/10 text-[#2D6A4F] px-2 py-0.5 rounded-full font-bold">ACTIVE WORKFLOW</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-[#FAF8F5] p-4 rounded-2xl border border-[#E8E4DC]/60 text-left">
                        <span className="text-[9px] font-mono uppercase text-neutral-400">ALLOWANCE ALLOWED</span>
                        <div className="text-xl font-bold font-mono text-neutral-800">₹6,000</div>
                        <p className="text-[9px] text-[#2D6A4F] font-semibold mt-0.5">Slaying normal budget</p>
                      </div>
                      <div className="bg-[#FAF8F5] p-4 rounded-2xl border border-[#E8E4DC]/60 text-left">
                        <span className="text-[9px] font-mono uppercase text-neutral-400">HEALTH SCORE</span>
                        <div className="text-xl font-bold font-mono text-[#D4900A]">81 / 100</div>
                        <p className="text-[9px] text-neutral-400 font-semibold mt-0.5">Consistent saver vibes</p>
                      </div>
                      <div className="bg-[#FAF8F5] p-4 rounded-2xl border border-[#E8E4DC]/60 text-left">
                        <span className="text-[9px] font-mono uppercase text-neutral-400 font-bold text-[#C85D3A]">ANOMALIES DETECTED</span>
                        <div className="text-xl font-bold font-mono text-[#C85D3A]">2 Outliers</div>
                        <p className="text-[9px] text-[#C85D3A] font-semibold mt-0.5">Late-night cafe surges</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Multi-column features widget */}
                <div id="features" className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-left pt-12 border-t border-neutral-200">
                  <div className="space-y-2">
                    <div className="w-8 h-8 rounded-xl bg-[#D4900A]/10 text-[#D4900A] flex items-center justify-center font-bold">1</div>
                    <h3 className="text-sm font-bold text-[#1A1A18] font-mono uppercase">1. Analyze Patterns</h3>
                    <p className="text-xs text-[#6B6B65] leading-relaxed">
                      Determines why you spend. Detects whether late-night impulses or weekend vibes lead to anomalies.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="w-8 h-8 rounded-xl bg-[#2D6A4F]/10 text-[#2D6A4F] flex items-center justify-center font-bold">2</div>
                    <h3 className="text-sm font-bold text-[#1A1A18] font-mono uppercase">2. Predict Risks</h3>
                    <p className="text-xs text-[#6B6B65] leading-relaxed">
                      Deep calculations predict next month's pocket cash limits and flag high risk days before they damage savings.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="w-8 h-8 rounded-xl bg-neutral-900/10 text-neutral-800 flex items-center justify-center font-bold">3</div>
                    <h3 className="text-sm font-bold text-[#1A1A18] font-mono uppercase">3. Smart AI Coach</h3>
                    <p className="text-xs text-[#6B6B65] leading-relaxed">
                      Grounds conversations in real ledger statements to calculate if you can afford that laptop or sneakers. No generic talk.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* SCREEN 2 — STEP 1: DATA INPUT & SETUP */}
            {onboardStep === "setup" && (
              <motion.div
                key="setup"
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                transition={{ duration: 0.4 }}
                className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch"
              >
                {/* Onboarding form card */}
                <div className="glass-light p-8 md:p-10 rounded-[2.5rem] bg-white border border-[#E8E4DC] shadow-xl flex flex-col justify-between min-h-[500px]">
                  <div>
                    <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
                      <span className="text-xs font-mono text-[#D4900A] font-bold lowercase tracking-wider">finova_onboarding_</span>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setShowOnboardGuide(true)}
                          className="text-[10px] uppercase tracking-wider text-[#e16e4a] bg-[#e16e4a]/10 hover:bg-[#e16e4a]/20 px-3.5 py-1.5 rounded-full font-bold flex items-center gap-1.5 transition-all duration-300 cursor-pointer border border-[#e16e4a]/20"
                        >
                          <BrainCircuit size={11} className="text-[#e16e4a]" />
                          Walkthrough Guide
                        </button>
                        <button
                          onClick={() => setOnboardStep("landing")}
                          className="text-[10px] uppercase tracking-wider text-neutral-400 font-bold hover:text-neutral-600 transition"
                        >
                          ← Back
                        </button>
                      </div>
                    </div>

                    <div className="space-y-4 my-6">
                      <h2 className="text-3xl font-light tracking-tight text-[#1A1A18] font-serif lowercase">
                        profile your allowance
                      </h2>
                      <p className="text-[11.5px] text-[#6B6B65] leading-relaxed">
                        Input your parameters below so the Finova neural model can customize limits, category distributions, and compound metrics for your youngster dashboard.
                      </p>

                      {authError && (
                        <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-800 text-xs font-medium">
                          {authError}
                        </div>
                      )}

                      <form onSubmit={(e) => {
                        e.preventDefault();
                        if (!authName || !incomeInput || !targetInput) {
                          setAuthError("Please fill in your name, allowance and target specs.");
                          return;
                        }
                        setOnboardStep("analyzing");
                      }} className="space-y-4 pt-2">
                        <div className="space-y-1">
                          <label className="text-[9.5px] font-mono uppercase text-[#6B6B65] block font-bold">Your Companion Name</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Zxll"
                            value={authName}
                            onChange={(e) => setAuthName(e.target.value)}
                            className="w-full text-xs placeholder-neutral-405"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9.5px] font-mono uppercase text-[#6B6B65] block font-bold">Email Identification</label>
                          <input
                            type="email"
                            required
                            placeholder="e.g. Zxll@finova.in"
                            value={authEmail}
                            onChange={(e) => setAuthEmail(e.target.value)}
                            className="w-full text-xs"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[9.5px] font-mono uppercase text-[#6B6B65] block font-bold">Monthly Pocket Allowance (₹)</label>
                            <input
                              type="number"
                              required
                              min="100"
                              max="100000"
                              placeholder="₹ allowance (e.g. 6000)"
                              value={incomeInput}
                              onChange={(e) => setIncomeInput(e.target.value)}
                              className="w-full text-xs"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9.5px] font-mono uppercase text-[#6B6B65] block font-bold">Monthly Savings Goal (₹)</label>
                            <input
                              type="number"
                              required
                              min="0"
                              max="50000"
                              placeholder="₹ goal target (e.g. 1500)"
                              value={targetInput}
                              onChange={(e) => setTargetInput(e.target.value)}
                              className="w-full text-xs"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9.5px] font-mono uppercase text-[#6B6B65] block font-bold">Set Access Passport Code</label>
                          <input
                            type="password"
                            required
                            placeholder="Create custom security keys or use standard"
                            value={authPassword}
                            onChange={(e) => setAuthPassword(e.target.value)}
                            className="w-full text-xs"
                          />
                        </div>

                        <div className="space-y-2 mt-6">
                          <button
                            type="submit"
                            className="w-full py-3.5 bg-neutral-900 text-white hover:bg-[#2D6A4F] text-xs font-bold tracking-wider rounded-full transition-all duration-300 flex items-center justify-center gap-4 shadow-lg cursor-pointer uppercase font-mono"
                          >
                            build my custom sandbox
                            <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-white">↦</div>
                          </button>
                          
                          <button
                            type="button"
                            onClick={handleGuestLogin}
                            className="w-full py-3 bg-[#2D6A4F]/10 text-[#2D6A4F] hover:bg-[#2D6A4F]/20 text-xs font-bold tracking-wider rounded-full transition-all duration-300 flex items-center justify-center gap-2 border border-[#2D6A4F]/20 cursor-pointer uppercase font-mono"
                          >
                            ⚡ Skip to Live Dashboard
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                  
                  <span className="text-[10px] text-neutral-400 font-mono text-center">
                    SSL 256-Bit Encrypted Client-Side Connection Layer.
                  </span>
                </div>

                {/* Right Column: Statement Simulator & Hype Banner */}
                <div className="glass-light p-8 md:p-10 rounded-[2.5rem] bg-white border border-[#E8E4DC] shadow-xl flex flex-col justify-between min-h-[500px]">
                  <div>
                    <h3 className="text-xl font-serif text-[#1A1A18] lowercase tracking-tight border-b border-neutral-100 pb-3">
                      simulates statement upload
                    </h3>
                    <p className="text-xs text-[#6B6B65] leading-relaxed my-4">
                      Drag and drop your real/mock bank CSV, or push the simulation button below to instantly populate 20+ teenage transaction lines representing real-world entertainment, cafes, transit, and online subscriptions.
                    </p>

                    {/* Animated Drag Drop Zone */}
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragging(false);
                        setUploadedFileName("Custom_Parsed_Teens_Report.csv");
                      }}
                      onClick={() => {
                        setUploadedFileName("Parsed_Teens_Pocket_Report.csv");
                      }}
                      className={`border-2 border-dashed rounded-[1.8rem] p-8 text-center cursor-pointer transition-all duration-300 ${
                        isDragging 
                          ? "border-[#2D6A4F] bg-[#2D6A4F]/5"
                          : uploadedFileName 
                            ? "border-emerald-500 bg-emerald-50/20"
                            : "border-neutral-200 hover:border-[#D4900A] bg-neutral-50"
                      }`}
                    >
                      <div className="flex flex-col items-center space-y-3">
                        <Upload className={`w-8 h-8 ${uploadedFileName ? 'text-[#2D6A4F]' : 'text-neutral-400'}`} />
                        {uploadedFileName ? (
                          <div className="space-y-1">
                            <span className="text-xs font-bold text-[#2D6A4F] block truncate text-center max-w-[220px]">{uploadedFileName}</span>
                            <span className="text-[10px] font-mono text-green-700 bg-green-100/60 px-2.5 py-0.5 rounded-full inline-block">
                              24 transactions loaded!
                            </span>
                          </div>
                        ) : (
                          <div>
                            <span className="text-xs font-bold text-neutral-700 block">Click or Drag statement file here</span>
                            <span className="text-[10px] text-neutral-400 block mt-1">Accepts standard CSV statement formatting</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#D4900A]/5 p-5 rounded-[1.5rem] border border-[#D4900A]/20 space-y-2 mt-4">
                    <div className="flex items-center gap-2 text-[#D4900A]">
                      <BrainCircuit size={16} />
                      <span className="text-xs font-bold uppercase font-mono tracking-wider">AI Automated Prediction</span>
                    </div>
                    <p className="text-[11px] text-[#6B6B65] leading-relaxed">
                      Finova's on-context analyzer uses NLP to auto-categorize merchants and isolate emotional spending surges across late-night or weekend hours.
                    </p>
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t border-neutral-100">
                    <span className="text-[9px] font-mono uppercase text-neutral-400 block">Companion Model: v3.5-Vibe</span>
                    <span className="text-[10.5px] font-bold text-neutral-800">Zxll@finova.co</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* SCREEN 2 — STEP 2: SCROLL-REVEAL AI LOADING PROCESSING */}
            {onboardStep === "analyzing" && (
              <motion.div
                key="analyzing"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="w-full max-w-lg glass-light p-10 rounded-[3rem] border border-[#E8E4DC] shadow-2xl relative text-center flex flex-col items-center justify-center space-y-8 overflow-hidden min-h-[450px]"
              >
                {/* Large animated progress spinner */}
                <div className="relative w-40 h-40 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="80"
                      cy="80"
                      r="65"
                      className="stroke-neutral-100"
                      strokeWidth="8"
                      fill="transparent"
                    />
                    <circle
                      cx="80"
                      cy="80"
                      r="65"
                      className="stroke-[#2D6A4F] transition-all duration-200"
                      strokeWidth="8"
                      fill="transparent"
                      strokeDasharray={408.4}
                      strokeDashoffset={408.4 - (408.4 * scanProgress) / 100}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-3xl font-black font-mono text-[#1A1A18] tracking-tight">{scanProgress}%</span>
                    <span className="text-[9px] font-bold font-mono tracking-wider text-neutral-400 uppercase">PROCESSED</span>
                  </div>
                </div>

                {/* Loading sequential text indicator */}
                <div className="space-y-4 w-full">
                  <h3 className="text-xl font-serif text-[#1A1A18] lowercase tracking-tight">Finova is training...</h3>
                  
                  <div className="space-y-2 max-w-xs mx-auto text-left py-2">
                    <div className="flex items-center gap-3 text-xs">
                      {scanTextIndex >= 0 ? (
                        <CheckCircle2 size={15} className={scanProgress >= 25 ? 'text-[#2D6A4F]' : 'text-amber-500 animate-pulse'} />
                      ) : (
                        <div className="w-3.5 h-3.5 rounded-full border border-neutral-300" />
                      )}
                      <span className={scanProgress >= 25 ? 'text-neutral-500 line-through' : 'text-neutral-800 font-medium'}>
                        Scanning transaction lines...
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      {scanProgress >= 25 ? (
                        <CheckCircle2 size={15} className={scanProgress >= 50 ? 'text-[#2D6A4F]' : 'text-amber-500 animate-pulse'} />
                      ) : (
                        <div className="w-3.5 h-3.5 rounded-full border border-neutral-200" />
                      )}
                      <span className={scanProgress >= 50 ? 'text-neutral-500 line-through' : scanProgress >= 25 ? 'text-neutral-800 font-medium' : 'text-neutral-400'}>
                        Identifying youngster micro-merchants...
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      {scanProgress >= 50 ? (
                        <CheckCircle2 size={15} className={scanProgress >= 80 ? 'text-[#2D6A4F]' : 'text-amber-500 animate-pulse'} />
                      ) : (
                        <div className="w-3.5 h-3.5 rounded-full border border-neutral-200" />
                      )}
                      <span className={scanProgress >= 80 ? 'text-neutral-500 line-through' : scanProgress >= 50 ? 'text-neutral-800 font-medium' : 'text-neutral-400'}>
                        Detecting weekend anomalies...
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      {scanProgress >= 80 ? (
                        <CheckCircle2 size={15} className={scanProgress === 100 ? 'text-[#2D6A4F]' : 'text-amber-500 animate-pulse'} />
                      ) : (
                        <div className="w-3.5 h-3.5 rounded-full border border-neutral-200" />
                      )}
                      <span className={scanProgress === 100 ? 'text-[#2D6A4F] font-bold' : scanProgress >= 80 ? 'text-neutral-800 font-medium animate-pulse' : 'text-neutral-400'}>
                        Building your financial DNA profile...
                      </span>
                    </div>
                  </div>
                </div>

                {/* Subtle detail credits */}
                <span className="text-[10px] font-mono text-neutral-400">
                  analyzing time series model inputs in memory
                </span>
              </motion.div>
            )}

            {/* SCREEN 2 — STEP 3: FINANCIAL DNA REVEAL PARADIGM */}
            {onboardStep === "dna" && (
              <motion.div
                key="dna"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-2xl glass-light p-8 md:p-10 rounded-[3rem] border border-[#E8E4DC] shadow-2xl relative text-center space-y-8"
              >
                {/* Celebration header */}
                <div className="space-y-2">
                  <span className="px-3.5 py-1 bg-[#2D6A4F]/10 border border-[#2D6A4F]/20 text-[#2D6A4F] rounded-full text-[10px] font-extrabold uppercase font-mono tracking-wider">
                    DNA SYNCHRONIZED SUCCESSFULLY
                  </span>
                  <h2 className="text-3xl md:text-4xl font-light font-serif leading-tight text-neutral-900 lowercase">
                    your financial dna signature
                  </h2>
                </div>

                {/* Slaying Personality Badge */}
                <div className="bg-gradient-to-r from-[#D4900A]/5 to-[#C85D3A]/5 p-6 rounded-[2rem] border border-[#D4900A]/20 flex flex-col md:flex-row items-center gap-5 text-left">
                  <div className="w-14 h-14 rounded-2xl bg-[#D4900A]/15 text-[#D4900A] flex items-center justify-center shrink-0">
                    <BrainCircuit size={28} className="stroke-[1.8]" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase bg-[#D4900A] text-white px-2.5 py-0.5 rounded-full font-bold">
                      {assignedArchetype}
                    </span>
                    <p className="text-xs text-[#523535] leading-relaxed mt-2">
                      {assignedArchetype === "Emotional Weekend Spender" && (
                        "Our model detected recursive Saturday night transactions across cafes, multiplayer shopping and streaming share. You prioritize instant gratification, letting savings fall slightly in favor of peer experiences."
                      )}
                      {assignedArchetype === "Disciplined Pocket Hero" && (
                        "Spectacular resilience! Your targets are tight and your expense checks are pristine. You lowkey save over 35% of total inflow allowance, setting up massive future security."
                      )}
                      {assignedArchetype === "Slaying Thrifter" && (
                        "Efficient allocator. You work tightly with modest pocket allowance, identifying small deals, utilizing thrift vouchers, and maximizing value consistency without overpaying."
                      )}
                      {assignedArchetype === "Balanced Vibe Builder" && (
                        "Super healthy mix! You allocate steady investments to skills and savings while keeping plenty of pocket cash for weekly cravings. A balanced builder path."
                      )}
                    </p>
                  </div>
                </div>

                {/* Custom Elegant Donut Chart */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center py-2">
                  
                  {/* Native SVG Donut */}
                  <div className="flex justify-center relative">
                    <svg width="200" height="200" className="transform -rotate-90">
                      <circle cx="100" cy="100" r="75" fill="none" stroke="#f5f5f5" strokeWidth="24" />
                      
                      {/* Food Slice: 28% */}
                      <circle
                        cx="100"
                        cy="100"
                        r="75"
                        fill="none"
                        stroke="#e16e4a"
                        strokeWidth="24"
                        strokeDasharray="471.2"
                        strokeDashoffset="339.3" // (471.2 * 0.72)
                        strokeLinecap="round"
                      />
                      {/* Entertainment Slice: 24% */}
                      <circle
                        cx="100"
                        cy="100"
                        r="75"
                        fill="none"
                        stroke="#e28743"
                        strokeWidth="24"
                        strokeDasharray="471.2"
                        strokeDashoffset="410.0"
                        transform="rotate(100.8, 100, 100)"
                        strokeLinecap="round"
                      />
                      {/* Travel Slice: 19% */}
                      <circle
                        cx="100"
                        cy="100"
                        r="75"
                        fill="none"
                        stroke="#f39e76"
                        strokeWidth="24"
                        strokeDasharray="471.2"
                        strokeDashoffset="420.0"
                        transform="rotate(187.2, 100, 100)"
                        strokeLinecap="round"
                      />
                      {/* Savings Goal Slice: 18% */}
                      <circle
                        cx="100"
                        cy="100"
                        r="75"
                        fill="none"
                        stroke="#2D6A4F"
                        strokeWidth="24"
                        strokeDasharray="471.2"
                        strokeDashoffset="415.0"
                        transform="rotate(255.6, 100, 100)"
                        strokeLinecap="round"
                      />
                    </svg>
                    
                    <div className="absolute inset-0 flex flex-col justify-center items-center">
                      <span className="text-[10px] font-mono uppercase text-neutral-400">Total Allowance</span>
                      <span className="text-xl font-bold font-mono text-neutral-800">₹{incomeInput || "6,000"}</span>
                    </div>
                  </div>

                  {/* Labels Section */}
                  <div className="space-y-4 text-left">
                    <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-400">Initial Estimated Breakdown</h3>
                    
                    <div className="grid grid-cols-1 gap-2.5">
                      <div className="flex items-center justify-between text-xs border-b border-neutral-100 pb-1.5">
                        <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[#e16e4a]" /> Food & Dining</span>
                        <span className="font-bold font-mono">28% (₹{Math.round(Number(incomeInput) * 0.28)})</span>
                      </div>
                      <div className="flex items-center justify-between text-xs border-b border-neutral-100 pb-1.5">
                        <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[#f39e76]" /> Travel & Transit</span>
                        <span className="font-bold font-mono">19% (₹{Math.round(Number(incomeInput) * 0.19)})</span>
                      </div>
                      <div className="flex items-center justify-between text-xs border-b border-neutral-100 pb-1.5">
                        <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[#e28743]" /> Entertainment</span>
                        <span className="font-bold font-mono">24% (₹{Math.round(Number(incomeInput) * 0.24)})</span>
                      </div>
                      <div className="flex items-center justify-between text-xs border-b border-neutral-100 pb-1.5">
                        <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[#2D6A4F]" /> Target Savings</span>
                        <span className="font-bold font-mono">18% (₹{Math.round(Number(incomeInput) * 0.18)})</span>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Ultimate Unlock action */}
                <button
                  onClick={async () => {
                    setOnboardStep("landing");
                    setTourStep(0); // Trigger guided tour immediately upon landing in the main dashboard
                    // Triggers the registration flow
                    try {
                      const res = await fetch("/api/auth/onboard", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          name: authName || "Zxll",
                          monthlyIncome: Number(incomeInput) || 6000,
                          targetSavings: Number(targetInput) || 1500,
                        }),
                      });
                      const data = await res.json();
                      if (data.success) {
                        setUser(data.user);
                        setIsLoggedIn(true);
                      } else {
                        handleGuestLogin();
                      }
                    } catch {
                      handleGuestLogin();
                    }
                  }}
                  className="w-full py-4 bg-[#2D6A4F] hover:bg-neutral-900 border border-transparent text-white font-extrabold text-xs tracking-widest rounded-full transition-all duration-300 flex items-center justify-center gap-4 shadow-xl hover:shadow-2xl cursor-pointer uppercase font-mono"
                >
                  View Full Dashboard →
                </button>

              </motion.div>
            )}

          </AnimatePresence>
        </main>

        {/* Global Footer info */}
        <footer className="py-4 text-center text-[10.5px] text-[#6B6B65] z-10 font-mono tracking-wider lowercase">
          <p>© 2026 finova. ai financial systems intelligence layer • absolute security standard</p>
        </footer>

        {/* Interactive Guided Walkthrough / Instructions in Glass Theme */}
        {showOnboardGuide && (
          <div className="fixed inset-0 bg-[#1c1311]/45 backdrop-blur-xl z-50 flex items-center justify-center p-4">
            <div className="frosted-glass-premium rounded-[2.2rem] max-w-xl w-full overflow-hidden flex flex-col relative animate-fade-in text-[#3f2e2e] shadow-2xl">
              {/* Header / Banner Progress */}
              <div className="bg-white/20 backdrop-blur-md px-6 py-5 border-b border-white/20 flex items-center justify-between">
                <span className="text-[10.5px] font-mono tracking-widest font-extrabold text-[#e16e4a] uppercase flex items-center gap-2">
                  <BrainCircuit size={14} className="text-[#e16e4a]" />
                  interactive sandbox companion guide
                </span>
                <button
                  onClick={() => {
                    setShowOnboardGuide(false);
                    setTab("overview");
                    if (typeof window !== "undefined" && window.innerWidth < 1024) {
                      setMobileOpen(false);
                    }
                  }}
                  className="text-[#7a605c] hover:text-[#e16e4a] transition text-[11px] font-mono cursor-pointer bg-white/45 hover:bg-white/75 px-3 py-1 rounded-full border border-white/40"
                >
                  ✕ Skip
                </button>
              </div>

              {/* Step Navigation Stepper with Connected Lines */}
              <div className="px-6 py-4.5 bg-white/25 backdrop-blur-xs border-b border-white/25 flex items-center justify-between gap-1 select-none">
                {[
                  { id: "overview", label: "Overview", icon: "🌟" },
                  { id: "profile", label: "Profile Setup", icon: "✍️" },
                  { id: "csv", label: "Ledger", icon: "📂" },
                  { id: "features", label: "Playground", icon: "⚡" }
                ].map((stepItem, index, arr) => {
                  const isCurrent = guideActiveTab === stepItem.id;
                  const stepSequence = ["overview", "profile", "csv", "features"];
                  const currentIndex = stepSequence.indexOf(guideActiveTab);
                  const isCompleted = stepSequence.indexOf(stepItem.id) < currentIndex;

                  return (
                    <React.Fragment key={stepItem.id}>
                      <button
                        onClick={() => setGuideActiveTab(stepItem.id as any)}
                        className="flex flex-col items-center gap-1 cursor-pointer group focus:outline-none"
                      >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-mono font-bold transition-all duration-300 ${
                          isCurrent 
                            ? "bg-[#e16e4a] text-white shadow-[0_0_15px_rgba(225,110,74,0.4)] border border-[#e16e4a]"
                            : isCompleted
                              ? "bg-[#2D6A4F] text-white border border-[#2D6A4F]"
                              : "bg-[#ede0d4] text-[#7a605c] border border-[#ddb892]/40 group-hover:bg-[#e6ccb2]"
                        }`}>
                          {isCompleted ? "✓" : stepItem.icon}
                        </div>
                        <span className={`text-[9.5px] font-mono font-bold tracking-wider uppercase transition-colors duration-300 ${
                          isCurrent ? "text-[#e16e4a]" : isCompleted ? "text-[#2D6A4F]" : "text-[#7a605c]"
                        }`}>
                          {stepItem.label}
                        </span>
                      </button>
                      {index < arr.length - 1 && (
                        <div className="flex-1 h-0.5 bg-[#ede0d4] relative mx-1">
                          <div className="absolute inset-y-0 left-0 bg-[#e16e4a] transition-all duration-500" style={{
                            width: currentIndex > index ? "100%" : currentIndex === index ? "50%" : "0%"
                          }} />
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>

              {/* Guide Contents */}
              <div className="p-6 md:p-8 space-y-5 max-h-[420px] overflow-y-auto">
                {guideActiveTab === "overview" && (
                  <div className="space-y-4 animate-fade-in">
                    <div className="space-y-2">
                      <h3 className="text-xl md:text-2xl font-light font-serif tracking-tight text-[#1c1311] lowercase">
                        welcome to the <strong className="font-semibold text-[#e16e4a]">finova sandboxed engine</strong>
                      </h3>
                      <p className="text-xs text-[#5c4033] leading-relaxed font-sans font-medium">
                        Hey bestie! Finova is an intelligent financial companion engineered specifically to bridge the gap between young adults' microtransaction habits (late-night cafes, streaming services, impulsive weekends) and real financial independence.
                      </p>
                    </div>

                    <div className="p-4 bg-[#e16e4a]/5 border border-[#e16e4a]/15 rounded-2xl space-y-1.5 shadow-sm">
                      <span className="text-[10.5px] font-mono text-[#e16e4a] uppercase font-bold tracking-wider block">🛠️ High-Fidelity Simulator Playground</span>
                      <p className="text-[11px] text-[#5c4033] leading-relaxed font-sans font-medium">
                        This is a fully self-contained sandboxed demo. <strong>There's no need to connect actual credit cards, private bank feeds, or pay for third-party API keys.</strong> Everything runs with extreme reliability right inside your browser!
                      </p>
                    </div>

                    <p className="text-[11px] text-[#7a605c] leading-relaxed font-sans font-medium">
                      All systems—including the Financial Health scoring matrix, automated weekend spending anomaly audits, and natural-language transaction categorizers—are active, pre-loaded with synthetic youngster statements, and ready for you to experiment!
                    </p>
                  </div>
                )}

                {guideActiveTab === "profile" && (
                  <div className="space-y-4 animate-fade-in">
                    <div className="space-y-2">
                      <h3 className="text-xl md:text-2xl font-light font-serif tracking-tight text-[#1c1311] lowercase">
                        step 1: set your pocket allowance parameters
                      </h3>
                      <p className="text-xs text-[#5c4033] leading-relaxed font-sans font-medium">
                        Personalizing your pocket boundaries trains the Finova local analytical core to establish spending ceilings and generate warning milestones:
                      </p>
                    </div>

                    <div className="space-y-3 pt-1">
                      <div className="flex gap-3 bg-white/45 p-3 rounded-xl border border-[#ddb892]/20 shadow-xs">
                        <span className="text-xs font-mono font-bold text-[#e16e4a] bg-[#e16e4a]/10 border border-[#e16e4a]/20 w-6.5 h-6.5 rounded-full flex items-center justify-center shrink-0">A</span>
                        <div className="space-y-0.5">
                          <strong className="text-xs text-[#1c1311] block">Companion Profile Name:</strong>
                          <p className="text-[11px] text-[#7a605c] leading-normal font-sans font-medium">
                            Set your name (e.g., <em>Zxll</em> or your name). The entire environment, dashboard greetings, and the grounded AI Coach will instantly address you directly!
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-3 bg-white/45 p-3 rounded-xl border border-[#ddb892]/20 shadow-xs">
                        <span className="text-xs font-mono font-bold text-[#e16e4a] bg-[#e16e4a]/10 border border-[#e16e4a]/20 w-6.5 h-6.5 rounded-full flex items-center justify-center shrink-0">B</span>
                        <div className="space-y-0.5">
                          <strong className="text-xs text-[#1c1311] block">Monthly Pocket Allowance (₹):</strong>
                          <p className="text-[11px] text-[#7a605c] leading-normal font-sans font-medium">
                            Enter your monthly budget cap (e.g., <em>₹6,000</em>). This forms the baseline to calculate your daily safe-to-spend targets.
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-3 bg-white/45 p-3 rounded-xl border border-[#ddb892]/20 shadow-xs">
                        <span className="text-xs font-mono font-bold text-[#e16e4a] bg-[#e16e4a]/10 border border-[#e16e4a]/20 w-6.5 h-6.5 rounded-full flex items-center justify-center shrink-0">C</span>
                        <div className="space-y-0.5">
                          <strong className="text-xs text-[#1c1311] block">Savings Goal Target (₹):</strong>
                          <p className="text-[11px] text-[#7a605c] leading-normal font-sans font-medium">
                            Set your target goal (e.g., <em>₹1,500</em>). Setting this higher automatically tightens alert rings on discretionary categories to keep you on track.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {guideActiveTab === "csv" && (
                  <div className="space-y-4 animate-fade-in">
                    <div className="space-y-2">
                      <h3 className="text-xl md:text-2xl font-light font-serif tracking-tight text-[#1c1311] lowercase">
                        step 2: simulated ledger file upload
                      </h3>
                      <p className="text-xs text-[#5c4033] leading-relaxed font-sans font-medium">
                        To run financial lifestyle audits and train the AI, Finova scans a history statement ledger:
                      </p>
                    </div>

                    <div className="p-4 bg-[#2D6A4F]/5 border border-[#2D6A4F]/15 rounded-2xl space-y-1.5 shadow-sm">
                      <span className="text-[10.5px] font-mono text-[#2D6A4F] uppercase font-bold tracking-wider block">⚡ 1-Click Sandbox Simulation</span>
                      <p className="text-[11px] text-[#5c4033] leading-relaxed font-sans font-medium">
                        You do not need real files! Simply <strong>click inside the dashed Drop Zone on the right or drag and drop any file</strong>, and the parser will instantly load a mock student ledger with 24 transactions.
                      </p>
                    </div>

                    <p className="text-[11px] text-[#7a605c] leading-relaxed font-sans font-medium">
                      This pre-seeded statement includes various real-world scenarios: late-night fast food, transit passes, streaming subscription microtransactions, and custom-designed anomalies. This gives you a perfect playground dataset to test out the visual logs!
                    </p>
                  </div>
                )}

                {guideActiveTab === "features" && (
                  <div className="space-y-4 animate-fade-in">
                    <div className="space-y-2">
                      <h3 className="text-xl md:text-2xl font-light font-serif tracking-tight text-[#1c1311] lowercase">
                        step 3: core interactive features to try
                      </h3>
                      <p className="text-xs text-[#5c4033] leading-relaxed font-sans font-medium">
                        Once you submit the setup form, you'll enter the primary dashboard. Make sure to try these highly interactive features:
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                      <div className="bg-white/50 p-3.5 rounded-xl border border-[#ddb892]/20 space-y-1 shadow-xs hover:border-[#e16e4a]/20 transition-all duration-300">
                        <span className="text-[11px] font-mono text-[#e16e4a] uppercase font-bold block">1. Log real transactions ✍️</span>
                        <p className="text-[10.5px] text-[#7a605c] leading-relaxed font-sans font-medium">
                          Navigate to <strong>Expenses</strong> and click <em>"Add Entry"</em>. Watch indicator scores and budget meters update instantly!
                        </p>
                      </div>
                      <div className="bg-white/50 p-3.5 rounded-xl border border-[#ddb892]/20 space-y-1 shadow-xs hover:border-[#e16e4a]/20 transition-all duration-300">
                        <span className="text-[11px] font-mono text-[#e16e4a] uppercase font-bold block">2. Test Savings Milestones 🎯</span>
                        <p className="text-[10.5px] text-[#7a605c] leading-relaxed font-sans font-medium">
                          Go to <strong>Budgets</strong>, create custom savings goals, and make mock deposits to watch the progress bars animate in real-time.
                        </p>
                      </div>
                      <div className="bg-white/50 p-3.5 rounded-xl border border-[#ddb892]/20 space-y-1 shadow-xs hover:border-[#e16e4a]/20 transition-all duration-300">
                        <span className="text-[11px] font-mono text-[#e16e4a] uppercase font-bold block">3. Play with SIP Simulator 📈</span>
                        <p className="text-[10.5px] text-[#7a605c] leading-relaxed font-sans font-medium">
                          Go to <strong>Investment</strong>, slide the sliders to see how saving ₹500/month compounding grows over 5, 10, or 20 years.
                        </p>
                      </div>
                      <div className="bg-[#e16e4a]/5 p-3.5 rounded-xl border border-[#e16e4a]/15 space-y-1 shadow-xs hover:border-[#e16e4a]/30 transition-all duration-300">
                        <span className="text-[11px] font-mono text-[#e16e4a] uppercase font-bold block">4. Chat with AI Copilot 🤖</span>
                        <p className="text-[10.5px] text-[#5c4033] leading-relaxed font-sans font-medium">
                          Open <strong>AI Coach</strong> and click pre-seeded prompts to watch the AI do real math directly on your statement lines!
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Action and Navigation Buttons */}
              <div className="bg-white/35 backdrop-blur-md px-6 py-5 border-t border-white/40 flex items-center justify-between gap-4">
                <div className="flex gap-2">
                  <button
                    disabled={guideActiveTab === "overview"}
                    onClick={() => {
                      if (guideActiveTab === "profile") setGuideActiveTab("overview");
                      if (guideActiveTab === "csv") setGuideActiveTab("profile");
                      if (guideActiveTab === "features") setGuideActiveTab("csv");
                    }}
                    className={`px-4 py-2 rounded-full text-[10px] font-bold font-mono uppercase tracking-wider transition-all duration-300 border ${
                      guideActiveTab === "overview"
                        ? "text-neutral-400 bg-neutral-100 border-neutral-200 cursor-not-allowed opacity-50"
                        : "text-[#3f2e2e] hover:text-[#e16e4a] bg-white hover:bg-[#ede0d4] border-[#ddb892]/40 cursor-pointer shadow-xs"
                    }`}
                  >
                    ← Prev
                  </button>
                  <button
                    disabled={guideActiveTab === "features"}
                    onClick={() => {
                      if (guideActiveTab === "overview") setGuideActiveTab("profile");
                      if (guideActiveTab === "profile") setGuideActiveTab("csv");
                      if (guideActiveTab === "csv") setGuideActiveTab("features");
                    }}
                    className={`px-4 py-2 rounded-full text-[10px] font-bold font-mono uppercase tracking-wider transition-all duration-300 border ${
                      guideActiveTab === "features"
                        ? "text-neutral-400 bg-neutral-100 border-neutral-200 cursor-not-allowed opacity-50"
                        : "text-[#3f2e2e] hover:text-[#e16e4a] bg-white hover:bg-[#ede0d4] border-[#ddb892]/40 cursor-pointer shadow-xs"
                    }`}
                  >
                    Next →
                  </button>
                </div>

                <button
                  onClick={() => {
                    // Guide them clearly one by one and do not just disappear!
                    if (guideActiveTab === "overview") setGuideActiveTab("profile");
                    else if (guideActiveTab === "profile") setGuideActiveTab("csv");
                    else if (guideActiveTab === "csv") setGuideActiveTab("features");
                    else {
                      setShowOnboardGuide(false);
                      setTab("overview");
                      if (typeof window !== "undefined" && window.innerWidth < 1024) {
                        setMobileOpen(false);
                      }
                    }
                  }}
                  className="px-6 py-3 btn-puffy-peach text-xs font-mono font-bold tracking-widest uppercase cursor-pointer"
                >
                  {guideActiveTab === "features" ? "start configuration!" : "Next Step ↦"}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    );
  }

  return (
    <div className="min-h-screen text-[#3f2e2e] font-sans relative overflow-hidden">
      
      {/* Dynamic warm desert background orbs following references */}
      <div className="absolute w-[500px] h-[500px] rounded-full glow-orb-terracotta top-[-10%] right-[-5%] opacity-85" />
      <div className="absolute w-[600px] h-[600px] rounded-full glow-orb-sandy bottom-[-15%] left-[-10%] opacity-90" />
      <div className="absolute w-[450px] h-[450px] rounded-full glow-orb-forest top-[35%] left-[20%] opacity-50" />

      {/* Modern Sidebar component */}
      <Sidebar
        currentTab={currentTab}
        setTab={setTab}
        user={user}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        onLogout={() => {
          setIsLoggedIn(false);
          setUser(null);
          setChatHistory([]);
        }}
      />

      {/* Main Container Wrapper */}
      <div className="lg:pl-72 min-h-screen flex flex-col justify-between relative z-10">
        
        {/* Upper Top Bar */}
        <header className="px-4 sm:px-6 md:px-10 py-4.5 border-b border-[#ddb892]/30 bg-[#ede0d4]/40 backdrop-blur-md flex items-center justify-between z-40">
          <div className="flex items-center gap-3">
            {/* Mobile Sidebar Hamburger Toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2.5 rounded-full bg-[#1c1311]/95 text-[#f7efe9] border border-white/10 shadow-md hover:bg-neutral-800 transition cursor-pointer"
              aria-label="Toggle Navigation Menu"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <img 
              src="/assets/aistudio/image_92d1a0da.png" 
              alt="ZXLL Icon" 
              className="lg:hidden w-7 h-7 object-contain drop-shadow-sm shrink-0" 
            />
            <div>
              <span className="text-[9px] md:text-[10px] font-mono text-[#e16e4a] tracking-wider font-semibold uppercase block truncate max-w-[140px] sm:max-w-none">
                FINOVA LIVING INTELLIGENCE LAYER
              </span>
              <h2 className="text-xs sm:text-sm font-semibold text-[#1c1311] mt-0.5 capitalize truncate max-w-[140px] sm:max-w-none">
                {currentTab === "overview" && "Executive Financial Overview"}
                {currentTab === "expenses" && "Ledger Transaction Entries"}
                {currentTab === "budgets" && "Friction Limits & Target Saving Goals"}
                {currentTab === "investment" && "SIP compounding projections simulator"}
                {currentTab === "advisor" && "Finova AI Copilot Conversation Center"}
                {currentTab === "architecture" && "Technical Specification Sheets"}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <button
              onClick={() => {
                setTab("overview");
                setTourStep(0);
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 sm:px-3.5 sm:py-1.5 bg-[#e16e4a]/10 hover:bg-[#e16e4a] hover:text-white border border-[#e16e4a]/20 rounded-full text-[10px] sm:text-[10.5px] text-[#e16e4a] font-mono font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer shadow-xs"
            >
              <BrainCircuit size={11} className="text-current" />
              <span className="hidden sm:inline">Walkthrough Guide</span>
              <span className="sm:hidden">Tour</span>
            </button>
            <span className="hidden md:inline-flex items-center gap-1.5 px-4 py-1.5 bg-white/60 rounded-full text-[10.5px] text-[#7a605c] font-mono border border-[#ddb892]/50 shadow-xs">
              <span className="w-1.5 h-1.5 bg-[#e16e4a] rounded-full animate-pulse"></span>
              session: <strong className="text-[#e16e4a]">{user.name.split(" ")[0]}</strong>
            </span>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white flex items-center justify-center text-xs font-bold text-[#e16e4a] border border-[#ddb892]/50 shadow-sm">
              {user.name[0]}
            </div>
          </div>
        </header>

        {/* Central Component View Router Switch */}
        <main className="flex-1 p-4 sm:p-6 md:p-10 z-10 max-w-7xl w-full mx-auto">
          {currentTab === "overview" && (
            <Overview
              transactions={transactions}
              predictions={predictions}
              health={health}
              insights={insights}
              income={user.monthlyIncome}
              targetSavings={user.targetSavings}
              onNavigateToChat={handleNavigateToChat}
              triggerVoiceSpeech={triggerVoiceSpeech}
              isSpeaking={isSpeaking}
              onRefreshData={fetchAllData}
            />
          )}

          {currentTab === "expenses" && (
            <Expenses
              transactions={transactions}
              onAddTransaction={handleAddTransaction}
              onDeleteTransaction={handleDeleteTransaction}
              onUploadCSV={handleUploadCSV}
            />
          )}

          {currentTab === "budgets" && (
            <Budgets
              budgets={budgets}
              savingGoals={savingGoals}
              onUpdateBudget={handleUpdateBudget}
              onAddGoal={handleAddGoal}
              onDepositGoal={handleDepositGoal}
              onDeleteGoal={handleDeleteGoal}
            />
          )}

          {currentTab === "investment" && (
            <InvestmentSimulator />
          )}

          {currentTab === "advisor" && (
            <AdvisorChat
              chatHistory={chatHistory}
              onSendMessage={handleSendChatMessage}
              onClearHistory={handleClearHistory}
              triggerVoiceSpeech={triggerVoiceSpeech}
              isSpeaking={isSpeaking}
              stopVoiceSpeech={stopVoiceSpeech}
            />
          )}

          {currentTab === "architecture" && (
            <ArchitectureDocs />
          )}
        </main>

        {/* Global Footer credits */}
        <footer className="px-6 md:px-10 py-5 border-t border-[#ddb892]/20 text-left text-xs text-[#7a605c] font-mono flex flex-col sm:flex-row items-center justify-between gap-2 bg-[#ede0d4]/20 backdrop-blur-xs">
          <span>Connected: SSL 256-bit secure gateway</span>
          <span>© 2026 Finova • living catalog.api</span>
        </footer>

      </div>

      {/* Interactive Guided Tour Popover - Floating & Non-blocking */}
      {isLoggedIn && tourStep !== -1 && tourSteps[tourStep] && (
        <div className={getTourPositionClass(tourStep)}>
          <div className={`bg-[#1c1311] rounded-[1.8rem] overflow-hidden flex flex-col relative text-white shadow-[0_25px_60px_rgba(0,0,0,0.55)] border-3 border-[#e16e4a] transition-all duration-500 ease-in-out ${
            tourStep === 0 ? "max-w-[420px] w-full" : "w-full"
          }`}>
            {/* Header / Step Progress Indicator */}
            <div className="bg-[#2a1b18] px-5 py-3.5 border-b-2 border-[#e16e4a]/30 flex items-center justify-between">
              <span className="text-xs font-mono tracking-widest font-extrabold text-[#f39e76] uppercase flex items-center gap-1.5">
                <BrainCircuit size={14} className="text-[#e16e4a] animate-pulse" />
                Demo Walkthrough
              </span>
              <span className="bg-[#e16e4a]/15 text-[#f39e76] border border-[#e16e4a]/30 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full">
                Step {tourStep + 1}/{tourSteps.length}
              </span>
            </div>

            {/* Stepper Tabs - Interactive step-by-step selectors */}
            <div className="px-4 py-2.5 bg-[#221513] border-b border-[#e16e4a]/10 flex items-center justify-between gap-1 select-none">
              {[
                { label: "Welcome", icon: "🌟", idx: 0 },
                { label: "Overview", icon: "📊", idx: 1 },
                { label: "Ledger", icon: "📝", idx: 2 },
                { label: "Budgets", icon: "🎯", idx: 3 },
                { label: "Investing", icon: "📈", idx: 4 },
                { label: "Coach", icon: "💬", idx: 5 }
              ].map((stepTab) => {
                const isCurrent = tourStep === stepTab.idx;
                const isCompleted = tourStep > stepTab.idx;

                return (
                  <button
                    key={stepTab.idx}
                    onClick={() => {
                      setTab(tourSteps[stepTab.idx].tab);
                      setTourStep(stepTab.idx);
                    }}
                    className="flex flex-col items-center gap-1 cursor-pointer group focus:outline-none flex-1"
                  >
                    <div className={`w-6.5 h-6.5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold transition-all duration-300 ${
                      isCurrent 
                        ? "bg-[#e16e4a] text-white shadow-[0_0_8px_rgba(225,110,74,0.5)] border border-[#ff9e7d]"
                        : isCompleted
                          ? "bg-[#823016] text-white border border-[#e16e4a]"
                          : "bg-[#1c1311] text-[#bda09c] border border-[#e16e4a]/15 group-hover:bg-[#2b1d19]"
                    }`}>
                      {isCompleted ? "✓" : stepTab.icon}
                    </div>
                    <span className={`text-[8px] font-mono font-bold tracking-tight uppercase transition-colors duration-300 ${
                      isCurrent ? "text-[#ff9e7d]" : isCompleted ? "text-[#e16e4a]" : "text-[#8e736f]"
                    }`}>
                      {stepTab.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Tour Body */}
            <div className="p-5 space-y-3.5">
              <h3 className="text-base md:text-lg font-extrabold font-serif text-white tracking-tight leading-snug">
                {tourSteps[tourStep].title}
              </h3>
              <p className="text-sm md:text-[14.5px] text-[#ebd9d6] leading-relaxed font-sans font-medium">
                {tourSteps[tourStep].text}
              </p>

              {/* Progress Dots Bar - Click to Navigate */}
              <div className="flex gap-2 pt-1">
                {tourSteps.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setTab(tourSteps[i].tab);
                      setTourStep(i);
                    }}
                    className={`h-2 rounded-full transition-all duration-300 focus:outline-none ${
                      i === tourStep 
                        ? "w-6 bg-[#e16e4a] shadow-[0_0_8px_rgba(225,110,74,0.6)]" 
                        : "w-2 bg-white/10 border border-white/10 hover:bg-white/25 cursor-pointer"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="bg-[#2a1b18] px-5 py-3.5 border-t-2 border-[#e16e4a]/15 flex items-center justify-between gap-4">
              <button
                onClick={() => {
                  setTourStep(-1);
                  setTab("overview");
                  if (typeof window !== "undefined" && window.innerWidth < 1024) {
                    setMobileOpen(false);
                  }
                }}
                className="text-[11px] font-mono font-bold text-[#bda09c] hover:text-white transition uppercase tracking-wider cursor-pointer bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-full border border-white/10"
              >
                Close ✕
              </button>
              
              <div className="flex items-center gap-1.5">
                <button
                  disabled={tourStep === 0}
                  onClick={() => {
                    if (tourStep > 0) {
                      const prevIdx = tourStep - 1;
                      setTab(tourSteps[prevIdx].tab);
                      setTourStep(prevIdx);
                    }
                  }}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold font-mono uppercase tracking-wider transition-all duration-300 border ${
                    tourStep === 0
                      ? "text-[#ebd9d6]/20 bg-transparent border-white/5 cursor-not-allowed opacity-30"
                      : "text-[#ebd9d6] hover:text-white bg-white/5 hover:bg-white/10 border-white/10 cursor-pointer shadow-xs"
                  }`}
                >
                  ← Prev
                </button>

                <button
                  onClick={handleNextTour}
                  className="px-4 py-2 bg-gradient-to-r from-[#e16e4a] to-[#f39e76] hover:from-[#f39e76] hover:to-[#e16e4a] text-white text-[11.5px] font-mono font-bold tracking-widest uppercase cursor-pointer rounded-full shadow-[0_4px_15px_rgba(225,110,74,0.35)] hover:shadow-[0_4px_20px_rgba(225,110,74,0.5)] active:translate-y-0.5 transition-all duration-150"
                >
                  {tourStep === tourSteps.length - 1 ? "Finish! 🎉" : "Next ↦"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
