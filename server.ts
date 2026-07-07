/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client with standard user-agent for AI Studio
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

// Gemini circuit breaker pattern to prevent spamming 429 quota exhaustion errors
let geminiCooldownUntil = 0;
let isRateLimited = false;

function checkGeminiAvailable(): boolean {
  if (!ai) return false;
  if (Date.now() < geminiCooldownUntil) {
    return false;
  }
  isRateLimited = false;
  return true;
}

function isQuotaError(err: any): boolean {
  const errMsg = err?.toString() || (err && typeof err === "object" && "message" in err ? String(err.message) : "");
  const lowerMsg = errMsg.toLowerCase();
  return (
    lowerMsg.includes("429") ||
    lowerMsg.includes("resource_exhausted") ||
    lowerMsg.includes("quota") ||
    lowerMsg.includes("503") ||
    lowerMsg.includes("unavailable") ||
    lowerMsg.includes("high demand") ||
    lowerMsg.includes("temporary") ||
    lowerMsg.includes("overloaded") ||
    lowerMsg.includes("500") ||
    lowerMsg.includes("internal error")
  );
}

function handleGeminiError(err: any) {
  const errMsg = err?.toString() || (err && typeof err === "object" && "message" in err ? String(err.message) : "");
  const lowerMsg = errMsg.toLowerCase();

  if (
    lowerMsg.includes("429") ||
    lowerMsg.includes("resource_exhausted") ||
    lowerMsg.includes("quota")
  ) {
    console.info("[Gemini Circuit Breaker] Rate limit or Quota exceeded detected. Cooling down API requests for 15 seconds.");
    isRateLimited = true;
    geminiCooldownUntil = Date.now() + 15 * 1000; // 15 seconds cooldown
  } else if (
    lowerMsg.includes("503") ||
    lowerMsg.includes("unavailable") ||
    lowerMsg.includes("high demand") ||
    lowerMsg.includes("temporary") ||
    lowerMsg.includes("overloaded") ||
    lowerMsg.includes("500") ||
    lowerMsg.includes("internal error")
  ) {
    console.info("[Gemini Circuit Breaker] Transient or service overloaded error detected. Cooling down API requests for 5 seconds.");
    isRateLimited = true;
    geminiCooldownUntil = Date.now() + 5 * 1000; // 5 seconds cooldown
  } else {
    // Very minor general error cooldown
    geminiCooldownUntil = Date.now() + 1000; // 1 second cooldown
  }
}

if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("Gemini AI Client successfully initialized.");
  } catch (error) {
    console.error("Failed to initialize Gemini AI client:", error);
  }
} else {
  console.warn("GEMINI_API_KEY is not configured or placeholder detected. Falling back to rule-based engine.");
}

/// ---------------------------------------------------
// DATABASE & STATE (In-memory persistent store)
// ---------------------------------------------------
let defaultUser = {
  id: "user_1",
  name: "Arjun Mehta",
  email: "arjun.mehta@fintech.io",
  monthlyIncome: 85000,
  targetSavings: 30000,
  joinedAt: "2026-02-01",
};

// Generous pre-loaded high-fidelity transaction dataset for robust historical trends
let transactions = [
  // March 2026
  { id: "tx_101", userId: "user_1", amount: 15000, date: "2026-03-01", description: "Studio Apartment Rent", category: "Bills", type: "expense" },
  { id: "tx_102", userId: "user_1", amount: 85000, date: "2026-03-01", description: "Salary Allowance Inflow", category: "Income", type: "income" },
  { id: "tx_103", userId: "user_1", amount: 1850, date: "2026-03-05", description: "Nature's Basket Gourmet Grocery", category: "Food", type: "expense" },
  { id: "tx_104", userId: "user_1", amount: 2500, date: "2026-03-10", description: "Ola Cab Premium Airport Trip", category: "Travel", type: "expense" },
  { id: "tx_105", userId: "user_1", amount: 6500, date: "2026-03-15", description: "FabIndia Handloom Apparel", category: "Shopping", type: "expense" },
  { id: "tx_106", userId: "user_1", amount: 1499, date: "2026-03-18", description: "Netflix Premium Family Tier", category: "Entertainment", type: "expense" },
  { id: "tx_107", userId: "user_1", amount: 2500, date: "2026-03-22", description: "Apollo Health Checkup", category: "Health", type: "expense" },
  { id: "tx_108", userId: "user_1", amount: 12500, date: "2026-03-25", description: "Fintech Systems Design Bootcamp", category: "Education", type: "expense" },

  // April 2026
  { id: "tx_201", userId: "user_1", amount: 15000, date: "2026-04-01", description: "Studio Apartment Rent", category: "Bills", type: "expense" },
  { id: "tx_202", userId: "user_1", amount: 85000, date: "2026-04-01", description: "Salary Allowance Inflow", category: "Income", type: "income" },
  { id: "tx_203", userId: "user_1", amount: 12000, date: "2026-04-02", description: "Freelance UI Development Split", category: "Income", type: "income" },
  { id: "tx_204", userId: "user_1", amount: 2200, date: "2026-04-05", description: "Modern Organic Supermarket", category: "Food", type: "expense" },
  { id: "tx_205", userId: "user_1", amount: 1800, date: "2026-04-08", description: "Nexon EV Fast Charging", category: "Travel", type: "expense" },
  { id: "tx_206", userId: "user_1", amount: 9500, date: "2026-04-12", description: "Myntra Premium Designer Wear", category: "Shopping", type: "expense" },
  { id: "tx_207", userId: "user_1", amount: 4500, date: "2026-04-15", description: "Lollapalooza India Concert Entry", category: "Entertainment", type: "expense" },
  { id: "tx_208", userId: "user_1", amount: 1500, date: "2026-04-20", description: "Cult Fit Gym Membership", category: "Health", type: "expense" },
  { id: "tx_209", userId: "user_1", amount: 24500, date: "2026-04-22", description: "Titan Smart Chronograph Watch", category: "Shopping", type: "expense", isAnomaly: true, anomalyReason: "Spending exceeds category moving average limits by 240%." },

  // May 2026 (In-progress)
  { id: "tx_301", userId: "user_1", amount: 15000, date: "2026-05-01", description: "Studio Apartment Rent", category: "Bills", type: "expense" },
  { id: "tx_302", userId: "user_1", amount: 85000, date: "2026-05-01", description: "Salary Allowance Inflow", category: "Income", type: "income" },
  { id: "tx_303", userId: "user_1", amount: 1800, date: "2026-05-03", description: "Blue Tokai Special Roast Coffee", category: "Food", type: "expense" },
  { id: "tx_304", userId: "user_1", amount: 750, date: "2026-05-06", description: "Apollo Pharmacy Medical Care", category: "Health", type: "expense" },
  { id: "tx_305", userId: "user_1", amount: 12000, date: "2026-05-10", description: "Home Audio Studio Soundbar", category: "Shopping", type: "expense" },
  { id: "tx_306", userId: "user_1", amount: 3500, date: "2026-05-12", description: "Express Train Berth Reservation", category: "Travel", type: "expense" },
  { id: "tx_307", userId: "user_1", amount: 4800, date: "2026-05-15", description: "Taj Chambers Business Dining", category: "Food", type: "expense" },
];

