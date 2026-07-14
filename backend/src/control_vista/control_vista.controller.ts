import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ControlVistaService } from './control_vista.service';
import { CreateControlVistaDto } from './dto/create-control_vista.dto';
import { UpdateControlVistaDto } from './dto/update-control_vista.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Control de Vistas')
@Controller('control-vista')
@UseGuards(JwtAuthGuard)
export class ControlVistaController {
  constructor(private readonly service: ControlVistaService) {}

  @Post()
  @ApiOperation({ summary: 'Crear permiso de vista' })
  create(@Body() dto: CreateControlVistaDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos los permisos de vista' })
  findAll() {
    return this.service.findAll();
  }

  @Get('rol/:rolId')
  @ApiOperation({ summary: 'Obtener permisos por rol' })
  findByRol(@Param('rolId', ParseIntPipe) rolId: number) {
    return this.service.findByRol(rolId);
  }

  @Patch('bulk')
  @ApiOperation({ summary: 'Actualizar permisos en masa' })
  bulkUpdate(@Body() updates: { id: number; visible: boolean }[]) {
    return this.service.bulkUpdate(updates);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar un permiso' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateControlVistaDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un permiso' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
