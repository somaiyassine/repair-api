import { INestApplication, ValidationPipe } from '@nestjs/common';

/** Configuration globale partagée par main.ts et les tests e2e. */
export function setupApp(app: INestApplication): INestApplication {
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // supprime les champs non déclarés dans le DTO
      forbidNonWhitelisted: true, // 400 si champ inconnu
      transform: true, // convertit params/body vers les types du DTO
    }),
  );
  return app;
}
