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
import { HistoriaFamiliarService } from './historia_familiar.service';
import { CreateHistoriaFamiliarDto } from './dto/create-historia_familiar.dto';
import { UpdateHistoriaFamiliarDto } from './dto/update-historia_familiar.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Historia Familiar')
@Controller('historia-familiar')
@UseGuards(JwtAuthGuard)
export class HistoriaFamiliarController {
  constructor(private readonly service: HistoriaFamiliarService) {}

  @Post()
  @ApiOperation({ summary: 'Crear registro de historia familiar' })
  create(@Body() dto: CreateHistoriaFamiliarDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar registros de historia familiar' })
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
  @ApiOperation({ summary: 'Obtener registro por ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar registro' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateHistoriaFamiliarDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar registro' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