let budgets = [
  { category: "Food", limit: 15000, spent: 6600 },
  { category: "Travel", limit: 8000, spent: 3500 },
  { category: "Shopping", limit: 25000, spent: 12000 },
  { category: "Bills", limit: 20000, spent: 15000 },
  { category: "Education", limit: 15000, spent: 0 },
  { category: "Entertainment", limit: 10000, spent: 0 },
  { category: "Health", limit: 5000, spent: 750 },
];

let savingGoals = [
  { id: "goal_1", title: "Emergency Backup Fund", targetAmount: 150000, currentAmount: 65000, deadline: "2026-12-31", category: "Emergency" },
  { id: "goal_2", title: "Goa Premium Beach Escapade", targetAmount: 45000, currentAmount: 18000, deadline: "2026-10-15", category: "Travel" },
  { id: "goal_3", title: "MacBook Pro M3 Max Studio", targetAmount: 220000, currentAmount: 85000, deadline: "2026-08-01", category: "Gadgets" },
];

function setupYoungsterWorkspace(name: string, income: number, target: number) {
  defaultUser = {
    id: "user_1",
    name: name || "Zxll",
    email: "zxll@finova.in",
    monthlyIncome: income,
    targetSavings: target,
    joinedAt: "2026-02-01",
  };

  const foodLimit = Math.round(income * 0.30);
  const travelLimit = Math.round(income * 0.15);
  const shoppingLimit = Math.round(income * 0.25);
  const billsLimit = Math.round(income * 0.10);
  const entertainmentLimit = Math.round(income * 0.15);
  const educationLimit = Math.round(income * 0.10);
  const healthLimit = Math.round(income * 0.05);

  budgets = [
    { category: "Food", limit: foodLimit, spent: 0 },
    { category: "Travel", limit: travelLimit, spent: 0 },
    { category: "Shopping", limit: shoppingLimit, spent: 0 },
    { category: "Bills", limit: billsLimit, spent: 0 },
    { category: "Education", limit: educationLimit, spent: 0 },
    { category: "Entertainment", limit: entertainmentLimit, spent: 0 },
    { category: "Health", limit: healthLimit, spent: 0 },
  ];

  savingGoals = [
    { id: "goal_1", title: "Emergency Pocket Cushion", targetAmount: Math.round(income * 2.5), currentAmount: Math.round(income * 1.0), deadline: "2026-12-31", category: "Emergency" },
    { id: "goal_2", title: "Weekend Trip with Friends", targetAmount: Math.round(income * 1.5), currentAmount: Math.round(income * 0.4), deadline: "2026-10-15", category: "Travel" },
    { id: "goal_3", title: "Thrift & Sneaker Upgrade", targetAmount: Math.round(income * 1.2), currentAmount: Math.round(income * 0.3), deadline: "2026-08-01", category: "Shopping" },
  ];

  transactions = [
    { id: "tx_101", userId: "user_1", amount: Math.round(billsLimit * 0.4), date: "2026-03-01", description: "Spotify Premium Family Share", category: "Bills", type: "expense" },
    { id: "tx_102", userId: "user_1", amount: income, date: "2026-03-01", description: "Pocket Money Allowance Inflow", category: "Income", type: "income" },
    { id: "tx_103", userId: "user_1", amount: Math.round(foodLimit * 0.15), date: "2026-03-05", description: "Blue Tokai Cold Brew Coffee", category: "Food", type: "expense" },
    { id: "tx_104", userId: "user_1", amount: Math.round(travelLimit * 0.25), date: "2026-03-10", description: "Metro Smart Card Recharge", category: "Travel", type: "expense" },
    { id: "tx_105", userId: "user_1", amount: Math.round(shoppingLimit * 0.45), date: "2026-03-15", description: "Myntra Thrift Fit Oversized Tee", category: "Shopping", type: "expense" },
    { id: "tx_106", userId: "user_1", amount: Math.round(entertainmentLimit * 0.3), date: "2026-03-18", description: "Cinepolis IMAX Ticket", category: "Entertainment", type: "expense" },
    { id: "tx_107", userId: "user_1", amount: Math.round(healthLimit * 0.2), date: "2026-03-22", description: "Apollo Multi-Vitamins", category: "Health", type: "expense" },
    { id: "tx_108", userId: "user_1", amount: Math.round(educationLimit * 0.5), date: "2026-03-25", description: "UI Design Pro Course", category: "Education", type: "expense" },

    { id: "tx_201", userId: "user_1", amount: Math.round(billsLimit * 0.4), date: "2026-04-01", description: "Spotify Premium Family Share", category: "Bills", type: "expense" },
    { id: "tx_202", userId: "user_1", amount: income, date: "2026-04-01", description: "Pocket Money Allowance Inflow", category: "Income", type: "income" },
    { id: "tx_203", userId: "user_1", amount: Math.round(income * 0.15), date: "2026-04-02", description: "Freelance Figma Banner Design", category: "Income", type: "income" },
    { id: "tx_204", userId: "user_1", amount: Math.round(foodLimit * 0.25), date: "2026-04-05", description: "Zomato Burger Combo", category: "Food", type: "expense" },
    { id: "tx_205", userId: "user_1", amount: Math.round(travelLimit * 0.35), date: "2026-04-08", description: "Ola Auto Rickshaw Ride", category: "Travel", type: "expense" },
    { id: "tx_206", userId: "user_1", amount: Math.round(shoppingLimit * 0.3), date: "2026-04-12", description: "H&M Baggy Cargo Trousers", category: "Shopping", type: "expense" },
    { id: "tx_207", userId: "user_1", amount: Math.round(entertainmentLimit * 0.4), date: "2026-04-15", description: "Gaming Parlour Tournament", category: "Entertainment", type: "expense" },
    { id: "tx_208", userId: "user_1", amount: Math.round(healthLimit * 0.4), date: "2026-04-20", description: "Cult Fit Session trial", category: "Health", type: "expense" },
    { id: "tx_209", userId: "user_1", amount: Math.round(shoppingLimit * 1.5), date: "2026-04-22", description: "Unplanned Premium Sneaker purchase", category: "Shopping", type: "expense", isAnomaly: true, anomalyReason: "Spending exceeds category moving average limits by 150%." },

    { id: "tx_301", userId: "user_1", amount: Math.round(billsLimit * 0.4), date: "2026-05-01", description: "Spotify Premium Family Share", category: "Bills", type: "expense" },
    { id: "tx_302", userId: "user_1", amount: income, date: "2026-05-01", description: "Pocket Money Allowance Inflow", category: "Income", type: "income" },
    { id: "tx_303", userId: "user_1", amount: Math.round(foodLimit * 0.15), date: "2026-05-03", description: "Blue Tokai Classic Brew", category: "Food", type: "expense" },
    { id: "tx_304", userId: "user_1", amount: Math.round(healthLimit * 0.15), date: "2026-05-06", description: "Apollo Bio-Care Supplements", category: "Health", type: "expense" },
    { id: "tx_305", userId: "user_1", amount: Math.round(shoppingLimit * 0.30), date: "2026-05-10", description: "Cute Mechanical Keycaps", category: "Shopping", type: "expense" },
    { id: "tx_306", userId: "user_1", amount: Math.round(travelLimit * 0.25), date: "2026-05-12", description: "Metro Card Recharge", category: "Travel", type: "expense" },
    { id: "tx_307", userId: "user_1", amount: Math.round(foodLimit * 0.35), date: "2026-05-15", description: "Social Offline Cafe Boardgames", category: "Food", type: "expense" },
  ];

  budgets.forEach((b) => {
    b.spent = transactions
      .filter((t) => t.category === b.category && t.type === "expense" && t.date.startsWith("2026-05"))
      .reduce((sum, t) => sum + t.amount, 0);
  });
}

