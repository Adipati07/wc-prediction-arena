import { Bot, Context, session, SessionFlavor } from "grammy";
import { conversations, ConversationFlavor } from "@grammyjs/conversations";
import axios from "axios";

// Types
interface SessionData {
  step?: string;
  matchId?: string;
  homeScore?: number;
  awayScore?: number;
}

type MyContext = Context & SessionFlavor<SessionData> & ConversationFlavor;

// Config
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";
const API_BASE = process.env.API_BASE_URL || "http://localhost:3000";

if (!BOT_TOKEN) {
  console.error("❌ TELEGRAM_BOT_TOKEN not set");
  process.exit(1);
}

const bot = new Bot<MyContext>(BOT_TOKEN);

// Session middleware
bot.use(session({ initial: () => ({}) }));
bot.use(conversations());

// Helper: call our API
async function api(path: string, method = "GET", data?: any) {
  try {
    const res = await axios({ method, url: `${API_BASE}/api${path}`, data, timeout: 10000 });
    return res.data;
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

// /start
bot.command("start", async (ctx) => {
  await ctx.reply(
    `🏆 *World Cup 2026 Prediction Arena*\n\n` +
    `Welcome, ${ctx.from?.first_name || "Player"}!\n\n` +
    `Commands:\n` +
    `/matches — View upcoming matches\n` +
    `/predict — Make a prediction\n` +
    `/leaderboard — Global rankings\n` +
    `/stats — Your statistics\n` +
    `/help — Show all commands\n\n` +
    `Powered by Walrus Memory on Sui ⚡`,
    { parse_mode: "Markdown" }
  );
});

// /matches
bot.command("matches", async (ctx) => {
  const data = await api("/matches/upcoming");
  if (!data.success) return ctx.reply("❌ Failed to load matches");

  const matches = (data.matches || []).slice(0, 10);
  if (matches.length === 0) return ctx.reply("📭 No upcoming matches");

  let msg = "⚽ *Upcoming Matches:*\n\n";
  for (const m of matches) {
    const parts = m.split(" | ");
    const id = parts[0]?.replace(/[⏰✅🔴]/g, "").replace("#", "").trim();
    const teams = parts[1] || "";
    const group = parts[2] || "";
    const time = parts[3] || "";
    msg += `*#${id}* ${teams}\n${group} — ${time}\n\n`;
  }
  msg += `Use /predict to make a prediction!`;
  await ctx.reply(msg, { parse_mode: "Markdown" });
});

// /predict
bot.command("predict", async (ctx) => {
  await ctx.reply(
    "⚽ *Make a Prediction*\n\n" +
    "Send me the match details in this format:\n" +
    "`matchId homeScore-awayScore`\n\n" +
    "Example: `45 2-1`\n\n" +
    "Use /matches to see available match IDs",
    { parse_mode: "Markdown" }
  );
});

// Handle prediction messages (format: "45 2-1")
bot.hears(/^(\d+)\s+(\d+)-(\d+)$/, async (ctx) => {
  const matchId = ctx.match[1];
  const homeScore = parseInt(ctx.match[2]);
  const awayScore = parseInt(ctx.match[3]);
  const userId = `tg_${ctx.from?.id}`;
  const username = ctx.from?.first_name || "Player";

  const result = await api("/predict", "POST", {
    userId,
    username,
    matchId,
    homeScore,
    awayScore,
  });

  if (result.success) {
    await ctx.reply(
      `✅ *Prediction saved!*\n\n` +
      `Match #${matchId}: ${homeScore}-${awayScore}\n` +
      `User: ${username}\n\n` +
      `Use /stats to check your score`,
      { parse_mode: "Markdown" }
    );
  } else {
    await ctx.reply(`❌ Error: ${result.error || "Unknown error"}`);
  }
});

// /leaderboard
bot.command("leaderboard", async (ctx) => {
  const data = await api("/leaderboard");
  if (!data.success) return ctx.reply("❌ Failed to load leaderboard");

  const lb = data.leaderboard || [];
  if (lb.length === 0) {
    return ctx.reply("📭 No predictions yet — be the first!\nUse /predict");
  }

  let msg = "🏆 *Global Leaderboard:*\n\n";
  for (const e of lb.slice(0, 10)) {
    const medal = e.rank === 1 ? "🥇" : e.rank === 2 ? "🥈" : e.rank === 3 ? "🥉" : `${e.rank}.`;
    msg += `${medal} *${e.username}* — ${e.totalPoints} pts (${e.accuracy}%)\n`;
  }
  await ctx.reply(msg, { parse_mode: "Markdown" });
});

// /stats
bot.command("stats", async (ctx) => {
  const userId = `tg_${ctx.from?.id}`;
  const data = await api(`/stats/${userId}`);
  if (!data.success || !data.stats) {
    return ctx.reply("📭 No predictions yet!\nUse /matches then /predict");
  }

  const s = data.stats;
  await ctx.reply(
    `📊 *Your Stats:*\n\n` +
    `User: ${s.username}\n` +
    `Predictions: ${s.totalPredictions}\n` +
    `Points: ${s.totalPoints}\n` +
    `Accuracy: ${s.accuracy}%`,
    { parse_mode: "Markdown" }
  );
});

// /help
bot.command("help", async (ctx) => {
  await ctx.reply(
    `🏆 *World Cup 2026 Prediction Arena — Commands:*\n\n` +
    `/start — Welcome message\n` +
    `/matches — View upcoming matches\n` +
    `/predict — How to predict\n` +
    `*45 2-1* — Predict match #45: home 2-1 away\n` +
    `/leaderboard — Global rankings\n` +
    `/stats — Your statistics\n` +
    `/help — This message\n\n` +
    `🏅 *Scoring:*\n` +
    `• Exact score = 10 pts\n` +
    `• Correct result = 3 pts\n` +
    `• Wrong = 0 pts\n\n` +
    `⚡ Powered by Walrus Memory on Sui`,
    { parse_mode: "Markdown" }
  );
});

// Error handler
bot.catch((err) => {
  console.error("Bot error:", err.message);
});

// Start
console.log("🤖 Telegram bot starting...");
bot.start({
  onStart: (botInfo) => {
    console.log(`✅ Bot @${botInfo.username} is running!`);
  },
});
