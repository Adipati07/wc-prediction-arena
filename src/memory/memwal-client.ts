import { config } from "../utils/config.js";
import { Prediction, UserStats } from "../data/types.js";

let memwal: any = null;

export async function initMemWal(): Promise<any> {
  if (!config.memwal.key || !config.memwal.accountId || config.memwal.key.includes("your-")) {
    console.warn("⚠️  MemWal credentials not configured. Using in-memory fallback.");
    return null;
  }

  try {
    const { MemWal } = await import("@mysten-incubation/memwal");
    memwal = MemWal.create({
      key: config.memwal.key,
      accountId: config.memwal.accountId,
      serverUrl: config.memwal.serverUrl,
      namespace: config.memwal.namespace,
    });
    console.log("✅ MemWal initialized with namespace:", config.memwal.namespace);
    return memwal;
  } catch (err: any) {
    console.warn("⚠️  MemWal init failed:", err.message, "— Using in-memory fallback.");
    return null;
  }
}

export function getMemWal() {
  return memwal;
}

export async function storePrediction(prediction: Prediction): Promise<void> {
  if (!memwal) {
    console.log("📦 [In-Memory] Stored prediction:", prediction.id);
    return;
  }
  const text = `PREDICTION: User ${prediction.userId} predicted Match #${prediction.matchId}: ${prediction.homeTeam} ${prediction.predictedHomeScore}-${prediction.predictedAwayScore} ${prediction.awayTeam} on ${prediction.timestamp}`;
  try {
    const job = await memwal.remember(text);
    await memwal.waitForRememberJob(job.job_id);
    console.log("✅ Prediction stored in Walrus Memory:", prediction.id);
  } catch (err) {
    console.error("❌ Failed to store prediction:", err);
  }
}

export async function storeMatchResult(matchId: string, homeScore: number, awayScore: number): Promise<void> {
  if (!memwal) return;
  try {
    const job = await memwal.remember(`MATCH_RESULT: Match #${matchId} finished ${homeScore}-${awayScore}`);
    await memwal.waitForRememberJob(job.job_id);
  } catch (err) {
    console.error("❌ Failed to store match result:", err);
  }
}

export async function recallUserPredictions(userId: string): Promise<string[]> {
  if (!memwal) return [];
  try {
    const result = await memwal.recall({ query: `predictions by user ${userId}` });
    return result.results.map((r: any) => r.content || r.text || String(r));
  } catch (err) {
    console.error("❌ Failed to recall predictions:", err);
    return [];
  }
}

export async function storeUserStats(stats: UserStats): Promise<void> {
  if (!memwal) return;
  try {
    const job = await memwal.remember(
      `USER_STATS: User ${stats.userId} (${stats.username}) — Points: ${stats.totalPoints}, Predictions: ${stats.totalPredictions}, Accuracy: ${stats.accuracy}%, Streak: ${stats.streak}`
    );
    await memwal.waitForRememberJob(job.job_id);
  } catch (err) {
    console.error("❌ Failed to store user stats:", err);
  }
}

export async function askAboutPredictions(query: string): Promise<string> {
  if (!memwal) return "MemWal not configured — AI analysis unavailable.";
  try {
    const result = await memwal.recall({ query });
    const memories = result.results.map((r: any) => r.content || r.text || String(r));
    return memories.join("\n---\n") || "No relevant memories found.";
  } catch (err) {
    return "Failed to query prediction memories.";
  }
}
