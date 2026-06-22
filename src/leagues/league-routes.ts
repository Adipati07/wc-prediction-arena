import { Router, Request, Response } from "express";
import { getSession } from "../auth/wallet-auth.js";
import { getLeaderboard } from "../agent/prediction-agent.js";

interface League {
  id: string;
  name: string;
  creator: string;
  members: string[];
  createdAt: Date;
  inviteCode: string;
}

// In-memory league store
const leagues = new Map<string, League>();

// Generate invite code
function generateInviteCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

const router = Router();

// Create a new league
router.post("/leagues", (req: Request, res: Response) => {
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
  
  const { name } = req.body;
  
  if (!name) {
    res.status(400).json({ 
      success: false, 
      error: "League name is required" 
    });
    return;
  }
  
  const leagueId = generateInviteCode();
  const inviteCode = generateInviteCode();
  
  const league: League = {
    id: leagueId,
    name,
    creator: session.address,
    members: [session.address],
    createdAt: new Date(),
    inviteCode
  };
  
  leagues.set(leagueId, league);
  
  res.json({ 
    success: true, 
    league: {
      id: league.id,
      name: league.name,
      creator: league.creator,
      members: league.members,
      inviteCode: league.inviteCode,
      createdAt: league.createdAt
    }
  });
});

// Join a league
router.post("/leagues/join", (req: Request, res: Response) => {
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
  
  const { inviteCode } = req.body;
  
  if (!inviteCode) {
    res.status(400).json({ 
      success: false, 
      error: "Invite code is required" 
    });
    return;
  }
  
  // Find league by invite code
  let foundLeague: League | null = null;
  for (const league of leagues.values()) {
    if (league.inviteCode === inviteCode) {
      foundLeague = league;
      break;
    }
  }
  
  if (!foundLeague) {
    res.status(404).json({ 
      success: false, 
      error: "League not found" 
    });
    return;
  }
  
  // Check if already a member
  if (foundLeague.members.includes(session.address)) {
    res.status(400).json({ 
      success: false, 
      error: "Already a member of this league" 
    });
    return;
  }
  
  // Add member
  foundLeague.members.push(session.address);
  
  res.json({ 
    success: true, 
    message: "Joined league successfully",
    league: {
      id: foundLeague.id,
      name: foundLeague.name,
      members: foundLeague.members.length
    }
  });
});

// Get league leaderboard
router.get("/leagues/:leagueId/leaderboard", (req: Request, res: Response) => {
  const league = leagues.get(req.params.leagueId as string);
  
  if (!league) {
    res.status(404).json({ 
      success: false, 
      error: "League not found" 
    });
    return;
  }
  
  // Get global leaderboard and filter by league members
  const globalLeaderboard = getLeaderboard();
  const leagueLeaderboard = globalLeaderboard.filter(entry => 
    league.members.includes(entry.userId)
  );
  
  res.json({ 
    success: true, 
    league: {
      id: league.id,
      name: league.name,
      members: league.members.length
    },
    leaderboard: leagueLeaderboard
  });
});

// Get user's leagues
router.get("/leagues", (req: Request, res: Response) => {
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
  
  // Find leagues where user is a member
  const userLeagues = Array.from(leagues.values())
    .filter(league => league.members.includes(session.address))
    .map(league => ({
      id: league.id,
      name: league.name,
      creator: league.creator,
      members: league.members.length,
      inviteCode: league.inviteCode,
      createdAt: league.createdAt
    }));
  
  res.json({ 
    success: true, 
    count: userLeagues.length,
    leagues: userLeagues 
  });
});

export default router;
