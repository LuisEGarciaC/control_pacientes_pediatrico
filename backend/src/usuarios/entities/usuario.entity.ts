import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Rol } from '../../rol/entities/rol.entity';

@Entity({ name: 'usuarios' })
export class Usuario {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  id!: string;

  @Column({ length: 40 })
  nombre!: string;

  @Column({ length: 40 })
  apellido!: string;

  @Column({ length: 255, unique: true })
  email!: string;

  @Column({ length: 255 })
  password!: string;

  @Column({ length: 50, unique: true })
  username!: string;

  @ManyToOne(() => Rol, { nullable: true, eager: true })
  @JoinColumn({ name: 'id_rol' })
  rol!: Rol;

  @Column({ length: 20, nullable: true, name: 'phone_number' })
  phone_number!: string;

  @Column({ type: 'boolean', default: true, name: 'is_active' })
  is_active!: boolean;

  @Column({ type: 'boolean', default: false, name: 'is_verified' })
  is_verified!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  created_at!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at!: Date;

  @Column({ type: 'timestamp', nullable: true, name: 'last_login' })
  last_login!: Date;

  @Column({ type: 'int', default: 0 })
  intentos!: number;

  @Column({ type: 'int', default: 3, name: 'maximo_intentos' })
  maximo_intentos!: number;

  @Column({ type: 'uuid', nullable: true, unique: true, name: 'reset_token' })
  reset_token!: string;

  @Column({
    type: 'timestamp',
    nullable: true,
    name: 'reset_token_expires',
  })
  reset_token_expires!: Date;
}
