/**
 * Crée le premier compte ADMIN (impossible via /auth/register sans token ADMIN).
 * Usage : npm run seed
 */
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { Role } from './common/enums/role.enum.js';
import { UsersService } from './users/users.service.js';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });
  try {
    const config = app.get(ConfigService);
    const users = app.get(UsersService);

    const email = config.get<string>('ADMIN_EMAIL', 'admin@repair.com');
    if (await users.findByEmailWithPassword(email)) {
      console.log(`Admin déjà existant : ${email}`);
      return;
    }
    await users.create({
      email,
      username: config.get<string>('ADMIN_USERNAME', 'admin'),
      password: config.get<string>('ADMIN_PASSWORD', 'admin123'),
      role: Role.ADMIN,
    });
    console.log(`Admin créé : ${email}`);
  } finally {
    await app.close();
  }
}
await seed();
