import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'datos_maternos' })
export class DatosMaterno {
  @PrimaryColumn({ length: 12 })
  cedula!: string;

  @Column({ length: 30 })
  nombres!: string;

  @Column({ length: 30 })
  apellidos!: string;

  @Column('int', { default: 0 })
  gesta!: number;

  @Column('int', { default: 0 })
  para!: number;

  @Column('int', { default: 0 })
  cesaria!: number;

  @Column('int', { default: 0 })
  abortos!: number;

  @Column('int', { default: 0 })
  obitos!: number;

  @Column('int', { default: 0 })
  hijos!: number;
}