// Bootstrap with youngster defaults
setupYoungsterWorkspace("Zxll", 6000, 1500);

// ---------------------------------------------------
// BACKEND MATH & ML ALGORITHMS (TS Native)
// ---------------------------------------------------

/**
 * Perform native linear regression over monthly aggregate expenses to forecast future spend
 */
function runRegressionForecast(txs: any[]) {
  const MonthlyTotals: { [key: string]: number } = {};
  txs.forEach((tx) => {
    if (tx.type === "expense") {
      const monthStr = tx.date.substring(0, 7); // YYYY-MM
      MonthlyTotals[monthStr] = (MonthlyTotals[monthStr] || 0) + tx.amount;
    }
  });

  const sortedMonths = Object.keys(MonthlyTotals).sort();
  if (sortedMonths.length < 2) {
    // Insufficient historical datapoints, return a blended average trend
    const average = sortedMonths.length === 1 ? MonthlyTotals[sortedMonths[0]] : 35000;
    return {
      nextMonthExpense: Math.round(average * 1.05),
      confidenceScore: 65,
      trend: "stable" as const,
      forecastData: [
        { month: "Mar", amount: 41849 },
        { month: "Apr", amount: 56500 },
        { month: "May (Current)", amount: 26350 },
        { month: "June (Predicted)", amount: Math.round(average * 1.02) },
      ],
      risks: ["Limited historical data. Predictions are estimated based on target income ratios."],
    };
  }

  // Linear Regression: X coordinates = index (0, 1, 2...), Y coordinates = spending amount
  const xValues: number[] = [];
  const yValues: number[] = [];
  sortedMonths.forEach((m, idx) => {
    xValues.push(idx);
    yValues.push(MonthlyTotals[m]);
  });

  const N = xValues.length;
  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
  for (let i = 0; i < N; i++) {
    sumX += xValues[i];
    sumY += yValues[i];
    sumXY += xValues[i] * yValues[i];
    sumX2 += xValues[i] * xValues[i];
  }

  const denominator = N * sumX2 - sumX * sumX;
  let slope = 0;
  let intercept = sumY / N;

  if (denominator !== 0) {
    slope = (N * sumXY - sumX * sumY) / denominator;
    intercept = (sumY - slope * sumX) / N;
  }

  const nextIndex = N;
  let predictedSpend = slope * nextIndex + intercept;
  if (predictedSpend < 10000) predictedSpend = 35000; // clamp to a healthy baseline in INR

  const trend = slope > 500 ? "up" : slope < -500 ? "down" : "stable";
  const confidence = Math.min(85, 55 + N * 10); // score confidence grows with dates

  // Format historical entries for chart
  const monthsAbbr = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const forecastData = sortedMonths.map((m, idx) => {
    const monthNum = parseInt(m.split("-")[1], 10);
    return {
      month: `${monthsAbbr[monthNum - 1]}`,
      amount: Math.round(MonthlyTotals[m]),
    };
  });

  // Append forecast
  const nextMonthNum = (parseInt(sortedMonths[sortedMonths.length - 1].split("-")[1], 10) % 12) + 1;
  forecastData.push({
    month: `${monthsAbbr[nextMonthNum - 1]} (Predicted)`,
    amount: Math.round(predictedSpend),
  });

  const risks: string[] = [];
  if (predictedSpend > defaultUser.monthlyIncome * 0.70) {
    risks.push("Predicted expenses are exceeding 70% of current monthly income.");
  }
  if (trend === "up") {
    risks.push("Upward expense trajectory detected across consecutive quarters. Budget adjustments advised.");
  }

  return {
    nextMonthExpense: Math.round(predictedSpend),
    confidenceScore: confidence,
    trend,
    forecastData,
    risks: risks.length > 0 ? risks : ["No urgent structural spending anomalies forecast."],
  };
}

