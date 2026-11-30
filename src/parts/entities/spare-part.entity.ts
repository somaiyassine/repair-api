import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('spare_parts')
export class SparePart {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ type: 'int', unsigned: true, default: 0 })
  stock: number;

  // MySQL renvoie les DECIMAL en string : on les reconvertit en number.
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: {
      to: (value: number) => value,
      from: (value: string | null) => (value === null ? null : Number(value)),
    },
  })
  price: number;
}
