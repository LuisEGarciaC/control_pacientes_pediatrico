import { PartialType } from '@nestjs/swagger';
import { CreateTipoCitaDto } from './create-tipo_cita.dto';

export class UpdateTipoCitaDto extends PartialType(CreateTipoCitaDto) {}
