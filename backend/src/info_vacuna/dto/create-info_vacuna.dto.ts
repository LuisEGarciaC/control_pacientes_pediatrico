import {
  IsNotEmpty,
  IsString,
  MaxLength,
  IsOptional,
} from 'class-validator';

export class CreateInfoVacunaDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(30)
  vacuna!: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  descripcion?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  edad_recomendada?: string;
}
