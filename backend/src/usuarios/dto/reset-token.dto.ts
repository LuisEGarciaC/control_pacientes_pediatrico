import { IsNotEmpty, IsNumber, Min } from 'class-validator';

export class ResetTokenDto {
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  horas_expiracion!: number;
}
