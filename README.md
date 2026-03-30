# 🏀 NBA Props Oracle

Live NBA player prop odds from all UK bookmakers, powered by AI analysis and mathematical models across all 7 prop markets.

## Features

- **UK bookmakers**: Bet365, Paddy Power, William Hill, Sky Bet, Ladbrokes, Coral, Betfair, BetVictor, Unibet, Betway
- **All 7 prop markets**: Points, Rebounds, Assists, 3-Pointers, Pts+Reb+Ast, Steals, Blocks — loaded simultaneously
- **Math models**: Σ404, Matrix16, Matrix64, And_Or, Combined Away formula
- **AI analysis**: Per-prop deep analysis + full parlay/accumulator recommendations
- **Parlay builder**: Auto-generated accumulators across all markets with EV calculations
- **Auto-refresh**: Configurable 2–30 minute refresh intervals
- **SportsRadar**: Real injury data and game logs

---

## 🚀 Deploy to Vercel in 5 steps

### Step 1 — Push to GitHub

```bash
cd nba-props-oracle
git init
git add .
git commit -m "Initial deploy"
# Create a repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/nba-props-oracle.git
git push -u origin main
```

### Step 2 — Import to Vercel

1. Go to **[vercel.com](https://vercel.com)** → **Add New Project**
2. Click **Import Git Repository** → select `nba-props-oracle`
3. Framework will auto-detect as **Next.js** ✓
4. Leave all build settings as defaults

### Step 3 — Add Environment Variables

In Vercel → **Settings → Environment Variables**, add these three:

| Variable | Value |
|----------|-------|
| `ODDS_API_KEY` | `472e67b1c521478a9d15f7a0d0fc4579` |
| `SPORTRADAR_API_KEY` | `6HJ1X4WeRENnf0etIlDIQessil4IYrDvaS0gOz75` |
| `ANTHROPIC_API_KEY` | Your key from [console.anthropic.com](https://console.anthropic.com) |

> ⚠️ **Important**: Get a fresh Anthropic API key for production. Never reuse personal keys.

### Step 4 — Deploy

Click **Deploy**. Vercel will build and deploy in ~60 seconds.

### Step 5 — Done 🎉

Your app is live at `https://nba-props-oracle.vercel.app` (or your custom domain).

---

## 🔧 Local Development

```bash
npm install
cp .env.local.example .env.local   # then fill in your keys
npm run dev
# → http://localhost:3000
```

---

## Architecture

```
nba-props-oracle/
├── src/
│   ├── app/
│   │   ├── layout.js              # Root layout + metadata
│   │   ├── page.js                # Entry page
│   │   └── api/
│   │       ├── odds/route.js      # Odds API proxy (server-side)
│   │       ├── injuries/route.js  # SportsRadar proxy (server-side)
│   │       └── ai/route.js        # Anthropic proxy (server-side)
│   └── components/
│       └── NbaPropsOracle.js      # Full React client app
├── .env.local                     # Local keys (never committed)
├── .gitignore                     # Excludes .env.local
├── next.config.js
├── package.json
└── vercel.json
```

### Why API routes?

All three external APIs are called **server-side** via Next.js Route Handlers (`/api/*`). This means:

- ✅ API keys never appear in the browser or bundle
- ✅ No CORS errors (server-to-server calls)
- ✅ SportsRadar works without a CORS proxy
- ✅ Anthropic key stays fully private

---

## Upgrading SportsRadar

The app uses SportsRadar's **Trial** tier. To upgrade to production:

1. Purchase a paid SportsRadar NBA plan
2. In `src/app/api/injuries/route.js`, change:
   ```js
   const SR_BASE = "https://api.sportradar.com/nba/trial/v8/en";
   // → 
   const SR_BASE = "https://api.sportradar.com/nba/production/v8/en";
   ```

---

## ⚠️ Responsible Gambling

This tool is for informational and research purposes only. Always gamble responsibly. **18+**
# nba-props-oracle2
# nba-props-oracle2
# nba-props-oracle3
