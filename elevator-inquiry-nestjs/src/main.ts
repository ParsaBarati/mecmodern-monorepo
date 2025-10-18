import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AuthService } from './modules/auth.service';
import { SeedService } from './modules/seed.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS
  app.enableCors({
    origin: [
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:3355',
      'http://localhost:4468',
      'http://localhost:5522',
      'http://79.132.193.248:3355',
      'http://79.132.193.248:4468',
      'http://79.132.193.248:5522',
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  });

  // Create default admin user and seed database
  const authService = app.get(AuthService);
  const seedService = app.get(SeedService);

  await authService.createDefaultAdmin();
  await seedService.seedDatabase();
  // Note: Categories are seeded automatically via SeedCategoriesService.onModuleInit()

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
