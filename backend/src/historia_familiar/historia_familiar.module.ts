import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HistoriaFamiliar } from './entities/historia_familiar.entity';
import { HistoriaFamiliarService } from './historia_familiar.service';
import { HistoriaFamiliarController } from './historia_familiar.controller';

@Module({
  imports: [TypeOrmModule.forFeature([HistoriaFamiliar])],
  controllers: [HistoriaFamiliarController],
  providers: [HistoriaFamiliarService],
  exports: [TypeOrmModule],
})
export class HistoriaFamiliarModule {}
