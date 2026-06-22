import { getFinishedMatches } from "../data/worldcup-api.js";
import { scoreMatch } from "../agent/prediction-agent.js";
import { storeMatchResult } from "../memory/memwal-client.js";

// Track which matches have already been scored
const scoredMatches = new Set<string>();

export async function autoScoreFinishedMatches(): Promise<number> {
  const finished = await getFinishedMatches();
  let newScored = 0;

  for (const match of finished) {
    if (scoredMatches.has(match.id)) continue;

    const homeScore = parseInt(match.home_score || "0", 10);
    const awayScore = parseInt(match.away_score || "0", 10);

    if (isNaN(homeScore) || isNaN(awayScore)) continue;

    console.log(`⚽ Scoring match #${match.id}: ${match.home_team_name_en} ${homeScore}-${awayScore} ${match.away_team_name_en}`);

    const scored = await scoreMatch(match.id, homeScore, awayScore);
    await storeMatchResult(match.id, homeScore, awayScore);

    scoredMatches.add(match.id);
    newScored += scored.length;

    if (scored.length > 0) {
      console.log(`  ✅ Scored ${scored.length} predictions`);
    }
  }

  return newScored;
}
