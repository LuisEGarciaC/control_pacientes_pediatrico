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
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { CitasService } from './citas.service';
import { CreateCitaDto } from './dto/create-cita.dto';
import { UpdateCitaDto } from './dto/update-cita.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Citas')
@Controller('citas')
@UseGuards(JwtAuthGuard)
export class CitasController {
  constructor(private readonly service: CitasService) {}

  @Post()
  @ApiOperation({ summary: 'Crear cita (auto-confirma, valida solapamiento)' })
  @ApiResponse({ status: 201, description: 'Cita creada y confirmada' })
  @ApiResponse({
    status: 409,
    description: 'Solapamiento o paciente duplicado',
  })
  create(@Body() dto: CreateCitaDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todas las citas' })
  @ApiResponse({ status: 200, description: 'Lista de citas' })
  findAll() {
    return this.service.findAll();
  }

  @Get('disponibilidad')
  @ApiOperation({
    summary: 'Consultar disponibilidad de un consultorio en una fecha',
  })
  @ApiQuery({ name: 'fecha', example: '2026-07-02' })
  @ApiQuery({ name: 'consultorio_id', example: 1 })
  @ApiResponse({ status: 200, description: 'Horarios ocupados' })
  findDisponibilidad(
    @Query('fecha') fecha: string,
    @Query('consultorio_id') consultorioId: string,
  ) {
    return this.service.findDisponibilidad(fecha, Number(consultorioId));
  }

  @Get('fecha/:fecha')
  @ApiOperation({ summary: 'Listar citas por fecha' })
  @ApiQuery({ name: 'fecha', example: '2026-07-02' })
  @ApiResponse({ status: 200, description: 'Citas del día' })
  findByDate(@Param('fecha') fecha: string) {
    return this.service.findByDate(fecha);
  }

  @Get('paciente/:paciente_id')
  @ApiOperation({ summary: 'Listar citas por paciente' })
  @ApiResponse({ status: 200, description: 'Citas del paciente' })
  findByPaciente(@Param('paciente_id', ParseIntPipe) paciente_id: number) {
    return this.service.findByPaciente(paciente_id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener cita por ID' })
  @ApiResponse({ status: 200, description: 'Cita encontrada' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar cita' })
  @ApiResponse({ status: 200, description: 'Cita actualizada' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCitaDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar cita' })
  @ApiResponse({ status: 200, description: 'Cita eliminada' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
