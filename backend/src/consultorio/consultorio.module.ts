import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Consultorio } from './entities/consultorio.entity';
import { ConsultorioService } from './consultorio.service';
import { ConsultorioController } from './consultorio.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Consultorio])],
  controllers: [ConsultorioController],
  providers: [ConsultorioService],
  exports: [TypeOrmModule],
})
export class ConsultorioModule {}
