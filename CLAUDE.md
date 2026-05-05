# CLAUDE.md — AI-Powered Forex & Crypto Trading Platform

> **For Claude Code**: This file is your authoritative guide for building the AI Trading Platform.
> Read every section before writing any code. Follow phase order strictly.
> Each phase builds on the previous — never skip ahead.

---

## Project Overview

An AI-powered forex and cryptocurrency trading platform serving 200,000+ users with real-time market data, automated trading signals, and advanced analytics. Built as a microservices architecture with a React/Next.js frontend, GraphQL API gateway, and Python AI/ML engine.

**Target Scale**: 200K active users | 500K+ daily trades | 400K–600K AI signal operations/day

---

## Repository Structure

```
/
├── CLAUDE.md                  ← You are here
├── apps/
│   ├── web/                   ← Next.js frontend
│   ├── mobile/                ← React Native app
│   └── admin/                 ← Admin portal
├── services/
│   ├── gateway/               ← GraphQL API Gateway (Node.js)
│   ├── trading-engine/        ← Trade execution (Go)
│   ├── ai-analytics/          ← ML signals (Python/FastAPI)
│   ├── user-service/          ← Auth & profiles (Node.js)
│   ├── payment-service/       ← GCash, MasterCard (Node.js)
│   ├── market-data/           ← Price feeds (Node.js)
│   ├── analytics-service/     ← PnL & reporting (Node.js)
│   ├── notification-service/  ← Push/email/SMS (Node.js)
│   └── news-scraper/          ← News & sentiment (Python)
├── infrastructure/
│   ├── docker/
│   ├── kubernetes/
│   └── terraform/
├── database/
│   ├── migrations/
│   └── seeds/
└── docs/
```

---

## Tech Stack (Locked — Do Not Change Without Approval)

| Layer | Technology |
|---|---|
| Frontend | React 18, Next.js 14, TypeScript, TailwindCSS, TradingView Lightweight Charts |
| Mobile | React Native (Expo) |
| API Gateway | Apollo GraphQL, Express.js, Socket.io |
| Trading Engine | Go 1.22 (low-latency critical path) |
| AI/ML Service | Python 3.11, FastAPI, TensorFlow 2.x, scikit-learn, pandas |
| User/Payment | Node.js 20, Express.js |
| Primary DB | PostgreSQL 15 |
| Time-Series DB | TimescaleDB (PostgreSQL extension) |
| Cache | Redis 7 (Cluster mode) |
| Message Queue | Apache Kafka |
| Storage | AWS S3 / MinIO (local dev) |
| Containers | Docker + Kubernetes |
| Monitoring | Prometheus + Grafana |
| CI/CD | GitHub Actions |

---

## Environment Variables

All services read from `.env` files. Never commit secrets. Use `.env.example` as the template.

**Required for ALL services:**
```
NODE_ENV=development|production
SERVICE_NAME=<service-name>
LOG_LEVEL=info|debug|error
```

**Database:**
```
DATABASE_URL=postgresql://user:pass@host:5432/trading_platform
REDIS_URL=redis://host:6379
TIMESCALEDB_URL=postgresql://user:pass@host:5432/market_data
```

**Auth:**
```
JWT_SECRET=<256-bit-secret>
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
```

**Payments:**
```
GCASH_API_KEY=
GCASH_WEBHOOK_SECRET=
MASTERCARD_API_KEY=
```

---

## Coding Standards

- **TypeScript strict mode** everywhere in Node.js services
- **Zod** for all input validation at API boundaries
- **Prisma** as the ORM for PostgreSQL (generate types from schema)
- **Jest** for unit tests — minimum 70% coverage before merging a phase
- All API responses follow: `{ success: bool, data: T | null, error: string | null }`
- All database writes go through transactions — never raw unsafed queries
- Log with **structured JSON** (winston in Node, loguru in Python)
- Every service exposes `GET /health` and `GET /metrics`

## Commands Reference — Run After Every Prompt

### Install & Setup (run once per session start)
```bash
pnpm install                        # install all workspace dependencies
cp .env.example .env                # if .env doesn't exist yet
```

### Database
```bash
npx prisma generate                 # regenerate types after schema change
npx prisma migrate dev --name <name> # apply new migration
npx prisma db seed                  # seed test data
npx prisma studio                   # visual DB browser (port 5555)
```

### Start Infrastructure (run before any service work)
```bash
make dev-up                         # starts postgres, redis, kafka, minio
make dev-logs                       # tail all container logs
make dev-down                       # stop everything
```

### Verify Infrastructure is Healthy
```bash
docker ps                           # all containers should show "healthy"
docker exec -it postgres psql -U postgres -c "\l"   # list databases
```

### Per-Service Commands

```bash
# Node.js services (user-service, gateway, payment-service, etc.)
cd services/<name>
pnpm install
pnpm run dev                        # start with hot reload
pnpm run build                      # compile TypeScript
pnpm run test                       # run Jest
pnpm run test:coverage              # must show >70% before prompt is done

# Python services (ai-analytics, news-scraper)
cd services/<name>
python -m venv venv
source venv/bin/activate            # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port <port>
pytest --cov                        # must pass before prompt is done

# Go service (trading-engine)
cd services/trading-engine
go mod tidy
go build ./...
go test ./...
go run main.go
```

### Health Check All Services
```bash
curl http://localhost:3001/health    # user-service
curl http://localhost:3002/health    # gateway
curl http://localhost:3003/health    # trading-engine
curl http://localhost:3004/health    # market-data
curl http://localhost:8001/health    # ai-analytics
curl http://localhost:8002/health    # news-scraper
```

### Ports Reference
```
3000  — web frontend (Next.js)
3001  — user-service
3002  — gateway (GraphQL)
3003  — trading-engine
3004  — market-data
3005  — payment-service
3006  — analytics-service
3007  — notification-service
8001  — ai-analytics (FastAPI)
8002  — news-scraper (FastAPI)
5432  — PostgreSQL
6379  — Redis
9092  — Kafka
9000  — MinIO
9090  — Prometheus
3010  — Grafana (use 3010 to avoid conflict)
5555  — Prisma Studio
```

---

# PHASE 0 — Foundation & Dev Environment

**Goal**: Local dev environment fully running. Every developer can clone and run with one command.

## Prompt 0.1 — Monorepo Scaffold

```
Set up a monorepo for the AI trading platform using pnpm workspaces.

Create the following package structure:
- apps/web (Next.js 14 + TypeScript + TailwindCSS)
- apps/admin (Next.js 14 + TypeScript + TailwindCSS)
- services/gateway (Node.js + TypeScript + Apollo GraphQL + Express)
- services/user-service (Node.js + TypeScript + Express)
- services/trading-engine (Go module)
- services/ai-analytics (Python + FastAPI)
- services/payment-service (Node.js + TypeScript + Express)
- services/market-data (Node.js + TypeScript + Express)
- services/notification-service (Node.js + TypeScript + Express)
- services/news-scraper (Python + FastAPI)
- services/analytics-service (Node.js + TypeScript + Express)

Root-level files needed:
- pnpm-workspace.yaml
- .npmrc
- tsconfig.base.json (strict mode, path aliases)
- .eslintrc.base.js
- .prettierrc
- .gitignore
- .env.example (with all required variables listed, values empty)

Each Node.js service should have: package.json, tsconfig.json (extends base), src/index.ts, src/health.ts (GET /health endpoint).
Each Python service should have: requirements.txt, main.py, health.py.
```

## Prompt 0.2 — Docker Compose Dev Environment

```
Create a complete docker-compose.yml for local development of the AI trading platform.

Services to include:
1. postgres (postgres:15-alpine) — port 5432, with timescaledb extension enabled via init script
2. redis (redis:7-alpine) — port 6379, cluster mode off for local dev
3. kafka (confluentinc/cp-kafka:latest) + zookeeper — port 9092
4. minio (minio/minio) — port 9000 (S3-compatible local storage)
5. prometheus (prom/prometheus) — port 9090
6. grafana (grafana/grafana) — port 3010

Also create:
- infrastructure/docker/postgres/init.sql — creates databases: trading_platform, market_data; installs timescaledb extension
- infrastructure/docker/prometheus/prometheus.yml — scrapes all service /metrics endpoints
- A Makefile at root with targets: dev-up, dev-down, dev-logs, db-migrate, db-seed

Health check conditions on all containers. Named volumes for data persistence.
```

## Prompt 0.3 — Database Schema & Migrations

