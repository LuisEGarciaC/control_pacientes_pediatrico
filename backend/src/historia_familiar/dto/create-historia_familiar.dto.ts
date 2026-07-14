import { IsNotEmpty, IsString, IsInt, MaxLength } from 'class-validator';

export class CreateHistoriaFamiliarDto {
  @IsNotEmpty()
  @IsString()
  nom_ape!: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(30)
  parentesco!: string;

  @IsNotEmpty()
  @IsString()
  enfermedad!: string;

  @IsNotEmpty()
  @IsInt()
  id_num_historia!: number;
}
