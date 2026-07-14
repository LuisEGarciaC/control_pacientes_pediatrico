import {
  IsNotEmpty,
  IsString,
  MaxLength,
  IsOptional,
  IsInt,
  Min,
} from 'class-validator';

export class CreateTipoCitaDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(30)
  nombre!: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  descripcion?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  duracion_minutos?: number;
}