```
Create the full PostgreSQL database schema for the trading platform using Prisma.

Create prisma/schema.prisma with these models:

User:
  - id (uuid, primary key)
  - email (unique)
  - passwordHash
  - firstName, lastName
  - subscriptionTier (enum: FREE, PRO, PREMIUM)
  - accountMode (enum: REAL, DEMO) ← NEW for demo mode
  - kycStatus (enum: PENDING, VERIFIED, REJECTED)
  - balance (Decimal, default 0) ← real money balance
  - demoBalance (Decimal, default 100000) ← demo balance, starts at $100k
  - createdAt, updatedAt, deletedAt (soft delete)

Trade:
  - id (uuid)
  - userId (FK → User)
  - accountMode (enum: REAL, DEMO) ← track which mode trade was made in
  - pair (string, e.g. "BTC/USD")
  - type (enum: BUY, SELL)
  - amount (Decimal)
  - entryPrice (Decimal)
  - exitPrice (Decimal, nullable)
  - stopLoss (Decimal, nullable)
  - takeProfit (Decimal, nullable)
  - status (enum: OPEN, CLOSED, CANCELLED)
  - pnl (Decimal, nullable)
  - openedAt, closedAt
  - @@index([userId, accountMode, status, openedAt]) for common queries

Order:
  - id, userId, accountMode (enum: REAL, DEMO), pair, type, orderType (MARKET, LIMIT, STOP_LOSS, TAKE_PROFIT)
  - targetPrice, amount, status (PENDING, FILLED, CANCELLED, EXPIRED)
  - expiresAt, createdAt

Transaction:
  - id, userId, type (DEPOSIT, WITHDRAWAL, FEE, PERFORMANCE_FEE, DEMO_RESET)
  - amount, currency, status (PENDING, COMPLETED, FAILED, REFUNDED)
  - provider (GCASH, MASTERCARD, INTERNAL, DEMO)
  - externalRef, metadata (Json)
  - createdAt, completedAt

UserAnalytics:
  - id, userId, accountMode (enum: REAL, DEMO), timeframe (DAILY, WEEKLY, MONTHLY)
  - totalTrades, winCount, lossCount, winRate (Decimal)
  - totalPnl, bestTrade, worstTrade
  - calculatedAt

Also generate initial migrations and a seed script that creates:
- 3 test users (one per tier, all starting in DEMO mode)
- 10 sample demo trades per user
- Sample transaction history including demo resets

After writing all files, run these commands in order and confirm each succeeds:

cd /root of project
pnpm install

cd prisma (or wherever schema lives)
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed

Verify by running:
npx prisma studio
-- confirm 3 users, 10 trades each, transactions visible

✅ Checkpoint 1: prisma generate — no TypeScript errors
✅ Checkpoint 2: migrate dev — migration applied, no SQL errors  
✅ Checkpoint 3: db seed — seed script exits 0
✅ Checkpoint 4: prisma studio opens and shows seeded data

Update PROGRESS.md, then stop.
```

---

# PHASE 1 — Core Backend Services (MVP)

**Goal**: Working auth, user management, and basic trading. Users can register, log in, and place trades.

**Success criteria**: All endpoints return correct data. Unit tests pass at 70%+ coverage.

## Prompt 1.1 — User Service (Auth & Profiles)

```
Build the User Service at services/user-service using Node.js, TypeScript, Express, and Prisma.

Implement these REST endpoints (will be consumed by the GraphQL gateway):

POST /auth/register
  - Body: { email, password, firstName, lastName }
  - Hash password with bcrypt (saltRounds: 12)
  - Create user with accountMode: DEMO, demoBalance: 100000
  - Return: { accessToken, refreshToken, user }

POST /auth/login
  - Body: { email, password }
  - Return: { accessToken, refreshToken, user }

POST /auth/refresh
  - Body: { refreshToken }
  - Return: { accessToken }

POST /auth/logout
  - Blacklist refresh token in Redis

GET /users/:id
  - Auth-protected (validate JWT middleware)
  - Return user profile including accountMode and current balance (real or demo)

PATCH /users/:id
  - Update firstName, lastName, preferences
  - Cannot update email/password here

POST /users/:id/switch-mode
  - Body: { mode: "REAL" | "DEMO" }
  - Switch between real and demo trading
  - Validation: cannot switch to REAL if KYC not verified
  - Return updated user with new accountMode

GET /users/:id/subscription
  - Return current tier, limits, features

POST /users/:id/subscription
  - Upgrade/downgrade tier
  - Body: { tier: "PRO" | "PREMIUM" }

Middleware requirements:
- validateJWT: extracts userId from Bearer token, attaches to req.user
- rateLimiter: use express-rate-limit, read limits from subscription tier
- requestLogger: structured JSON with correlationId (uuid per request)

Input validation with Zod on all endpoints. Return validation errors as 400 with field-level messages.
Write Jest unit tests for: password hashing, JWT generation/validation, rate limiter logic, demo mode switching.
```

## Prompt 1.2 — GraphQL Gateway

```
Build the API Gateway at services/gateway using Apollo GraphQL Server 4, Express, and Socket.io.

GraphQL Schema — implement these types and resolvers:

Types:
  User { id, email, firstName, lastName, subscriptionTier, accountMode, balance, demoBalance, isDemo, createdAt }
  Trade { id, pair, type, amount, entryPrice, exitPrice, stopLoss, takeProfit, status, pnl, accountMode, openedAt, closedAt }
  Order { id, pair, type, orderType, targetPrice, amount, status, accountMode, createdAt }
  Signal { id, pair, signalType, confidence, indicators, entryPrice, exitPrice, timestamp }
  Analytics { accountMode, timeframe, totalTrades, winRate, totalPnl }
  Transaction { id, type, amount, currency, status, createdAt }

Queries:
  me: User (auth required)
  trades(accountMode: AccountMode, status: TradeStatus, limit: Int, offset: Int): [Trade]
  trade(id: ID!): Trade
  signals(pair: String, limit: Int): [Signal]
  analytics(accountMode: AccountMode!, timeframe: Timeframe): Analytics
  transactions(limit: Int, offset: Int): [Transaction]
  marketPrice(pair: String!): MarketPrice

Mutations:
  login(email: String!, password: String!): AuthPayload
  register(input: RegisterInput!): AuthPayload
  switchAccountMode(mode: AccountMode!): User
  openTrade(input: OpenTradeInput!): Trade  ← uses current user's accountMode
  closeTrade(id: ID!): Trade
  cancelOrder(id: ID!): Order
  deposit(amount: Float!, provider: PaymentProvider!): Transaction  ← only allowed in REAL mode
  withdraw(amount: Float!, provider: PaymentProvider!): Transaction  ← only allowed in REAL mode
  resetDemoAccount: User  ← resets demoBalance to 100000, closes all demo trades

Subscriptions (WebSocket via Socket.io):
  priceUpdate(pair: String!): MarketPrice  ← streams every 2s
  signalUpdate(pair: String!): Signal      ← on new signal
  tradeUpdate: Trade                        ← user's trade status changes (filtered by accountMode)

Gateway pattern:
- Each resolver calls the appropriate downstream service via HTTP (axios)
- SERVICE_URLS in env: USER_SERVICE_URL, TRADING_ENGINE_URL, AI_SERVICE_URL, PAYMENT_SERVICE_URL, MARKET_DATA_URL
- Forward Authorization header to downstream services
- Apollo persisted queries for caching
- Rate limiting: FREE=100/min, PRO=500/min, PREMIUM=2000/min (read tier from JWT claims)
- GraphQL complexity limiting (max complexity: 100)

Access control:
- Deposits/withdrawals: throw error if user is in DEMO mode
- Real trading: require KYC verification if accountMode = REAL
```

## Prompt 1.3 — Trading Engine (Go)

```
Build the Trading Engine at services/trading-engine in Go 1.22.

This is the critical-path service. Optimize for latency (<50ms per operation).

REST API endpoints:

POST /trades
  - Body: { userId, accountMode, pair, type, amount, orderType, stopLoss?, takeProfit? }
  - Validate: 
    * If DEMO mode: check demoBalance >= required amount
    * If REAL mode: check balance >= required amount AND KYC verified
    * Pair is supported, amount > minimum
  - For MARKET orders: execute immediately at current price (fetch from market-data service)
  - For LIMIT orders: queue in PostgreSQL orders table
  - Update appropriate balance (demoBalance or balance)
  - Return: Trade object

GET /trades/:userId
  - Query params: accountMode, status, limit, offset
  - Return paginated trade list filtered by accountMode

POST /trades/:id/close
  - Close open trade at current market price
  - Calculate PnL: (exitPrice - entryPrice) * amount (for BUY), reversed for SELL
  - Update appropriate balance (demo or real) with PnL
  - Return closed Trade with final PnL

GET /positions/:userId
  - Query params: accountMode
  - Return all open positions with current unrealized PnL
  - Filtered by accountMode

POST /orders/process
  - Internal endpoint called by a scheduler every 30 seconds
  - Check pending LIMIT orders against current prices
  - Fill orders where conditions are met
  - Trigger stop-loss and take-profit orders
  - Process both DEMO and REAL orders

POST /demo/reset/:userId
  - Internal endpoint (auth required, admin or user themselves)
  - Close all open DEMO trades at current market price
  - Reset demoBalance to 100000
  - Create DEMO_RESET transaction record
  - Return updated user

Database: Use pgx/v5 directly (not an ORM) for maximum performance.
Concurrency: Use goroutines + channels for order processing. Use PostgreSQL advisory locks to prevent race conditions on balance updates.
Error handling: Never panic. Return structured errors. Log all trade events with accountMode.
Tests: Table-driven tests for PnL calculation, balance validation, order matching logic, demo vs real mode separation.
```

## Prompt 1.4 — Market Data Service

