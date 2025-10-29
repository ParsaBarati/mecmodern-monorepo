import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AuthService } from './modules/auth.service';
import { SeedService } from './modules/seed.service';

async function bootstrap() {
  console.log('🚀 [BOOTSTRAP] Starting Elevator Inquiry API...');
  console.log('📍 [BOOTSTRAP] NODE_ENV:', process.env.NODE_ENV || 'development');
  console.log('📍 [BOOTSTRAP] PORT:', process.env.PORT || 5522);
  
  const app = await NestFactory.create(AppModule);

  // Enable CORS with flexible origin handling
  const allowedOrigins = [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:3355',
    'http://localhost:4468',
    'http://localhost:5522',
    'http://79.132.193.248:3355',
    'http://79.132.193.248:4468',
    'http://79.132.193.248:5522',
    'https://79.132.193.248:3355',
    'https://79.132.193.248:4468',
    'https://79.132.193.248:5522',
  ];

  // Add custom CORS origins from environment variable
  if (process.env.CORS_ORIGIN) {
    console.log('📍 [BOOTSTRAP] CORS_ORIGIN from env:', process.env.CORS_ORIGIN);
    const customOrigins = process.env.CORS_ORIGIN.split(',').map(o => o.trim());
    allowedOrigins.push(...customOrigins);
  }
  
  console.log('🌐 [BOOTSTRAP] Allowed CORS origins:', allowedOrigins);

  app.enableCors({
    origin: (origin, callback) => {
      console.log('🌐 [CORS] Request from origin:', origin || 'NO ORIGIN');
      
      // Allow requests with no origin (mobile apps, Postman, etc)
      if (!origin) {
        console.log('✅ [CORS] Allowing request with no origin');
        return callback(null, true);
      }
      
      // Check if origin is allowed
      if (allowedOrigins.includes(origin)) {
        console.log('✅ [CORS] Origin allowed (in whitelist):', origin);
        return callback(null, true);
      }
      
      // Check if origin matches server IP pattern (for flexibility)
      if (origin.includes('79.132.193.248')) {
        console.log('✅ [CORS] Origin allowed (matches server IP):', origin);
        return callback(null, true);
      }
      
      console.log('❌ [CORS] Origin BLOCKED:', origin);
      console.log('📋 [CORS] Allowed origins:', allowedOrigins);
      callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'X-Requested-With'],
    exposedHeaders: ['Content-Range', 'X-Content-Range'],
    maxAge: 86400, // 24 hours
  });

  // Create default admin user (no auto-seeding)
  const authService = app.get(AuthService);
  await authService.createDefaultAdmin();
  
  // Note: Database seeding is DISABLED
  // To manually seed, use: POST /api/admin/seed endpoint
  // Categories and data should be managed through admin panel

  const port = process.env.PORT || 5522;
  await app.listen(port, '0.0.0.0'); // Listen on all network interfaces

  console.log(`🚀 Elevator Inquiry API server running on port ${port}`);
  console.log(`📊 Health check: http://localhost:${port}/api/health`);
  console.log(`📋 Catalog: http://localhost:${port}/api/catalog`);
  console.log(`🔐 Admin login: http://localhost:${port}/auth/login`);
  console.log(
    `👤 Login with: admin@elevator.com / admin123 (or username: admin)`,
  );
}

bootstrap();
