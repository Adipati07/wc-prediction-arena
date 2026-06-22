#!/usr/bin/env python3
"""Refresh the World Cup API token and update .env"""
import subprocess, json, re

# Get fresh token
r = subprocess.run(
    ['curl', '-s', '-X', 'POST', 'https://worldcup26.ir/auth/authenticate',
     '-H', 'Content-Type: application/json',
     '-d', json.dumps({"email": "wc-arena-bot@hermes.ai", "password": "WcArena2026!"})],
    capture_output=True, text=True, timeout=30
)
data = json.loads(r.stdout)
token = data.get("token", "")
print("Got token:", token[:30] + "...")

# Update .env
with open('.env', 'w') as f:
    f.write("WORLDCUP_API_URL=https://worldcup26.ir\n")
    f.write("WORLDCUP_API_TOKEN=" + token + "\n")
    f.write("MEMWAL_KEY=\n")
    f.write("MEMWAL_ACCOUNT_ID=\n")
    f.write("MEMWAL_SERVER_URL=http://localhost:3001\n")
    f.write("MEMWAL_NAMESPACE=worldcup-prediction-arena\n")
    f.write("PORT=3000\n")
    f.write("NODE_ENV=development\n")
print("Updated .env")

# Test API
r2 = subprocess.run(
    ['curl', '-s', 'https://worldcup26.ir/get/games',
     '-H', 'Authorization: Bearer ' + token],
    capture_output=True, text=True, timeout=30
)
if r2.stdout:
    try:
        games = json.loads(r2.stdout)
        count = len(games.get("games", []))
        print("Games loaded:", count)
        if count > 0:
            g = games["games"][0]
            print("Sample:", "#" + g["id"], g["home_team_name_en"], "vs", g["away_team_name_en"])
    except Exception as e:
        print("Parse error:", e)
        print("Raw:", r2.stdout[:200])
else:
    print("Empty response")