```
Build the Market Data Service at services/market-data in Node.js/TypeScript.

This service connects to external price feeds and distributes real-time data.

Supported pairs initially: BTC/USD, ETH/USD, EUR/USD, GBP/USD, USD/JPY, XRP/USD

External data sources (use free tiers for MVP):
1. Binance WebSocket API for crypto: wss://stream.binance.com:9443/ws
2. Alpha Vantage REST API for forex (API key via env: ALPHA_VANTAGE_KEY)

Internal architecture:
- PriceFeedManager: maintains WebSocket connections, reconnects on drop
- PriceAggregator: normalizes prices from multiple sources into { pair, bid, ask, last, volume, timestamp }
- RedisPublisher: publishes to Redis pub/sub channel "price:{pair}" with 2s throttle
- HistoricalDataStore: writes OHLCV to TimescaleDB every minute

Endpoints:
GET /prices — returns latest price for all pairs
GET /prices/:pair — single pair current price
GET /prices/:pair/history?interval=1m|5m|1h|1d&limit=200 — OHLCV from TimescaleDB
GET /pairs — list of supported trading pairs

TimescaleDB table (market_data hypertable):
  pair TEXT, timestamp TIMESTAMPTZ, open DECIMAL, high DECIMAL, low DECIMAL, close DECIMAL, volume DECIMAL
  Partitioned by: 1 week intervals
  Index on: pair, timestamp DESC

On startup: backfill last 30 days of 1-hour OHLCV data for all pairs from Alpha Vantage.

Health check must verify: WebSocket connections alive, Redis connected, TimescaleDB write latency < 100ms.

Note: Demo and real trading use the SAME market data — prices are real, only the money is virtual in demo mode.
```

---

# PHASE 2 — AI Analytics & Signals

**Goal**: The platform's core value proposition. AI generates buy/sell/hold signals with confidence scores.

## Prompt 2.1 — Technical Indicators Engine

```
Build the Technical Indicators module in services/ai-analytics/indicators/ using Python and pandas-ta.

Implement these indicators as pure functions (input: OHLCV DataFrame, output: indicator values):

Trend Indicators:
  - sma(df, period=20) → Simple Moving Average
  - ema(df, period=20) → Exponential Moving Average
  - macd(df, fast=12, slow=26, signal=9) → MACD line, signal line, histogram
  - bollinger_bands(df, period=20, std=2) → upper, middle, lower bands

Momentum Indicators:
  - rsi(df, period=14) → RSI value 0-100
  - stochastic(df, k=14, d=3) → %K and %D lines
  - williams_r(df, period=14) → Williams %R

Volume Indicators:
  - obv(df) → On-Balance Volume
  - vwap(df) → Volume Weighted Average Price

Support/Resistance:
  - pivot_points(df) → classic pivot, R1/R2/R3, S1/S2/S3
  - find_support_resistance(df, lookback=50) → list of key price levels

Each function must:
- Accept a pandas DataFrame with columns: open, high, low, close, volume, timestamp
- Return a dict with named values and the timestamp of the latest calculation
- Handle insufficient data gracefully (return None if not enough candles)
- Include type hints and docstrings

Write pytest tests for each indicator against known values from TradingView screenshots.
```

## Prompt 2.2 — Signal Generation Service

```
Build the Signal Generation service at services/ai-analytics/signals/ using Python and FastAPI.

This is the core AI layer. It combines technical indicators to produce trading signals.

Signal model:
{
  "id": "uuid",
  "pair": "BTC/USD",
  "signal_type": "BUY" | "SELL" | "HOLD",
  "confidence": 0.0-1.0,
  "timeframe": "5m" | "15m" | "1h" | "4h" | "1d",
  "entry_price": float,
  "target_price": float,
  "stop_loss": float,
  "indicators": { "rsi": 65.2, "macd": "bullish_crossover", "trend": "uptrend", ... },
  "reasoning": "RSI showing momentum, MACD bullish crossover, above 50 EMA",
  "timestamp": "ISO8601"
}

Signal logic (rule-based for MVP, ML for Phase 3):

BUY signal when (configurable weights):
  - RSI < 35 (oversold) AND trending up (weight: 0.3)
  - MACD bullish crossover (weight: 0.25)
  - Price above 50 EMA AND 200 EMA (weight: 0.2)
  - Price near support level (weight: 0.15)
  - Volume spike > 1.5x average (weight: 0.1)
  Confidence = weighted sum of triggered conditions

SELL signal (inverse conditions)

HOLD when confidence < 0.55

FastAPI endpoints:
POST /signals/generate
  - Body: { pair, timeframe, candles: OHLCV[] }
  - Returns: Signal

GET /signals/latest/{pair}
  - Returns last 10 signals for a pair from Redis cache

POST /signals/batch
  - Generate signals for all pairs and timeframes
  - Called by scheduler every 5 minutes
  - Stores results in TimescaleDB and Redis

GET /signals/history/{pair}?timeframe=1h&limit=50
  - Historical signals from TimescaleDB

Also implement: momentum score endpoint that returns a 0-100 score indicating how strong the current trend momentum is.

Cache all generated signals in Redis with TTL = timeframe duration.

Note: Signals are SAME for demo and real users — AI doesn't differentiate modes.
```

## Prompt 2.3 — News Scraper & Sentiment

```
Build the News Scraper service at services/news-scraper using Python, FastAPI, and BeautifulSoup4.

News sources to scrape:
1. CoinDesk RSS: https://www.coindesk.com/arc/outboundfeeds/rss/
2. Reuters Forex: https://feeds.reuters.com/reuters/businessNews
3. CryptoNews RSS: https://cryptonews.com/news/feed/
4. FXStreet RSS: https://www.fxstreet.com/rss
5. Fallback: NewsAPI.org (env: NEWS_API_KEY)

For each article, extract:
  - title, summary, url, source, published_at
  - mentioned_pairs: list of pairs mentioned (scan for BTC, ETH, EUR/USD, etc.)
  - sentiment_score: -1.0 to 1.0

Sentiment analysis using transformers (FinBERT model: "ProsusAI/finbert"):
  - Input: article title + summary (max 512 tokens)
  - Output: positive/negative/neutral classification + confidence
  - Map to -1.0 to 1.0 score

FastAPI endpoints:
GET /news/latest?limit=20 — latest articles
GET /news/sentiment/{pair} — aggregated sentiment for a pair over last 24h
  Returns: { pair, sentiment: -1 to 1, article_count, breakdown: {positive, negative, neutral} }
POST /news/scrape — trigger immediate scrape (internal use)

Scheduler: scrape all RSS feeds every 15 minutes using APScheduler.
Store articles in PostgreSQL (table: news_articles). De-duplicate by URL.
Publish sentiment updates to Redis pub/sub: "sentiment:{pair}"

Rate limiting: respect robots.txt, add 2s delay between scrape requests per domain.
```

## Prompt 2.4 — AI Analytics API Integration

```
Integrate the AI Analytics service into the GraphQL Gateway.

Update the gateway to expose AI data:

New GraphQL queries:
  signals(pair: String!, timeframe: Timeframe, limit: Int): [Signal]
  latestSignal(pair: String!): Signal
  momentumScore(pair: String!): MomentumScore { pair, score, trend, strength }
  newsSentiment(pair: String!): NewsSentiment { pair, sentiment, articles: [NewsArticle] }
  marketOverview: [PairOverview] { pair, price, change24h, signal, momentum }

Signal type additions:
  Signal {
    ...existing fields...
    newsImpact: Float        ← sentiment contribution to signal
    riskLevel: RiskLevel     ← LOW | MEDIUM | HIGH based on volatility
    potentialReturn: Float   ← (targetPrice - entryPrice) / entryPrice * 100
    riskReward: Float        ← (target - entry) / (entry - stopLoss)
  }

Subscription (WebSocket):
  signalUpdate(pair: String!): Signal  ← triggered when AI generates new signal

Access control by subscription tier:
  FREE: 5 signals/day total, HOLD signals only, 1h+ timeframes
  PRO: 50 signals/day, all signal types, 15m+ timeframes
  PREMIUM: Unlimited signals, all timeframes including 5m, news sentiment access

Note: Demo and real mode users share the same signal quota per tier.

Implement signal quota tracking in Redis: key = "signal_quota:{userId}:{date}", TTL = end of day.
When quota exceeded, return GraphQL error with code QUOTA_EXCEEDED and resetAt timestamp.
```

---

# PHASE 2.5 — Demo Mode & Practice Trading

**Goal**: Allow new users to practice trading risk-free with virtual money before committing real funds.

**Success criteria**: Users can seamlessly switch between demo and real modes. Demo trading feels identical to real trading but uses fake money.

## Prompt 2.5.1 — Demo Account Management

