import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { DatosPaciente } from '../../datos_paciente/entities/datos_paciente.entity';
import { InfoVacuna } from '../../info_vacuna/entities/info_vacuna.entity';

@Entity({ name: 'datos_vacuna' })
export class DatosVacuna {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @Column({ length: 20, nullable: true })
  dosis1!: string;

  @Column({ length: 20, nullable: true })
  dosis2!: string;

  @Column({ length: 20, nullable: true })
  dosis3!: string;

  @Column({ length: 20, nullable: true })
  refuerzo!: string;

  @Column({ length: 20, nullable: true })
  observacion!: string;

  @ManyToOne(() => DatosPaciente, { nullable: false })
  @JoinColumn({ name: 'id_num_historia' })
  paciente!: DatosPaciente;

  @ManyToOne(() => InfoVacuna, { nullable: false })
  @JoinColumn({ name: 'id_vacuna' })
  vacuna!: InfoVacuna;
}
