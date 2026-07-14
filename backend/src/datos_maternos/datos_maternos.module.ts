import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatosMaterno } from './entities/datos_materno.entity';
import { DatosMaternosService } from './datos_maternos.service';
import { DatosMaternosController } from './datos_maternos.controller';

@Module({
  imports: [TypeOrmModule.forFeature([DatosMaterno])],
  controllers: [DatosMaternosController],
  providers: [DatosMaternosService],
  exports: [TypeOrmModule],
})
export class DatosMaternosModule {}
