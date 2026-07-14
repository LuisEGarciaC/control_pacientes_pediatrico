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
import { InfoVacunaService } from './info_vacuna.service';
import { CreateInfoVacunaDto } from './dto/create-info_vacuna.dto';
import { UpdateInfoVacunaDto } from './dto/update-info_vacuna.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Vacunas')
@Controller('info-vacuna')
@UseGuards(JwtAuthGuard)
export class InfoVacunaController {
  constructor(private readonly service: InfoVacunaService) {}

  @Post()
  @ApiOperation({ summary: 'Crear vacuna' })
  @ApiResponse({ status: 201, description: 'Vacuna creada' })
  create(@Body() dto: CreateInfoVacunaDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar vacunas' })
  @ApiResponse({ status: 200, description: 'Lista de vacunas' })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener vacuna por ID' })
  @ApiResponse({ status: 200, description: 'Vacuna encontrada' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar vacuna' })
  @ApiResponse({ status: 200, description: 'Vacuna actualizada' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateInfoVacunaDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar vacuna' })
  @ApiResponse({ status: 200, description: 'Vacuna eliminada' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
