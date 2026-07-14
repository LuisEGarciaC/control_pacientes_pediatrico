import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cita } from './entities/cita.entity';
import { DatosPaciente } from '../datos_paciente/entities/datos_paciente.entity';
import { CitasService } from './citas.service';
import { CitasController } from './citas.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Cita, DatosPaciente])],
  controllers: [CitasController],
  providers: [CitasService],
  exports: [TypeOrmModule],
})
export class CitasModule {}
