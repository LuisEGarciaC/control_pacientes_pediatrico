import { PartialType } from '@nestjs/swagger';
import { CreateNacimientoDesarrolloDto } from './create-nacimiento_desarrollo.dto';

export class UpdateNacimientoDesarrolloDto extends PartialType(
  CreateNacimientoDesarrolloDto,
) {}
