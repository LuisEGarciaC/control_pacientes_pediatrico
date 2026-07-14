import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatosPaciente } from './entities/datos_paciente.entity';
import { DatosPacienteService } from './datos_paciente.service';
import { DatosPacienteController } from './datos_paciente.controller';

@Module({
  imports: [TypeOrmModule.forFeature([DatosPaciente])],
  controllers: [DatosPacienteController],
  providers: [DatosPacienteService],
  exports: [TypeOrmModule],
})
export class DatosPacienteModule {}
