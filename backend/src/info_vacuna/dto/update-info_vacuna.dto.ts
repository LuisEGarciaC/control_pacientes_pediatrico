import { PartialType } from '@nestjs/swagger';
import { CreateInfoVacunaDto } from './create-info_vacuna.dto';

export class UpdateInfoVacunaDto extends PartialType(CreateInfoVacunaDto) {}
