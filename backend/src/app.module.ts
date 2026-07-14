import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsuariosModule } from './usuarios/usuarios.module';
import { RolModule } from './rol/rol.module';
import { AuthModule } from './auth/auth.module';
import { SeedModule } from './seed/seed.module';
import { DatosPacienteModule } from './datos_paciente/datos_paciente.module';
import { DatosMaternosModule } from './datos_maternos/datos_maternos.module';
import { HistoriaFamiliarModule } from './historia_familiar/historia_familiar.module';
import { EnfermedadesModule } from './enfermedades/enfermedades.module';
import { NacimientoDesarrolloModule } from './nacimiento_desarrollo/nacimiento_desarrollo.module';
import { InfoVacunaModule } from './info_vacuna/info_vacuna.module';
import { DatosVacunaModule } from './datos_vacuna/datos_vacuna.module';
import { ExamenFisicoModule } from './examen_fisico/examen_fisico.module';
import { TipoCitaModule } from './tipo_cita/tipo_cita.module';
import { ConsultorioModule } from './consultorio/consultorio.module';
import { CitasModule } from './citas/citas.module';
import { ControlVistaModule } from './control_vista/control_vista.module';
import { ReportesModule } from './reportes/reportes.module';
import { BackupsModule } from './backups/backups.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get<string>('DB_USERNAME', 'postgres'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_NAME'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: config.get<string>('NODE_ENV') !== 'production',
      }),
    }),
    UsuariosModule,
    RolModule,
    AuthModule,
    SeedModule,
    DatosPacienteModule,
    DatosMaternosModule,
    HistoriaFamiliarModule,
    EnfermedadesModule,
    NacimientoDesarrolloModule,
    InfoVacunaModule,
    DatosVacunaModule,
    ExamenFisicoModule,
    TipoCitaModule,
    ConsultorioModule,
    CitasModule,
    ControlVistaModule,
    ReportesModule,
    BackupsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
