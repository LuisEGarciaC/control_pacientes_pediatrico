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
import { DatosVacunaService } from './datos_vacuna.service';
import { CreateDatosVacunaDto } from './dto/create-datos_vacuna.dto';
import { UpdateDatosVacunaDto } from './dto/update-datos_vacuna.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Vacunas Paciente')
@Controller('datos-vacuna')
@UseGuards(JwtAuthGuard)
export class DatosVacunaController {
  constructor(private readonly service: DatosVacunaService) {}

  @Post()
  @ApiOperation({ summary: 'Crear registro de vacuna del paciente' })
  create(@Body() dto: CreateDatosVacunaDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar vacunas del paciente' })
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
  @ApiOperation({ summary: 'Obtener registro de vacuna por ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar registro de vacuna' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDatosVacunaDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar registro de vacuna' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
