import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'info_vacuna' })
export class InfoVacuna {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @Column({ length: 30, unique: true })
  vacuna!: string;

  @Column({ length: 100, nullable: true })
  descripcion?: string;

  @Column({ length: 50, nullable: true })
  edad_recomendada?: string;
}
