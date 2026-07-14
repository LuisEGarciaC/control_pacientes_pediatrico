import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeedService } from './seed.service';
import { SeedController } from './seed.controller';
import { Rol } from '../rol/entities/rol.entity';
import { Usuario } from '../usuarios/entities/usuario.entity';
import { DatosPaciente } from '../datos_paciente/entities/datos_paciente.entity';
import { DatosMaterno } from '../datos_maternos/entities/datos_materno.entity';
import { HistoriaFamiliar } from '../historia_familiar/entities/historia_familiar.entity';
import { Enfermedad } from '../enfermedades/entities/enfermedad.entity';
import { NacimientoDesarrollo } from '../nacimiento_desarrollo/entities/nacimiento_desarrollo.entity';
import { InfoVacuna } from '../info_vacuna/entities/info_vacuna.entity';
import { DatosVacuna } from '../datos_vacuna/entities/datos_vacuna.entity';
import { ExamenFisico } from '../examen_fisico/entities/examen_fisico.entity';
import { TipoCita } from '../tipo_cita/entities/tipo_cita.entity';
import { Consultorio } from '../consultorio/entities/consultorio.entity';
import { Cita } from '../citas/entities/cita.entity';
import { ControlVista } from '../control_vista/entities/control_vista.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Rol,
      Usuario,
      DatosPaciente,
      DatosMaterno,
      HistoriaFamiliar,
      Enfermedad,
      NacimientoDesarrollo,
      InfoVacuna,
      DatosVacuna,
      ExamenFisico,
      TipoCita,
      Consultorio,
      Cita,
      ControlVista,
    ]),
  ],
  controllers: [SeedController],
  providers: [SeedService],
})
export class SeedModule {}
