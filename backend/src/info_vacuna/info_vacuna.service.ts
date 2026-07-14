import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InfoVacuna } from './entities/info_vacuna.entity';
import { CreateInfoVacunaDto } from './dto/create-info_vacuna.dto';
import { UpdateInfoVacunaDto } from './dto/update-info_vacuna.dto';

@Injectable()
export class InfoVacunaService {
  private readonly logger = new Logger('InfoVacunaService');

  constructor(
    @InjectRepository(InfoVacuna)
    private readonly repo: Repository<InfoVacuna>,
  ) {}

  async create(dto: CreateInfoVacunaDto) {
    try {
      const vacuna = this.repo.create(dto);
      return this.repo.save(vacuna);
    } catch (error: any) {
      if (error.code === '23505') {
        throw new ConflictException('La vacuna ya existe');
      }
      this.logger.error('Error al crear vacuna', error);
      throw error;
    }
  }

  async findAll() {
    return this.repo.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number) {
    const vacuna = await this.repo.findOne({ where: { id } });
    if (!vacuna) {
      throw new NotFoundException(`Vacuna con id ${id} no encontrada`);
    }
    return vacuna;
  }

  async update(id: number, dto: UpdateInfoVacunaDto) {
    const vacuna = await this.findOne(id);
    Object.assign(vacuna, dto);
    return this.repo.save(vacuna);
  }

  async remove(id: number) {
    const vacuna = await this.findOne(id);
    return this.repo.remove(vacuna);
  }
}
