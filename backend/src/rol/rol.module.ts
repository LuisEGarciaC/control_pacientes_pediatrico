import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RolService } from './rol.service';
import { RolController } from './rol.controller';
import { Rol } from './entities/rol.entity';
import { Usuario } from '../usuarios/entities/usuario.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Rol, Usuario])],
  controllers: [RolController],
  providers: [RolService],
  exports: [RolService, TypeOrmModule],
})
export class RolModule {}