```
Build Demo Account Management features across user-service and trading-engine.

User Service enhancements (already partially added in Phase 1):

POST /users/:id/demo/reset
  - Reset demo account to initial state
  - Set demoBalance = 100000
  - Call trading-engine to close all demo trades
  - Create Transaction record: type=DEMO_RESET, provider=DEMO
  - Clear demo analytics cache in Redis
  - Return: { user, resetTimestamp, previousBalance, tradesClosedCount }

GET /users/:id/demo/stats
  - Return demo trading statistics:
    * Current demoBalance
    * Total profit/loss since account creation
    * Number of demo resets used
    * Demo win rate
    * Best demo trade
    * Time spent in demo mode (tracking via Redis)
  - Purpose: show users how they're doing before switching to real money

POST /users/:id/verify-ready-for-real
  - Validation checks before allowing switch to REAL mode:
    * KYC status = VERIFIED
    * Minimum 10 demo trades executed
    * Positive demo win rate (>40%)
    * Demo account age > 7 days OR user explicitly accepts risk
  - Return: { ready: boolean, blockers: string[], recommendations: string[] }
  - Blockers prevent mode switch, recommendations are suggestions

Middleware addition:
- accountModeHeader: extract X-Account-Mode header from requests (defaults to user's current accountMode)
- Allows frontend to preview what trading in other mode would look like without actually switching
```

## Prompt 2.5.2 — Demo Mode UI Components

```
Build Demo Mode UI components for the web frontend at apps/web/components/demo/.

Components to create:

1. DemoModeBanner (apps/web/components/demo/DemoModeBanner.tsx)
   - Fixed banner at top of dashboard when user is in DEMO mode
   - Background: vibrant gradient (blue to purple)
   - Content: "🎮 Practice Mode - Virtual $100,000 balance | Your real money is safe"
   - Buttons: "Switch to Real Trading" | "Reset Demo Account"
   - Show current demo balance prominently
   - Pulsing animation on first visit (localStorage flag)
   - Dismissible but reappears on page reload

2. AccountModeSwitcher (apps/web/components/demo/AccountModeSwitcher.tsx)
   - Toggle component in top nav bar
   - Two states: DEMO (blue) | REAL (green)
   - Click to switch → shows confirmation modal
   - Confirmation modal content:
     * If DEMO → REAL: show readiness checklist, KYC requirement, "Are you sure?"
     * If REAL → DEMO: simple confirmation "Switch to practice mode?"
   - Loading state during switch
   - Toast notification on successful switch

3. DemoStatsCard (apps/web/components/demo/DemoStatsCard.tsx)
   - Displayed on /portfolio page when in DEMO mode
   - Shows: total demo trades, win rate, demo P&L, best trade
   - Visual indicators: progress bars, color-coded metrics
   - "Compare to Real Trading" button (shows modal with differences)
   - "I'm Ready for Real Money" CTA button

4. ResetDemoModal (apps/web/components/demo/ResetDemoModal.tsx)
   - Triggered from banner or settings
   - Warning: "This will close all open demo trades and reset your balance to $100,000"
   - Show current balance and P&L before reset
   - Confirm button: "Yes, Reset My Demo Account"
   - Success state: animation showing balance resetting to $100k

5. FirstTimeUserFlow (apps/web/components/demo/FirstTimeUserFlow.tsx)
   - Onboarding modal chain for new registrations
   - Step 1: "Welcome! Start with $100,000 virtual money"
   - Step 2: "How demo mode works" (3 bullet points)
   - Step 3: "Take a practice trade" (guided tour of trade modal)
   - Step 4: "When you're ready, switch to real trading"
   - Progress indicator, can skip to dashboard

6. DemoTradeConfirmation (apps/web/components/demo/DemoTradeConfirmation.tsx)
   - Overlay on TradeModal when in demo mode
   - Small pill badge: "DEMO TRADE" with info icon
   - Tooltip on hover: "This trade uses virtual money. Your real balance is safe."
   - Different visual styling: demo trades have blue accent, real trades have green

GraphQL Schema additions:
  - Add isDemoMode field to User type
  - Add demoStats query: DemoStats { totalTrades, winRate, totalPnL, resetCount, accountAge }
  - Add demoReadinessCheck query: DemoReadiness { ready, blockers, recommendations }

Update all existing trade components:
  - Add visual indicator (colored badge) showing if viewing demo or real trades
  - Filter trades by mode in portfolio view
  - Separate analytics: "Demo Performance" tab vs "Real Performance" tab
```

## Prompt 2.5.3 — Demo Mode Mobile Implementation

```
Implement Demo Mode for React Native mobile app at apps/mobile/screens/demo/.

Screens to create:

DemoModeToggle (component in top nav):
  - Compact toggle: "Demo" | "Real"
  - Visual distinction: demo = blue background, real = green
  - Tap to switch → bottom sheet confirmation
  - Haptic feedback on toggle

DemoStatsScreen (/demo/stats):
  - Accessed from profile tab
  - Cards showing demo performance metrics
  - "Ready for Real Trading?" section with progress checklist
  - "Reset Demo Account" button

DemoResetSheet (bottom sheet):
  - Slide-up modal with reset warning
  - Animated balance countdown on confirm
  - Success animation

OnboardingFlow (new user first launch):
  - 3-screen swiper:
    * Screen 1: "Practice Risk-Free" with illustration
    * Screen 2: "Learn with $100K Virtual Money"
    * Screen 3: "Switch to Real When Ready"
  - Skip button, Get Started button

Mobile-specific features:
  - Push notification when demo balance drops below $10k: "Running low on practice funds. Reset your demo account?"
  - In-app tutorial: highlight demo banner on first trade
  - Quick action: 3D touch/long-press app icon → "Reset Demo Account"

Integration:
  - All demo mode GraphQL queries/mutations
  - Zustand store: add accountMode, isDemoMode, switchAccountMode()
  - Persist mode preference locally but sync with server on app open
```

## Prompt 2.5.4 — Demo Mode Analytics & Admin Controls

```
Add Demo Mode analytics and admin controls.

Analytics Service additions (services/analytics-service):

New endpoints:
GET /analytics/demo/overview
  - Platform-wide demo usage stats:
    * Total users in demo mode
    * Average time before switching to real
    * Demo-to-real conversion rate
    * Most profitable demo traders (leaderboard)
  - Used for admin dashboard and marketing

GET /analytics/demo/user/:userId
  - Individual user demo journey:
    * Timeline of demo trades
    * Learning curve (win rate over time)
    * Risk profile (average position size, stop loss usage)
    * Readiness score (calculated metric)
  - Used to personalize onboarding

POST /analytics/demo/generate-readiness-score/:userId
  - Calculate readiness for real trading:
    * Factors: trade count, win rate, risk management, account age
    * Return score 0-100 with breakdown
    * Store in Redis, TTL 1 hour

Database additions:
  DemoReset { id, userId, previousBalance, timestamp, reason }
  DemoSession { id, userId, startedAt, endedAt, tradesCount, finalPnL }

Admin Portal additions (apps/admin):

/admin/demo-analytics:
  - Dashboard showing:
    * Conversion funnel: registered → first demo trade → 10 trades → switched to real
    * Average demo session duration
    * Most common reason for demo resets (from optional user feedback)
  - Chart: Demo users vs Real users over time

/admin/users/:id (enhanced):
  - Demo history tab showing all resets, stats
  - "Force Demo Mode" action (for problem users)
  - Demo readiness score display

Config additions (/admin/config):
  - Demo account settings:
    * Initial demo balance (default $100k, adjustable)
    * Maximum demo resets per month (default unlimited, can set limit)
    * Minimum demo trades before real mode (default 10)
    * Enable/disable demo mode platform-wide (kill switch)
  - Demo onboarding settings:
    * First-time user flow enabled/disabled
    * Demo mode auto-selected for new users (yes/no)

Kafka events to emit:
  - demo.account.created
  - demo.trade.opened
  - demo.trade.closed
  - demo.account.reset
  - demo.mode.switched (to real)
  - demo.readiness.achieved

These events feed into analytics and allow tracking demo user behavior.
```

## Prompt 2.5.5 — Demo Mode Testing & Edge Cases

```
Write comprehensive tests for Demo Mode functionality.

Unit tests (Jest/Pytest):

User Service tests:
  - Demo account creation with correct initial balance
  - Account mode switching validation (KYC check for REAL mode)
  - Demo reset logic (balance reset, trades closed)
  - Readiness check algorithm correctness

Trading Engine tests:
  - Demo trades don't affect real balance
  - Real trades don't affect demo balance
  - Demo and real trades are properly isolated in DB queries
  - Demo order processing doesn't interfere with real orders
  - Balance validation uses correct balance based on accountMode

Frontend tests (React Testing Library):
  - DemoModeBanner renders only in demo mode
  - Account switcher toggles correctly
  - Reset modal shows correct warnings
  - Trade confirmation shows demo indicator
  - Analytics correctly filters by account mode

Integration tests (Playwright):

Full demo flow:
  1. Register new user → automatically starts in DEMO mode
  2. Make 5 demo trades (mix of wins and losses)
  3. Check demo balance updates correctly
  4. Reset demo account → balance returns to $100k
  5. Make 10 more demo trades with >50% win rate
  6. Attempt switch to REAL mode → blocked (KYC not verified)
  7. Mock KYC verification
  8. Switch to REAL mode → succeeds
  9. Make real trade → uses real balance, not demo
  10. Switch back to DEMO → demo trades still visible

Edge cases to test:

- User in DEMO mode tries to deposit real money → error
- User in REAL mode tries to reset demo → should work (doesn't affect real)
- User switches modes mid-trade → open trades remain in original mode
- Demo reset while trades are open → trades closed at market price
- Negative demo balance → allowed (unlike real money)
- Concurrent demo and real trades → both work independently
- WebSocket subscriptions filter by accountMode
- Signal quotas are shared across modes (not separate)
- User deletes account → both demo and real trades are archived

Performance tests:
  - 1000 concurrent demo trades don't impact real trade latency
  - Demo reset for user with 10,000 demo trades completes in <2s
  - Account mode switch completes in <500ms

Security tests:
  - Cannot manipulate accountMode in JWT to bypass KYC
  - Cannot transfer demo balance to real balance via API
  - Admin actions on demo accounts are logged
```

