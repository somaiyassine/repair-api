import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Role } from '../../common/enums/role.enum.js';
import { Intervention } from '../../interventions/entities/intervention.entity.js';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  /** Hash bcrypt. Non renvoyé par défaut : utiliser addSelect('user.password') au login. */
  @Column({ select: false })
  password: string;

  @Column()
  username: string;

  @Column({ type: 'enum', enum: Role, default: Role.TECH })
  role: Role;

  @OneToMany(() => Intervention, (intervention) => intervention.technician)
  interventions: Relation<Intervention[]>;
}
