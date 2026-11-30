import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { DeviceGrade } from '../../common/enums/device-grade.enum.js';
import { DeviceStatus } from '../../common/enums/device-status.enum.js';
import { Intervention } from '../../interventions/entities/intervention.entity.js';

@Entity('devices')
export class Device {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  serialNumber: string;

  @Column()
  brand: string;

  @Column()
  model: string;

  @Column({ type: 'enum', enum: DeviceStatus, default: DeviceStatus.PENDING })
  status: DeviceStatus;

  @Column({ type: 'enum', enum: DeviceGrade, default: DeviceGrade.NONE })
  grade: DeviceGrade;

  @OneToMany(() => Intervention, (intervention) => intervention.device)
  interventions: Relation<Intervention[]>;
}
