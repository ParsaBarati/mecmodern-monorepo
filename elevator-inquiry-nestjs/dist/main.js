"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const auth_service_1 = require("./modules/auth.service");
const seed_service_1 = require("./modules/seed.service");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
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
    const authService = app.get(auth_service_1.AuthService);
    const seedService = app.get(seed_service_1.SeedService);
    await authService.createDefaultAdmin();
    await seedService.seedDatabase();
    const port = process.env.PORT || 5522;
    await app.listen(port, '0.0.0.0');
    console.log(`🚀 Elevator Inquiry API server running on port ${port}`);
    console.log(`📊 Health check: http://localhost:${port}/api/health`);
    console.log(`📋 Catalog: http://localhost:${port}/api/catalog`);
    console.log(`🔐 Admin login: http://localhost:${port}/auth/login`);
    console.log(`👤 Login with: admin@elevator.com / admin123 (or username: admin)`);
}
bootstrap();
//# sourceMappingURL=main.js.map