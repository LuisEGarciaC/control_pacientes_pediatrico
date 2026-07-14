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
import { DatosPacienteService } from './datos_paciente.service';
import { CreateDatosPacienteDto } from './dto/create-datos_paciente.dto';
import { UpdateDatosPacienteDto } from './dto/update-datos_paciente.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Datos Paciente')
@Controller('datos-paciente')
@UseGuards(JwtAuthGuard)
export class DatosPacienteController {
  constructor(private readonly service: DatosPacienteService) {}

  @Post()
  @ApiOperation({ summary: 'Crear paciente' })
  @ApiResponse({ status: 201, description: 'Paciente creado' })
  create(@Body() dto: CreateDatosPacienteDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar pacientes' })
  @ApiResponse({ status: 200, description: 'Lista de pacientes' })
  findAll() {
    return this.service.findAll();
  }

  @Get('by-historia/:id_num_historia')
  @ApiOperation({ summary: 'Obtener paciente por número de historia' })
  @ApiResponse({ status: 200, description: 'Paciente encontrado' })
  findByHistoria(@Param('id_num_historia') id_num_historia: string) {
    return this.service.findOneByHistoria(id_num_historia);
  }

  @Get('by-cedula/:cedula')
  @ApiOperation({ summary: 'Obtener paciente por cédula del representante' })
  @ApiResponse({ status: 200, description: 'Paciente encontrado' })
  findByCedula(@Param('cedula') cedula: string) {
    return this.service.findOneByCedulaRepresentante(cedula);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener paciente por ID' })
  @ApiResponse({ status: 200, description: 'Paciente encontrado' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar paciente' })
  @ApiResponse({ status: 200, description: 'Paciente actualizado' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDatosPacienteDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar paciente' })
  @ApiResponse({ status: 200, description: 'Paciente eliminado' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
