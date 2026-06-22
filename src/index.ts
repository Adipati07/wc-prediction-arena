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

// Static files
app.use(express.static("public"));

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
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #050510;
      --card: rgba(255,255,255,0.03);
      --border: rgba(255,255,255,0.06);
      --text: #e0e0e0;
      --muted: #666;
      --accent: #10b981;
      --gold: #f59e0b;
      --red: #ef4444;
      --blue: #3b82f6;
      --purple: #8b5cf6;
    }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Inter', system-ui, sans-serif; background: var(--bg); color: var(--text); min-height: 100vh; overflow-x: hidden; }

    /* Animated mesh background */
    body::before {
      content: '';
      position: fixed; top: 0; left: 0; width: 100%; height: 100%;
      background:
        radial-gradient(ellipse at 20% 20%, rgba(16,185,129,0.06) 0%, transparent 50%),
        radial-gradient(ellipse at 80% 50%, rgba(139,92,246,0.05) 0%, transparent 50%),
        radial-gradient(ellipse at 40% 80%, rgba(245,158,11,0.04) 0%, transparent 50%);
      z-index: -1;
      animation: meshMove 20s ease-in-out infinite;
    }
    @keyframes meshMove {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.7; }
    }

    /* Floating particles */
    .particles {
      position: fixed; top: 0; left: 0; width: 100%; height: 100%;
      pointer-events: none; z-index: -1; overflow: hidden;
    }
    .particle {
      position: absolute; border-radius: 50%; opacity: 0.15;
      animation: float linear infinite;
    }
    @keyframes float {
      0% { transform: translateY(100vh) rotate(0deg); opacity: 0; }
      10% { opacity: 0.15; }
      90% { opacity: 0.15; }
      100% { transform: translateY(-10vh) rotate(720deg); opacity: 0; }
    }

    .container { max-width: 1100px; margin: 0 auto; padding: 30px 20px; }

    /* Navigation */
    .nav {
      display: flex; justify-content: space-between; align-items: center;
      padding: 16px 0; margin-bottom: 30px;
      border-bottom: 1px solid var(--border);
    }
    .nav-brand { display: flex; align-items: center; gap: 12px; }
    .nav-brand .icon { font-size: 1.8rem; }
    .nav-brand .text { font-weight: 800; font-size: 1.2rem; letter-spacing: -0.5px; }
    .nav-links { display: flex; gap: 8px; }
    .nav-link {
      padding: 8px 16px; border-radius: 8px; font-size: 0.85rem; font-weight: 500;
      color: var(--muted); cursor: pointer; transition: all 0.2s;
      background: none; border: none; font-family: inherit;
    }
    .nav-link:hover { color: #fff; background: rgba(255,255,255,0.05); }
    .nav-link.active { color: var(--accent); background: rgba(16,185,129,0.1); }

    /* Hero */
    .hero { text-align: center; margin-bottom: 50px; position: relative; }
    .hero-badge {
      display: inline-flex; align-items: center; gap: 8px;
      background: rgba(16,185,129,0.1); border: 1px solid rgba(16,185,129,0.2);
      color: var(--accent); padding: 6px 16px; border-radius: 100px;
      font-size: 0.8rem; font-weight: 600; margin-bottom: 20px;
    }
    .hero-badge .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--accent); animation: pulse 2s infinite; }
    @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }

    .hero h1 {
      font-size: 3.5rem; font-weight: 900; line-height: 1.1; letter-spacing: -2px;
      background: linear-gradient(135deg, #10b981 0%, #f59e0b 50%, #ef4444 100%);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
      background-size: 200% 200%; animation: gradientShift 5s ease-in-out infinite;
    }
    @keyframes gradientShift { 0%, 100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }

    .hero .subtitle { color: var(--muted); font-size: 1.1rem; margin-top: 12px; max-width: 500px; margin-left: auto; margin-right: auto; }
    .hero .chain-badge {
      display: inline-flex; align-items: center; gap: 6px; margin-top: 16px;
      background: rgba(139,92,246,0.1); border: 1px solid rgba(139,92,246,0.2);
      color: var(--purple); padding: 6px 14px; border-radius: 8px;
      font-size: 0.75rem; font-weight: 600;
    }

    /* Stats */
    .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 40px; }
    .stat-card {
      background: var(--card); border: 1px solid var(--border); border-radius: 16px;
      padding: 24px; text-align: center; position: relative; overflow: hidden;
      transition: all 0.3s;
    }
    .stat-card:hover { border-color: rgba(255,255,255,0.12); transform: translateY(-2px); }
    .stat-card::before {
      content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px;
      background: linear-gradient(90deg, transparent, var(--accent), transparent);
      opacity: 0; transition: opacity 0.3s;
    }
    .stat-card:hover::before { opacity: 1; }
    .stat-card .icon { font-size: 1.5rem; margin-bottom: 8px; }
    .stat-card .num { font-size: 2.2rem; font-weight: 900; color: var(--gold); letter-spacing: -1px; }
    .stat-card .label { color: var(--muted); font-size: 0.7rem; text-transform: uppercase; letter-spacing: 1.5px; margin-top: 4px; }

    /* Section tabs */
    .section-tabs {
      display: flex; gap: 4px; margin-bottom: 24px;
      background: rgba(255,255,255,0.03); border-radius: 12px; padding: 4px;
      border: 1px solid var(--border);
    }
    .tab {
      flex: 1; padding: 12px; text-align: center; border-radius: 8px;
      font-size: 0.85rem; font-weight: 600; color: var(--muted);
      cursor: pointer; transition: all 0.2s; border: none; background: none;
      font-family: inherit;
    }
    .tab:hover { color: #fff; }
    .tab.active { background: rgba(16,185,129,0.15); color: var(--accent); }

    /* Cards */
    .card {
      background: var(--card); border: 1px solid var(--border);
      border-radius: 20px; padding: 32px; margin-bottom: 20px;
      transition: all 0.3s;
    }
    .card:hover { border-color: rgba(255,255,255,0.1); }
    .card-header {
      display: flex; justify-content: space-between; align-items: center;
      margin-bottom: 24px;
    }
    .card-title { display: flex; align-items: center; gap: 10px; font-size: 1.1rem; font-weight: 700; }
    .card-title .icon { font-size: 1.3rem; }
    .card-badge {
      padding: 4px 12px; border-radius: 20px; font-size: 0.7rem; font-weight: 600;
      background: rgba(16,185,129,0.1); color: var(--accent);
    }

    /* Match grid */
    .matches-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, fr)); gap: 16px; }
    .match-card {
      background: rgba(255,255,255,0.02); border: 1px solid var(--border);
      border-radius: 16px; padding: 20px; cursor: pointer;
      transition: all 0.3s; position: relative; overflow: hidden;
    }
    .match-card:hover { border-color: rgba(16,185,129,0.3); transform: translateY(-2px); }
    .match-card::after {
      content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px;
      background: linear-gradient(90deg, var(--accent), var(--gold));
      opacity: 0; transition: opacity 0.3s;
    }
    .match-card:hover::after { opacity: 1; }

    .match-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
    .match-id { font-size: 0.7rem; color: var(--muted); font-weight: 600; }
    .match-group { font-size: 0.7rem; color: var(--gold); font-weight: 600; background: rgba(245,158,11,0.1); padding: 2px 8px; border-radius: 4px; }

    .match-teams { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
    .team { text-align: center; flex: 1; }
    .team .flag { font-size: 2rem; margin-bottom: 4px; }
    .team .name { font-weight: 700; font-size: 0.95rem; }
    .vs {
      padding: 8px 16px; font-weight: 800; font-size: 0.8rem;
      color: var(--muted); position: relative;
    }
    .vs::before {
      content: ''; position: absolute; top: 50%; left: 0; right: 0; height: 1px;
      background: var(--border);
    }
    .vs span { position: relative; background: var(--bg); padding: 0 8px; }

    .match-time { text-align: center; font-size: 0.8rem; color: var(--muted); }

    /* Prediction form */
    .predict-form {
      display: none; margin-top: 16px; padding-top: 16px;
      border-top: 1px solid var(--border);
    }
    .predict-form.show { display: block; }
    .predict-row { display: flex; gap: 12px; align-items: center; justify-content: center; }
    .predict-input {
      width: 60px; padding: 10px; text-align: center; font-size: 1.2rem; font-weight: 700;
      background: rgba(255,255,255,0.05); border: 1px solid var(--border); border-radius: 10px;
      color: #fff; font-family: inherit;
    }
    .predict-input:focus { outline: none; border-color: var(--accent); }
    .predict-x { font-weight: 700; color: var(--muted); }
    .predict-btn {
      padding: 10px 20px; background: var(--accent); color: #000; border: none;
      border-radius: 10px; font-weight: 700; font-size: 0.85rem; cursor: pointer;
      font-family: inherit; transition: all 0.2s;
    }
    .predict-btn:hover { background: #0ea5e9; transform: scale(1.02); }
    .predict-btn:disabled { opacity: 0.5; cursor: not-allowed; }

    /* Scoring */
    .scoring-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
    .score-card {
      text-align: center; padding: 28px 16px;
      background: rgba(255,255,255,0.02); border: 1px solid var(--border);
      border-radius: 16px; position: relative; overflow: hidden;
    }
    .score-card::before {
      content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px;
    }
    .score-card.exact::before { background: var(--accent); }
    .score-card.result::before { background: var(--gold); }
    .score-card.wrong::before { background: var(--red); }
    .score-card .pts { font-size: 3rem; font-weight: 900; letter-spacing: -2px; }
    .score-card.exact .pts { color: var(--accent); }
    .score-card.result .pts { color: var(--gold); }
    .score-card.wrong .pts { color: var(--red); }
    .score-card .label { color: var(--muted); font-size: 0.8rem; margin-top: 4px; font-weight: 500; }

    /* Leaderboard */
    .lb-table { width: 100%; border-collapse: collapse; }
    .lb-table th {
      text-align: left; color: var(--muted); font-size: 0.7rem;
      text-transform: uppercase; letter-spacing: 1.5px;
      padding: 12px 16px; border-bottom: 1px solid var(--border);
    }
    .lb-table td { padding: 16px; border-bottom: 1px solid rgba(255,255,255,0.03); }
    .lb-table tr:hover { background: rgba(255,255,255,0.02); }
    .lb-rank { font-weight: 900; color: var(--gold); width: 50px; }
    .lb-rank.gold { color: #ffd700; }
    .lb-rank.silver { color: #c0c0c0; }
    .lb-rank.bronze { color: #cd7f32; }
    .lb-user { font-weight: 600; }
    .lb-acc { color: var(--muted); font-size: 0.85rem; text-align: right; }
    .lb-pts { font-weight: 700; color: var(--accent); text-align: right; }
    .lb-empty { color: var(--muted); text-align: center; padding: 40px 16px; }

    /* API endpoints */
    .endpoint {
      display: flex; gap: 12px; align-items: center; padding: 12px 16px;
      background: rgba(255,255,255,0.02); border: 1px solid var(--border);
      border-radius: 10px; margin-bottom: 8px; transition: all 0.2s;
    }
    .endpoint:hover { border-color: rgba(255,255,255,0.1); }
    .method {
      padding: 4px 10px; border-radius: 6px; font-size: 0.7rem; font-weight: 700;
      min-width: 50px; text-align: center; letter-spacing: 0.5px;
    }
    .method.get { background: rgba(16,185,129,0.2); color: var(--accent); }
    .method.post { background: rgba(59,130,246,0.2); color: var(--blue); }
    .endpoint .path { font-family: 'JetBrains Mono', monospace; font-size: 0.85rem; color: #aaa; }
    .endpoint .desc { color: var(--muted); font-size: 0.8rem; margin-left: auto; }

    /* Tech stack */
    .badges { display: flex; gap: 8px; flex-wrap: wrap; }
    .badge {
      padding: 8px 16px; border-radius: 100px; font-size: 0.8rem; font-weight: 600;
      background: rgba(139,92,246,0.1); border: 1px solid rgba(139,92,246,0.2);
      color: var(--purple); transition: all 0.2s;
    }
    .badge:hover { background: rgba(139,92,246,0.2); transform: translateY(-1px); }

    /* Toast */
    .toast {
      position: fixed; bottom: 30px; right: 30px; padding: 16px 24px;
      background: var(--accent); color: #000; border-radius: 12px;
      font-weight: 600; font-size: 0.9rem; transform: translateY(100px);
      opacity: 0; transition: all 0.3s; z-index: 1000;
    }
    .toast.show { transform: translateY(0); opacity: 1; }
    .toast.error { background: var(--red); color: #fff; }

    /* Section visibility */
    .section { display: none; }
    .section.active { display: block; }

    /* Footer */
    .footer {
      text-align: center; margin-top: 60px; padding: 30px 0;
      border-top: 1px solid var(--border);
    }
    .footer p { color: var(--muted); font-size: 0.85rem; }
    .footer a { color: var(--accent); text-decoration: none; font-weight: 600; }
    .footer a:hover { text-decoration: underline; }

    @media (max-width: 768px) {
      .hero h1 { font-size: 2.2rem; }
      .stats-grid { grid-template-columns: repeat(2, 1fr); }
      .scoring-grid { grid-template-columns: 1fr; }
      .matches-grid { grid-template-columns: 1fr; }
      .nav { flex-direction: column; gap: 12px; }
      .nav-links { flex-wrap: wrap; justify-content: center; }
    }
  </style>
</head>
<body>
  <div class="particles" id="particles"></div>

  <div class="container">
    <nav class="nav">
      <div class="nav-brand">
        <span class="icon">🏆</span>
        <span class="text">WC 2026 Arena</span>
      </div>
      <div class="nav-links">
        <button class="nav-link active" onclick="showSection('matches')">⚽ Matches</button>
        <button class="nav-link" onclick="showSection('leaderboard')">🏅 Leaderboard</button>
        <button class="nav-link" onclick="showSection('api')">📡 API</button>
        <button class="nav-link" onclick="showSection('about')">ℹ️ About</button>
      </div>
    </nav>

    <div class="hero">
      <div class="hero-badge"><span class="dot"></span> LIVE — World Cup 2026</div>
      <h1>Prediction Arena</h1>
      <p class="subtitle">Predict FIFA World Cup 2026 matches. Score points. Climb the leaderboard. Stored permanently on Walrus.</p>
      <div class="chain-badge">⚡ Powered by Walrus Memory × Sui Network</div>
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="icon">⚽</div>
        <div class="num" id="matchCount">—</div>
        <div class="label">Matches</div>
      </div>
      <div class="stat-card">
        <div class="icon">🌍</div>
        <div class="num" id="teamCount">48</div>
        <div class="label">Teams</div>
      </div>
      <div class="stat-card">
        <div class="icon">🎯</div>
        <div class="num" id="predCount">—</div>
        <div class="label">Predictions</div>
      </div>
      <div class="stat-card">
        <div class="icon">👥</div>
        <div class="num" id="userCount">—</div>
        <div class="label">Players</div>
      </div>
    </div>

    <!-- MATCHES SECTION -->
    <div class="section active" id="sec-matches">
      <div class="card">
        <div class="card-header">
          <div class="card-title"><span class="icon">⚽</span> Upcoming Matches</div>
          <span class="card-badge" id="upcomingBadge">Loading...</span>
        </div>
        <div class="matches-grid" id="upcomingMatches">
          <div style="color:var(--muted); padding:40px; text-align:center; grid-column:1/-1;">Loading matches...</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title"><span class="icon">🏅</span> Scoring System</div>
        </div>
        <div class="scoring-grid">
          <div class="score-card exact">
            <div class="pts">10</div>
            <div class="label">Exact Score</div>
          </div>
          <div class="score-card result">
            <div class="pts">3</div>
            <div class="label">Correct Result (W/D/L)</div>
          </div>
          <div class="score-card wrong">
            <div class="pts">0</div>
            <div class="label">Wrong Prediction</div>
          </div>
        </div>
      </div>
    </div>

    <!-- LEADERBOARD SECTION -->
    <div class="section" id="sec-leaderboard">
      <div class="card">
        <div class="card-header">
          <div class="card-title"><span class="icon">🏆</span> Global Leaderboard</div>
          <span class="card-badge" id="lbBadge">Loading...</span>
        </div>
        <table class="lb-table">
          <thead><tr><th>#</th><th>Player</th><th class="lb-acc">Accuracy</th><th class="lb-pts">Points</th></tr></thead>
          <tbody id="leaderboardBody">
            <tr><td colspan="4" class="lb-empty">Loading leaderboard...</td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- API SECTION -->
    <div class="section" id="sec-api">
      <div class="card">
        <div class="card-header">
          <div class="card-title"><span class="icon">📡</span> REST API</div>
          <span class="card-badge">11 Endpoints</span>
        </div>
        <div class="endpoint"><span class="method get">GET</span><span class="path">/api/health</span><span class="desc">Server health</span></div>
        <div class="endpoint"><span class="method get">GET</span><span class="path">/api/matches</span><span class="desc">All matches</span></div>
        <div class="endpoint"><span class="method get">GET</span><span class="path">/api/matches/upcoming</span><span class="desc">Upcoming matches</span></div>
        <div class="endpoint"><span class="method get">GET</span><span class="path">/api/matches/live</span><span class="desc">Live matches</span></div>
        <div class="endpoint"><span class="method get">GET</span><span class="path">/api/matches/finished</span><span class="desc">Completed matches</span></div>
        <div class="endpoint"><span class="method get">GET</span><span class="path">/api/match/:id</span><span class="desc">Match by ID</span></div>
        <div class="endpoint"><span class="method post">POST</span><span class="path">/api/predict</span><span class="desc">Submit prediction</span></div>
        <div class="endpoint"><span class="method post">POST</span><span class="path">/api/score/:matchId</span><span class="desc">Manual scoring</span></div>
        <div class="endpoint"><span class="method get">GET</span><span class="path">/api/leaderboard</span><span class="desc">Global rankings</span></div>
        <div class="endpoint"><span class="method get">GET</span><span class="path">/api/stats/:userId</span><span class="desc">Player stats</span></div>
        <div class="endpoint"><span class="method get">GET</span><span class="path">/api/teams</span><span class="desc">All teams</span></div>
      </div>
    </div>

    <!-- ABOUT SECTION -->
    <div class="section" id="sec-about">
      <div class="card">
        <div class="card-header">
          <div class="card-title"><span class="icon">🔧</span> Tech Stack</div>
        </div>
        <div class="badges">
          <span class="badge">TypeScript</span>
          <span class="badge">Express.js</span>
          <span class="badge">Grammy (Telegram)</span>
          <span class="badge">Walrus Memory</span>
          <span class="badge">Sui Network</span>
          <span class="badge">Seal Encryption</span>
          <span class="badge">MemWal SDK</span>
          <span class="badge">FIFA World Cup API</span>
          <span class="badge">PM2</span>
          <span class="badge">Cloudflare Tunnel</span>
        </div>
      </div>
      <div class="card">
        <div class="card-header">
          <div class="card-title"><span class="icon">🏆</span> Hackathon</div>
        </div>
        <p style="color:var(--muted); line-height:1.8;">
          Built for the <strong style="color:#fff;">Walrus Memory World Cup Hackathon</strong> — $2,000+ in WAL tokens.<br><br>
          Predictions are stored permanently on <strong style="color:var(--purple);">Walrus</strong> via the <strong style="color:var(--blue);">Sui blockchain</strong>,
          ensuring transparency and immutability. The auto-scoring system checks for finished matches every 5 minutes
          and automatically awards points based on prediction accuracy.
        </p>
      </div>
    </div>

    <div class="footer">
      <p>⚡ Built for <a href="https://hackathon.walrus.tech">Walrus Memory World Cup Hackathon</a> — $2,000+ WAL prizes</p>
      <p style="margin-top:8px;">Predictions stored permanently on Walrus via Sui blockchain</p>
    </div>
  </div>

  <div class="toast" id="toast"></div>

  <script>
    // Create floating particles
    const particles = document.getElementById('particles');
    for (let i = 0; i < 20; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      const size = Math.random() * 4 + 2;
      p.style.width = size + 'px';
      p.style.height = size + 'px';
      p.style.left = Math.random() * 100 + '%';
      p.style.background = ['#10b981', '#f59e0b', '#8b5cf6', '#3b82f6'][Math.floor(Math.random() * 4)];
      p.style.animationDuration = (Math.random() * 20 + 15) + 's';
      p.style.animationDelay = (Math.random() * 20) + 's';
      particles.appendChild(p);
    }

    // Section navigation
    function showSection(name) {
      document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
      document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
      document.getElementById('sec-' + name).classList.add('active');
      event.target.classList.add('active');
    }

    // Toast notification
    function showToast(msg, isError) {
      const t = document.getElementById('toast');
      t.textContent = msg;
      t.className = 'toast show' + (isError ? ' error' : '');
      setTimeout(() => t.className = 'toast', 3000);
    }

    // Load matches
    fetch('/api/matches/upcoming')
      .then(r => r.json())
      .then(data => {
        const grid = document.getElementById('upcomingMatches');
        const matches = data.matches || [];
        document.getElementById('upcomingBadge').textContent = matches.length + ' matches';
        document.getElementById('matchCount').textContent = matches.length;
        if (matches.length === 0) {
          grid.innerHTML = '<div style="color:var(--muted); padding:40px; text-align:center; grid-column:1/-1;">No upcoming matches</div>';
          return;
        }
        grid.innerHTML = matches.slice(0, 8).map((m, i) => {
          const parts = m.split(' | ');
          const id = parts[0]?.replace(/[⏰✅🔴]/g, '').replace('#', '').trim();
          const teams = parts[1] || '';
          const group = parts[2] || '';
          const time = parts[3] || '';
          const [home, away] = teams.split(' vs ');
          return '<div class="match-card" onclick="togglePredict(' + i + ')">' +
            '<div class="match-header">' +
              '<span class="match-id">Match #' + id + '</span>' +
              '<span class="match-group">' + group + '</span>' +
            '</div>' +
            '<div class="match-teams">' +
              '<div class="team"><div class="name">' + (home || '?') + '</div></div>' +
              '<div class="vs"><span>VS</span></div>' +
              '<div class="team"><div class="name">' + (away || '?') + '</div></div>' +
            '</div>' +
            '<div class="match-time">' + time + '</div>' +
            '<div class="predict-form" id="predict-' + i + '">' +
              '<div class="predict-row">' +
                '<input class="predict-input" type="number" min="0" max="20" placeholder="0" id="home-' + i + '">' +
                '<span class="predict-x">×</span>' +
                '<input class="predict-input" type="number" min="0" max="20" placeholder="0" id="away-' + i + '">' +
                '<button class="predict-btn" onclick="submitPredict(event, \\'' + id + '\\', ' + i + ')">Predict</button>' +
              '</div>' +
            '</div>' +
          '</div>';
        }).join('');
      })
      .catch(() => {
        document.getElementById('upcomingBadge').textContent = 'Error';
      });

    // Toggle prediction form
    function togglePredict(i) {
      const form = document.getElementById('predict-' + i);
      form.classList.toggle('show');
      if (form.classList.contains('show')) {
        form.querySelector('input').focus();
      }
    }

    // Submit prediction
    function submitPredict(e, matchId, i) {
      e.stopPropagation();
      const home = document.getElementById('home-' + i).value;
      const away = document.getElementById('away-' + i).value;
      if (home === '' || away === '') {
        showToast('Enter scores first!', true);
        return;
      }
      const btn = e.target;
      btn.disabled = true;
      btn.textContent = '...';

      fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'web-user',
          username: 'Web Player',
          matchId: matchId,
          homeScore: parseInt(home),
          awayScore: parseInt(away)
        })
      })
      .then(r => r.json())
      .then(data => {
        if (data.success) {
          showToast('✅ Prediction saved! ' + home + '-' + away);
          btn.textContent = '✓ Saved';
          btn.style.background = 'var(--accent)';
        } else {
          showToast('❌ ' + (data.error || 'Failed'), true);
          btn.disabled = false;
          btn.textContent = 'Predict';
        }
      })
      .catch(() => {
        showToast('❌ Network error', true);
        btn.disabled = false;
        btn.textContent = 'Predict';
      });
    }

    // Load leaderboard
    fetch('/api/leaderboard')
      .then(r => r.json())
      .then(data => {
        const tbody = document.getElementById('leaderboardBody');
        const lb = data.leaderboard || [];
        document.getElementById('lbBadge').textContent = lb.length + ' players';
        document.getElementById('userCount').textContent = lb.length;
        if (lb.length === 0) {
          tbody.innerHTML = '<tr><td colspan="4" class="lb-empty">No predictions yet — be the first!</td></tr>';
          return;
        }
        tbody.innerHTML = lb.map(e => {
          const rankClass = e.rank === 1 ? 'gold' : e.rank === 2 ? 'silver' : e.rank === 3 ? 'bronze' : '';
          return '<tr>' +
            '<td class="lb-rank ' + rankClass + '">' + e.rank + '</td>' +
            '<td class="lb-user">' + e.username + '</td>' +
            '<td class="lb-acc">' + e.accuracy + '%</td>' +
            '<td class="lb-pts">' + e.totalPoints + ' pts</td>' +
          '</tr>';
        }).join('');
      })
      .catch(() => {
        document.getElementById('lbBadge').textContent = 'Error';
      });

    // Auto-refresh every 30s
    setInterval(() => {
      fetch('/api/leaderboard').then(r => r.json()).then(data => {
        const lb = data.leaderboard || [];
        document.getElementById('userCount').textContent = lb.length;
      }).catch(() => {});
    }, 30000);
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

// Auth routes
import authRoutes from "./auth/auth-routes.js";
app.use("/api", authRoutes);

// History routes
import historyRoutes from "./history/history-routes.js";
app.use("/api", historyRoutes);

// Dashboard routes
import dashboardRoutes from "./dashboard/dashboard-routes.js";
app.use("/api", dashboardRoutes);

// League routes
import leagueRoutes from "./leagues/league-routes.js";
app.use("/api", leagueRoutes);

// Achievement routes
import achievementRoutes from "./achievements/achievement-routes.js";
app.use("/api", achievementRoutes);