---

# PHASE 3 — Payment Integration & Subscription Management

**Goal**: Real money in and out. GCash for Philippine market, MasterCard global.

**Note**: Payment features are DISABLED in demo mode. Users must switch to REAL mode first.

## Prompt 3.1 — Payment Service Core

```
Build the Payment Service at services/payment-service in Node.js/TypeScript.

Database tables (add to Prisma schema):
  PaymentMethod { id, userId, type (GCASH|MASTERCARD), token, lastFour, isDefault, createdAt }
  Transaction { ...existing... + paymentMethodId FK }

Implement payment flow:

DEPOSIT flow:
1. POST /payments/deposit/initiate
   - Body: { userId, amount, currency: "PHP"|"USD", provider: "GCASH"|"MASTERCARD" }
   - Validation: user MUST be in REAL mode (accountMode = REAL)
   - If user is in DEMO mode: return error "Cannot deposit to demo account. Switch to real trading first."
   - Create Transaction record with status PENDING
   - Call provider API to create payment session
   - Return { transactionId, redirectUrl, expiresAt }

2. POST /payments/webhook/:provider
   - Validate webhook signature (HMAC-SHA256)
   - On success: update Transaction to COMPLETED, credit user.balance (NOT demoBalance)
   - On failure: update Transaction to FAILED
   - Idempotency: check if transactionId already processed

WITHDRAWAL flow:
1. POST /payments/withdraw/initiate
   - Validation: 
     * user.accountMode = REAL (cannot withdraw demo money)
     * user.balance >= amount + fee
     * KYC verified
     * No pending withdrawals
   - Create Transaction with status PENDING
   - Require MFA verification token in header: X-MFA-Token

2. POST /payments/withdraw/process (internal, called after MFA verified)
   - Debit user.balance immediately (reserve funds)
   - Call provider payout API
   - On provider failure: refund reserved balance

GCash Integration (Maya/GCash API):
  - Use PayMongo API (paymentIntents + webhooks): https://api.paymongo.com/v1
  - Env: PAYMONGO_PUBLIC_KEY, PAYMONGO_SECRET_KEY, PAYMONGO_WEBHOOK_SECRET
  - Support e-wallet (GCash), cards (Visa/Mastercard)

Fee structure:
  - Deposit: 0% (platform absorbs)
  - Withdrawal: 1.5% or minimum ₱50 (whichever is higher)

All financial operations must be wrapped in PostgreSQL transactions.
Write an audit log entry for every balance change.
Add explicit check in all payment endpoints: if (user.accountMode === 'DEMO') throw error.
```

## Prompt 3.2 — Subscription Billing

```
Add subscription billing to the Payment Service.

Subscription lifecycle:
  - FREE → PRO: charge immediately, upgrade access immediately
  - PRO → PREMIUM: charge prorated difference, upgrade immediately
  - Any → FREE (downgrade): effective at end of billing period, no refund
  - Cancellation: effective at end of billing period

Database additions:
  Subscription { id, userId, tier, status (ACTIVE|CANCELLED|EXPIRED|PAST_DUE), currentPeriodStart, currentPeriodEnd, cancelAtPeriodEnd, paymentMethodId }
  Invoice { id, userId, subscriptionId, amount, status, dueAt, paidAt, items: Json }

Endpoints:
POST /subscriptions/upgrade
  - Body: { tier, paymentMethodId }
  - Validation: user MUST be in REAL mode to upgrade (demo users get FREE features only)
  - If user is in DEMO: return error "Upgrade to real account first to access premium features"
  - Calculate prorated amount if mid-cycle upgrade
  - Charge immediately via stored payment method
  - Update user subscriptionTier in User service

POST /subscriptions/cancel
  - Mark cancelAtPeriodEnd = true
  - Notify user via Notification service

GET /subscriptions/current
  - Return active subscription with next billing date

POST /subscriptions/renew (internal scheduler, runs daily)
  - Find subscriptions expiring in 24h
  - Attempt renewal charge
  - On failure: send payment failed notification, set status PAST_DUE
  - After 3 failed attempts: downgrade to FREE

Performance fee integration:
  - POST /fees/calculate (called monthly by scheduler)
  - Body: { userId, month }
  - Only calculate for REAL trading (accountMode = REAL)
  - Fetch monthly PnL from analytics service (real trades only)
  - Apply fee rate by tier: FREE=20%, PRO=15%, PREMIUM=10%
  - Only charge on profit above threshold (Basic: any, Pro: >$100, Premium: >$500)
  - High-water mark: only charge on NEW profit above previous peak
  - Create Transaction of type PERFORMANCE_FEE
  - Return fee amount before charging (requires user confirmation for first setup)

Note: Subscriptions and performance fees apply to platform usage, not account mode.
A PRO user can use PRO features in both DEMO and REAL modes.
But performance fees only calculated on REAL profits.
```

---

# PHASE 4 — Frontend Web Application

**Goal**: Full trading dashboard that users actually use. Real-time charts, signals, trade management.

## Prompt 4.1 — Authentication & Layout

```
Build the Next.js 14 web app at apps/web.

Tech: Next.js 14 (App Router), TypeScript, TailwindCSS, Apollo Client, Zustand (state), React Hook Form + Zod.

Global layout (apps/web/app/layout.tsx):
  - Dark theme by default (trading platform aesthetic: deep navy #0a0e1a background)
  - Sidebar navigation (collapsible on mobile)
  - Top bar: 
    * AccountModeSwitcher component (DEMO | REAL toggle)
    * Pair selector dropdown
    * Current balance display (shows demo or real based on mode)
    * Notifications bell
    * User avatar
  - DemoModeBanner component (only visible when accountMode = DEMO)

Authentication pages:
  /login — email/password form → POST to GraphQL login mutation → store tokens in httpOnly cookie
  /register — multi-step: 
    (1) email/password, 
    (2) personal info, 
    (3) verify email, 
    (4) FirstTimeUserFlow component (demo mode introduction)
  /forgot-password — request reset link

After login, redirect to /dashboard.

Auth flow:
  - Apollo Client middleware: attach JWT to every request
  - Token refresh: intercept 401 responses, call refresh mutation, retry
  - Zustand store: { user, isAuthenticated, accountMode, subscription, switchAccountMode(), logout() }
  - Protected route wrapper: HOC that redirects to /login if not authenticated

Navigation items (sidebar):
  Dashboard | Markets | Trading | Portfolio | Signals | Analytics | Payments | Settings

Add badge to Payments nav item: "Real Only" (grayed out when in demo mode)
```

## Prompt 4.2 — Trading Dashboard & Charts

```
Build the main trading dashboard at apps/web/app/dashboard/.

Components to build:

1. PriceChart (apps/web/components/PriceChart.tsx)
   - Use TradingView Lightweight Charts library
   - Display candlestick chart for selected pair
   - Overlay indicators: EMA 20 (blue), EMA 50 (orange), Bollinger Bands (gray)
   - Show signal markers on chart (buy=green arrow up, sell=red arrow down)
   - Timeframe selector: 5m, 15m, 1h, 4h, 1d
   - Real-time updates via WebSocket subscription (priceUpdate)
   - Data fetched from GET /prices/:pair/history
   - No difference in chart between demo and real modes (same market data)

2. SignalPanel (apps/web/components/SignalPanel.tsx)
   - Current signal for selected pair: large BUY/SELL/HOLD badge with color
   - Confidence bar (0-100%)
   - Entry, target, stop-loss price levels
   - Indicator breakdown: RSI, MACD, trend status
   - Reasoning text from AI
   - "Trade This Signal" button → opens TradeModal
   - Signal quota indicator: "4/5 signals used today" (if FREE tier)

3. TradeModal (apps/web/components/TradeModal.tsx)
   - DemoTradeConfirmation overlay if in demo mode
   - Pre-filled with signal's entry/target/stop-loss
   - User inputs: amount (in USD or base currency)
   - Calculated: potential profit, max loss, risk/reward ratio
   - Balance check: shows available balance (demo or real)
   - If insufficient demo balance: show "Reset Demo Account" button
   - If insufficient real balance: show "Deposit Funds" button
   - Order type selector: Market (immediate) or Limit
   - Confirm button → calls openTrade GraphQL mutation with current accountMode
   - Show loading state, success, error
   - Success state differs: 
     * Demo: "Demo trade opened! This uses virtual money."
     * Real: "Real trade opened! Monitor in your portfolio."

4. MarketOverview (apps/web/components/MarketOverview.tsx)
   - Grid of all pairs: pair name, current price, 24h change %, mini sparkline, current signal badge
   - Click row to switch main chart to that pair

Dashboard page layout:
  - Top: DemoModeBanner (if applicable)
  - Below: MarketOverview (collapsed/expanded)
  - Main: PriceChart (large, takes 60% of space)
  - Right sidebar: SignalPanel + active positions list (filtered by accountMode)
```

