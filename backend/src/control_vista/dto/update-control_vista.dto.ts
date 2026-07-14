import { IsOptional, IsBoolean } from 'class-validator';

export class UpdateControlVistaDto {
  @IsOptional()
  @IsBoolean()
  visible?: boolean;
}
