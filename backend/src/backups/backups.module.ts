import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BackupsController } from './backups.controller';

@Module({
  imports: [TypeOrmModule],
  controllers: [BackupsController],
})
export class BackupsModule {}
