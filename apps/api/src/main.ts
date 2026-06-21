import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import compression from 'compression';
import { AppModule } from './app.module';

async function bootstrap() {
  try {
    const app = await NestFactory.create(AppModule, { logger: ['error', 'warn', 'log'] });
    const configService = app.get(ConfigService);

    app.setGlobalPrefix('api/v1');

    app.use(cookieParser());
    app.use(helmet());
    app.use(compression());

    app.enableCors({
      origin: configService.get('FRONTEND_URL', 'http://localhost:3000'),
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
