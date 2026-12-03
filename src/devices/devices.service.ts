import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Device } from './entities/device.entity.js';
import { CreateDeviceDto } from './dto/create-device.dto.js';
import { UpdateDeviceDto } from './dto/update-device.dto.js';
import { DeviceStatus } from '../common/enums/device-status.enum.js';

@Injectable()
export class DevicesService {
  constructor(
    @InjectRepository(Device) private readonly repo: Repository<Device>,
  ) {}

  async create(dto: CreateDeviceDto): Promise<Device> {
    const exists = await this.repo.findOne({
      where: { serialNumber: dto.serialNumber },
    });
    if (exists) throw new ConflictException('serialNumber déjà utilisé');
    const device = this.repo.create({
      serialNumber: dto.serialNumber,
      brand: dto.brand,
      model: dto.model,
      grade: dto.grade,
      status: DeviceStatus.PENDING,
    });
    return this.repo.save(device);
  }

  async findAll(status?: DeviceStatus): Promise<Device[]> {
    return this.repo.find({
      where: status ? { status } : {},
      relations: { interventions: true },
    });
  }

  async findOne(id: number): Promise<Device> {
    const device = await this.repo.findOne({
      where: { id },
      relations: { interventions: true },
    });
    if (!device) throw new NotFoundException(`Device ${id} introuvable`);
    return device;
  }

  async update(id: number, dto: UpdateDeviceDto): Promise<Device> {
    const device = await this.findOne(id);
    Object.assign(device, dto);
    return this.repo.save(device);
  }

  async remove(id: number): Promise<void> {
    const device = await this.findOne(id);
    await this.repo.remove(device);
  }
}