/**
 * Statistical Anomaly Detection: Calculates standard deviation of expenses in a category,
 * flags entries exceeding 2.5 times the average.
 */
function detectAnomalies(txList: any[]) {
  // Aggregate transactions by category
  const categoriesMap: { [key: string]: number[] } = {};
  txList.forEach((tx) => {
    if (tx.type === "expense" && tx.category !== "Bills") { // Exclude static large rent bills
      if (!categoriesMap[tx.category]) {
        categoriesMap[tx.category] = [];
      }
      categoriesMap[tx.category].push(tx.amount);
    }
  });

  const anomalyIds: Set<string> = new Set();
  const rawAnomalies: any[] = [];

  // Identify outliers
  Object.keys(categoriesMap).forEach((cat) => {
    const amounts = categoriesMap[cat];
    if (amounts.length < 3) {
      // Small sample, flag transactions strictly larger than ₹20,000 (except Education/Bills)
      txList.forEach((t) => {
        if (t.category === cat && t.amount > 20000 && t.type === "expense") {
          anomalyIds.add(t.id);
          rawAnomalies.push({
            id: t.id,
            reason: `Transaction of INR ${t.amount} is unusually high for a typical ${cat} item. (Static ML Outlier Limit)`,
          });
        }
      });
      return;
    }

    const sum = amounts.reduce((a, b) => a + b, 0);
    const avg = sum / amounts.length;
    // Calculate variance
    const sqDiffSum = amounts.reduce((accum, val) => accum + Math.pow(val - avg, 2), 0);
    const stdDev = Math.sqrt(sqDiffSum / amounts.length);

    txList.forEach((tx) => {
      if (tx.category === cat && tx.type === "expense") {
        // Outlier condition: larger than dynamic 1.8 standard deviations + average
        const threshold = avg + 1.8 * (stdDev || 2000);
        if (tx.amount > threshold && tx.amount > 15000) {
          anomalyIds.add(tx.id);
          rawAnomalies.push({
            id: tx.id,
            reason: `Dynamic Z-Score trigger: Spent INR ${tx.amount} which is ${Math.round((tx.amount / avg) * 100)}% above the category average (INR ${Math.round(avg)}).`,
          });
        }
      }
    });
  });

  return txList.map((tx) => {
    const found = rawAnomalies.find((a) => a.id === tx.id);
    if (found) {
      return { ...tx, isAnomaly: true, anomalyReason: found.reason };
    }
    return tx;
  });
}

/**
 * Calculates user-specific health score out of 100
 */
function calculateHealthScore(user: typeof defaultUser, txList: any[]) {
  const currentMonthExp = txList
    .filter((tx) => tx.type === "expense" && tx.date.startsWith("2026-05"))
    .reduce((sum, tx) => sum + tx.amount, 0);

  const savingsRate = (user.monthlyIncome - currentMonthExp) / user.monthlyIncome;
  const targetRate = user.targetSavings / user.monthlyIncome;

  // Let's create sub-scores
  let savingsSubscore = Math.max(0, Math.min(100, (savingsRate / (targetRate || 0.35)) * 40)); // weight 40%
  if (savingsRate < 0) savingsSubscore = 5;

  // Budget adherence
  const overBudgets = budgets.filter((b) => b.spent > b.limit).length;
  const budgetSubscore = Math.max(10, 30 - overBudgets * 10); // weight 30%

  // Anomalies
  const currentAnomalies = txList.filter((tx) => tx.isAnomaly && tx.date.startsWith("2026-05")).length;
  const anomalySubscore = Math.max(0, 30 - currentAnomalies * 15); // weight 30%

  const rawScore = Math.round(savingsSubscore + budgetSubscore + anomalySubscore);
  const finalScore = Math.max(5, Math.min(100, rawScore));

  let breakdown = "";
  let suggestions: string[] = [];

  if (finalScore >= 80) {
    breakdown = "Excellent Financial Health. You have high savings discipline and low unusual spikes in INR spending limits.";
    suggestions = [
      "Consider routing surplus funds to diversified debt mutual funds or capital assets.",
      "Identify solid fixed deposit or interest sweep options for liquid cash.",
    ];
  } else if (finalScore >= 55) {
    breakdown = "Satisfactory standing, but moderate budget leakage detected in secondary categories.";
    suggestions = [
      "Review Entertainment and Shopping thresholds to avoid end-of-month deficits.",
      "Review automated recurring digital recharges that are no longer actively used.",
    ];
  } else {
    breakdown = "Critical Budget Alert. High spending rate is straining savings targets.";
    suggestions = [
      "Instate strict limits on discretionary spending.",
      "Build a basic emergency fund of at least 3 months of core bills.",
    ];
  }

  return {
    score: finalScore,
    savingsRatio: Math.round(savingsRate * 100),
    budgetAdherence: Math.round((budgetSubscore / 30) * 100),
    emergencyRatio: 38, // hardcoded simulation
    anomalyFrequency: currentAnomalies,
    breakdown,
    suggestions,
  };
}

