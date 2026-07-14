import {
  IsOptional,
  IsString,
  MaxLength,
  IsInt,
  IsNotEmpty,
} from 'class-validator';

export class CreateDatosVacunaDto {
  @IsOptional()
  @IsString()
  @MaxLength(20)
  dosis1?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  dosis2?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  dosis3?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  refuerzo?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  observacion?: string;

  @IsNotEmpty()
  @IsInt()
  id_num_historia!: number;

  @IsNotEmpty()
  @IsInt()
  id_vacuna!: number;
}
