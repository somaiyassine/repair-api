import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Device } from '../devices/entities/device.entity.js';
import { SparePart } from '../parts/entities/spare-part.entity.js';
import { Intervention } from './entities/intervention.entity.js';
import { CreateInterventionDto } from './dto/create-intervention.dto.js';
import { DeviceStatus } from '../common/enums/device-status.enum.js';
import type { AuthUser } from '../common/interfaces/jwt-payload.interface.js';

@Injectable()
export class InterventionsService {
  constructor(private readonly dataSource: DataSource) {}

  async create(dto: CreateInterventionDto, user: AuthUser): Promise<Intervention> {
    return this.dataSource.transaction(async (manager) => {
      const device = await manager.findOne(Device, { where: { id: dto.deviceId } });
      if (!device) throw new NotFoundException(`Device ${dto.deviceId} introuvable`);

      const usedParts: SparePart[] = [];
      for (const { partId, quantity } of dto.parts) {
        const part = await manager.findOne(SparePart, {
          where: { id: partId },
          lock: { mode: 'pessimistic_write' },
        });
        if (!part) throw new NotFoundException(`Pièce ${partId} introuvable`);
        if (part.stock < quantity) {
          throw new BadRequestException(
            `Stock insuffisant pour "${part.name}" (dispo: ${part.stock}, demandé: ${quantity})`,
          );
        }
        part.stock -= quantity;
        await manager.save(part);
        usedParts.push(part);
      }

      device.status = DeviceStatus.REPAIRING;
      await manager.save(device);

      const intervention = manager.create(Intervention, {
        description: dto.description,
        device,
        technician: { id: user.id },
        spareParts: usedParts,
      });
      return manager.save(intervention);
    });
  }

  async findAll(): Promise<Intervention[]> {
    return this.dataSource.getRepository(Intervention).find({
      relations: { device: true, technician: true, spareParts: true },
      order: { date: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Intervention> {
    const intervention = await this.dataSource.getRepository(Intervention).findOne({
      where: { id },
      relations: { device: true, technician: true, spareParts: true },
    });
    if (!intervention) throw new NotFoundException(`Intervention ${id} introuvable`);
    return intervention;
  }
}