## Prompt 4.3 — Portfolio & Trade History

```
Build the Portfolio section at apps/web/app/portfolio/.

Pages:

/portfolio/overview
  - Tab selector at top: "Demo Performance" | "Real Performance"
  - Content changes based on selected tab (different balances, different trades)
  - Total balance (large number, prominent) — demo or real
  - P&L today / this week / this month / all time (colored: green positive, red negative)
  - Win rate gauge (circular progress chart using recharts)
  - Best trade, worst trade cards
  - Open positions table: pair, direction, amount, entry, current price, unrealized PnL, close button
  - useSubscription for real-time unrealized PnL updates
  - If on demo tab: show DemoStatsCard component with readiness check

/portfolio/history
  - Tab selector: Demo | Real
  - Paginated table of closed trades (filtered by mode)
  - Columns: date, pair, type, amount, entry, exit, PnL, duration, mode badge
  - Filters: pair, date range, result (profit/loss)
  - CSV export button (exports current tab only)
  - Summary stats above table: total trades, win rate, total PnL
  - Comparison feature: "Compare Demo vs Real" button shows side-by-side stats

/portfolio/analytics
  - Mode selector: Demo | Real | Both (combined view)
  - Charts using recharts:
    - Equity curve (line chart, balance over time)
    - Win/Loss by pair (bar chart)
    - Trade distribution by hour of day (heatmap)
    - Monthly PnL (bar chart with positive=green, negative=red)
  - If "Both" selected: overlay demo (blue line) and real (green line) equity curves
  - Timeframe selector: 7d, 30d, 90d, 1y, all
  - Comparison: your performance vs BTC buy-and-hold benchmark
  - Demo vs Real comparison card: 
    * Demo win rate vs Real win rate
    * "You're trading better in demo" or "Your real trades match your demo performance"

Performance fee tracker (if on performance fee plan):
  - Only shown for REAL mode (demo doesn't have fees)
  - Current month profit (real-time)
  - Estimated fee at month end
  - High-water mark display
  - Fee history
```

## Prompt 4.4 — Payments & Settings UI

```
Build Payments and Settings sections.

/payments
  - Disabled state with overlay if user is in DEMO mode:
    * Message: "Switch to Real Trading to manage payments"
    * "Switch to Real Account" button
  - When in REAL mode:
    * Balance card: current balance, deposit button, withdraw button
    * Recent transactions table: date, type, amount, status, provider

  Deposit modal:
    1. Select provider (GCash | MasterCard)
    2. Enter amount (min ₱500 / $10)
    3. Summary with no fees
    4. Redirect to PayMongo payment page (open in new tab)
    5. Poll for completion every 3s, show success/failure

  Withdraw modal:
    1. Enter amount (min ₱500, max = balance)
    2. Select payment method
    3. Fee display
    4. MFA verification step (email OTP)
    5. Confirmation with 24h processing time note

  Add payment method:
    - GCash: enter mobile number, verify with OTP
    - MasterCard: card form (number, expiry, CVV) via PayMongo hosted fields

/settings
  Tabs: Profile | Security | Notifications | Subscription | Demo | API Keys

  Profile tab: edit name, timezone, currency display preference
  
  Security tab: change password, enable/disable MFA (TOTP), active sessions list with revoke
  
  Notifications tab: toggles for each notification type (price alerts, signal notifications, trade fills, account activity)
  
  Subscription tab: 
    - Current plan card
    - Note: "Subscription features work in both demo and real modes"
    - Upgrade/downgrade options (requires REAL mode to process payment)
    - Billing history
    - Cancel subscription
  
  Demo tab (NEW):
    - Current account mode indicator
    - Demo account statistics (from DemoStatsCard)
    - Reset demo account button
    - Demo trading history summary
    - Readiness check with detailed breakdown
    - "Switch to Real Trading" CTA with requirements checklist
    - Settings:
      * Auto-switch to demo on login (toggle)
      * Show demo tips and tutorials (toggle)
      * Demo reset confirmation (toggle)
  
  API Keys tab (PRO/PREMIUM only): 
    - Generate API keys for programmatic access
    - Show key usage stats
    - Note: "API keys work for both demo and real trading. Specify mode in requests."
```

---

# PHASE 5 — Notifications, Admin & Infrastructure

**Goal**: Complete operational platform with admin tools and production-ready infrastructure.

## Prompt 5.1 — Notification Service

```
Build the Notification Service at services/notification-service in Node.js/TypeScript.

Supported channels:
1. Email (SendGrid): transactional emails
2. Push Notifications (Firebase Cloud Messaging): mobile app
3. SMS (Semaphore for PH / Twilio): critical alerts only
4. In-App: stored in DB, shown in notification bell UI

Notification types and their default channels:
  SIGNAL_GENERATED → in-app + push (if signal confidence > 0.75)
  TRADE_OPENED → in-app + email (specify if demo or real in message)
  TRADE_CLOSED → in-app + push + email (with PnL result, specify mode)
  STOP_LOSS_HIT → push + SMS + email (REAL trades only, no SMS for demo)
  DEPOSIT_RECEIVED → email + in-app (REAL mode only)
  WITHDRAWAL_PROCESSED → email + in-app (REAL mode only)
  WITHDRAWAL_FAILED → SMS + email + in-app (REAL mode only)
  SUBSCRIPTION_RENEWED → email
  SUBSCRIPTION_EXPIRING → email (3 days before)
  PAYMENT_FAILED → SMS + email
  PRICE_ALERT → push + in-app (user-configured alerts)
  DEMO_RESET_COMPLETED → in-app + email
  READY_FOR_REAL_TRADING → in-app + email (when user meets readiness criteria)
  LOW_DEMO_BALANCE → in-app (when demo balance < $10k)

Database:
  Notification { id, userId, type, title, body, data: Json, channel, isRead, accountMode, sentAt, createdAt }
  NotificationPreference { userId, type, email, push, sms, inApp }
  PriceAlert { id, userId, pair, condition (ABOVE|BELOW), targetPrice, triggered, createdAt }

Kafka consumer: listen to topics:
  - trading.events → TradeOpened, TradeClosed, StopLossHit (include accountMode in event)
  - payment.events → DepositReceived, WithdrawalProcessed, PaymentFailed
  - signal.events → SignalGenerated
  - demo.events → DemoReset, DemoReadinessAchieved, DemoBalanceLow

Email template updates:
  - TRADE_OPENED: "🎮 Demo Trade Opened" vs "💰 Real Trade Opened"
  - TRADE_CLOSED: show mode-specific messaging
  - READY_FOR_REAL_TRADING: celebratory email with next steps

FastAPI-style endpoints:
  GET /notifications/:userId?accountMode=DEMO|REAL&unreadOnly=true&limit=20
  POST /notifications/:id/read
  POST /notifications/read-all/:userId
  GET /notifications/preferences/:userId
  PATCH /notifications/preferences/:userId
  POST /alerts/price (create price alert)
  DELETE /alerts/price/:id

SendGrid templates: create HTML email templates for each notification type.
Unsubscribe handling: honor one-click unsubscribe in emails (CAN-SPAM compliance).
```

## Prompt 5.2 — Admin Portal

```
Build the Admin Portal at apps/admin in Next.js 14.

Admin-only, separate deployment. Auth: separate admin JWT with role=ADMIN.

Dashboard overview page:
  - KPI cards: 
    * Total users (with breakdown: demo only, real only, both)
    * Active users (30d)
    * MRR
    * Total trades today (demo vs real split)
    * Platform PnL (real trades only)
  - Live activity feed: new registrations, deposits, trades (color-coded: demo=blue, real=green)
  - System health grid: status of each microservice (green/yellow/red)
  - Demo-to-Real conversion funnel chart

User Management (/admin/users):
  - Searchable, paginated user table
  - Columns include: accountMode, demo trades, real trades, subscription tier
  - Per-user: 
    * Profile view
    * Account mode history (timeline of switches)
    * KYC status
    * Subscription
    * Trade history (tabs for demo and real)
    * Transactions
  - Actions: 
    * Suspend user
    * Force KYC review
    * Adjust balance (with audit reason, specify demo or real balance)
    * Force account mode switch
    * Upgrade/downgrade subscription
    * Reset demo account (admin-initiated)

KYC Review (/admin/kyc):
  - Queue of pending KYC submissions
  - View uploaded ID documents (show image)
  - Approve / Reject with reason
  - Bulk approve with keyboard shortcut

Trade Monitoring (/admin/trades):
  - All trades across all users in real-time table
  - Toggle: Show Demo Trades | Show Real Trades | Show Both
  - Color coding: demo trades have blue row tint, real trades have green
  - Filter by pair, user, status, date range, account mode
  - Flag suspicious trading patterns (unusually large positions)
  - Alert: demo users making unrealistic trades (edge case detection)

Financial (/admin/finance):
  - Total deposits/withdrawals by day (chart)
  - Pending withdrawal queue with approve/reject
  - Revenue breakdown: subscriptions, performance fees (from real trading only)
  - Payment provider reconciliation

Demo Analytics (/admin/demo-analytics):
  - Added in Phase 2.5.4 (reference that prompt for full spec)

System Config (/admin/config):
  - Feature flags (enable/disable signal types, payment providers)
  - Subscription pricing management
  - Supported pairs management
  - Rate limit overrides per user
  - Demo mode settings:
    * Initial demo balance
    * Maximum demo resets per user per month
    * Minimum trades before real mode switch
    * Enable/disable demo mode platform-wide
    * Auto-assign demo mode to new users (yes/no)

All admin actions are logged to an admin_audit_log table with adminId, action, targetEntity, targetId, reason, timestamp.
```

