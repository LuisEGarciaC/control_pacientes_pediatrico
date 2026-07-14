import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { DatosMaternosService } from './datos_maternos.service';
import { CreateDatosMaternoDto } from './dto/create-datos_materno.dto';
import { UpdateDatosMaternoDto } from './dto/update-datos_materno.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Datos Maternos')
@Controller('datos-maternos')
@UseGuards(JwtAuthGuard)
export class DatosMaternosController {
  constructor(private readonly service: DatosMaternosService) {}

  @Post()
  @ApiOperation({ summary: 'Crear registro materno' })
  @ApiResponse({ status: 201, description: 'Registro creado' })
  create(@Body() dto: CreateDatosMaternoDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar registros maternos' })
  @ApiResponse({ status: 200, description: 'Lista de registros' })
  findAll() {
    return this.service.findAll();
  }

  @Get(':cedula')
  @ApiOperation({ summary: 'Obtener registro por cédula' })
  @ApiResponse({ status: 200, description: 'Registro encontrado' })
  findOne(@Param('cedula') cedula: string) {
    return this.service.findOne(cedula);
  }

  @Patch(':cedula')
  @ApiOperation({ summary: 'Actualizar registro materno' })
  @ApiResponse({ status: 200, description: 'Registro actualizado' })
  update(@Param('cedula') cedula: string, @Body() dto: UpdateDatosMaternoDto) {
    return this.service.update(cedula, dto);
  }

  @Delete(':cedula')
  @ApiOperation({ summary: 'Eliminar registro materno' })
  @ApiResponse({ status: 200, description: 'Registro eliminado' })
  remove(@Param('cedula') cedula: string) {
    return this.service.remove(cedula);
  }
}
