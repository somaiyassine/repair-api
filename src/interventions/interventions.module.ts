import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Device } from '../devices/entities/device.entity.js';
import { Intervention } from './entities/intervention.entity.js';
import { SparePart } from '../parts/entities/spare-part.entity.js';
import { InterventionsController } from './interventions.controller.js';
import { InterventionsService } from './interventions.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Intervention, Device, SparePart])],
  controllers: [InterventionsController],
  providers: [InterventionsService],
})
export class InterventionsModule {}
