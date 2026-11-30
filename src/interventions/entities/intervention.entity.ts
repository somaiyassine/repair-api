import {
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Device } from '../../devices/entities/device.entity.js';
import { SparePart } from '../../parts/entities/spare-part.entity.js';
import { User } from '../../users/entities/user.entity.js';

@Entity('interventions')
export class Intervention {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'datetime' })
  date: Date;

  @Column({ type: 'text' })
  description: string;

  /** Supprimer un Device (admin) supprime aussi ses fiches d'intervention. */
  @ManyToOne(() => Device, (device) => device.interventions, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  device: Relation<Device>;

  /** Le technicien auteur (assigné automatiquement depuis le JWT). */
  @ManyToOne(() => User, (user) => user.interventions, { nullable: false })
  technician: Relation<User>;

  @ManyToMany(() => SparePart)
  @JoinTable({ name: 'intervention_spare_parts' })
  spareParts: Relation<SparePart[]>;
}
