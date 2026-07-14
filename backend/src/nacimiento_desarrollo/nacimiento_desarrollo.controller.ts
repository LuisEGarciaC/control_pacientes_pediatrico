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
import { NacimientoDesarrolloService } from './nacimiento_desarrollo.service';
import { CreateNacimientoDesarrolloDto } from './dto/create-nacimiento_desarrollo.dto';
import { UpdateNacimientoDesarrolloDto } from './dto/update-nacimiento_desarrollo.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Nacimiento/Desarrollo')
@Controller('nacimiento-desarrollo')
@UseGuards(JwtAuthGuard)
export class NacimientoDesarrolloController {
  constructor(private readonly service: NacimientoDesarrolloService) {}

  @Post()
  @ApiOperation({ summary: 'Crear registro de nacimiento/desarrollo' })
  create(@Body() dto: CreateNacimientoDesarrolloDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar registros de nacimiento/desarrollo' })
  @ApiQuery({ name: 'num_historia', required: false, type: Number })
  findAll(
    @Query('num_historia', new ParseIntPipe({ optional: true }))
    num_historia?: number,
  ) {
    if (num_historia !== undefined) {
      return this.service.findByHistoria(num_historia);
    }
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener registro por ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar registro' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateNacimientoDesarrolloDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar registro' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
