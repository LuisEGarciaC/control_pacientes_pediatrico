import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatosVacuna } from './entities/datos_vacuna.entity';
import { DatosVacunaService } from './datos_vacuna.service';
import { DatosVacunaController } from './datos_vacuna.controller';

@Module({
  imports: [TypeOrmModule.forFeature([DatosVacuna])],
  controllers: [DatosVacunaController],
  providers: [DatosVacunaService],
  exports: [TypeOrmModule],
})
export class DatosVacunaModule {}
