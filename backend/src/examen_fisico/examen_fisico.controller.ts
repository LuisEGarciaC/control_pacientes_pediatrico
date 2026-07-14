import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ExamenFisicoService } from './examen_fisico.service';
import { CreateExamenFisicoDto } from './dto/create-examen_fisico.dto';
import { UpdateExamenFisicoDto } from './dto/update-examen_fisico.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Examen Físico')
@Controller('examen-fisico')
@UseGuards(JwtAuthGuard)
export class ExamenFisicoController {
  constructor(private readonly service: ExamenFisicoService) {}

  @Post()
  @ApiOperation({ summary: 'Crear examen físico' })
  create(@Body() dto: CreateExamenFisicoDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar exámenes físicos' })
  @ApiQuery({ name: 'id_num_historia', required: false, type: Number })
  findAll(
    @Query('id_num_historia', new ParseIntPipe({ optional: true }))
    id_num_historia?: number,
  ) {
    if (id_num_historia !== undefined) {
      return this.service.findByHistoria(id_num_historia);
    }
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener examen físico por ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar examen físico' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateExamenFisicoDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar examen físico' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
