import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { DatosPaciente } from '../../datos_paciente/entities/datos_paciente.entity';

@Entity({ name: 'nacimiento_desarrollo' })
export class NacimientoDesarrollo {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @Column({ type: 'text', nullable: true })
  termino!: string;

  @Column({ type: 'text', nullable: true })
  condicion_nacimiento!: string;

  @Column({ type: 'text', nullable: true })
  condicion_primera_semana!: string;

  @Column({ type: 'text', nullable: true })
  cianosis!: string;

  @Column({ type: 'text', nullable: true })
  convulciones!: string;

  @Column({ type: 'text', nullable: true })
  ictericia!: string;

  @Column({ type: 'text', nullable: true, name: 'apgar_2' })
  apgar_2!: string;

  @Column({ type: 'text', nullable: true })
  parto!: string;

  @Column({ length: 10, nullable: true })
  peso_nacer!: string;

  @Column({ type: 'text', nullable: true })
  alimentacion!: string;

  @Column({ type: 'text', nullable: true })
  seseto!: string;

  @Column({ type: 'text', nullable: true })
  camino!: string;

  @Column({ type: 'text', nullable: true, name: 'primer_diente' })
  primer_diente!: string;

  @Column({ type: 'text', nullable: true, name: 'control_vesical' })
  control_vesical!: string;

  @Column({ length: 6, nullable: true, name: 'grupo_rh' })
  grupo_rh!: string;

  @Column({ length: 4, nullable: true, name: 'talla_nacer' })
  talla_nacer!: string;

  @Column({ type: 'text', nullable: true })
  separo!: string;

  @Column({ type: 'text', nullable: true, name: 'primera_palabras' })
  primera_palabras!: string;

  @Column({ type: 'text', nullable: true, name: 'frases_cortas' })
  frases_cortas!: string;

  @Column({ type: 'text', nullable: true, name: 'control_intestinos' })
  control_intestinos!: string;

  @ManyToOne(() => DatosPaciente, { nullable: false })
  @JoinColumn({ name: 'num_historia' })
  paciente!: DatosPaciente;
}
