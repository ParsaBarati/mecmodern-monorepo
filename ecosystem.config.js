module.exports = {
  apps: [
    {
      name: 'elevator-backend',
      cwd: './elevator-inquiry-nestjs',
      script: 'node',
      args: 'dist/main.js',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        PORT: 5522,
        PG_HOST: 'localhost',
        DB_PORT: 5432,
        USERNAME_PG_DB: 'postgres',
        PASSWORD_PG_DB: '123456',
        DATABASE_PG_DB: 'Elevator',
        JWT_SECRET: 'your-super-secret-jwt-key-change-this-in-production',
        CORS_ORIGIN: 'http://79.132.193.248:3355,http://79.132.193.248:4468'
      },
      error_file: '/root/.pm2/logs/elevator-backend-error.log',
      out_file: '/root/.pm2/logs/elevator-backend-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
    },
    {
      name: 'elevator-front',
      cwd: './elevator-inquiry-react',
      script: 'npm',
      args: 'start',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      env: {
        NODE_ENV: 'production',
        PORT: 3355
      },
      error_file: '/root/.pm2/logs/elevator-front-error.log',
      out_file: '/root/.pm2/logs/elevator-front-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
    },
    {
      name: 'elevator-admin',
      cwd: './elevator-inquiry-admin',
      script: 'npm',
      args: 'start',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      env: {
        NODE_ENV: 'production',
        PORT: 4468
      },
      error_file: '/root/.pm2/logs/elevator-admin-error.log',
      out_file: '/root/.pm2/logs/elevator-admin-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
    }
  ]
};

