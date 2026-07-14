import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExamenFisico } from './entities/examen_fisico.entity';
import { ExamenFisicoService } from './examen_fisico.service';
import { ExamenFisicoController } from './examen_fisico.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ExamenFisico])],
  controllers: [ExamenFisicoController],
  providers: [ExamenFisicoService],
  exports: [TypeOrmModule],
})
export class ExamenFisicoModule {}
