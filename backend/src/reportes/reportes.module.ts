import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportesController } from './reportes.controller';
import { DatosPaciente } from '../datos_paciente/entities/datos_paciente.entity';
import { Cita } from '../citas/entities/cita.entity';
import { DatosVacuna } from '../datos_vacuna/entities/datos_vacuna.entity';
import { InfoVacuna } from '../info_vacuna/entities/info_vacuna.entity';
import { Consultorio } from '../consultorio/entities/consultorio.entity';
import { TipoCita } from '../tipo_cita/entities/tipo_cita.entity';
import { Usuario } from '../usuarios/entities/usuario.entity';
import { Rol } from '../rol/entities/rol.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      DatosPaciente,
      Cita,
      DatosVacuna,
      InfoVacuna,
      Consultorio,
      TipoCita,
      Usuario,
      Rol,
    ]),
  ],
  controllers: [ReportesController],
})
export class ReportesModule {}
