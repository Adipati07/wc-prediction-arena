// FIFA World Cup 2026 Data Types

export interface Team {
  id: string;
  name_en: string;
  name_fa?: string;
  group: string;
  flag_url?: string;
}

export interface Match {
  _id: string;
  id: string;
  home_team_id: string;
  away_team_id: string;
  home_score: string | null;
  away_score: string | null;
  home_scorers: string | null;
  away_scorers: string | null;
  group: string;
  matchday: string;
  local_date: string;
  persian_date: string;
  stadium_id: string;
  finished: string;
  time_elapsed: string;
  type: string;
  home_team_name_en: string;
  home_team_name_fa?: string;
  away_team_name_en: string;
  away_team_name_fa?: string;
}

export interface Prediction {
  id: string;
  userId: string;
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  predictedHomeScore: number;
  predictedAwayScore: number;
  actualHomeScore?: number;
  actualAwayScore?: number;
  points?: number;
  status: "pending" | "correct_score" | "correct_result" | "wrong";
  timestamp: string;
}

export interface UserStats {
  userId: string;
  username: string;
  totalPredictions: number;
  correctScores: number;
  correctResults: number;
  wrong: number;
  totalPoints: number;
  accuracy: number;
  streak: number;
  bestStreak: number;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  totalPoints: number;
  totalPredictions: number;
  accuracy: number;
  bestStreak: number;
}

export const SCORING = {
  EXACT_SCORE: 10,
  CORRECT_RESULT: 5,
  WRONG: 0,
} as const;
