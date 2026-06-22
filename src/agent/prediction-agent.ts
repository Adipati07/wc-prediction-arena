import { Prediction, UserStats, LeaderboardEntry, SCORING } from "../data/types.js";
import { storePrediction, storeUserStats } from "../memory/memwal-client.js";
import { getMatch } from "../data/worldcup-api.js";

// In-memory cache (backed by Walrus Memory)
const predictions: Map<string, Prediction[]> = new Map();
const userStats: Map<string, UserStats> = new Map();
const matchPredictions: Map<string, Prediction[]> = new Map();

export async function submitPrediction(
  userId: string,
  username: string,
  matchId: string,
  homeScore: number,
  awayScore: number
): Promise<{ success: boolean; prediction?: Prediction; error?: string }> {
  try {
    const match = await getMatch(matchId);
    if (!match) return { success: false, error: `Match #${matchId} not found.` };
    if (match.finished === "TRUE") return { success: false, error: "Match already finished." };
    if (homeScore < 0 || awayScore < 0 || homeScore > 20 || awayScore > 20)
      return { success: false, error: "Invalid score (0-20)." };

    const userPreds = predictions.get(userId) || [];
    const existing = userPreds.find((p) => p.matchId === matchId);

    if (existing) {
      existing.predictedHomeScore = homeScore;
      existing.predictedAwayScore = awayScore;
      existing.timestamp = new Date().toISOString();
      await storePrediction(existing);
      return { success: true, prediction: existing };
    }

    const prediction: Prediction = {
      id: `pred_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      userId,
      matchId,
      homeTeam: match.home_team_name_en,
      awayTeam: match.away_team_name_en,
      predictedHomeScore: homeScore,
      predictedAwayScore: awayScore,
      timestamp: new Date().toISOString(),
      status: "pending",
    };

    if (!predictions.has(userId)) predictions.set(userId, []);
    predictions.get(userId)!.push(prediction);

    if (!matchPredictions.has(matchId)) matchPredictions.set(matchId, []);
    matchPredictions.get(matchId)!.push(prediction);

    if (!userStats.has(userId)) {
      userStats.set(userId, {
        userId,
        username,
        totalPredictions: 0,
        correctScores: 0,
        correctResults: 0,
        wrong: 0,
        totalPoints: 0,
        accuracy: 0,
        streak: 0,
        bestStreak: 0,
      });
    }
    userStats.get(userId)!.totalPredictions++;

    await storePrediction(prediction);
    await storeUserStats(userStats.get(userId)!);

    return { success: true, prediction };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

function resultMatches(predH: number, predA: number, actH: number, actA: number): boolean {
  return Math.sign(predH - predA) === Math.sign(actH - actA);
}

export async function scoreMatch(
  matchId: string,
  actualHomeScore: number,
  actualAwayScore: number
): Promise<Prediction[]> {
  const preds = matchPredictions.get(matchId) || [];
  const scored: Prediction[] = [];

  for (const pred of preds) {
    pred.actualHomeScore = actualHomeScore;
    pred.actualAwayScore = actualAwayScore;

    if (pred.predictedHomeScore === actualHomeScore && pred.predictedAwayScore === actualAwayScore) {
      pred.status = "correct_score";
      pred.points = SCORING.EXACT_SCORE;
    } else if (resultMatches(pred.predictedHomeScore, pred.predictedAwayScore, actualHomeScore, actualAwayScore)) {
      pred.status = "correct_result";
      pred.points = SCORING.CORRECT_RESULT;
    } else {
      pred.status = "wrong";
      pred.points = SCORING.WRONG;
    }

    const stats = userStats.get(pred.userId);
    if (stats) {
      stats.totalPoints += pred.points;
      if (pred.status === "correct_score") {
        stats.correctScores++;
        stats.streak++;
        stats.bestStreak = Math.max(stats.bestStreak, stats.streak);
      } else if (pred.status === "correct_result") {
        stats.correctResults++;
        stats.streak++;
        stats.bestStreak = Math.max(stats.bestStreak, stats.streak);
      } else {
        stats.wrong++;
        stats.streak = 0;
      }
      stats.accuracy =
        stats.totalPredictions > 0
          ? Math.round(((stats.correctScores + stats.correctResults) / stats.totalPredictions) * 100)
          : 0;
      await storeUserStats(stats);
    }
    scored.push(pred);
  }
  return scored;
}

export function getLeaderboard(): LeaderboardEntry[] {
  const entries: LeaderboardEntry[] = [];
  for (const stats of userStats.values()) {
    entries.push({
      rank: 0,
      userId: stats.userId,
      username: stats.username,
      totalPoints: stats.totalPoints,
      totalPredictions: stats.totalPredictions,
      accuracy: stats.accuracy,
      bestStreak: stats.bestStreak,
    });
  }
  entries.sort((a, b) => b.totalPoints - a.totalPoints || b.accuracy - a.accuracy);
  entries.forEach((entry, i) => (entry.rank = i + 1));
  return entries;
}

export function getUserStats(userId: string): UserStats | undefined {
  return userStats.get(userId);
}

export function getUserPredictions(userId: string): Prediction[] {
  return predictions.get(userId) || [];
}
