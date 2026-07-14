import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'consultorio' })
export class Consultorio {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @Column({ length: 50, unique: true })
  nombre!: string;

  @Column({ length: 100, nullable: true })
  descripcion?: string;

  @Column({ type: 'boolean', default: true })
  activo!: boolean;
}
