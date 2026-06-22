# 🏆 World Cup 2026 Prediction Arena

> Walrus Memory World Cup Hackathon — FIFA World Cup 2026 Prediction Agent powered by Walrus Memory on Sui blockchain.

## ⚡ Features

- **Live Match Data** — Real-time FIFA World Cup 2026 scores via worldcup26.ir API
- **Smart Predictions** — Submit score predictions for upcoming matches
- **Auto-Scoring** — Automatic scoring when matches finish (every 5 minutes)
- **Manual Scoring** — Score matches on-demand via API
- **Leaderboard** — Global rankings with accuracy percentages
- **Telegram Bot** — Make predictions directly from Telegram (Grammy)
- **Walrus Memory** — On-chain storage via MemWal SDK on Sui (in-memory fallback)
- **Production Ready** — PM2 process management, Cloudflare tunnel, auto-restart

## 🏅 Scoring System

| Prediction | Points |
|-----------|--------|
| Exact Score | 10 pts |
| Correct Result (W/D/L) | 3 pts |
| Wrong | 0 pts |

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Copy environment config
cp .env.example .env
# Edit .env with your credentials

# Development
npm run dev

# Production (PM2)
pm2 start ecosystem.config.cjs
```

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server health check |
| GET | `/api/matches` | All matches |
| GET | `/api/matches/upcoming` | Upcoming matches |
| GET | `/api/matches/live` | Live matches |
| GET | `/api/matches/finished` | Finished matches |
| GET | `/api/match/:id` | Match by ID |
| POST | `/api/predict` | Submit prediction |
| POST | `/api/score/:matchId` | Manual score trigger |
| GET | `/api/leaderboard` | Global leaderboard |
| GET | `/api/stats/:userId` | User statistics |
| GET | `/api/teams` | All teams |

## 🤖 Telegram Bot

```bash
# Set TELEGRAM_BOT_TOKEN in .env
# Run the bot
npm run bot
```

Bot Commands:
- `/start` — Welcome message
- `/matches` — View upcoming matches
- `45 2-1` — Predict match #45: home 2-1 away
- `/leaderboard` — Global rankings
- `/stats` — Your statistics

## 🔧 Tech Stack

- **Runtime:** Node.js + TypeScript (ESM)
- **Framework:** Express.js
- **Bot:** Grammy (Telegram)
- **Process Manager:** PM2
- **Tunnel:** Cloudflare Quick Tunnel
- **Blockchain:** Sui
- **Storage:** Walrus Memory (MemWal SDK)
- **Data:** worldcup26.ir FIFA API (JWT authenticated)

## 📁 Project Structure

```
src/
├── agent/
│   ├── auto-scorer.ts      # Auto-scoring cron job
│   └── prediction-agent.ts # Core prediction logic
├── api/
│   └── routes.ts           # Express REST API
├── data/
│   ├── types.ts            # TypeScript interfaces
│   └── worldcup-api.ts     # FIFA API client
├── memory/
│   └── memwal-client.ts    # Walrus Memory integration
├── utils/
│   ├── config.ts           # Environment config
│   └── formatter.ts        # Match formatting
├── bot.ts                  # Telegram bot
└── index.ts                # Server entry point
```

## 🏆 Hackathon

Built for the **Walrus Memory World Cup Hackathon** — $2,000+ in WAL tokens.

## 📄 License

MIT
