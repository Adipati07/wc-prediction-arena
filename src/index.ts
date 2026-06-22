import express from "express";
import cron from "node-cron";
import { config } from "./utils/config.js";
import { initMemWal } from "./memory/memwal-client.js";
import { autoScoreFinishedMatches } from "./agent/auto-scorer.js";
import apiRoutes from "./api/routes.js";

// Initialize
console.log("🏆 World Cup 2026 Prediction Arena");
console.log("==================================");

await initMemWal();

const app = express();
app.use(express.json());

// CORS
app.use((_req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  next();
});

// API routes
app.use("/api", apiRoutes);

// Landing page
app.get("/", (_req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>🏆 World Cup 2026 Prediction Arena</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;900&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Inter', system-ui, sans-serif; background: #0a0a1a; color: #fff; min-height: 100vh; overflow-x: hidden; }

    /* Animated gradient bg */
    body::before {
      content: '';
      position: fixed; top: 0; left: 0; width: 100%; height: 100%;
      background: radial-gradient(ellipse at 20% 50%, rgba(16,185,129,0.08) 0%, transparent 50%),
                  radial-gradient(ellipse at 80% 20%, rgba(245,158,11,0.08) 0%, transparent 50%),
                  radial-gradient(ellipse at 50% 80%, rgba(139,92,246,0.06) 0%, transparent 50%);
      z-index: -1;
    }

    .container { max-width: 1000px; margin: 0 auto; padding: 30px 20px; }

    /* Header */
    .header { text-align: center; margin-bottom: 40px; }
    .logo { font-size: 4rem; margin-bottom: 10px; }
    .header h1 {
      font-size: 2.8rem; font-weight: 900;
      background: linear-gradient(135deg, #10b981, #f59e0b, #ef4444);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
      letter-spacing: -1px;
    }
    .header .tagline { color: #888; font-size: 1rem; margin-top: 8px; }
    .header .pill {
      display: inline-block; margin-top: 12px;
      background: rgba(16,185,129,0.15); border: 1px solid rgba(16,185,129,0.3);
      color: #10b981; padding: 4px 14px; border-radius: 20px; font-size: 0.8rem; font-weight: 600;
    }

    /* Stats bar */
    .stats-bar { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 30px; }
    .stat {
      background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08);
      border-radius: 14px; padding: 20px; text-align: center;
    }
    .stat .num { font-size: 2rem; font-weight: 900; color: #f59e0b; }
    .stat .lbl { color: #666; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 1px; margin-top: 4px; }

    /* Cards */
    .card {
      background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);
      border-radius: 16px; padding: 28px; margin-bottom: 16px;
      transition: border-color 0.2s;
    }
    .card:hover { border-color: rgba(255,255,255,0.15); }
    .card h2 { color: #fff; font-size: 1.2rem; margin-bottom: 18px; display: flex; align-items: center; gap: 10px; }
    .card h2 span { font-size: 1.4rem; }

    /* Match cards */
    .matches-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 12px; }
    .match-card {
      background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);
      border-radius: 12px; padding: 16px;
    }
    .match-teams { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
    .match-teams .team { text-align: center; flex: 1; }
    .match-teams .team .name { font-weight: 600; font-size: 0.95rem; }
    .match-teams .vs { color: #666; font-weight: 700; font-size: 0.8rem; padding: 0 8px; }
    .match-meta { display: flex; justify-content: space-between; font-size: 0.75rem; color: #555; }
    .match-meta .group { color: #f59e0b; }

    /* Endpoints */
    .endpoint { display: flex; gap: 10px; align-items: center; margin: 6px 0; font-family: 'JetBrains Mono', monospace; font-size: 0.85rem; }
    .method {
      padding: 3px 10px; border-radius: 6px; font-size: 0.7rem; font-weight: 700;
      min-width: 50px; text-align: center; letter-spacing: 0.5px;
    }
    .method.get { background: rgba(16,185,129,0.2); color: #10b981; }
    .method.post { background: rgba(59,130,246,0.2); color: #3b82f6; }
    .path { color: #aaa; }

    /* Scoring */
    .scoring-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
    .score-card {
      text-align: center; padding: 24px 16px;
      background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06);
      border-radius: 12px;
    }
    .score-card.exact { border-color: rgba(16,185,129,0.3); }
    .score-card.result { border-color: rgba(245,158,11,0.3); }
    .score-card .pts { font-size: 2.5rem; font-weight: 900; }
    .score-card.exact .pts { color: #10b981; }
    .score-card.result .pts { color: #f59e0b; }
    .score-card.wrong .pts { color: #ef4444; }
    .score-card .label { color: #666; font-size: 0.8rem; margin-top: 4px; }

    /* Tech badges */
    .badges { display: flex; gap: 8px; flex-wrap: wrap; }
    .badge {
      background: rgba(139,92,246,0.12); border: 1px solid rgba(139,92,246,0.2);
      color: #a78bfa; padding: 6px 14px; border-radius: 20px; font-size: 0.8rem; font-weight: 600;
    }

    /* Footer */
    .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid rgba(255,255,255,0.05); }
    .footer p { color: #444; font-size: 0.85rem; }
    .footer a { color: #10b981; text-decoration: none; }

    /* Leaderboard preview */
    .lb-table { width: 100%; border-collapse: collapse; }
    .lb-table th { text-align: left; color: #555; font-size: 0.7rem; text-transform: uppercase; letter-spacing: 1px; padding: 8px 12px; border-bottom: 1px solid rgba(255,255,255,0.06); }
    .lb-table td { padding: 12px; border-bottom: 1px solid rgba(255,255,255,0.03); }
    .lb-table .rank { font-weight: 900; color: #f59e0b; width: 40px; }
    .lb-table .pts { font-weight: 700; color: #10b981; text-align: right; }
    .lb-table .user { font-weight: 600; }
    .lb-table .acc { color: #666; font-size: 0.85rem; text-align: right; }

    @media (max-width: 640px) {
      .stats-bar { grid-template-columns: repeat(2, 1fr); }
      .scoring-grid { grid-template-columns: 1fr; }
      .header h1 { font-size: 2rem; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">⚽🏆</div>
      <h1>World Cup 2026</h1>
      <p class="tagline">Prediction Arena — Powered by Walrus Memory on Sui</p>
      <span class="pill">🟢 LIVE — 104 matches tracked</span>
    </div>

    <div class="stats-bar">
      <div class="stat"><div class="num" id="matchCount">104</div><div class="lbl">Matches</div></div>
      <div class="stat"><div class="num" id="teamCount">48</div><div class="lbl">Teams</div></div>
      <div class="stat"><div class="num" id="predCount">—</div><div class="lbl">Predictions</div></div>
      <div class="stat"><div class="num" id="userCount">—</div><div class="lbl">Players</div></div>
    </div>

    <div class="card">
      <h2><span>⚽</span> Upcoming Matches</h2>
      <div class="matches-grid" id="upcomingMatches">
        <div style="color:#555; padding:20px;">Loading matches...</div>
      </div>
    </div>

    <div class="card">
      <h2><span>🏅</span> Scoring System</h2>
      <div class="scoring-grid">
        <div class="score-card exact">
          <div class="pts">10</div>
          <div class="label">Exact Score</div>
        </div>
        <div class="score-card result">
          <div class="pts">3</div>
          <div class="label">Correct Result</div>
        </div>
        <div class="score-card wrong">
          <div class="pts">0</div>
          <div class="label">Wrong</div>
        </div>
      </div>
    </div>

    <div class="card">
      <h2><span>📡</span> API Endpoints</h2>
      <div class="endpoint"><span class="method get">GET</span><span class="path">/api/matches/upcoming — Upcoming matches</span></div>
      <div class="endpoint"><span class="method get">GET</span><span class="path">/api/matches/live — Live matches</span></div>
      <div class="endpoint"><span class="method get">GET</span><span class="path">/api/matches/finished — Completed matches</span></div>
      <div class="endpoint"><span class="method post">POST</span><span class="path">/api/predict — Submit your prediction</span></div>
      <div class="endpoint"><span class="method post">POST</span><span class="path">/api/score/:matchId — Score a finished match</span></div>
      <div class="endpoint"><span class="method get">GET</span><span class="path">/api/leaderboard — Global rankings</span></div>
      <div class="endpoint"><span class="method get">GET</span><span class="path">/api/stats/:userId — Player statistics</span></div>
      <div class="endpoint"><span class="method post">POST</span><span class="path">/api/ask — AI analysis of predictions</span></div>
    </div>

    <div class="card">
      <h2><span>🏆</span> Leaderboard</h2>
      <table class="lb-table">
        <thead><tr><th>#</th><th>Player</th><th class="acc">Accuracy</th><th class="pts">Points</th></tr></thead>
        <tbody id="leaderboardBody">
          <tr><td colspan="4" style="color:#555; text-align:center; padding:20px;">Loading leaderboard...</td></tr>
        </tbody>
      </table>
    </div>

    <div class="card">
      <h2><span>🔧</span> Tech Stack</h2>
      <div class="badges">
        <span class="badge">TypeScript</span>
        <span class="badge">Express.js</span>
        <span class="badge">Walrus Memory</span>
        <span class="badge">Sui Network</span>
        <span class="badge">Seal Encryption</span>
        <span class="badge">MemWal SDK</span>
        <span class="badge">FIFA World Cup API</span>
      </div>
    </div>

    <div class="footer">
      <p>⚡ Built for <a href="#">Walrus Memory World Cup Hackathon</a> — $2,000+ WAL prizes</p>
      <p style="margin-top:8px;">Predictions stored permanently on Walrus via Sui blockchain</p>
    </div>
  </div>

  <script>
    // Load upcoming matches
    fetch('/api/matches/upcoming')
      .then(r => r.json())
      .then(data => {
        const grid = document.getElementById('upcomingMatches');
        const matches = (data.matches || []).slice(0, 6);
        if (matches.length === 0) { grid.innerHTML = '<div style="color:#555">No upcoming matches</div>'; return; }
        grid.innerHTML = matches.map(m => {
          const parts = m.split(' | ');
          const id = parts[0]?.replace(/[⏰✅🔴]/g, '').replace('#', '').trim();
          const teams = parts[1] || '';
          const group = parts[2] || '';
          const time = parts[3] || '';
          const [home, away] = teams.split(' vs ');
          return '<div class="match-card">' +
            '<div class="match-teams">' +
              '<div class="team"><div class="name">' + (home || '?') + '</div></div>' +
              '<div class="vs">VS</div>' +
              '<div class="team"><div class="name">' + (away || '?') + '</div></div>' +
            '</div>' +
            '<div class="match-meta"><span class="group">' + group + '</span><span>' + time + '</span></div>' +
          '</div>';
        }).join('');
      })
      .catch(() => {});

    // Load leaderboard
    fetch('/api/leaderboard')
      .then(r => r.json())
      .then(data => {
        const tbody = document.getElementById('leaderboardBody');
        const lb = data.leaderboard || [];
        if (lb.length === 0) { tbody.innerHTML = '<tr><td colspan="4" style="color:#555; text-align:center; padding:20px;">No predictions yet — be the first!</td></tr>'; return; }
        tbody.innerHTML = lb.map(e =>
          '<tr><td class="rank">' + e.rank + '</td><td class="user">' + e.username + '</td><td class="acc">' + e.accuracy + '%</td><td class="pts">' + e.totalPoints + ' pts</td></tr>'
        ).join('');
        document.getElementById('userCount').textContent = lb.length;
      })
      .catch(() => {});
  </script>
</body>
</html>`);
});

// Auto-score cron: every 5 minutes, check for finished matches and score predictions
cron.schedule("*/5 * * * *", async () => {
  try {
    const scored = await autoScoreFinishedMatches();
    if (scored > 0) {
      console.log(`🏆 Auto-scored ${scored} predictions`);
    }
  } catch (err) {
    console.error("❌ Auto-score error:", err);
  }
});

app.listen(config.server.port, "0.0.0.0", () => {
  console.log(`\n🚀 Server running on http://localhost:${config.server.port}`);
  console.log(`📡 API: http://localhost:${config.server.port}/api`);
  console.log(`🏆 Leaderboard: http://localhost:${config.server.port}/api/leaderboard`);
  console.log(`⚽ Matches: http://localhost:${config.server.port}/api/matches/upcoming`);
  console.log(`⏰ Auto-score: every 5 minutes`);
  console.log(`\nMemWal: ${config.memwal.key && !config.memwal.key.includes("your-") ? "✅ Configured" : "⚠️  In-memory mode"}\n`);
});
