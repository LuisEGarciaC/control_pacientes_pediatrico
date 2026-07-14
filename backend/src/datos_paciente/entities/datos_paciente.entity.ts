import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'datos_paciente' })
export class DatosPaciente {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @Column({ type: 'uuid', unique: true })
  id_num_historia!: string;

  @Column({ length: 30 })
  nombres!: string;

  @Column({ length: 30 })
  apellidos!: string;

  @Column({ length: 12 })
  fecha_nacimiento!: string;

  @Column({ type: 'text' })
  lugar_nacimiento!: string;

  @Column({ length: 20, nullable: true, default: '' })
  obstetra!: string;

  @Column({ length: 12 })
  cedula_representante!: string;

  @Column({ length: 12 })
  cedula_madre!: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at!: Date;
}
