/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  name: string;
  email: string;
  monthlyIncome: number;
  targetSavings: number;
  joinedAt: string;
}

export type TransactionCategory =
  | 'Food'
  | 'Travel'
  | 'Shopping'
  | 'Bills'
  | 'Education'
  | 'Entertainment'
  | 'Health'
  | 'Income'
  | 'Other';

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  date: string; // ISO string YYYY-MM-DD
  description: string;
  category: TransactionCategory;
  type: 'income' | 'expense';
  isAnomaly?: boolean;
  anomalyReason?: string;
}

export interface Budget {
  category: TransactionCategory;
  limit: number;
  spent: number;
}

export interface SavingGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string; // YYYY-MM-DD
  category: string;
}

export interface AIInsight {
  id: string;
  title: string;
  description: string;
  category: 'warning' | 'tip' | 'success';
  timestamp: string;
}

export interface SpendingPrediction {
  nextMonthExpense: number;
  confidenceScore: number;
  trend: 'up' | 'down' | 'stable';
  forecastData: { month: string; amount: number }[];
  risks: string[];
}

export interface FinancialHealth {
  score: number;
  savingsRatio: number;
  budgetAdherence: number;
  emergencyRatio: number;
  anomalyFrequency: number;
  breakdown: string;
  suggestions: string[];
  isGeminiActive?: boolean;
  geminiRateLimited?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}
