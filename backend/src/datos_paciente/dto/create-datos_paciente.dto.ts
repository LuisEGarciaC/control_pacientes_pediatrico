import { IsNotEmpty, IsString, IsOptional, MaxLength } from 'class-validator';

export class CreateDatosPacienteDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(30)
  nombres!: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(30)
  apellidos!: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(12)
  fecha_nacimiento!: string;

  @IsNotEmpty()
  @IsString()
  lugar_nacimiento!: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  obstetra?: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(12)
  cedula_representante!: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(12)
  cedula_madre!: string;
}
