import { PartialType } from '@nestjs/swagger';
import { CreateDatosMaternoDto } from './create-datos_materno.dto';

export class UpdateDatosMaternoDto extends PartialType(CreateDatosMaternoDto) {}
