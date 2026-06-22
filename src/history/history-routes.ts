import { Router, Request, Response } from "express";
import { getUserPredictions } from "../agent/prediction-agent.js";
import { getMatch } from "../data/worldcup-api.js";
import { getSession } from "../auth/wallet-auth.js";
import { Prediction, Match } from "../data/types.js";

const router = Router();

// Get user prediction history with match details
router.get("/history", async (req: Request, res: Response) => {
  const sessionId = req.headers.authorization?.replace("Bearer ", "");
  
  if (!sessionId) {
    res.status(401).json({ 
      success: false, 
      error: "Authentication required" 
    });
    return;
  }
  
  const session = getSession(sessionId);
  
  if (!session) {
    res.status(401).json({ 
      success: false, 
      error: "Invalid or expired session" 
    });
    return;
  }
  
  try {
    // Get user predictions
    const predictions = getUserPredictions(session.address);
    
    // Enrich with match details
    const enrichedPredictions = await Promise.all(
      predictions.map(async (pred) => {
        const match = await getMatch(pred.matchId);
        return {
          ...pred,
          match: match ? {
            homeTeam: match.home_team_name_en,
            awayTeam: match.away_team_name_en,
            date: match.local_date,
            status: match.finished === "TRUE" ? "finished" : match.time_elapsed || "scheduled",
            homeScore: match.home_score,
            awayScore: match.away_score
          } : null
        };
      })
    );
    
    // Sort by date (newest first)
    enrichedPredictions.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    
    res.json({ 
      success: true, 
      count: enrichedPredictions.length,
      predictions: enrichedPredictions 
    });
  } catch (err: any) {
    res.status(500).json({ 
      success: false, 
      error: err.message 
    });
  }
});

// Get prediction statistics
router.get("/stats", (req: Request, res: Response) => {
  const sessionId = req.headers.authorization?.replace("Bearer ", "");
  
  if (!sessionId) {
    res.status(401).json({ 
      success: false, 
      error: "Authentication required" 
    });
    return;
  }
  
  const session = getSession(sessionId);
  
  if (!session) {
    res.status(401).json({ 
      success: false, 
      error: "Invalid or expired session" 
    });
    return;
  }
  
  try {
    const predictions = getUserPredictions(session.address);
    
    const stats = {
      totalPredictions: predictions.length,
      scoredPredictions: predictions.filter(p => p.status !== "pending").length,
      correctResults: predictions.filter(p => p.status === "correct_result").length,
      exactScores: predictions.filter(p => p.status === "correct_score").length,
      totalPoints: predictions.reduce((sum, p) => sum + (p.points || 0), 0),
      accuracy: predictions.length > 0 
        ? Math.round((predictions.filter(p => p.status === "correct_score" || p.status === "correct_result").length / predictions.length) * 100)
        : 0
    };
    
    res.json({ 
      success: true, 
      stats 
    });
  } catch (err: any) {
    res.status(500).json({ 
      success: false, 
      error: err.message 
    });
  }
});

export default router;
