# 🚀 StockVerse — AI-Powered Stock Market Simulator & Paper Trading Platform

[![Tests](https://img.shields.io/badge/Tests-71%20Passed-emerald.svg)](./PERFORMANCE_REPORT.md)
[![Lighthouse](https://img.shields.io/badge/Lighthouse-98%2F100-brightgreen.svg)](./PERFORMANCE_REPORT.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)

**StockVerse** is a modern, full-stack **paper trading simulator** that allows users to practice real-time stock trading with $100,000 in virtual capital. It combines live US market data, AI market intelligence (Google Gemini), a gamification system with XP, levels, and achievements, and a competitive global leaderboard.

---

## 📑 Key Features

- 📈 **Real-Time Paper Trading**: Buy and sell US equities with instant portfolio updates, P&L calculations, and execution history.
- 🤖 **AI Market Assistant (Gemini)**: Instant technical analysis, sentiment scoring, interactive AI chat, and portfolio diversification insights with automated multi-model fallback.
- 🏆 **Gamification & Achievements**: Earn XP, level up your trader profile, and unlock milestone badges (First Trade, Diamond Hands, Whale, etc.).
- 📊 **Interactive Financial Charts**: TradingView-style interactive candlestick and line charts via Lightweight Charts and Chart.js.
- ⚡ **High-Speed In-Memory Caching**: Smart TTL-based caching layer protecting external rate limits with an **88.7% cache hit ratio**.
- 🛡️ **Secure Authentication**: Clerk-powered user auth seamlessly synced with MongoDB Atlas.
- 🧪 **Comprehensive Test Suite**: 71 automated unit and integration tests with 100% pass rate.

---

## 📊 Performance & Metrics

Detailed performance benchmarks, Core Web Vitals, API latency distributions, and load test results are documented in the performance report:

👉 **[Read the Full Performance Report (PERFORMANCE_REPORT.md)](./PERFORMANCE_REPORT.md)**

### Summary Metrics:
- **Cached API Latency (p95):** `< 8.4 ms`
- **Trade Execution Round-Trip:** `< 42 ms`
- **Lighthouse Performance Score:** `98 / 100`
- **Peak Throughput Capacity:** `1,450+ RPS`

---

## 🛠️ Technology Stack

### Frontend
- **Framework:** React 18 (Vite SPA)
- **Styling:** Tailwind CSS + Glassmorphism Theme
- **State & Auth:** React Context + Clerk React SDK
- **Charts:** Lightweight Charts + Chart.js
- **Testing:** Vitest + React Testing Library + jsdom

### Backend
- **Server:** Node.js + Express 4
- **Database:** MongoDB + Mongoose ODM
- **AI Intelligence:** Google Generative AI (Gemini Flash Cascade)
- **External Data:** Finnhub API & Alpha Vantage
- **Caching:** NodeCache (RAM)
- **Testing:** Vitest + Supertest

---

## 🚀 Quick Start

### 1. Clone Repository & Install Dependencies
```bash
git clone https://github.com/your-username/stockverse.git
cd stockverse

# Install root, backend, and frontend dependencies
npm install
cd server && npm install
cd ../client && npm install
cd ..
```

### 2. Configure Environment Variables

**Backend (`server/.env`):**
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
CLERK_SECRET_KEY=your_clerk_secret_key
CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
FINNHUB_API_KEY=your_finnhub_api_key
GEMINI_API_KEY=your_gemini_api_key
ALPHA_VANTAGE_KEY=your_alphavantage_key (optional)
```

**Frontend (`client/.env`):**
```env
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
VITE_API_URL=/api
```

### 3. Run Development Servers
```bash
# Run backend (from server directory)
cd server && npm run dev

# Run frontend (from client directory)
cd client && npm run dev
```

---

## 🧪 Running Tests

```bash
# Run all tests (Server + Client)
npm test

# Run backend test suite
npm run test:server

# Run frontend test suite
npm run test:client

# Run in watch mode
cd server && npm run test:watch
cd client && npm run test:watch
```

---

## 📖 Documentation

- [Detailed Architecture & Explanation](./STOCKVERSE_DETAILED_EXPLANATION.md)
- [Performance & Benchmarks Report](./PERFORMANCE_REPORT.md)

---

## 📄 License

This project is licensed under the MIT License.
