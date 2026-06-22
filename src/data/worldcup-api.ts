import axios from "axios";
import { config } from "../utils/config.js";
import { Match, Team } from "./types.js";

const api = axios.create({
  baseURL: config.worldcup.apiUrl,
  headers: {
    "Content-Type": "application/json",
    ...(config.worldcup.apiToken ? { Authorization: `Bearer ${config.worldcup.apiToken}` } : {}),
  },
});

// In-memory cache
let matchesCache: Match[] = [];
let teamsCache: Team[] = [];
let lastFetch = 0;
const CACHE_TTL = 60_000; // 1 minute

let cachePromise: Promise<void> | null = null;

async function ensureCache() {
  if (Date.now() - lastFetch < CACHE_TTL && matchesCache.length > 0) return;
  if (cachePromise) return cachePromise;
  cachePromise = (async () => {
    try {
      const { data } = await api.get("/get/games");
      const newMatches = data.games || data || [];
      if (newMatches.length > 0) {
        matchesCache = newMatches;
        lastFetch = Date.now();
        console.log(`📦 Loaded ${matchesCache.length} matches from World Cup API`);
      } else if (matchesCache.length === 0) {
        console.error("⚠️  World Cup API returned empty data");
      }
    } catch (err: any) {
      console.error("⚠️  World Cup API error:", err.message);
    } finally {
      cachePromise = null;
    }
  })();
  return cachePromise;
}

export async function getMatches(): Promise<Match[]> {
  await ensureCache();
  return matchesCache;
}

export async function getMatch(id: string): Promise<Match | undefined> {
  await ensureCache();
  return matchesCache.find((m) => m.id === id);
}

export async function getUpcomingMatches(): Promise<Match[]> {
  await ensureCache();
  return matchesCache.filter((m) => m.finished !== "TRUE" && m.time_elapsed === "notstarted");
}

export async function getLiveMatches(): Promise<Match[]> {
  await ensureCache();
  return matchesCache.filter(
    (m) => m.finished !== "TRUE" && m.time_elapsed !== "notstarted"
  );
}

export async function getFinishedMatches(): Promise<Match[]> {
  await ensureCache();
  return matchesCache.filter((m) => m.finished === "TRUE");
}

export async function getTeams(): Promise<Team[]> {
  if (teamsCache.length > 0) return teamsCache;
  try {
    const { data } = await api.get("/get/teams");
    teamsCache = data.teams || data || [];
    console.log(`📦 Loaded ${teamsCache.length} teams from World Cup API`);
    return teamsCache;
  } catch (err: any) {
    console.error("⚠️  Teams API error:", err.message);
    return [];
  }
}
