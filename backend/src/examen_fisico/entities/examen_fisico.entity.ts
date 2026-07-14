import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { DatosPaciente } from '../../datos_paciente/entities/datos_paciente.entity';

@Entity({ name: 'examen_fisico' })
export class ExamenFisico {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @Column({ type: 'text' })
  peso!: string;

  @Column({ type: 'text' })
  talla!: string;

  @Column({ type: 'text', name: 'cirf_cef' })
  cirf_cef!: string;

  @Column({ type: 'text' })
  temperatura!: string;

  @Column({ type: 'text', name: 'pulso_ppm' })
  pulso_ppm!: string;

  @Column({ type: 'text', name: 'frecuencia_respiratoria' })
  frecuencia_respiratoria!: string;

  @Column({ type: 'text' })
  cabeza!: string;

  @Column({ type: 'text' })
  ojos!: string;

  @Column({ type: 'text' })
  oidos!: string;

  @Column({ type: 'text' })
  naris!: string;

  @Column({ type: 'text' })
  boca!: string;

  @Column({ type: 'text' })
  dientes!: string;

  @Column({ type: 'text' })
  garganta!: string;

  @Column({ type: 'text' })
  cuello!: string;

  @Column({ type: 'text' })
  torax!: string;

  @Column({ type: 'text' })
  corazon!: string;

  @Column({ type: 'text' })
  pulmones!: string;

  @Column({ type: 'text' })
  abdomen!: string;

  @Column({ type: 'text' })
  genitales!: string;

  @Column({ type: 'text', name: 'extremidades' })
  extremidades!: string;

  @Column({ type: 'text' })
  piel!: string;

  @Column({ type: 'text' })
  adenopatia!: string;

  @Column({ type: 'text' })
  reflejos!: string;

  @Column({ type: 'text' })
  desarrollo!: string;

  @Column({ type: 'text' })
  nutricion!: string;

  @Column({ type: 'text', name: 'analisis_laboratorio' })
  analisis_laboratorio!: string;

  @ManyToOne(() => DatosPaciente, { nullable: false })
  @JoinColumn({ name: 'id_num_historia' })
  paciente!: DatosPaciente;
}
