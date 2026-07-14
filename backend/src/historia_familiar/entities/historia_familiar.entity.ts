import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { DatosPaciente } from '../../datos_paciente/entities/datos_paciente.entity';

@Entity({ name: 'historia_familiar' })
export class HistoriaFamiliar {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @Column({ type: 'text' })
  nom_ape!: string;

  @Column({ length: 30 })
  parentesco!: string;

  @Column({ type: 'text' })
  enfermedad!: string;

  @ManyToOne(() => DatosPaciente, { nullable: false })
  @JoinColumn({ name: 'id_num_historia' })
  paciente!: DatosPaciente;
}
