import { Router, Request, Response } from "express";
import { getSession } from "../auth/wallet-auth.js";
import { getUserStats, getUserPredictions } from "../agent/prediction-agent.js";

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  condition: (stats: any, predictions: any[]) => boolean;
}

const achievements: Achievement[] = [
  {
    id: "first-prediction",
    name: "First Steps",
    description: "Make your first prediction",
    icon: "🎯",
    condition: (stats) => stats.totalPredictions >= 1
  },
  {
    id: "prediction-master",
    name: "Prediction Master",
    description: "Make 10 predictions",
    icon: "🏆",
    condition: (stats) => stats.totalPredictions >= 10
  },
  {
    id: "perfect-score",
    name: "Perfect Score",
    description: "Get an exact score prediction",
    icon: "💎",
    condition: (stats) => stats.correctScores >= 1
  },
  {
    id: "hat-trick",
    name: "Hat Trick",
    description: "Get 3 correct predictions in a row",
    icon: "⚽",
    condition: (stats) => stats.bestStreak >= 3
  },
  {
    id: "unstoppable",
    name: "Unstoppable",
    description: "Get 5 correct predictions in a row",
    icon: "🔥",
    condition: (stats) => stats.bestStreak >= 5
  },
  {
    id: "centurion",
    name: "Centurion",
    description: "Earn 100 points",
    icon: "💯",
    condition: (stats) => stats.totalPoints >= 100
  },
  {
    id: "accuracy-king",
    name: "Accuracy King",
    description: "Maintain 80%+ accuracy",
    icon: "🎯",
    condition: (stats) => stats.accuracy >= 80 && stats.totalPredictions >= 5
  },
  {
    id: "all-group-stage",
    name: "Group Stage Expert",
    description: "Predict all group stage matches",
    icon: "📊",
    condition: (stats) => stats.totalPredictions >= 48
  }
];

const router = Router();

// Get user achievements
router.get("/achievements", (req: Request, res: Response) => {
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
    const stats = getUserStats(session.address);
    const predictions = getUserPredictions(session.address);
    
    if (!stats) {
      res.json({ 
        success: true, 
        achievements: [],
        unlockedCount: 0,
        totalCount: achievements.length
      });
      return;
    }
    
    const unlocked = achievements.filter(a => a.condition(stats, predictions));
    
    res.json({ 
      success: true,
      achievements: achievements.map(a => ({
        ...a,
        unlocked: unlocked.some(u => u.id === a.id),
        condition: undefined // Don't send condition function
      })),
      unlockedCount: unlocked.length,
      totalCount: achievements.length
    });
  } catch (err: any) {
    res.status(500).json({ 
      success: false, 
      error: err.message 
    });
  }
});

// Get user profile
router.get("/profile", (req: Request, res: Response) => {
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
    const stats = getUserStats(session.address);
    const predictions = getUserPredictions(session.address);
    
    // Calculate recent performance
    const recentPredictions = predictions
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10);
    
    const recentAccuracy = recentPredictions.length > 0
      ? Math.round((recentPredictions.filter(p => p.status === "correct_score" || p.status === "correct_result").length / recentPredictions.length) * 100)
      : 0;
    
    res.json({ 
      success: true,
      profile: {
        address: session.address,
        username: session.username,
        stats: stats || {
          totalPredictions: 0,
          correctScores: 0,
          correctResults: 0,
          wrong: 0,
          totalPoints: 0,
          accuracy: 0,
          streak: 0,
          bestStreak: 0
        },
        recentAccuracy,
        memberSince: session.createdAt
      }
    });
  } catch (err: any) {
    res.status(500).json({ 
      success: false, 
      error: err.message 
    });
  }
});

export default router;
