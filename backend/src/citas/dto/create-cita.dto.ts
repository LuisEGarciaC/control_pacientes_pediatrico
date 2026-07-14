import {
  IsNotEmpty,
  IsString,
  MaxLength,
  IsOptional,
  IsInt,
  Min,
  IsDateString,
  Matches,
  ValidateIf,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCitaDto {
  @ApiPropertyOptional({ description: 'ID del paciente existente (opcional)' })
  @IsOptional()
  @IsInt()
  paciente_id?: number;

  @ApiPropertyOptional({
    description: 'Cédula del representante (requerido si es paciente nuevo)',
  })
  @ValidateIf((o) => !o.paciente_id)
  @IsNotEmpty({
    message: 'La cédula del representante es requerida para pacientes nuevos',
  })
  @IsString()
  @MaxLength(12)
  cedula_representante?: string;

  @ApiPropertyOptional()
  @ValidateIf((o) => !o.paciente_id)
  @IsNotEmpty({
    message: 'La cédula de la madre es requerida para pacientes nuevos',
  })
  @IsString()
  @MaxLength(12)
  cedula_madre?: string;

  @ApiPropertyOptional()
  @ValidateIf((o) => !o.paciente_id)
  @IsNotEmpty({ message: 'Los nombres son requeridos para pacientes nuevos' })
  @IsString()
  @MaxLength(30)
  nombres?: string;

  @ApiPropertyOptional()
  @ValidateIf((o) => !o.paciente_id)
  @IsNotEmpty({ message: 'Los apellidos son requeridos para pacientes nuevos' })
  @IsString()
  @MaxLength(30)
  apellidos?: string;

  @ApiPropertyOptional()
  @ValidateIf((o) => !o.paciente_id)
  @IsNotEmpty({
    message: 'La fecha de nacimiento es requerida para pacientes nuevos',
  })
  @IsString()
  @MaxLength(12)
  fecha_nacimiento?: string;

  @ApiPropertyOptional()
  @ValidateIf((o) => !o.paciente_id)
  @IsNotEmpty({
    message: 'El lugar de nacimiento es requerido para pacientes nuevos',
  })
  @IsString()
  lugar_nacimiento?: string;

  @ApiProperty({ description: 'ID del tipo de cita' })
  @IsNotEmpty()
  @IsInt()
  tipo_cita_id!: number;

  @ApiProperty({ description: 'ID del consultorio' })
  @IsNotEmpty()
  @IsInt()
  consultorio_id!: number;

  @ApiProperty({
    example: '2026-07-02',
    description: 'Fecha de la cita (YYYY-MM-DD)',
  })
  @IsNotEmpty()
  @IsDateString()
  fecha!: string;

  @ApiProperty({ example: '08:00', description: 'Hora de inicio (HH:MM)' })
  @IsNotEmpty()
  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: 'La hora debe tener formato HH:MM (00:00 - 23:59)',
  })
  hora_inicio!: string;

  @ApiPropertyOptional({ default: 30, description: 'Duración en minutos' })
  @IsOptional()
  @IsInt()
  @Min(15)
  duracion?: number;

  @ApiPropertyOptional({ description: 'Motivo de la consulta' })
  @IsOptional()
  @IsString()
  motivo?: string;

  @ApiPropertyOptional({ description: 'Observaciones adicionales' })
  @IsOptional()
  @IsString()
  observaciones?: string;
}
