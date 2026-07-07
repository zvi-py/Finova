# FinMate AI: Production-Level Personal Finance Co-Pilot

FinMate AI is an advanced, high-fidelity full-stack AI-powered personal financial assistant designed for recruiters, hackathons, and engineering submissions. Built around a glassmorphic FinTech UX theme, it features dynamic cashflow insights, predictive spending algorithms (Machine Learning based Ordinary Least Squares slope trends), statistical anomaly scanners (rolling sigma variance detection rules), compound Systematic Investment Plan (SIP) simulations, bank CSV parsing, real-time voice speech synthesis, and secure contextual chat queries powered by model APIs (Google Gemini).

---

## 🛠 Complete System Architecture

### 1. Unified Information Context Integration Pipeline
The system prevents vulnerabilities or exposing private keys:
```
  [ PREMIUM RESPONSIVE CLIENT - React ]
                   │
           API Router Payload:
           /api/chatbot (with user query + chat logs)
                   │
                   ▼
  [ SECURE EXPRESS STORAGE PROXIES - Node.js ]
                   │
        Loads User Categories & Saving Goals
        Injects parameters into System Prompt Context
                   │
                   ▼
  [ GOOGLE GEMINI AI - Models Engine ]
                   │
         Refines tailored financial analysis
```

### 2. Multi-Entity Relational Schema (PostgreSQL Prisma)
```prisma
model User {
  id            String         @id @default(uuid())
  name          String
  email         String         @unique
  passwordHash  String
  monthlyIncome Float
  targetSavings Float
  joinedAt      DateTime       @default(now())
  transactions  Transaction[]
  goals         SavingGoal[]
}

model Transaction {
  id            String         @id @default(uuid())
  userId        String
  user          User           @relation(fields: [userId], references: [id])
  amount        Float
  date          DateTime
  description   String
  category      String
  type          String         // "income" | "expense"
  isAnomaly     Boolean        @default(false)
  anomalyReason String?
}
```

---

## 🤖 AI / ML Pipeline Operations

### A. Linear Regression Spend Forecasting (OLS)
For trend predictions, the back-end aggregates costs by cycle. It tracks index variables as $x$ and costs as $y$, solving the ordinary least squares slope:

$$m = \frac{N\sum(xy) - \sum x \sum y}{N\sum(x^2) - (\sum x)^2}$$

The trend trajectory is projected onto the next index target node $x_{next}$ to forecast subsequent expenditures.

### B. Statistical Outliers Anomaly Detector
Anomalies identify transaction volatility dynamically using Category moving standard deviations:

$$\text{Threshold Limit } (T) = \text{Average } (\mu) + 1.8 \times \text{Standard Deviation } (\sigma)$$

Any transaction above threshold $T$ exceeding a $250 absolute limits node represents a statistical anomaly.

---

## 🚀 Installation & Local Launch

### Prerequisites
- Node.js version 18+ (20 recommended)
- A Google AI Studio API Secret Key

### Standard Launch
1. Clone / download this directory.
2. Open terminal in root folder and install packages:
   ```bash
   npm install
   ```
3. Set up environment variables inside `.env`:
   ```env
   GEMINI_API_KEY="your_google_ai_studio_secret_key"
   NODE_ENV="development"
   ```
4. Start the live hot-reload full-stack development environment:
   ```bash
   npm run dev
   ```
5. Open your local browser to retrieve: `http://localhost:3000`

---

## ☁ Production Deployments Plan

### Option A: Railway or Render (Combined Node + React Server)
1. Link your GitHub repository to Railway or Render dashboards.
2. Connect your secure environment parameters: `GEMINI_API_KEY` and set `NODE_ENV` to `"production"`.
3. Set Build command to: `npm run build`
4. Set Boot script to: `npm run start` (or `node dist/server.cjs`)
5. The combined build compiles the SPA static files beautifully inside `dist/` and runs the Express API on Port `3000`.

### Option B: Split Stack (Vercel Frontend + Railway Backend)
- **Frontend Vercel**: Supply `dist/` folder outputs. Customize redirects inside `vercel.json` pointing to your decoupled Railway backend for `/api/*` fetch targets.
- **Backend Railway/Render**: Host the Node.js Express server with a cloud databases service like Supabase PostgreSQL.

---

## 🎓 HR Recruiter & Final Year Exam Q&As

#### Q1. Why does the application wrap Gemini API in backend Express routes rather than direct browser endpoints?
*Answer*: Accessing Google Gemini directly inside client-side bundles is an anti-pattern. If done, users can extract your private API tokens directly via Network Inspect dev tools. Directing traffic to `/api/chatbot` proxy keeps secrets insulated, while allowing you to sanitize, structure, and inject rich ledger parameters into system prompt targets dynamically.

#### Q2. Explain standard-deviation outlier anomaly filtering versus traditional preset limits.
*Answer*: Simple presets like "flag anything above $400" are non-adaptive. For example, a $400 rent bill is expected, while a $400 restaurant trip is an extreme anomaly. Standard Deviation filters look at standardCategory variance. A splurge in Shopping is flagged if it exceeds standard historical averages $(\mu)$ by $1.8\sigma$, making alerts intelligent and habit-sensitive.

#### Q3. How does the Forecasting OLS linear regression scale over long timeline periods?
*Answer*: While linear regression detects high-level trajectory vectors (upward vs downward paths), it struggles with seasonal spikes (like Christmas shopping). As historical data points increase, the back-end balances slope analysis with category month-on-month averages to insulate predictions from seasonal fluctuations.

---

## 🌟 Resume Bullet points Project Description
- **AI Personal Finance Assistant & Trend Modeler**: Designed and deployed a dark glassmomorphic full-stack dashboard utilizing React 19, Express, Recharts, and Google Gemini.
- **Dynamic Trend Modeling & Outliers Filtering**: Programmed ordinary least squares linear regression engines resolving next-month budgeting predictions. Implemented standard deviation filters $(\mu + 1.8\sigma)$ capturing suspicious card transactions in real-time.
- **CSV Statements Multi-Stream Parsing**: Developed statement parser that leverages server-level parallelized categorization, achieving complete statement classifications automatically.
