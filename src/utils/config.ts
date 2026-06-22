import dotenv from "dotenv";
dotenv.config();

export const config = {
  memwal: {
    key: process.env.MEMWAL_KEY || "",
    accountId: process.env.MEMWAL_ACCOUNT_ID || "",
    serverUrl: process.env.MEMWAL_SERVER_URL || "https://relayer.memory.walrus.xyz",
    namespace: process.env.MEMWAL_NAMESPACE || "worldcup2026",
  },
  worldcup: {
    apiUrl: process.env.WORLDCUP_API_URL || "https://worldcup26.ir",
    apiToken: process.env.WORLDCUP_API_TOKEN || "",
  },
  server: {
    port: parseInt(process.env.PORT || "3000", 10),
    nodeEnv: process.env.NODE_ENV || "development",
  },
};
