import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class CreateEnfermedadDto {
  @IsNotEmpty()
  @IsString()
  enfermedad!: string;

  @IsOptional()
  @IsString()
  tratamiento?: string;

  @IsOptional()
  @IsString()
  medicamento?: string;

  @IsOptional()
  @IsString()
  observacion?: string;

  @IsNotEmpty()
  id_num_historia!: number;
}
