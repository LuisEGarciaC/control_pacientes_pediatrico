import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class ResetPasswordDto {
  @IsNotEmpty()
  @IsUUID()
  reset_token!: string;

  @IsNotEmpty()
  @IsString()
  new_password!: string;
}
