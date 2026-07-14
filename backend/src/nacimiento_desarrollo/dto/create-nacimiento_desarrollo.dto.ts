import {
  IsNotEmpty,
  IsString,
  IsOptional,
  MaxLength,
  IsInt,
} from 'class-validator';

export class CreateNacimientoDesarrolloDto {
  @IsOptional()
  @IsString()
  termino?: string;

  @IsOptional()
  @IsString()
  condicion_nacimiento?: string;

  @IsOptional()
  @IsString()
  condicion_primera_semana?: string;

  @IsOptional()
  @IsString()
  cianosis?: string;

  @IsOptional()
  @IsString()
  convulciones?: string;

  @IsOptional()
  @IsString()
  ictericia?: string;

  @IsOptional()
  @IsString()
  apgar_2?: string;

  @IsOptional()
  @IsString()
  parto?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  peso_nacer?: string;

  @IsOptional()
  @IsString()
  alimentacion?: string;

  @IsOptional()
  @IsString()
  seseto?: string;

  @IsOptional()
  @IsString()
  camino?: string;

  @IsOptional()
  @IsString()
  primer_diente?: string;

  @IsOptional()
  @IsString()
  control_vesical?: string;

  @IsOptional()
  @IsString()
  @MaxLength(6)
  grupo_rh?: string;

  @IsOptional()
  @IsString()
  @MaxLength(4)
  talla_nacer?: string;

  @IsOptional()
  @IsString()
  separo?: string;

  @IsOptional()
  @IsString()
  primera_palabras?: string;

  @IsOptional()
  @IsString()
  frases_cortas?: string;

  @IsOptional()
  @IsString()
  control_intestinos?: string;

  @IsNotEmpty()
  @IsInt()
  num_historia!: number;
}
