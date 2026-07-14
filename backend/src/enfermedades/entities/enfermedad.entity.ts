import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { DatosPaciente } from '../../datos_paciente/entities/datos_paciente.entity';

@Entity({ name: 'enfermedades' })
export class Enfermedad {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @Column({ type: 'text' })
  enfermedad!: string;

  @Column({ type: 'text', nullable: true })
  tratamiento!: string;

  @Column({ type: 'text', nullable: true })
  medicamento!: string;

  @Column({ type: 'text', nullable: true })
  observacion!: string;

  @ManyToOne(() => DatosPaciente, { nullable: false })
  @JoinColumn({ name: 'id_num_historia' })
  paciente!: DatosPaciente;
}
