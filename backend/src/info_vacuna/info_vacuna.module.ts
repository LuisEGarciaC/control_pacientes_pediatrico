import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InfoVacuna } from './entities/info_vacuna.entity';
import { InfoVacunaService } from './info_vacuna.service';
import { InfoVacunaController } from './info_vacuna.controller';

@Module({
  imports: [TypeOrmModule.forFeature([InfoVacuna])],
  controllers: [InfoVacunaController],
  providers: [InfoVacunaService],
  exports: [TypeOrmModule],
})
export class InfoVacunaModule {}