## Prompt 5.3 — Kubernetes & Production Infrastructure

```
Create Kubernetes manifests for production deployment of the AI trading platform.

Directory: infrastructure/kubernetes/

For each microservice, create:
  - Deployment.yaml (with readiness/liveness probes on /health)
  - Service.yaml (ClusterIP for internal, LoadBalancer for gateway)
  - HorizontalPodAutoscaler.yaml
  - ConfigMap.yaml (non-secret config)

Resource allocations:
  - gateway: min 3 replicas, max 10, CPU trigger 70%, memory: 512Mi/1Gi
  - trading-engine: min 5 replicas, max 15, CPU trigger 60%, memory: 1Gi/2Gi
  - ai-analytics: min 3 replicas, max 20, GPU node selector, memory: 4Gi/8Gi
  - user-service: min 2 replicas, max 8
  - payment-service: min 2 replicas, max 6 (taint: PCI-isolated node pool)
  - Other services: min 2 replicas, max 5

Also create:
  - Namespace manifest (trading-platform)
  - NetworkPolicy: payment-service can only be reached from gateway
  - PodDisruptionBudget: minAvailable=2 for trading-engine and gateway
  - Ingress (NGINX): route /graphql and /ws to gateway, rate limiting annotations
  - CertManager ClusterIssuer for Let's Encrypt TLS

infrastructure/terraform/ — create modules for:
  - EKS cluster (or GKE if preferred) with node groups: standard, high-memory, gpu
  - RDS PostgreSQL with TimescaleDB (Multi-AZ, automated backups)
  - ElastiCache Redis Cluster
  - MSK (Managed Kafka)
  - S3 buckets (app-storage, backups, logs)
  - CloudFront distribution for static assets
  - Route53 zones and records

GitHub Actions CI/CD (.github/workflows/):
  - ci.yml: on PR → lint, typecheck, test all services in parallel
  - deploy-staging.yml: on merge to main → build Docker images, push to ECR, deploy to staging k8s
  - deploy-production.yml: manual trigger with approval → deploy to production with canary rollout
```

## Prompt 5.4 — Monitoring & Observability

```
Set up comprehensive monitoring for the trading platform.

Prometheus metrics — add to each service:

Node.js services (using prom-client):
  - http_request_duration_seconds (histogram, labels: method, route, status, accountMode)
  - http_requests_total (counter)
  - active_websocket_connections (gauge)
  - trade_execution_duration_seconds (histogram, labels: accountMode)
  - signal_generation_duration_seconds (histogram)
  - payment_processing_total (counter, labels: provider, status)
  - queue_depth (gauge, labels: queue_name)
  - demo_trades_total (counter)
  - real_trades_total (counter)
  - demo_resets_total (counter)
  - account_mode_switches_total (counter, labels: from, to)

Python services (using prometheus-client):
  - ai_signal_generation_seconds (histogram)
  - ai_model_confidence_distribution (histogram)
  - news_articles_scraped_total (counter)
  - sentiment_analysis_duration_seconds (histogram)

Go service (using prometheus/client_golang):
  - trade_order_processing_nanoseconds (histogram, labels: accountMode)
  - active_open_positions (gauge, labels: accountMode)
  - order_book_depth (gauge, labels: pair)
  - demo_balance_updates_total (counter)
  - real_balance_updates_total (counter)

Grafana dashboards (create JSON dashboard configs):

1. Platform Overview dashboard:
   - Request rate, error rate, p99 latency per service
   - Active users (WebSocket connections)
   - Trades per minute (stacked: demo + real)
   - AI signals per minute
   - Demo vs Real trade volume chart

2. Trading Engine dashboard:
   - Order processing latency percentiles (split by demo/real)
   - Open positions count (split by demo/real)
   - Trade success/failure rate
   - Balance update operations (demo vs real)

3. AI Analytics dashboard:
   - Signal generation rate by pair
   - Average confidence score over time
   - Signal accuracy (when trade follows signal, was it profitable?)

4. Business Metrics dashboard:
   - Revenue per day (from payment events - real money only)
   - New registrations per day
   - Demo-to-Real conversion rate over time
   - Subscription conversion funnel
   - Churn rate
   - Demo account resets per day
   - Average time in demo mode before switching

5. Demo Mode Analytics dashboard (NEW):
   - Active demo users vs active real users
   - Demo trades per hour
   - Demo resets per day
   - Demo user readiness distribution (how many users ready to switch?)
   - Conversion funnel: registered → first demo trade → 10 trades → switched to real

Alerting rules (Prometheus AlertManager):
  - ServiceDown: any service has 0 healthy replicas for > 2 minutes → PagerDuty CRITICAL
  - HighErrorRate: error rate > 5% for > 5 minutes → Slack #alerts HIGH
  - SlowTradeExecution: p95 > 200ms for > 5 minutes → Slack #alerts MEDIUM
  - PaymentFailureSpike: payment failure rate > 20% → PagerDuty HIGH
  - DatabaseConnectionExhausted: pgbouncer pool at 95% → Slack #alerts HIGH
  - DemoToRealConversionDrop: conversion rate drops below 15% for 3 days → Slack #growth MEDIUM
  - UnusualDemoResetRate: demo resets spike > 3x average → Slack #alerts LOW (potential UX issue)
```

---

# PHASE 6 — Mobile App

**Goal**: iOS and Android app with full feature parity on core trading features.

## Prompt 6.1 — React Native Mobile App

```
Build the React Native mobile app at apps/mobile using Expo SDK 51.

Stack: Expo, TypeScript, React Navigation 6, Apollo Client, Zustand, react-native-reanimated.

Core screens:

AuthStack:
  LoginScreen — email/password, biometric auth option (Face ID/fingerprint)
  RegisterScreen — same flow as web, includes FirstTimeUserFlow
  ForgotPasswordScreen

MainStack (bottom tab navigator):
  HomeTab → HomeScreen
    - DemoModeBanner at top (if in demo mode)
    - AccountModeSwitcher toggle
    - Top pairs with price changes (horizontal scroll)
    - Active signals carousel (swipeable cards)
    - Quick stats: open positions count (demo or real), today's PnL
    - Recent alerts list

  MarketsTab → MarketsScreen
    - Full pair list with search
    - Pull-to-refresh
    - Tap pair → PairDetailScreen

  TradeTab → ActiveTradesScreen
    - Tab selector: Demo Trades | Real Trades
    - Open positions list (filtered by selected tab)
    - Swipe left to close trade
    - Tap to see trade detail
    - Float button: + New Trade (uses current accountMode)

  SignalsTab → SignalsScreen
    - Signal cards sorted by confidence
    - Filter by pair, timeframe
    - Signal quota indicator
    - Tap signal → SignalDetailScreen with trade button

  ProfileTab → ProfileScreen
    - Account mode toggle
    - Account balance (demo or real based on mode)
    - Quick deposit button (disabled if demo mode)
    - Performance stats (tab selector for demo vs real)
    - Settings link

PairDetailScreen:
  - Price chart (use Victory Native or react-native-svg charts)
  - Current signal badge
  - Buy/Sell buttons → TradeBottomSheet

TradeBottomSheet (react-native-bottom-sheet):
  - Same logic as web TradeModal
  - Shows demo badge if in demo mode
  - Balance check with mode-specific messaging
  - Native number keyboard for amount input
  - Haptic feedback on trade submission
  - Success haptic pattern differs: demo (soft), real (strong)

DemoStatsScreen:
  - Accessed from profile or settings
  - Full demo analytics
  - Readiness check
  - Reset button
  - Switch to real CTA

Push Notifications:
  - expo-notifications integration
  - Register device token on login → save to user profile
  - Handle notification tap → navigate to relevant screen
  - Background notifications for stop-loss alerts (REAL trades only)
  - Demo trade notifications have different icon/color

Biometric auth:
  - expo-local-authentication
  - On login: offer to enable biometrics
  - On real trade confirmation: require biometric or PIN
  - Demo trades: optional biometric (can be disabled in settings)

Deep linking: 
  - trading-platform://signal/:id
  - trading-platform://trade/:id?mode=demo|real
  - trading-platform://demo/reset

Account mode persistence:
  - Save last used mode locally (AsyncStorage)
  - On app open: restore saved mode but sync with server
  - If server mode differs: show sync dialog
```

---

# Testing Strategy

## Prompt T.1 — End-to-End Tests

