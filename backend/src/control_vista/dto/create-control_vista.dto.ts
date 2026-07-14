import { IsNotEmpty, IsInt, IsString, MaxLength, IsBoolean, IsOptional } from 'class-validator';

export class CreateControlVistaDto {
  @IsNotEmpty()
  @IsInt()
  rol_id!: number;

  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  pagina!: string;

  @IsOptional()
  @IsBoolean()
  visible?: boolean;
}
