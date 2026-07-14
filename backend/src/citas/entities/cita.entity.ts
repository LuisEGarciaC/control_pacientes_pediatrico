import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { DatosPaciente } from '../../datos_paciente/entities/datos_paciente.entity';
import { TipoCita } from '../../tipo_cita/entities/tipo_cita.entity';
import { Consultorio } from '../../consultorio/entities/consultorio.entity';

@Entity({ name: 'citas' })
export class Cita {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @ManyToOne(() => DatosPaciente, { nullable: true })
  @JoinColumn({ name: 'paciente_id' })
  paciente?: DatosPaciente;

  @Column({ type: 'int', nullable: true })
  paciente_id!: number | null;

  @Column({ type: 'varchar', length: 12, nullable: true })
  cedula_representante!: string | null;

  @Column({ type: 'varchar', length: 12, nullable: true })
  cedula_madre!: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  nombres!: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  apellidos!: string | null;

  @Column({ type: 'varchar', length: 12, nullable: true })
  fecha_nacimiento!: string | null;

  @Column({ type: 'text', nullable: true })
  lugar_nacimiento!: string | null;

  @ManyToOne(() => TipoCita)
  @JoinColumn({ name: 'tipo_cita_id' })
  tipoCita!: TipoCita;

  @Column({ type: 'int' })
  tipo_cita_id!: number;

  @ManyToOne(() => Consultorio)
  @JoinColumn({ name: 'consultorio_id' })
  consultorio!: Consultorio;

  @Column({ type: 'int' })
  consultorio_id!: number;

  @Column({ type: 'date' })
  fecha!: string;

  @Column({ type: 'time' })
  hora_inicio!: string;

  @Column({ type: 'int', default: 30 })
  duracion!: number;

  @Column({ type: 'time' })
  hora_fin!: string;

  @Column({ type: 'varchar', length: 20, default: 'confirmada' })
  estado!: string;

  @Column({ type: 'text', nullable: true })
  motivo!: string | null;

  @Column({ type: 'text', nullable: true })
  observaciones!: string | null;

  @CreateDateColumn({ name: 'created_at' })
  created_at!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at!: Date;
}
