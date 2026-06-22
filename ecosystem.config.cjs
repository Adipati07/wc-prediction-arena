const tsx = "/home/ubuntu/.npm-global/bin/tsx";

module.exports = {
  apps: [
    {
      name: "wc-arena-server",
      script: tsx,
      args: "src/index.ts",
      cwd: "/home/ubuntu/worldcup-prediction-arena",
      env: {
        NODE_ENV: "production",
        PORT: "3000"
      },
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "300M",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      error_file: "/home/ubuntu/worldcup-prediction-arena/logs/server-error.log",
      out_file: "/home/ubuntu/worldcup-prediction-arena/logs/server-out.log",
      merge_logs: true
    },
    {
      name: "wc-arena-bot",
      script: tsx,
      args: "src/bot.ts",
      cwd: "/home/ubuntu/worldcup-prediction-arena",
      env: {
        NODE_ENV: "production",
        API_BASE_URL: "http://localhost:3000"
      },
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "200M",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      error_file: "/home/ubuntu/worldcup-prediction-arena/logs/bot-error.log",
      out_file: "/home/ubuntu/worldcup-prediction-arena/logs/bot-out.log",
      merge_logs: true
    },
    {
      name: "wc-arena-tunnel",
      script: "/home/ubuntu/cloudflared",
      args: "tunnel --url http://localhost:3000",
      cwd: "/home/ubuntu",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "100M",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      error_file: "/home/ubuntu/worldcup-prediction-arena/logs/tunnel-error.log",
      out_file: "/home/ubuntu/worldcup-prediction-arena/logs/tunnel-out.log",
      merge_logs: true
    }
  ]
};
