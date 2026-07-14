import { PartialType } from '@nestjs/swagger';
import { CreateEnfermedadeDto } from './create-enfermedade.dto';

export class UpdateEnfermedadeDto extends PartialType(CreateEnfermedadeDto) {}
