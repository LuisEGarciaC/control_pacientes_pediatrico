import { Controller, Post, Delete } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { SeedService } from './seed.service';

@ApiTags('Seed')
@Controller('seed')
export class SeedController {
  constructor(private readonly seedService: SeedService) {}

  @Post()
  @ApiOperation({ summary: 'Ejecutar seed de datos iniciales (roles + admin)' })
  run() {
    return this.seedService.run();
  }

  @Delete()
  @ApiOperation({ summary: 'Limpiar todas las tablas y empezar de cero' })
  clear() {
    return this.seedService.clearAllTables();
  }
}
