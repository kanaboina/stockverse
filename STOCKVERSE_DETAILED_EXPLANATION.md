# StockVerse — Detailed Project Explanation

> **StockVerse** is a full-stack **paper trading simulator** that lets users practice stock trading with $100,000 of virtual money using real-time US market data, AI-powered analysis (Google Gemini), a gamification system (XP, levels, achievements), and a competitive leaderboard.

---

## Table of Contents

1. [High-Level Architecture](#1-high-level-architecture)
2. [Technology Stack](#2-technology-stack)
3. [Project Directory Structure](#3-project-directory-structure)
4. [Environment Variables & Configuration](#4-environment-variables--configuration)
5. [Database Models (MongoDB / Mongoose)](#5-database-models-mongodb--mongoose)
6. [Authentication Flow (Clerk)](#6-authentication-flow-clerk)
7. [Backend — Server Details](#7-backend--server-details)
   - 7.1 [Entry Point — `server.js`](#71-entry-point--serverjs)
   - 7.2 [Middleware](#72-middleware)
   - 7.3 [Services](#73-services)
   - 7.4 [API Routes (All Endpoints)](#74-api-routes-all-endpoints)
8. [Frontend — Client Details](#8-frontend--client-details)
   - 8.1 [Entry Point & Providers](#81-entry-point--providers)
   - 8.2 [Routing & Pages](#82-routing--pages)
   - 8.3 [Components](#83-components)
   - 8.4 [Context (State Management)](#84-context-state-management)
   - 8.5 [API Service Layer](#85-api-service-layer)
   - 8.6 [Styling & Design System](#86-styling--design-system)
9. [Core Feature Walkthroughs](#9-core-feature-walkthroughs)
   - 9.1 [Paper Trading (Buy & Sell)](#91-paper-trading-buy--sell)
   - 9.2 [AI Analysis & Chatbot](#92-ai-analysis--chatbot)
   - 9.3 [Gamification System](#93-gamification-system)
   - 9.4 [Leaderboard](#94-leaderboard)
   - 9.5 [Watchlist](#95-watchlist)
   - 9.6 [Portfolio & Performance Tracking](#96-portfolio--performance-tracking)
10. [External API Integrations](#10-external-api-integrations)
11. [Caching Strategy](#11-caching-strategy)
12. [How to Run the Project](#12-how-to-run-the-project)

---

## 1. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                          BROWSER (Client)                          │
│  React 18 + Vite + TailwindCSS + Clerk React SDK                  │
│  Pages: Landing, Dashboard, StockDetail, Portfolio, Watchlist,     │
│         Leaderboard, AIAdvisor, News, Screener, Profile            │
│  Floating AIChatbot widget on every page                           │
└──────────────────────────────┬──────────────────────────────────────┘
                               │  HTTP (Axios)
                               │  Bearer Token (Clerk JWT)
                               │
                    ┌──────────▼──────────┐
                    │    Vite Dev Proxy    │   /api → localhost:5000
                    └──────────┬──────────┘
                               │
┌──────────────────────────────▼──────────────────────────────────────┐
│                        EXPRESS SERVER (API)                         │
│  Clerk Middleware → Auth Middleware → Route Handlers                │
│  Rate Limiting · HTTP Error Logging · Async Error Handling         │
├────────────────────────────────────────────────────────────────────-┤
│  Routes:  /api/auth   /api/stocks   /api/portfolio   /api/trading  │
│           /api/watchlist   /api/ai   /api/news   /api/leaderboard  │
├────────────────────────────────────────────────────────────────────-┤
│  Services:  stockService (Finnhub / Alpha Vantage + node-cache)    │
│             aiService   (Google Gemini with model fallback chain)  │
└──────────────┬────────────────────────┬────────────────────────────┘
               │                        │
    ┌──────────▼──────────┐  ┌──────────▼──────────┐
    │   MongoDB Atlas      │  │   External APIs      │
    │   ─ Users            │  │   ─ Finnhub          │
    │   ─ Transactions     │  │   ─ Alpha Vantage    │
    │   ─ Watchlists       │  │   ─ Google Gemini    │
    └─────────────────────-┘  │   ─ NewsAPI (opt.)   │
                              └──────────────────────┘
```

The application follows a **classic client-server monorepo** pattern. The React client communicates with the Express backend exclusively through REST API calls. In development, Vite proxies `/api` requests to the backend server running on port 5000.

---

## 2. Technology Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| **React** | 18.3.x | UI library (component-based SPA) |
| **Vite** | 5.4.x | Build tool & dev server |
| **React Router DOM** | 6.26.x | Client-side routing |
| **TailwindCSS** | 3.4.x | Utility-first CSS framework |
| **Clerk React** | 5.61.x | Authentication UI (SignIn, SignUp, user management) |
| **Axios** | 1.7.x | HTTP client for API calls |
| **Chart.js + react-chartjs-2** | 4.4.x | Pie charts (portfolio allocation) |
| **Lightweight Charts** | 5.2.x | TradingView-style candlestick/line charts |
| **React Hot Toast** | 2.4.x | Toast notification system |
| **React Icons** | 5.3.x | Icon library |

### Backend
| Technology | Version | Purpose |
|---|---|---|
| **Express** | 4.21.x | Web server framework |
| **Mongoose** | 8.6.x | MongoDB ODM |
| **Clerk Express** | 2.1.x | Server-side Clerk JWT verification |
| **Google Generative AI** | 0.24.x | Gemini API for AI features |
| **Axios** | 1.7.x | Outbound HTTP to Finnhub/Alpha Vantage |
| **node-cache** | 5.1.x | In-memory caching for stock data |
| **bcryptjs** | 2.4.x | Password hashing (legacy support) |
| **jsonwebtoken** | 9.0.x | JWT utilities (legacy support) |
| **express-rate-limit** | 7.4.x | Request rate limiting |
| **express-async-errors** | 3.1.x | Auto-catch async route errors |
| **dotenv** | 16.4.x | Environment variable loading |
| **nodemon** | 3.1.x | Dev auto-restart |

---

## 3. Project Directory Structure

```
stockverse/
├── client/                          # Frontend (React + Vite)
│   ├── index.html                   # HTML shell
│   ├── package.json                 # Client dependencies
│   ├── vite.config.js               # Vite config + dev proxy
│   ├── tailwind.config.js           # Custom Tailwind theme
│   ├── postcss.config.js            # PostCSS for Tailwind
│   ├── .env.example                 # Client env template
│   └── src/
│       ├── main.jsx                 # React entry point + Clerk provider
│       ├── App.jsx                  # Root component + all routes
│       ├── index.css                # Global styles + Tailwind directives
│       ├── context/
│       │   └── AuthContext.jsx      # Auth state (Clerk ↔ Mongo user sync)
│       ├── services/
│       │   └── api.js               # Axios instance + Clerk token interceptor
│       ├── pages/
│       │   ├── Landing.jsx          # Public landing / marketing page
│       │   ├── Dashboard.jsx        # Main dashboard (trending, portfolio summary)
│       │   ├── StockDetail.jsx      # Individual stock page (chart, AI analysis, trade)
│       │   ├── Portfolio.jsx        # Full portfolio view with live P&L
│       │   ├── Watchlist.jsx        # User's watchlist with live prices
│       │   ├── Leaderboard.jsx      # Top traders ranked by P&L / trades / level
│       │   ├── AIAdvisor.jsx        # Dedicated AI chat page
│       │   ├── News.jsx             # Market news feed
│       │   ├── Screener.jsx         # Stock screener / filter page
│       │   ├── Profile.jsx          # User profile, stats, achievements
│       │   ├── Login.jsx            # (Stub — redirects to Clerk)
│       │   └── Register.jsx         # (Stub — redirects to Clerk)
│       └── components/
│           ├── Navbar.jsx           # Top navigation bar
│           ├── ProtectedRoute.jsx   # Auth gate wrapper
│           ├── AIChatbot.jsx        # Floating AI chat widget (bottom-right)
│           ├── StockChart.jsx       # TradingView-style chart (lightweight-charts)
│           ├── StockCard.jsx        # Stock price display card
│           ├── TradeModal.jsx       # Buy/Sell modal dialog
│           ├── PortfolioPieChart.jsx # Portfolio allocation pie chart
│           ├── SentimentMeter.jsx   # AI sentiment gauge display
│           ├── NewsCard.jsx         # News article card
│           └── AchievementBadge.jsx # Achievement/badge display component
│
├── server/                          # Backend (Express + MongoDB)
│   ├── server.js                    # Entry point — sets up Express, Clerk, routes
│   ├── package.json                 # Server dependencies
│   ├── .env.example                 # Server env template
│   ├── config/
│   │   └── db.js                    # MongoDB connection via Mongoose
│   ├── models/
│   │   ├── User.js                  # User schema (balance, holdings, achievements, XP)
│   │   ├── Transaction.js           # Trade history schema (buy/sell records)
│   │   └── Watchlist.js             # Watchlist item schema
│   ├── middleware/
│   │   ├── auth.js                  # Clerk JWT verification + auto-provision Mongo user
│   │   ├── rateLimiter.js           # Rate limiting (60 req/min API, 10 req/15min auth)
│   │   └── httpDebugLog.js          # Logs 4xx/5xx responses + unhandled rejections
│   ├── services/
│   │   ├── stockService.js          # Finnhub & Alpha Vantage API wrapper + caching
│   │   └── aiService.js             # Google Gemini wrapper with model fallback chain
│   └── routes/
│       ├── auth.js                  # GET /me, PUT /profile, POST /reset
│       ├── stocks.js                # Search, quote, profile, history, trending, market status
│       ├── portfolio.js             # Portfolio with live prices, performance over time
│       ├── trading.js               # Buy, Sell, Transaction history + achievements
│       ├── watchlist.js             # CRUD watchlist items with live prices
│       ├── ai.js                    # AI analysis, chat, portfolio insights, sentiment
│       ├── news.js                  # Market news, company-specific news
│       └── leaderboard.js           # Ranked user list (by P&L, trades, or level)
│
├── package-lock.json                # Root lockfile (project name: "andhapaisa")
├── .gitignore
└── README.md
```

---

## 4. Environment Variables & Configuration

### Server (`server/.env`)

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Server port (default: `5000`) |
| `MONGO_URI` | **Yes** | MongoDB Atlas connection string |
| `CLERK_SECRET_KEY` | **Yes** | Clerk backend secret key |
| `CLERK_PUBLISHABLE_KEY` | **Yes** | Clerk publishable key (used by server middleware) |
| `FINNHUB_API_KEY` | **Yes** | Finnhub API key for stock data |
| `GEMINI_API_KEY` | **Yes** | Google AI Studio API key for Gemini |
| `ALPHA_VANTAGE_KEY` | No | Alpha Vantage key (fallback for historical data) |
| `NEWS_API_KEY` | No | NewsAPI key (optional news source) |
| `JWT_SECRET` | No | Legacy JWT secret (not actively used with Clerk) |
| `GEMINI_MODEL` | No | Force a specific Gemini model (overrides fallback chain) |

### Client (`client/.env` or `.env.local`)

| Variable | Required | Description |
|---|---|---|
| `VITE_CLERK_PUBLISHABLE_KEY` | **Yes** | Clerk publishable key for the React SDK |
| `VITE_API_URL` | No | API base URL for production (default: `/api` via Vite proxy) |

The server validates at startup that all critical env vars (`GEMINI_API_KEY`, `FINNHUB_API_KEY`, `MONGO_URI`, `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY`) are present — it exits immediately if any are missing.

---

## 5. Database Models (MongoDB / Mongoose)

### 5.1 User Model (`server/models/User.js`)

The central model storing everything about a trader's account:

```
User {
  clerkUserId:      String (unique, sparse)   ← Links to Clerk identity
  name:             String (required)
  email:            String (required, unique, lowercase)
  password:         String (optional)         ← Legacy, hashed with bcrypt
  avatar:           String                    ← Profile image URL

  balance:          Number (default: 100000)  ← Available cash ($100k start)
  initialBalance:   Number (default: 100000)  ← For return % calculation

  holdings: [{                                ← Current stock positions
    symbol:         String
    name:           String
    quantity:       Number
    avgPrice:       Number                    ← Weighted average purchase price
    totalInvested:  Number                    ← Total $ invested in this stock
  }]

  achievements: [{                            ← Earned badges
    id:             String                    ← Unique badge identifier
    title:          String
    description:    String
    icon:           String (emoji)
    unlockedAt:     Date
  }]

  totalTrades:      Number (default: 0)       ← Lifetime trade count
  profitableTrades: Number (default: 0)       ← Trades with positive P&L
  totalPnL:         Number (default: 0)       ← Cumulative realized profit/loss
  level:            Number (default: 1)       ← Derived from XP
  xp:               Number (default: 0)       ← Experience points

  createdAt / updatedAt                       ← Mongoose timestamps
}
```

**Key behaviors:**
- Password is hashed with bcrypt (12 rounds) on save — only for legacy users; Clerk handles auth now.
- `getNetWorth()` method: `balance + Σ(holding.quantity × holding.avgPrice)`.
- Holdings are embedded subdocuments (not a separate collection) for fast reads.

### 5.2 Transaction Model (`server/models/Transaction.js`)

Records every trade ever made:

```
Transaction {
  user:      ObjectId → User (required)
  symbol:    String (required)
  name:      String (required)
  type:      "BUY" | "SELL" (enum, required)
  quantity:  Number (required)
  price:     Number (required)            ← Price at time of trade
  total:     Number (required)            ← price × quantity
  pnl:       Number (default: 0)          ← Only populated on SELL orders

  createdAt / updatedAt
}
```

### 5.3 Watchlist Model (`server/models/Watchlist.js`)

Per-user stock watchlist items:

```
Watchlist {
  user:        ObjectId → User (required)
  symbol:      String (required)
  name:        String (required)
  addedAt:     Date (default: now)
  alertPrice:  Number (default: null)     ← Optional price alert (not yet implemented)
  notes:       String (default: "")       ← User notes

  createdAt / updatedAt
}
```

Has a **compound unique index** on `(user, symbol)` to prevent duplicate entries.

---

## 6. Authentication Flow (Clerk)

The project uses **Clerk** as a managed authentication provider (not custom JWT/bcrypt). Here's the full flow:

### Frontend Flow:
1. **`main.jsx`**: Wraps the entire app in `<ClerkProvider>` with the publishable key.
2. **`ClerkApiTokenBridge`**: A component that grabs Clerk's `getToken()` function and registers it with the Axios interceptor via `setApiTokenGetter()`.
3. **Every API call**: The Axios request interceptor calls `getToken()` to get a fresh Clerk session JWT and attaches it as `Authorization: Bearer <token>`.
4. **`ProtectedRoute`**: Wraps pages that require authentication — redirects to `/sign-in` if not signed in.
5. **`AuthContext`**: On sign-in, fetches `GET /api/auth/me` to load the MongoDB user profile into React state.

### Backend Flow:
1. **`clerkMiddleware()`**: Runs on every request (globally) — parses and verifies the Clerk JWT from the Authorization header.
2. **`protect` middleware** (per-route): Calls `getAuth(req)` to extract the Clerk `userId`. If missing → 401.
3. **Auto-provisioning**: If the Clerk user doesn't have a matching MongoDB document:
   - Fetches the user's profile from Clerk API (`clerkClient.users.getUser()`).
   - Checks if an existing MongoDB user has the same email (legacy migration).
   - If found → links Clerk ID to existing user. If not → creates a new user with $100k balance and a "Welcome" achievement.
4. **`req.user`**: The authenticated MongoDB user document is attached to the request for downstream route handlers.

```
Client                    Server
  │                         │
  │  POST /api/trading/buy  │
  │  Authorization: Bearer  │ ← Clerk JWT
  │  {eyJhbGc...}           │
  │ ──────────────────────► │
  │                         │ ── clerkMiddleware() parses JWT
  │                         │ ── protect() extracts userId
  │                         │ ── Finds/creates Mongo user
  │                         │ ── Route handler processes trade
  │  ◄────────────────────  │
  │  { balance, holdings }  │
```

---

## 7. Backend — Server Details

### 7.1 Entry Point — `server.js`

The server startup sequence:
1. **Load `.env`** from the `server/` directory (uses `path.join(__dirname, ".env")` for reliability).
2. **Validate env vars** — exits if any required variable is missing.
3. **Connect to MongoDB** via `connectDB()`.
4. **Set up global unhandled rejection logging**.
5. **Mount middleware** (in order): Clerk → CORS → JSON body parser → HTTP error logging.
6. **Mount routes** (8 route groups, all under `/api/`).
7. **Global error handler** (4-argument Express middleware) as last-resort catch-all.
8. **Start listening** on `PORT` (default 5000) with a styled ASCII banner.

### 7.2 Middleware

#### `auth.js` — Authentication
- Verifies Clerk session via `getAuth(req)`.
- Auto-provisions MongoDB user on first access.
- Attaches `req.user` (full Mongoose document) for downstream handlers.

#### `rateLimiter.js` — Rate Limiting
- **`apiLimiter`**: 60 requests per minute per IP (applied to `/api/stocks`).
- **`authLimiter`**: 10 requests per 15 minutes (available but not currently mounted).

#### `httpDebugLog.js` — Error Logging
- **`attachHttpErrorLogging()`**: Monkey-patches `res.json()` and `res.send()` to log any 4xx/5xx response to the console with timing info and the error message.
- **`logUnhandledRejections()`**: Catches and logs unhandled Promise rejections.

### 7.3 Services

#### `stockService.js` — Market Data

Wraps **Finnhub** (primary) and **Alpha Vantage** (fallback) APIs with an in-memory cache (`node-cache`):

| Function | Finnhub Endpoint | Cache TTL | Description |
|---|---|---|---|
| `getQuote(symbol)` | `/quote` | 60s | Current price, change, high, low, open, prev close |
| `searchStocks(query)` | `/search` | 300s | Symbol search (filtered to Common Stock, max 10 results) |
| `getCompanyProfile(symbol)` | `/stock/profile2` | 3600s | Company info (industry, market cap, logo, etc.) |
| `getHistoricalData(symbol, interval)` | Alpha Vantage → Finnhub fallback | 900s | OHLCV data (daily/weekly/monthly, up to 90 bars) |
| `getMarketNews(category)` | `/news` | 300s | General market news (top 20 articles) |
| `getCompanyNews(symbol)` | `/company-news` | 300s | Stock-specific news (last 7 days, top 15) |
| `getTrendingStocks()` | Batch `/quote` | 60s | Quotes for 12 hardcoded popular symbols (AAPL, GOOGL, MSFT, etc.) |
| `getMarketStatus()` | `/stock/market-status` | — | Whether US market is open/closed |

**Historical data fallback logic:**
1. If Alpha Vantage key exists → try Alpha Vantage first.
2. If Alpha Vantage fails or returns no data → fall back to Finnhub candle endpoint.
3. If no Alpha Vantage key → go straight to Finnhub.

#### `aiService.js` — AI (Google Gemini)

Uses the `@google/generative-ai` SDK with a **model fallback chain**:

```
Model Priority: GEMINI_MODEL env var → gemini-2.5-flash → gemini-flash-latest
                → gemini-2.0-flash-lite → gemini-2.0-flash → gemini-2.0-flash-001
```

If a model returns 404 (not found) or 429 (quota exceeded), it automatically tries the next model. If the API key is invalid, it fails immediately with a helpful error message.

**AI Functions:**

| Function | Purpose | Output Format |
|---|---|---|
| `analyzeStock(symbol, stockData, newsData)` | Full stock analysis with technical summary, sentiment, key levels, risk, recommendation | JSON: `{technicalSummary, newsSentiment, support, resistance, riskLevel, recommendation, confidenceScore}` |
| `chatWithAI(message, context)` | General market Q&A chatbot (includes user portfolio context) | Plain text |
| `getPortfolioInsights(holdings, balance, totalPnL)` | Portfolio health analysis | JSON: `{healthScore, diversification, riskProfile, recommendation, sectorWarning}` |
| `analyzeSentiment(headlines)` | News headline sentiment analysis | JSON: `{overallSentiment, score (-100 to 100), summary}` |

### 7.4 API Routes (All Endpoints)

#### Auth Routes — `/api/auth`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/me` | ✅ | Get current user's MongoDB profile |
| PUT | `/profile` | ✅ | Update name and/or avatar |
| POST | `/reset` | ✅ | Reset account to $100k, clear holdings, reset stats (keeps achievements structure but resets XP to 50) |

#### Stock Routes — `/api/stocks` (rate limited: 60 req/min)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/search?q=query` | ❌ | Search stocks by name/symbol |
| GET | `/quote/:symbol` | ❌ | Get real-time quote |
| GET | `/profile/:symbol` | ❌ | Get company profile |
| GET | `/history/:symbol?interval=daily` | ❌ | Get historical OHLCV data |
| GET | `/trending` | ❌ | Get quotes for 12 popular stocks |
| GET | `/market-status` | ❌ | Check if US market is open |

#### Trading Routes — `/api/trading`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/buy` | ✅ | Buy shares: `{symbol, quantity}` → deducts balance, updates holdings, awards XP/achievements |
| POST | `/sell` | ✅ | Sell shares: `{symbol, quantity}` → adds balance, calculates P&L, awards XP/achievements |
| GET | `/history?page=1&limit=20` | ✅ | Paginated transaction history |

#### Portfolio Routes — `/api/portfolio`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/` | ✅ | Full portfolio with live prices, P&L per holding, net worth, win rate, etc. |
| GET | `/performance` | ✅ | Portfolio value over time (computed from transaction history) |

#### Watchlist Routes — `/api/watchlist`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/` | ✅ | Get watchlist with live prices |
| POST | `/` | ✅ | Add stock: `{symbol, name}` |
| DELETE | `/:symbol` | ✅ | Remove stock from watchlist |

#### AI Routes — `/api/ai`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/analyze/:symbol` | ✅ | Full AI stock analysis (fetches quote + news, sends to Gemini) |
| POST | `/chat` | ✅ | Chat with AI: `{message}` (includes user context) |
| GET | `/portfolio-insights` | ✅ | AI analysis of user's entire portfolio |
| POST | `/sentiment` | ✅ | Sentiment analysis: `{headlines: [...]}` |

#### News Routes — `/api/news`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/market?category=general` | ❌ | General market news |
| GET | `/company/:symbol` | ❌ | Company-specific news |

#### Leaderboard Routes — `/api/leaderboard`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/?type=pnl` | ❌ | Top 50 users ranked by `pnl` / `trades` / `level` |

---

## 8. Frontend — Client Details

### 8.1 Entry Point & Providers

**`main.jsx`** sets up the provider hierarchy:

```
<React.StrictMode>
  <ClerkProvider>                    ← Manages auth state, sign-in/up UI
    <ClerkApiTokenBridge>            ← Injects Clerk token getter into Axios
      <App />
    </ClerkApiTokenBridge>
  </ClerkProvider>
</React.StrictMode>
```

### 8.2 Routing & Pages

All routing is defined in `App.jsx` using React Router v6:

| Route | Component | Protected | Description |
|---|---|---|---|
| `/` | `Landing` | ❌ | Marketing/landing page |
| `/sign-in` | Clerk `<SignIn>` | ❌ | Clerk-managed sign-in (redirects to `/dashboard` if already signed in) |
| `/sign-up` | Clerk `<SignUp>` | ❌ | Clerk-managed sign-up (redirects to `/dashboard` if already signed in) |
| `/dashboard` | `Dashboard` | ✅ | Main dashboard — trending stocks, portfolio summary, market status |
| `/stock/:symbol` | `StockDetail` | ✅ | Individual stock — chart, AI analysis, buy/sell, company info, news |
| `/portfolio` | `Portfolio` | ✅ | Full portfolio view — all holdings with live P&L, pie chart, performance graph |
| `/watchlist` | `Watchlist` | ✅ | Watchlist management with live prices |
| `/leaderboard` | `Leaderboard` | ✅ | Top traders leaderboard with tabs (P&L, trades, level) |
| `/ai-advisor` | `AIAdvisor` | ✅ | Dedicated full-page AI chat interface |
| `/news` | `News` | ✅ | Market news feed |
| `/screener` | `Screener` | ✅ | Stock screening/filtering tool |
| `/profile` | `Profile` | ✅ | User profile — stats, achievements, account management |

### 8.3 Components

| Component | File | Description |
|---|---|---|
| **Navbar** | `Navbar.jsx` (6.3 KB) | Top navigation with links, search bar, user menu, mobile responsive |
| **ProtectedRoute** | `ProtectedRoute.jsx` | Checks Clerk auth + AuthContext loading state, redirects to sign-in |
| **AIChatbot** | `AIChatbot.jsx` (5.2 KB) | Floating chat bubble (bottom-right corner), expandable chat window, sends messages to `/api/ai/chat` |
| **StockChart** | `StockChart.jsx` (3.9 KB) | TradingView-style candlestick/line chart using `lightweight-charts` library |
| **StockCard** | `StockCard.jsx` (1.6 KB) | Compact card showing stock symbol, price, and change with color coding |
| **TradeModal** | `TradeModal.jsx` (6.9 KB) | Modal dialog for buying/selling — quantity input, order preview, confirmation |
| **PortfolioPieChart** | `PortfolioPieChart.jsx` (1.9 KB) | Chart.js doughnut/pie chart showing portfolio allocation by stock |
| **SentimentMeter** | `SentimentMeter.jsx` (1.5 KB) | Visual gauge displaying AI sentiment score (-100 to +100) |
| **NewsCard** | `NewsCard.jsx` (1.9 KB) | News article card with image, headline, source, and timestamp |
| **AchievementBadge** | `AchievementBadge.jsx` (0.7 KB) | Displays a single achievement badge with emoji icon and description |

### 8.4 Context (State Management)

**`AuthContext.jsx`** — The only React Context in the app:

- **State**: `user` (MongoDB profile), `loading` (boolean).
- **Effects**: Watches `isSignedIn` from Clerk → fetches `/api/auth/me` when signed in → sets `user`.
- **Exposed functions**:
  - `logout()` → calls Clerk `signOut()` + clears user state.
  - `updateUser(data)` → optimistic local state update.
  - `refreshUser()` → re-fetches `/api/auth/me`.

### 8.5 API Service Layer

**`api.js`** creates a configured Axios instance:

- **Base URL**: `VITE_API_URL` env var (production) or `/api` (dev — proxied by Vite to `localhost:5000`).
- **Request interceptor**: Calls the registered Clerk `getToken()` and attaches `Authorization: Bearer <token>` to every request.
- **Response interceptor**: Passes through all errors (including 401s) without redirect loops — lets individual components handle errors.

### 8.6 Styling & Design System

**TailwindCSS 3.4** with a custom theme defined in `tailwind.config.js`:

**Custom Color Palette:**
- **`primary`**: Indigo scale (`#6366f1` at 500) — used for buttons, links, accents.
- **`dark`**: Slate scale (`#020617` at 950) — used for the dark theme background and surfaces.

**Custom Animations:**
- `pulse-slow` — Slower pulse (3s cycle).
- `slide-up` — Element slides up 10px and fades in (0.3s).
- `fade-in` — Simple opacity fade (0.5s).

**Overall aesthetic**: Dark mode design with a deep navy/slate background (`bg-dark-950`), indigo primary accents, and slate-colored surface cards.

---

## 9. Core Feature Walkthroughs

### 9.1 Paper Trading (Buy & Sell)

**Buy Flow:**
1. User enters a stock page (or uses the trade modal).
2. Selects quantity and clicks "Buy".
3. Client sends `POST /api/trading/buy` with `{symbol, quantity}`.
4. Server fetches the **real-time price** from Finnhub.
5. Validates: sufficient balance? Valid price?
6. Deducts `price × quantity` from `user.balance`.
7. Updates holdings:
   - **New stock**: Pushes a new holding with `avgPrice = currentPrice`.
   - **Existing stock**: Recalculates weighted average price: `newAvg = totalInvested / totalQty`.
8. Creates a `Transaction` record (type: BUY).
9. Awards **+20 XP** and checks for new achievements.
10. Returns updated balance, holdings, and any newly unlocked achievements.

**Sell Flow:**
1. Same process but reversed — adds to balance, calculates P&L.
2. `P&L = (currentPrice - avgPrice) × quantity`.
3. If profitable → increments `profitableTrades` and awards **+10 bonus XP**.
4. If quantity reaches 0 → removes the holding entirely.
5. Tracks cumulative `totalPnL` on the user record.

### 9.2 AI Analysis & Chatbot

**Stock Analysis (`GET /api/ai/analyze/:symbol`):**
1. Fetches real-time quote + company news in parallel.
2. Constructs a detailed prompt with price data and news headlines.
3. Sends to Gemini → expects structured JSON response.
4. Returns: technical summary, sentiment, support/resistance levels, risk assessment, recommendation (Strong Buy → Strong Sell), confidence score (0-100%).

**Chatbot (`POST /api/ai/chat`):**
1. User types a message in the floating chat widget.
2. Server builds a prompt with the user's portfolio context (balance, holdings count, level, trade count).
3. Sends to Gemini → returns plain text response.
4. AI always reminds users this is paper trading, not real financial advice.

**Portfolio Insights (`GET /api/ai/portfolio-insights`):**
1. Sends all holdings with quantities, avg prices, and balance to Gemini.
2. Returns: health score (0-100), diversification rating, risk profile, top recommendation, sector exposure warnings.

### 9.3 Gamification System

**XP Awards:**
| Action | XP Earned |
|---|---|
| Buy a stock | +20 |
| Sell a stock | +20 |
| Profitable trade | +10 (bonus) |
| Unlock an achievement | +100 |
| Account creation | +50 (initial) |

**Level Calculation:** `level = Math.floor(xp / 200) + 1`

**Achievements (8 total):**

| ID | Title | Icon | Condition |
|---|---|---|---|
| `welcome` | Welcome to StockVerse! | 🎉 | Account created (auto-granted) |
| `first_trade` | First Steps | 📈 | 1+ trades |
| `ten_trades` | Active Trader | 🔥 | 10+ trades |
| `fifty_trades` | Trading Machine | ⚡ | 50+ trades |
| `first_profit` | Money Maker | 💰 | 1+ profitable trade |
| `diversified` | Diversified | 🎯 | 5+ different stocks held |
| `whale` | Whale | 🐋 | 100+ trades |
| `profit_1k` | Grand Profit | 💎 | $1,000+ total P&L |
| `profit_10k` | Diamond Hands | 🏆 | $10,000+ total P&L |

Achievements are checked after every trade (buy or sell) and are awarded once (deduplicated by `id`).

### 9.4 Leaderboard

`GET /api/leaderboard?type=pnl|trades|level`

- Queries all users sorted by the chosen metric.
- For each user, calculates:
  - `netWorth` = balance + Σ(holding.qty × holding.avgPrice)
  - `returnPercent` = ((netWorth − initialBalance) / initialBalance) × 100
  - `winRate` = (profitableTrades / totalTrades) × 100
- Returns top 50 users with rank, name, avatar, stats, and achievement count.

### 9.5 Watchlist

- Users can add stocks to their personal watchlist.
- Unique constraint: can't add the same symbol twice.
- When fetching the watchlist, the server enriches each item with **live price data** from Finnhub.
- Supports optional `alertPrice` and `notes` fields (stored but not actively used in the UI yet).

### 9.6 Portfolio & Performance Tracking

**Portfolio View (`GET /api/portfolio`):**
- For each holding, fetches the live price from Finnhub.
- Calculates per-holding: `currentValue`, `pnl`, `pnlPercent`, `dayChange`.
- Aggregates: `totalInvested`, `totalCurrentValue`, `totalPnL`, `netWorth`, `overallReturn`, `overallReturnPercent`, `winRate`.

**Performance Over Time (`GET /api/portfolio/performance`):**
- Reconstructs portfolio value over time from the transaction history.
- Starts at $100k, subtracts BUY totals, adds SELL totals chronologically.
- Returns `[{date, value}]` array for charting.

---

## 10. External API Integrations

### Finnhub (Primary Market Data)

| Feature | Endpoint | Notes |
|---|---|---|
| Real-time quotes | `GET /api/v1/quote` | Price, change, high, low, open, prev close |
| Stock search | `GET /api/v1/search` | Filters to Common Stock only |
| Company profile | `GET /api/v1/stock/profile2` | Name, industry, market cap, logo, etc. |
| Historical candles | `GET /api/v1/stock/candle` | OHLCV bars (D/W/M resolution) |
| Market news | `GET /api/v1/news` | General financial news |
| Company news | `GET /api/v1/company-news` | Stock-specific news (7-day window) |
| Market status | `GET /api/v1/stock/market-status` | Is US market open? |

### Alpha Vantage (Fallback for Historical Data)

| Feature | Endpoint | Notes |
|---|---|---|
| Daily prices | `TIME_SERIES_DAILY` | Compact output (100 bars) |
| Weekly prices | `TIME_SERIES_WEEKLY` | |
| Monthly prices | `TIME_SERIES_MONTHLY` | |

Used **only** when the `ALPHA_VANTAGE_KEY` is set. Falls back to Finnhub candle data if Alpha Vantage fails.

### Google Gemini (AI)

| Feature | SDK Method | Model |
|---|---|---|
| Stock analysis | `generateContent()` | Auto-fallback chain (see §7.3) |
| Chat | `generateContent()` | Same |
| Portfolio insights | `generateContent()` | Same |
| Sentiment analysis | `generateContent()` | Same |

---

## 11. Caching Strategy

The server uses **`node-cache`** (in-memory, single-process) to reduce external API calls:

| Data | Cache Key Pattern | TTL (seconds) |
|---|---|---|
| Stock quotes | `quote_AAPL` | 60 |
| Search results | `search_apple` | 300 |
| Company profiles | `profile_AAPL` | 3600 |
| Historical data | `history_AAPL_daily` | 900 |
| Market news | `news_general` | 300 |
| Company news | `companynews_AAPL` | 300 |

This means stock prices are at most 60 seconds stale, company profiles are cached for 1 hour, and historical data for 15 minutes.

---

## 12. How to Run the Project

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (Atlas cloud or local instance)
- **Clerk account** (for authentication — https://clerk.dev)
- **Finnhub API key** (free tier — https://finnhub.io)
- **Google Gemini API key** (free — https://aistudio.google.com/apikey)

### Setup Steps

```bash
# 1. Clone the repository
git clone <repo-url>
cd stockverse

# 2. Set up the server
cd server
cp .env.example .env
# Edit .env with your actual API keys and MongoDB URI
npm install

# 3. Set up the client
cd ../client
cp .env.example .env
# Add VITE_CLERK_PUBLISHABLE_KEY to .env
npm install

# 4. Start the server (Terminal 1)
cd server
npm run dev        # Uses nodemon for auto-restart

# 5. Start the client (Terminal 2)
cd client
npm run dev        # Vite dev server on http://localhost:5173
```

### Accessing the App
- **Frontend**: `http://localhost:5173`
- **Backend API**: `http://localhost:5000`
- The Vite dev server proxies `/api` requests to the backend automatically.

---

> **Note**: This is a paper trading simulator for educational purposes. No real money is involved. All trades use virtual currency ($100,000 starting balance) with real market data.