```
Write end-to-end tests for critical user flows using Playwright (web) and Detox (mobile).

Web E2E flows to test:

1. Complete registration flow
   - Register new user → verify email mock → login → see demo mode onboarding → arrive at dashboard in DEMO mode

2. Demo trading flow
   - Login (demo user) → select BTC/USD → view signal → click "Trade This Signal" → confirm demo trade → see open position → close position → see PnL in demo portfolio → verify real balance unchanged

3. Demo to real switching flow
   - Login (demo user) → make 10 demo trades → achieve >50% win rate → mock KYC verification → navigate to settings → switch to REAL mode → verify mode changed → attempt demo reset → verify only demo balance reset, real untouched

4. Real trading flow
   - Login (real mode user) → select BTC/USD → open real trade → verify real balance deducted → close trade → verify PnL applied to real balance → check demo balance unchanged

5. Payment flow
   - Login (real user) → go to payments → initiate GCash deposit → mock webhook → verify real balance updated
   - Attempt deposit in demo mode → verify error
   - Switch to real → retry deposit → success

6. Subscription upgrade
   - Login (FREE user in demo mode) → try to access Premium signal → hit quota error → attempt upgrade → verify blocked (demo mode) → switch to REAL mode → upgrade to PRO → access signal

7. Demo reset flow
   - Login (demo user with negative balance) → navigate to settings → reset demo account → verify balance = $100k → verify all demo trades closed → verify transaction record created

Test environment:
  - docker-compose.test.yml: all services + mock payment webhook server
  - Seed test users at known credentials (demo only, real only, both)
  - Use MSW (Mock Service Worker) to stub external APIs (exchanges, PayMongo)
  - Reset database between test suites
  - Separate test databases: trading_platform_test, market_data_test

Performance test (k6):
  Write a k6 script that simulates:
  - 500 concurrent demo users + 500 concurrent real users
  - Each user: login → load dashboard → subscribe to price feed → open 1 trade
  - Run for 5 minutes
  - Assert: p95 latency < 500ms, error rate < 1%
  - Output: report with latency percentiles, throughput, error breakdown
  - Verify: demo trades don't affect real trade latency

Security tests:
  - Attempt to deposit to demo account via API → verify blocked
  - Attempt to switch to REAL mode without KYC → verify blocked
  - Attempt to manipulate accountMode in JWT → verify rejected
  - Attempt to transfer demo balance to real balance → verify impossible
```

---

# Maintenance Guide for the Business Owner

> This section is written for the platform owner — not the developer.
> Print this or keep it handy. It explains what to watch and who to call when things go wrong.

## Daily Checks (5 minutes)

Log into the Admin Portal every morning and check:

1. **System Health Grid** — all services should be green. Yellow = degraded, Red = down.
   - If any service is red: immediately notify your technical team.
   - If payment service is red: STOP — users cannot deposit or withdraw. This is Priority 1.

2. **KPI Dashboard** — look at:
   - New registrations (is today's number normal?)
   - Trades today (unusual spike or drop? Check demo vs real split)
   - Payment failures (should be < 5%)
   - Demo-to-Real conversion rate (healthy: 15-25%)

3. **KYC Queue** — approve or reject pending identity verifications. SLA: 24 hours.

## Weekly Checks (30 minutes)

- Review **Financial Reconciliation** page — match platform deposit totals against PayMongo dashboard
- Check **performance fee calculations** are running (Scheduler: 1st of each month)
- Review any flagged users in **Trade Monitoring** (unusually large positions)
- Check **Demo Analytics** dashboard:
  * Is conversion rate trending down? → May indicate onboarding UX issues
  * Are demo resets spiking? → Users may be frustrated or confused
- Read the automated **weekly summary email** sent to admin email every Monday

## Monthly Tasks

- **Pay your infrastructure bill** — AWS/GCP auto-charges your card. Set a billing alert at $35,000.
- **Review the Grafana Business Metrics dashboard** — check MRR growth, churn rate, conversion
- **Performance fee processing** — runs automatically on the 1st, but review the report on the 3rd (REAL trades only)
- **Security audit** — review admin audit log for any unusual admin actions
- **Review demo mode metrics**:
  * What % of users are stuck in demo mode?
  * Average time before switching to real
  * Common reasons users cite for not switching (if you add feedback collection)

## What You Can Change Without a Developer

In Admin Portal → Config:
- Enable/disable specific trading pairs
- Enable/disable GCash or MasterCard deposits
- Adjust subscription pricing (change takes effect next billing cycle)
- Enable/disable new user registrations (kill switch)
- Send a platform-wide announcement notification
- Demo mode settings:
  * Change initial demo balance (default $100k)
  * Set maximum demo resets per user per month
  * Adjust minimum trades before real mode
  * Toggle: auto-assign demo mode to new users
  * Enable/disable demo mode entirely (forces all users to real)

## What Always Needs a Developer

- Changing the AI signal logic or adding new indicators
- Adding a new payment provider
- Database migrations
- Infrastructure scaling
- Security patches
- Modifying demo-to-real validation logic
- Adding new account modes beyond demo/real

## Emergency Contacts & Runbooks

Store these in a secure password manager (1Password/Bitwarden):
- AWS root account credentials
- Database master password
- SendGrid API key
- PayMongo admin login
- Grafana admin password

Emergency runbook links (your developer should create these):
- `docs/runbooks/service-down.md`
- `docs/runbooks/payment-outage.md`
- `docs/runbooks/database-recovery.md`
- `docs/runbooks/scaling-up.md`
- `docs/runbooks/demo-mode-disabled.md` (NEW)

## Cost Management

Monthly budget checkpoints:
- **$15,000**: Normal. You are in target range.
- **$20,000–$25,000**: Expected at growth phase. Check if user count justifies it.
- **$30,000+**: Alert your developer. Something may be over-provisioned or there is a traffic anomaly.

Set AWS Budget Alert at $30,000 with email + SMS to yourself.

Note: Demo trades consume infrastructure resources (database, compute) but generate no revenue. Monitor demo user growth vs real user growth. If demo users >> real users long-term, consider:
- Limiting demo account duration (e.g., 90 days)
- Limiting demo resets (e.g., 3 per month)
- Encouraging conversion with in-app messaging

## Key Vendor Contacts

| Vendor | Purpose | Support |
|---|---|---|
| AWS/GCP | Cloud infrastructure | Support ticket in console |
| PayMongo | GCash + card payments | support@paymongo.com |
| SendGrid | Email notifications | support.sendgrid.com |
| Semaphore | SMS (Philippines) | semaphore.co/support |
| Grafana Cloud | Monitoring dashboards | grafana.com/support |
| Firebase | Mobile push notifications | firebase.google.com/support |

## Legal & Compliance Reminders

- **BSP Registration**: Confirm your platform's status with Bangko Sentral ng Pilipinas before going live with real money
- **SEC Philippines**: Performance fee model may require investment adviser registration — consult your lawyer before launching Phase 3
- **AML Reporting**: Transactions over PHP 500,000 may require Suspicious Transaction Reports. Your compliance officer handles this.
- **Data Privacy Act (PH)**: You are a Personal Information Controller. Annual NPC registration required.
- **Demo Mode Disclosures**: Ensure your Terms of Service clearly state:
  * Demo mode uses virtual money
  * Demo performance doesn't guarantee real results
  * Platform is not liable for losses in real trading
  * Users acknowledge differences between demo and real market conditions (slippage, liquidity)

## Understanding Demo Mode Metrics

Key metrics to watch in Admin Portal → Demo Analytics:

- **Conversion Rate**: % of demo users who switch to real
  * Healthy: 15-25%
  * Low (<10%): investigate onboarding friction or user confidence issues
  * High (>30%): great! but ensure users aren't switching prematurely

- **Average Time to Switch**: Days in demo before going real
  * Healthy: 7-21 days
  * Too short (<3 days): users may be under-prepared
  * Too long (>60 days): users may never convert

- **Demo Reset Rate**: resets per active demo user per month
  * Healthy: 0.5-1.5
  * High (>3): users struggling or platform UX confusing
  * Very low (<0.2): users may not know reset exists

- **Win Rate Gap**: demo win rate vs real win rate (for users who switched)
  * Expect demo to be 5-10% higher (no real pressure, perfect execution)
  * If real is drastically lower: investigate emotional/psychological factors or platform differences

## If Context Runs Out Mid-Prompt

Before starting any prompt, break it into sub-tasks and confirm each 
sub-task with a checkpoint message:

✅ Checkpoint: "[sub-task name] complete — N files created"

This way if the session cuts off, the next session can see exactly 
where it stopped.

## Mid-Session Rule

If you are running low on context or about to stop:
1. Finish the current FILE completely — never leave a file half-written
2. Commit what is done: git add . && git commit -m "wip: <what was completed>"
3. Update PROGRESS.md with exactly what line/function/file to continue from
4. Stop cleanly

## Session Protocol — MANDATORY

At the START of every session, read PROGRESS.md and resume from where it says.
At the END of every session (or if asked to stop), update PROGRESS.md with:
- What was completed this session
- What was left incomplete (and why)
- Exact next step to continue
- Any blockers or decisions needed

---

*End of CLAUDE.md*