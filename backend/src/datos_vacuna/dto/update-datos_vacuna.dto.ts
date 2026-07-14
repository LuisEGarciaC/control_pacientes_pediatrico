import { PartialType } from '@nestjs/swagger';
import { CreateDatosVacunaDto } from './create-datos_vacuna.dto';

export class UpdateDatosVacunaDto extends PartialType(CreateDatosVacunaDto) {}
