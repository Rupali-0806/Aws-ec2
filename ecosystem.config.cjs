module.exports = {
  apps: [
    {
      name: 'yitro-crm',
      script: './start.js',
      cwd: '/home/ubuntu/yitro-crm',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
        DATABASE_URL: process.env.DATABASE_URL,
        JWT_SECRET: process.env.JWT_SECRET,
        DOMAIN: 'https://crm.yitroglobal.com'
      },
      max_restarts: 10,
      min_uptime: '10s',
      max_memory_restart: '1G',
      node_args: '--max-old-space-size=1024 --enable-source-maps',
      log_file: '/var/log/yitro-crm/combined.log',
      out_file: '/var/log/yitro-crm/out.log',
      error_file: '/var/log/yitro-crm/error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      kill_timeout: 5000,
      listen_timeout: 8000,
      restart_delay: 4000,
      autorestart: true,
      watch: false,
      ignore_watch: ['node_modules', 'logs', 'dist']
    }
  ],
  deploy: {
    production: {
      user: 'ubuntu',
      host: '13.234.48.135',
      ref: 'origin/main',
      repo: process.env.REPO_URL || 'git@github.com:your-username/yitro-crm.git',
      path: '/home/ubuntu/yitro-crm',
      'post-deploy': 'npm install && npm run build:production && pm2 reload ecosystem.config.cjs --env production'
    }
  }
};
