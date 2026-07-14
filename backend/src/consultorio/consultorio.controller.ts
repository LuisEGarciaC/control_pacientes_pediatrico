import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ConsultorioService } from './consultorio.service';
import { CreateConsultorioDto } from './dto/create-consultorio.dto';
import { UpdateConsultorioDto } from './dto/update-consultorio.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Consultorio')
@Controller('consultorio')
@UseGuards(JwtAuthGuard)
export class ConsultorioController {
  constructor(private readonly service: ConsultorioService) {}

  @Post()
  @ApiOperation({ summary: 'Crear consultorio' })
  @ApiResponse({ status: 201, description: 'Consultorio creado' })
  create(@Body() dto: CreateConsultorioDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar consultorios' })
  @ApiResponse({ status: 200, description: 'Lista de consultorios' })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener consultorio por ID' })
  @ApiResponse({ status: 200, description: 'Consultorio encontrado' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar consultorio' })
  @ApiResponse({ status: 200, description: 'Consultorio actualizado' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateConsultorioDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar consultorio' })
  @ApiResponse({ status: 200, description: 'Consultorio eliminado' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
