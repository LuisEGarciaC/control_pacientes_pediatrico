import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ControlVista } from './entities/control_vista.entity';
import { ControlVistaService } from './control_vista.service';
import { ControlVistaController } from './control_vista.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ControlVista])],
  controllers: [ControlVistaController],
  providers: [ControlVistaService],
  exports: [TypeOrmModule],
})
export class ControlVistaModule {}