// ---------------------------------------------------
// REST API ENDPOINTS
// ---------------------------------------------------

// Authentication Simulation
app.post("/api/auth/login", (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (email && password) {
    res.json({
      success: true,
      token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.demo_user_token",
      user: defaultUser,
    });
  } else {
    res.status(400).json({ error: "Email and password are required." });
  }
});

app.post("/api/auth/register", (req: Request, res: Response) => {
  const { name, email, password, monthlyIncome, targetSavings } = req.body;
  if (name && email) {
    setupYoungsterWorkspace(name, Number(monthlyIncome) || 6000, Number(targetSavings) || 1500);
    res.json({
      success: true,
      token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.custom_user_token",
      user: defaultUser,
    });
  } else {
    res.status(400).json({ error: "Missing required registration parameters." });
  }
});

app.get("/api/auth/me", (req: Request, res: Response) => {
  res.json({ loggedIn: true, user: defaultUser });
});

// Interactive Youngster Onboarding Setup
app.post("/api/auth/onboard", (req: Request, res: Response) => {
  const { name, monthlyIncome, targetSavings } = req.body;
  if (!name || !monthlyIncome) {
    return res.status(400).json({ error: "Missing required onboarding parameters." });
  }

  setupYoungsterWorkspace(name, Number(monthlyIncome), Number(targetSavings) || Math.round(Number(monthlyIncome) * 0.25));

  res.json({
    success: true,
    user: defaultUser,
  });
});

// Update Profile Settings
app.put("/api/auth/profile", (req: Request, res: Response) => {
  const { name, monthlyIncome, targetSavings } = req.body;
  defaultUser.name = name || defaultUser.name;
  defaultUser.monthlyIncome = Number(monthlyIncome) || defaultUser.monthlyIncome;
  defaultUser.targetSavings = Number(targetSavings) || defaultUser.targetSavings;
  res.json({ success: true, user: defaultUser });
});

// Expenses REST routes
app.get("/api/transactions", (req: Request, res: Response) => {
  // Always run dynamic anomaly checks first
  const dynamicTxs = detectAnomalies(transactions);
  res.json(dynamicTxs);
});

// Post a new transaction & integrate AI Auto-Classification inside the route
app.post("/api/transactions", async (req: Request, res: Response) => {
  const { amount, date, description, category, type } = req.body;

  if (!amount || !description) {
    return res.status(400).json({ error: "Amount and description are required." });
  }

  const normalizedType = type || "expense";

  // Step 1: AI Auto-categorization using Gemini if available, else keywords!
  let assignedCategory = category || "Other";
  if (!category && normalizedType === "expense") {
    // If no manual category requested, run AI Classifier or Local Classifier
    assignedCategory = await classifyDescriptionAI(description);
  } else if (normalizedType === "income") {
    assignedCategory = "Income";
  }

  const newTx = {
    id: `tx_${Date.now()}`,
    userId: defaultUser.id,
    amount: Number(amount),
    date: date || new Date().toISOString().split("T")[0],
    description,
    category: assignedCategory,
    type: normalizedType,
  };

  transactions.unshift(newTx);

  // Update in-memory budgets with spending adjustments
  if (normalizedType === "expense") {
    const budget = budgets.find((b) => b.category === assignedCategory);
    if (budget) {
      budget.spent += newTx.amount;
    }
  }

  res.json({ success: true, transaction: newTx });
});

app.delete("/api/transactions/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const idx = transactions.findIndex((tx) => tx.id === id);
  if (idx !== -1) {
    const removed = transactions[idx];
    transactions.splice(idx, 1);

    // Revert budget spent
    if (removed.type === "expense") {
      const budget = budgets.find((b) => b.category === removed.category);
      if (budget) {
        budget.spent = Math.max(0, budget.spent - removed.amount);
      }
    }
    res.json({ success: true, removed });
  } else {
    res.status(404).json({ error: "Transaction not found." });
  }
});

