import { PartialType } from '@nestjs/swagger';
import { CreateExamenFisicoDto } from './create-examen_fisico.dto';

export class UpdateExamenFisicoDto extends PartialType(CreateExamenFisicoDto) {}
