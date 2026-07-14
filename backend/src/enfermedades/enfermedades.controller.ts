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
import { EnfermedadesService } from './enfermedades.service';
import { CreateEnfermedadDto } from './dto/create-enfermedad.dto';
import { UpdateEnfermedadDto } from './dto/update-enfermedad.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Enfermedades')
@Controller('enfermedades')
@UseGuards(JwtAuthGuard)
export class EnfermedadesController {
  constructor(private readonly service: EnfermedadesService) {}

  @Post()
  @ApiOperation({ summary: 'Crear registro de enfermedad' })
  create(@Body() dto: CreateEnfermedadDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar enfermedades' })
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
  @ApiOperation({ summary: 'Obtener enfermedad por ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar enfermedad' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEnfermedadDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar enfermedad' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
