import { PartialType } from '@nestjs/swagger';
import { CreateDatosPacienteDto } from './create-datos_paciente.dto';

export class UpdateDatosPacienteDto extends PartialType(
  CreateDatosPacienteDto,
) {}
