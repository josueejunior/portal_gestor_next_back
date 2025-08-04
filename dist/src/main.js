"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const logger = new common_1.Logger('Bootstrap');
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    const configService = app.get(config_1.ConfigService);
    const corsOrigins = configService.get('CORS_ORIGINS', 'http://localhost:3000').split(',');
    app.enableCors({
        origin: corsOrigins,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: [
            'Content-Type',
            'Authorization',
            'X-Tenant-Slug',
            'X-Requested-With',
            'Accept',
            'Origin',
        ],
    });
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new common_1.ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
    }));
    const port = configService.get('PORT', 3001);
    await app.listen(port);
    logger.log(`🚀 Portal Gestor API está rodando na porta ${port}`);
    logger.log(`📡 CORS configurado para: ${corsOrigins.join(', ')}`);
    logger.log(`🌐 Endpoints disponíveis em: http://localhost:${port}/api`);
    logger.log(`📚 Documentação: http://localhost:${port}/api`);
}
bootstrap();
//# sourceMappingURL=main.js.map