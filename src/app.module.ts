import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { Device } from './devices/entities/device.entity.js';
import { Intervention } from './interventions/entities/intervention.entity.js';
import { SparePart } from './parts/entities/spare-part.entity.js';
import { User } from './users/entities/user.entity.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: Number(config.get('DB_PORT', 3306)),
        username: config.get<string>('DB_USER', 'root'),
        password: config.get<string>('DB_PASS', ''),
        database: config.get<string>('DB_NAME', 'repair_api'),
        entities: [User, SparePart, Device, Intervention],
        // Dev uniquement : crée/met à jour les tables automatiquement.
        synchronize: true,
      }),
    }),
    // Day 1/2 : UsersModule, AuthModule, PartsModule, DevicesModule, InterventionsModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
