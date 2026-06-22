import { Router, Request, Response } from "express";
import { getLiveMatches, getUpcomingMatches, getFinishedMatches } from "../data/worldcup-api.js";

const router = Router();

// Format match for API response
function formatMatchResponse(match: any) {
  return {
    id: match.id,
    homeTeam: match.home_team_name_en,
    awayTeam: match.away_team_name_en,
    homeScore: match.home_score,
    awayScore: match.away_score,
    status: match.finished === "TRUE" ? "finished" : match.time_elapsed || "scheduled",
    group: match.group,
    date: match.local_date,
    stadium: match.stadium_id
  };
}

// Get live match dashboard data
router.get("/dashboard", async (_req: Request, res: Response) => {
  try {
    const [live, upcoming, finished] = await Promise.all([
      getLiveMatches(),
      getUpcomingMatches(),
      getFinishedMatches()
    ]);
    
    // Get next 5 upcoming matches
    const nextMatches = upcoming
      .sort((a, b) => new Date(a.local_date).getTime() - new Date(b.local_date).getTime())
      .slice(0, 5)
      .map(formatMatchResponse);
    
    // Get last 5 finished matches
    const recentFinished = finished
      .sort((a, b) => new Date(b.local_date).getTime() - new Date(a.local_date).getTime())
      .slice(0, 5)
      .map(formatMatchResponse);
    
    res.json({ 
      success: true,
      timestamp: new Date().toISOString(),
      live: {
        count: live.length,
        matches: live.map(formatMatchResponse)
      },
      upcoming: {
        count: upcoming.length,
        next5: nextMatches
      },
      finished: {
        count: finished.length,
        recent5: recentFinished
      }
    });
  } catch (err: any) {
    res.status(500).json({ 
      success: false, 
      error: err.message 
    });
  }
});

// Get match timeline (for live matches)
router.get("/timeline/:matchId", async (req: Request, res: Response) => {
  try {
    const match = await getLiveMatches();
    const liveMatch = match.find(m => m.id === req.params.matchId);
    
    if (!liveMatch) {
      res.status(404).json({ 
        success: false, 
        error: "Match not found or not live" 
      });
      return;
    }
    
    // Mock timeline data (in production, this would come from real API)
    const timeline = [
      { minute: 0, event: "kickoff", description: "Match started" },
      { minute: 15, event: "goal", description: "Goal scored!", team: "home" },
      { minute: 32, event: "yellowcard", description: "Yellow card", team: "away" },
      { minute: 45, event: "halftime", description: "Half time" },
      { minute: 67, event: "goal", description: "Goal scored!", team: "away" },
      { minute: 78, event: "substitution", description: "Substitution", team: "home" },
      { minute: 90, event: "fulltime", description: "Full time" }
    ];
    
    res.json({ 
      success: true,
      match: formatMatchResponse(liveMatch),
      timeline
    });
  } catch (err: any) {
    res.status(500).json({ 
      success: false, 
      error: err.message 
    });
  }
});

export default router;
