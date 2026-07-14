import {
  IsNotEmpty,
  IsString,
  MaxLength,
  IsOptional,
  IsBoolean,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateConsultorioDto {
  @ApiProperty({ example: 'Consultorio 1' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  nombre!: string;

  @ApiPropertyOptional({ example: 'Consultorio principal' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  descripcion?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