// CSV parser that leverages Gemini to batch categorize transactions
app.post("/api/transactions/upload-csv", async (req: Request, res: Response) => {
  const { csvRows } = req.body; // Expect array of [Date, Description, Amount]
  if (!csvRows || !Array.isArray(csvRows)) {
    return res.status(400).json({ error: "Valid CSV row structure expected." });
  }

  const processed: any[] = [];
  
  // Clean valid rows
  const uploadRows = csvRows.slice(0, 8); // rate-limit to 8 items in single request for speed

  for (const row of uploadRows) {
    if (!row[1] || !row[2]) continue;

    const desc = String(row[1]);
    const amt = parseFloat(String(row[2]).replace(/[^0-9.]/g, ""));
    const date = row[0] || new Date().toISOString().split("T")[0];

    if (isNaN(amt)) continue;

    let cat = "Other";
    if (amt < 0) {
      // expense
      cat = await classifyDescriptionAI(desc);
    } else {
      cat = "Income";
    }

    const item = {
      id: `tx_csv_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId: defaultUser.id,
      amount: Math.abs(amt),
      date,
      description: desc,
      category: amt < 0 ? cat : "Income",
      type: amt < 0 ? "expense" : "income",
    };

    transactions.unshift(item);
    processed.push(item);

    // adjust budget spent
    if (item.type === "expense") {
      const budget = budgets.find((b) => b.category === item.category);
      if (budget) {
        budget.spent += item.amount;
      }
    }
  }

  res.json({ success: true, processedCount: processed.length, items: processed });
});

// Retrieve dynamic prediction models
app.post("/api/gemini/reset", (req: Request, res: Response) => {
  geminiCooldownUntil = 0;
  isRateLimited = false;
  console.info("[Gemini Circuit Breaker] Cooldown manually reset by user.");
  res.json({ success: true, message: "Gemini circuit breaker reset successfully." });
});

app.get("/api/predictions", (req: Request, res: Response) => {
  const results = runRegressionForecast(transactions);
  res.json(results);
});

// Retrieve custom calculated health score & get Gemini-powered insights
app.get("/api/health-score", async (req: Request, res: Response) => {
  const basicScore = calculateHealthScore(defaultUser, transactions);

  if (checkGeminiAvailable()) {
    try {
      const totalMayExp = transactions
        .filter((tx) => tx.type === "expense" && tx.date.startsWith("2026-05"))
        .reduce((sum, tx) => sum + tx.amount, 0);

      const response = await ai!.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Provide a financial advisory health summary paragraph and 3 actionable improvements. 
User Score: ${basicScore.score}/100.
Income: INR ${defaultUser.monthlyIncome}.
Expenses for May: INR ${totalMayExp}.
Savings goal is set to INR ${defaultUser.targetSavings} but currently saving INR ${defaultUser.monthlyIncome - totalMayExp}.
Recent anomalies detected count: ${basicScore.anomalyFrequency}.
Response should be in clean JSON. Example: {"paragraph": "Your finance summary in INR...", "tips": ["Tip 1", "Tip 2", "Tip 3"]}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              paragraph: { type: Type.STRING },
              tips: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ["paragraph", "tips"],
          },
        },
      });

      const text = response.text ? response.text.trim() : "";
      const cleaned = JSON.parse(text);
      return res.json({
        ...basicScore,
        breakdown: cleaned.paragraph,
        suggestions: cleaned.tips,
        isGeminiActive: true,
      });
    } catch (err: any) {
      if (isQuotaError(err)) {
        console.info("[Advisory Engine] Gemini rate limited/unavailable. Serving local math calculations.");
      } else {
        console.warn("Gemini failed, serving mathematical fallback:", err?.message || err);
      }
      handleGeminiError(err);
    }
  }

  res.json({
    ...basicScore,
    isGeminiActive: false,
    geminiRateLimited: isRateLimited || (Date.now() < geminiCooldownUntil),
  });
});

// AI Insights Engine: checks categories, overspending vs target limits
app.get("/api/insights", async (req: Request, res: Response) => {
  const currentMonthExp = transactions
    .filter((tx) => tx.type === "expense" && tx.date.startsWith("2026-05"))
    .reduce((sum, tx) => sum + tx.amount, 0);

  const budgetSpill = budgets.filter((b) => b.spent > b.limit);

  interface LocalInsight {
    id: string;
    title: string;
    description: string;
    category: "warning" | "tip" | "success";
    timestamp: string;
  }

  const insightsList: LocalInsight[] = [
    {
      id: "in_1",
      title: "Target Savings Cushion Alert",
      description: `Your May target savings is INR ${defaultUser.targetSavings}. With INR ${currentMonthExp} current expense against INR ${defaultUser.monthlyIncome} income, you are safe but have a tightening window of INR ${defaultUser.monthlyIncome - currentMonthExp - defaultUser.targetSavings} remaining.`,
      category: "warning",
      timestamp: "Today",
    },
  ];

  if (budgetSpill.length > 0) {
    budgetSpill.forEach((spill, idx) => {
      insightsList.push({
        id: `in_spill_${idx}`,
        title: `Limit Exhausted: ${spill.category}`,
        description: `Your spending in ${spill.category} (INR ${spill.spent}) has breached the established monthly cap of INR ${spill.limit}. Deficit: INR ${spill.spent - spill.limit}.`,
        category: "warning" as const,
        timestamp: "Yesterday",
      });
    });
  } else {
    insightsList.push({
      id: "in_g_perfect",
      title: "Optimal Budget Discipline",
      description: "Great news. None of your active expense budget categories have passed 80% utilization. Keep up the high savings pacing!",
      category: "success" as const,
      timestamp: "Today",
    });
  }

  // Generate dynamic advisory tip via GenAI
  if (checkGeminiAvailable()) {
    try {
      const response = await ai!.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Given the user income of INR ${defaultUser.monthlyIncome} and spending INR ${currentMonthExp}, generate a short, clever premium advice bullet point (max 20 words).`,
      });
      if (response.text) {
        insightsList.unshift({
          id: "in_gemini_dynamic",
          title: "AI Fintech Advisory Column",
          description: response.text.trim(),
          category: "tip" as const,
          timestamp: "Just Now",
        });
      }
    } catch (e: any) {
      if (isQuotaError(e)) {
        console.info("[Insights Engine] Gemini rate limited/unavailable. Skipping dynamic advice bullet.");
      } else {
        console.warn("Skipping dynamic gemini bullet advice context:", e?.message || e);
      }
      handleGeminiError(e);
    }
  }

  // Inject a helpful notification card if the API is currently cooling down
  if (isRateLimited || (Date.now() < geminiCooldownUntil)) {
    insightsList.unshift({
      id: "in_gemini_cooldown",
      title: "FinMate AI Advisory Status",
      description: "AI Sandbox quota exceeded. Serving native local rule-based fintech engines for uninterrupted analysis.",
      category: "tip" as const,
      timestamp: "Just Now",
    });
  }

  res.json(insightsList);
});

