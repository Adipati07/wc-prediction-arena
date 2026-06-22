import { Match } from "../data/types.js";

// Format match for display
export function formatMatch(match: Match): string {
  const status = match.finished === "TRUE" ? "✅" : match.time_elapsed === "notstarted" ? "⏰" : "🔴";
  const homeScore = match.home_score ?? "?";
  const awayScore = match.away_score ?? "?";
  const score = match.finished === "TRUE" || match.time_elapsed !== "notstarted"
    ? `${homeScore} - ${awayScore}`
    : "vs";
  const elapsed = match.time_elapsed !== "notstarted" ? ` [${match.time_elapsed}]` : "";
  return `${status} #${match.id} | ${match.home_team_name_en} ${score} ${match.away_team_name_en} | Group ${match.group} | ${match.local_date}${elapsed}`;
}
