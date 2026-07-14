import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NacimientoDesarrollo } from './entities/nacimiento_desarrollo.entity';
import { NacimientoDesarrolloService } from './nacimiento_desarrollo.service';
import { NacimientoDesarrolloController } from './nacimiento_desarrollo.controller';

@Module({
  imports: [TypeOrmModule.forFeature([NacimientoDesarrollo])],
  controllers: [NacimientoDesarrolloController],
  providers: [NacimientoDesarrolloService],
  exports: [TypeOrmModule],
})
export class NacimientoDesarrolloModule {}