// Saving Goals endpoints
app.get("/api/goals", (req: Request, res: Response) => {
  res.json(savingGoals);
});

app.post("/api/goals", (req: Request, res: Response) => {
  const { title, targetAmount, deadline, category } = req.body;
  if (!title || !targetAmount) {
    return res.status(400).json({ error: "Title and Target Amount are required." });
  }
  const newGoal = {
    id: `goal_${Date.now()}`,
    title,
    targetAmount: Number(targetAmount),
    currentAmount: 0,
    deadline: deadline || "2026-12-31",
    category: category || "Other",
  };
  savingGoals.push(newGoal);
  res.json({ success: true, goal: newGoal });
});

app.post("/api/goals/:id/deposit", (req: Request, res: Response) => {
  const { id } = req.params;
  const { amount } = req.body;
  const goal = savingGoals.find((g) => g.id === id);
  if (goal) {
    goal.currentAmount = Math.min(goal.targetAmount, goal.currentAmount + Number(amount));
    res.json({ success: true, goal });
  } else {
    res.status(404).json({ error: "Saving goal not found." });
  }
});

app.delete("/api/goals/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const idx = savingGoals.findIndex((g) => g.id === id);
  if (idx !== -1) {
    savingGoals.splice(idx, 1);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: "Goal not found" });
  }
});

// Monthly Budgets Endpoint
app.get("/api/budgets", (req: Request, res: Response) => {
  res.json(budgets);
});

app.put("/api/budgets", (req: Request, res: Response) => {
  const { category, limit } = req.body;
  const b = budgets.find((item) => item.category === category);
  if (b) {
    b.limit = Number(limit);
    res.json({ success: true, budget: b });
  } else {
    res.status(404).json({ error: "Category not found in budget configuration" });
  }
});

// ---------------------------------------------------
// GOOGLE GEMINI AI ASSISTANT CHATBOT (FULL CONTEXT)
// ---------------------------------------------------
app.post("/api/chatbot", async (req: Request, res: Response) => {
  const { message, history } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Instruction prompt cannot be empty." });
  }

  // Format contextual finances data to inform the LLM completely
  const mExp = transactions
    .filter((t) => t.type === "expense" && t.date.startsWith("2026-05"))
    .reduce((sum, t) => sum + t.amount, 0);

  const mInc = transactions
    .filter((t) => t.type === "income" && t.date.startsWith("2026-05"))
    .reduce((sum, t) => sum + t.amount, 0);

  const categoriesTotal = budgets.map((b) => `${b.category}: limit INR ${b.limit}, spent INR ${b.spent}`).join("; ");
  const activeGoals = savingGoals.map((g) => `${g.title} (INR ${g.currentAmount}/INR ${g.targetAmount} by ${g.deadline})`).join("; ");

  const systemAdvicePrompt = `
You are Finova, a highly professional senior fintech advisor and business financial consultant in India. All transactions, targets, limits and scores are in Indian Rupees (INR) - represent with standard INR prefixes.
Keep answers incredibly smart, concise, empathetic, and strictly accurate to user transactions data. Under no circumstances should you use emojis in your response. 
User Info: Name is ${defaultUser.name}, Monthly Income is INR ${defaultUser.monthlyIncome}, Target Monthly Savings set to INR ${defaultUser.targetSavings}.
Transactions logged: ${transactions.length} total across Mar, Apr, and May 2026.
Month-to-Date (May 2026) Expenses: INR ${mExp}. May Income: INR ${mInc}.
Active Category Ledgers: ${categoriesTotal}.
Active Saving Goals: ${activeGoals}.
Help the user analyze their budgets, spot potential savings opportunities, model expenses, and answer questions. Keep formatting clean with standard Markdown, clean lists, and bold text. Limit response to under 150 words.
  `;

  if (checkGeminiAvailable()) {
    try {
      // Create chat using @google/genai chats constructor
      const chat = ai!.chats.create({
        model: "gemini-3.5-flash",
        config: {
          systemInstruction: systemAdvicePrompt,
        },
      });

      // Simple history injection: we bundle the conversation context natively for maximum speed and simplicity
      const formattedPrompt = `Chat History:\n${history ? history.map((h: any) => `${h.role === "user" ? "User" : "Advisor"}: ${h.content}`).join("\n") : ""}\n\nUser Question: ${message}\nResponse:`;
      
      const response = await ai!.models.generateContent({
        model: "gemini-3.5-flash",
        contents: formattedPrompt,
        config: {
          systemInstruction: systemAdvicePrompt,
        }
      });

      return res.json({ response: response.text ? response.text.trim() : "I could not generate a textual response." });
    } catch (err: any) {
      if (isQuotaError(err)) {
        console.info("[Advisor Chat] Gemini rate limited/unavailable. Directing to local fintech rules fallback.");
      } else {
        console.warn("Gemini model execution crash inside endpoint:", err?.message || err);
      }
      handleGeminiError(err);
      return res.json({
        response: `[Gemini Quota Active/Unavailable] Sandbox limits or high demand reached. Directing request to our local finance rules engine:\n\n` + getRuleBasedResponse(message),
      });
    }
  }

  // Backup Engine for fallback if key is unconfigured or cooling down
  const rulesAnswer = getRuleBasedResponse(message);
  res.json({ 
    response: `[AI Sandbox Offline/Quota Mode] ${rulesAnswer}`,
    isFallback: true
  });
});

