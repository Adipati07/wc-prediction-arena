import { Router, Request, Response } from "express";
import { submitPrediction, getLeaderboard, getUserStats, getUserPredictions, scoreMatch } from "../agent/prediction-agent.js";
import { getMatches, getUpcomingMatches, getLiveMatches, getFinishedMatches, getTeams, getMatch } from "../data/worldcup-api.js";
import { formatMatch } from "../utils/formatter.js";
import { askAboutPredictions } from "../memory/memwal-client.js";

const router = Router();

// ============== MATCHES ==============

router.get("/matches", async (_req: Request, res: Response) => {
  try {
    const matches = await getMatches();
    res.json({ success: true, count: matches.length, matches: matches.map(formatMatch) });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/matches/upcoming", async (_req: Request, res: Response) => {
  try {
    const matches = await getUpcomingMatches();
    res.json({ success: true, count: matches.length, matches: matches.map(formatMatch) });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/matches/live", async (_req: Request, res: Response) => {
  try {
    const matches = await getLiveMatches();
    res.json({ success: true, count: matches.length, matches: matches.map(formatMatch) });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/matches/finished", async (_req: Request, res: Response) => {
  try {
    const matches = await getFinishedMatches();
    res.json({ success: true, count: matches.length, matches: matches.map(formatMatch) });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Match lookup by ID
router.get("/match/:id", async (req: Request, res: Response) => {
  try {
    const match = await getMatch(req.params.id as string);
    res.json({ success: true, found: !!match, match });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/teams", async (_req: Request, res: Response) => {
  try {
    const teams = await getTeams();
    res.json({ success: true, count: teams.length, teams });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ============== PREDICTIONS ==============

router.post("/predict", async (req: Request, res: Response) => {
  const { userId, username, matchId, homeScore, awayScore } = req.body;
  if (!userId || !username || !matchId || homeScore === undefined || awayScore === undefined) {
    res.status(400).json({
      success: false,
      error: "Missing required fields: userId, username, matchId, homeScore, awayScore",
    });
    return;
  }
  const result = await submitPrediction(userId, username, matchId, homeScore, awayScore);
  res.json(result);
});

router.get("/predictions/:userId", (req: Request, res: Response) => {
  const preds = getUserPredictions(req.params.userId as string);
  res.json({ success: true, count: preds.length, predictions: preds });
});

// ============== LEADERBOARD & STATS ==============

router.get("/leaderboard", (_req: Request, res: Response) => {
  const leaderboard = getLeaderboard();
  res.json({ success: true, leaderboard });
});

router.get("/stats/:userId", (req: Request, res: Response) => {
  const stats = getUserStats(req.params.userId as string);
  if (!stats) {
    res.status(404).json({ success: false, error: "User not found." });
    return;
  }
  res.json({ success: true, stats });
});

// ============== SCORE (manual trigger) ==============

router.post("/score/:matchId", async (req: Request, res: Response) => {
  const { homeScore, awayScore } = req.body;
  if (homeScore === undefined || awayScore === undefined) {
    res.status(400).json({ success: false, error: "Missing homeScore, awayScore" });
    return;
  }
  const scored = await scoreMatch(req.params.matchId as string, homeScore, awayScore);
  res.json({ success: true, matchId: req.params.matchId, scored: scored.length, predictions: scored });
});

// ============== AI ANALYSIS ==============

router.post("/ask", async (req: Request, res: Response) => {
  const { query } = req.body;
  if (!query) {
    res.status(400).json({ success: false, error: "Missing query field." });
    return;
  }
  const answer = await askAboutPredictions(query);
  res.json({ success: true, answer });
});

// ============== HEALTH ==============

router.get("/health", (_req: Request, res: Response) => {
  res.json({
    success: true,
    service: "World Cup 2026 Prediction Arena",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

export default router;
