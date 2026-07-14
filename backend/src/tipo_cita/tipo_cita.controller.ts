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
import { TipoCitaService } from './tipo_cita.service';
import { CreateTipoCitaDto } from './dto/create-tipo_cita.dto';
import { UpdateTipoCitaDto } from './dto/update-tipo_cita.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Tipo de Cita')
@Controller('tipo-cita')
@UseGuards(JwtAuthGuard)
export class TipoCitaController {
  constructor(private readonly service: TipoCitaService) {}

  @Post()
  @ApiOperation({ summary: 'Crear tipo de cita' })
  @ApiResponse({ status: 201, description: 'Tipo de cita creado' })
  create(@Body() dto: CreateTipoCitaDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar tipos de cita' })
  @ApiResponse({ status: 200, description: 'Lista de tipos de cita' })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener tipo de cita por ID' })
  @ApiResponse({ status: 200, description: 'Tipo de cita encontrado' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar tipo de cita' })
  @ApiResponse({ status: 200, description: 'Tipo de cita actualizado' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTipoCitaDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar tipo de cita' })
  @ApiResponse({ status: 200, description: 'Tipo de cita eliminado' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