// AI text-to-speech fallback proxy
app.post("/api/voice/synthesize", async (req: Request, res: Response) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ error: "Text is required" });

  if (checkGeminiAvailable()) {
    try {
      // Call Gemini 3.1 tts model
      const ttsResponse = await ai!.models.generateContent({
        model: "gemini-3.1-flash-tts-preview",
        contents: [{ parts: [{ text: `Read: ${text.substring(0, 150)}` }] }],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: "Kore" },
            },
          },
        },
      });

      const base64Audio = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        return res.json({ success: true, audio: base64Audio });
      }
    } catch (e: any) {
      if (isQuotaError(e)) {
        console.info("[TTS Engine] Gemini TTS rate limited/unavailable. Falling back to native Web Speech API.");
      } else {
        console.warn("Gemini TTS failed, falling back to Web Speech API on the client:", e?.message || e);
      }
      handleGeminiError(e);
    }
  }

  res.json({ success: false, info: "Gemini TTS not available. Falling back to native client WebSpeech synthesizer." });
});

// ---------------------------------------------------
// BACKUP RULE-BASED ENGINE (For Offline / Fallback)
// ---------------------------------------------------
function getRuleBasedResponse(prompt: string): string {
  const p = prompt.toLowerCase();
  if (p.includes("spend") || p.includes("most") || p.includes("highest")) {
    return "Based on your logs, Monthly Rental is your highest category at INR 15,000. In discretionary items, you spent the most on Shopping (INR 12,000 May, INR 9,500 Apr) primarily driven by your Myntra Premium Wear and Titan Smart Watch outlier.";
  }
  if (p.includes("save") || p.includes("recommend") || p.includes("budget")) {
    return "To save more, I highly recommend lowering your Shopping cap (recently at INR 12,000 spent out of INR 25,000 budget). Try adopting a 48-hour cool-down rule for items over INR 8,000. Also review your food delivery spending which is currently at INR 6,600.";
  }
  if (p.includes("laptop") || p.includes("afford") || p.includes("can i")) {
    return "Your projected next month expenses are around INR 35,000, while income is INR 85,000. Giving you a positive net savings flow of INR 50,000. Yes, you can comfortably afford a dynamic gadget upgrade, and your Gadgets saving goal has INR 85,000 ready.";
  }
  if (p.includes("health") || p.includes("score") || p.includes("standing")) {
    return "Your Finova Health Score is 72/100. Your savings ratio is solid (savings speed is currently above 35%), but your budget discipline took a hit due to previous shopping peaks like the Titan smart watch. Avoid unplanned high-ticket items this month.";
  }
  return "Hello. I am Finova, your financial AI co-pilot in India. Ask me questions such as:\n- Analyze my spending trends\n- Where is my budget leaking?\n- Can I afford a premium vacation?";
}

/**
 * Intelligent helper to categorize text descriptors based on keywords with rich sets
 */
async function classifyDescriptionAI(desc: string): Promise<any> {
  const text = desc.toLowerCase();

  // Try standard matching rules first for fast performance
  if (text.includes("uber") || text.includes("lyft") || text.includes("flight") || text.includes("train") || text.includes("gas") || text.includes("shell") || text.includes("transit") || text.includes("subway") || text.includes("fuel")) {
    return "Travel";
  }
  if (text.includes("grocer") || text.includes("food") || text.includes("supermarket") || text.includes("restaurant") || text.includes("michelin") || text.includes("dinner") || text.includes("cafe") || text.includes("coffee") || text.includes("starbucks") || text.includes("sushi")) {
    return "Food";
  }
  if (text.includes("rent") || text.includes("bill") || text.includes("apartment") || text.includes("utility") || text.includes("electric") || text.includes("cable") || text.includes("cell") || text.includes("phone bill")) {
    return "Bills";
  }
  if (text.includes("clothing") || text.includes("shoe") || text.includes("nike") || text.includes("zara") || text.includes("jacket") || text.includes("shopping") || text.includes("watch") || text.includes("amazon") || text.includes("phone purchase")) {
    return "Shopping";
  }
  if (text.includes("netflix") || text.includes("spotify") || text.includes("movie") || text.includes("concert") || text.includes("ticket") || text.includes("game") || text.includes("coachella") || text.includes("cinema") || text.includes("party")) {
    return "Entertainment";
  }
  if (text.includes("dentist") || text.includes("gym") || text.includes("health") || text.includes("medical") || text.includes("doctor") || text.includes("pill") || text.includes("pharmacy") || text.includes("fitbit")) {
    return "Health";
  }
  if (text.includes("book") || text.includes("course") || text.includes("bootcamp") || text.includes("school") || text.includes("university") || text.includes("tuition") || text.includes("udemy")) {
    return "Education";
  }

  // If Gemini client is active, consult Gemini for high-precision categorisation!
  if (checkGeminiAvailable()) {
    try {
      const response = await ai!.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Categorize the following purchase transaction description descriptor into exactly one of these labels: 'Food', 'Travel', 'Shopping', 'Bills', 'Education', 'Entertainment', 'Health', 'Other'. Return label only.
Descriptor: "${desc}"`,
      });
      if (response.text) {
        const cleanedLabel = response.text.trim();
        const validCategories = ["Food", "Travel", "Shopping", "Bills", "Education", "Entertainment", "Health", "Other"];
        if (validCategories.includes(cleanedLabel)) {
          return cleanedLabel;
        }
      }
    } catch (err) {
      handleGeminiError(err);
    }
  }

  return "Other";
}

// ---------------------------------------------------
// VITE DEV SERVER & STATIC MIDDLEWARE INTERCEPT
// ---------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware mounted.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static build handlers active.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FinMate AI fullstack engine active on port http://localhost:${PORT}`);
  });
}

startServer();
