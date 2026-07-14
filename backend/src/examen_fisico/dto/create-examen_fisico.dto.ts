import { IsNotEmpty, IsString, IsOptional, IsInt } from 'class-validator';

export class CreateExamenFisicoDto {
  @IsNotEmpty()
  @IsString()
  peso!: string;

  @IsNotEmpty()
  @IsString()
  talla!: string;

  @IsNotEmpty()
  @IsString()
  cirf_cef!: string;

  @IsNotEmpty()
  @IsString()
  temperatura!: string;

  @IsNotEmpty()
  @IsString()
  pulso_ppm!: string;

  @IsNotEmpty()
  @IsString()
  frecuencia_respiratoria!: string;

  @IsOptional()
  @IsString()
  cabeza?: string;

  @IsOptional()
  @IsString()
  ojos?: string;

  @IsOptional()
  @IsString()
  oidos?: string;

  @IsOptional()
  @IsString()
  naris?: string;

  @IsOptional()
  @IsString()
  boca?: string;

  @IsOptional()
  @IsString()
  dientes?: string;

  @IsOptional()
  @IsString()
  garganta?: string;

  @IsOptional()
  @IsString()
  cuello?: string;

  @IsOptional()
  @IsString()
  torax?: string;

  @IsOptional()
  @IsString()
  corazon?: string;

  @IsOptional()
  @IsString()
  pulmones?: string;

  @IsOptional()
  @IsString()
  abdomen?: string;

  @IsOptional()
  @IsString()
  genitales?: string;

  @IsOptional()
  @IsString()
  extremidades?: string;

  @IsOptional()
  @IsString()
  piel?: string;

  @IsOptional()
  @IsString()
  adenopatia?: string;

  @IsOptional()
  @IsString()
  reflejos?: string;

  @IsOptional()
  @IsString()
  desarrollo?: string;

  @IsOptional()
  @IsString()
  nutricion?: string;

  @IsOptional()
  @IsString()
  analisis_laboratorio?: string;

  @IsNotEmpty()
  @IsInt()
  id_num_historia!: number;
}
