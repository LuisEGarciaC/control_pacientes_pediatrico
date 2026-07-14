import { PartialType } from '@nestjs/swagger';
import { CreateHistoriaFamiliarDto } from './create-historia_familiar.dto';

export class UpdateHistoriaFamiliarDto extends PartialType(
  CreateHistoriaFamiliarDto,
) {}
