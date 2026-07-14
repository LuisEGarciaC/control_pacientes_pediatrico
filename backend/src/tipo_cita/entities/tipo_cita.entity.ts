import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'tipo_cita' })
export class TipoCita {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @Column({ length: 30, unique: true })
  nombre!: string;

  @Column({ length: 100, nullable: true })
  descripcion?: string;

  @Column({ type: 'int', default: 30 })
  duracion_minutos!: number;
}
