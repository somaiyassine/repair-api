import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // supprime les champs non déclarés dans le DTO
      forbidNonWhitelisted: true, // 400 si champ inconnu
      transform: true, // convertit params/body vers les types du DTO
    }),
  );
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
