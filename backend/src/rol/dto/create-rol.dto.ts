import { IsNotEmpty, IsString, Length } from 'class-validator';

export class CreateRolDto {
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  rol_user!: string;
}
