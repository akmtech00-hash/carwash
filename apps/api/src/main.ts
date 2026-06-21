import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import compression from 'compression';
import { AppModule } from './app.module';
import * as fs from 'fs';
import * as path from 'path';

function loadDotEnv() {
  try {
    const envPath = path.join(process.cwd(), '.env');
    if (!fs.existsSync(envPath)) {
      console.warn('[ENV] No .env found at', envPath);
      return;
    }
    const content = fs.readFileSync(envPath, 'utf8');
    let count = 0;
    content.split('\n').forEach((line) => {
      line = line.trim();
      if (!line || line.startsWith('#')) return;
      const idx = line.indexOf('=');
      if (idx === -1) return;
      const key = line.substring(0, idx).trim();
      let val = line.substring(idx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) {
        process.env[key] = val;
        count++;
      }
    });
    console.log('[ENV] Loaded', count, 'vars from', envPath);
    console.log('[ENV] JWT_ACCESS_SECRET present:', !!process.env.JWT_ACCESS_SECRET);
  } catch (e) {
    console.error('[ENV] Failed to load .env:', (e as Error).message);
  }
}

loadDotEnv();

async function bootstrap() {
  try {
    const app = await NestFactory.create(AppModule, { logger: ['error', 'warn', 'log'] });
    const configService = app.get(ConfigService);

    app.setGlobalPrefix('api/v1');

    app.use(cookieParser());
    app.use(helmet({
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }));
    app.use(compression());

    app.enableCors({
      origin: [
        configService.get('FRONTEND_URL', 'http://localhost:3000'),
        'https://carwash.tech-akm.com',
        'http://localhost:3000',
      ],
      credentials: true,
    });

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );

    const config = new DocumentBuilder()
      .setTitle('Car Wash Platform API')
      .setDescription('Door-to-door car wash booking platform API')
      .setVersion('1.0')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);

    const port = configService.get('API_PORT', 3001);
    await app.listen(port);
    console.log(`API running on http://localhost:${port}`);
    console.log(`Swagger docs at http://localhost:${port}/api/docs`);
  } catch (err) {
    console.error('API FAILED TO START:', err instanceof Error ? err.message : err);
    process.exit(1);
  }
}
bootstrap();
