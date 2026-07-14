import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Rol } from '../../rol/entities/rol.entity';

@Entity({ name: 'control_vista' })
export class ControlVista {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @ManyToOne(() => Rol)
  @JoinColumn({ name: 'rol_id' })
  rol!: Rol;

  @Column({ type: 'int' })
  rol_id!: number;

  @Column({ length: 100 })
  pagina!: string;

  @Column({ type: 'boolean', default: true })
  visible!: boolean;
}
