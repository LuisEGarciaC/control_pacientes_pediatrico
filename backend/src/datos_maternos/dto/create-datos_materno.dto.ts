import {
  IsNotEmpty,
  IsString,
  IsOptional,
  IsInt,
  Min,
  Max,
  MaxLength,
} from 'class-validator';

export class CreateDatosMaternoDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(12)
  cedula!: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(30)
  nombres!: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(30)
  apellidos!: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(99)
  gesta?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(99)
  para?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(99)
  cesaria?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(99)
  abortos?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(99)
  obitos?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(99)
  hijos?: number;
}
