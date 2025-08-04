import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Configuração de CORS
  const corsOrigins = configService.get<string>('CORS_ORIGINS', 'http://localhost:3000').split(',');
  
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

  // Prefixo global para API
  app.setGlobalPrefix('api');

  // Validação global
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  // Porta do servidor
  const port = configService.get<number>('PORT', 3001);
  
  await app.listen(port);
  
  logger.log(`🚀 Portal Gestor API está rodando na porta ${port}`);
  logger.log(`📡 CORS configurado para: ${corsOrigins.join(', ')}`);
  logger.log(`🌐 Endpoints disponíveis em: http://localhost:${port}/api`);
  logger.log(`📚 Documentação: http://localhost:${port}/api`);
}

bootstrap();
