import {
  Injectable,
  Logger,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Consultorio } from './entities/consultorio.entity';
import { CreateConsultorioDto } from './dto/create-consultorio.dto';
import { UpdateConsultorioDto } from './dto/update-consultorio.dto';

@Injectable()
export class ConsultorioService {
  private readonly logger = new Logger('ConsultorioService');

  constructor(
    @InjectRepository(Consultorio)
    private readonly repo: Repository<Consultorio>,
  ) {}

  async create(dto: CreateConsultorioDto) {
    try {
      const consultorio = this.repo.create(dto);
      return this.repo.save(consultorio);
    } catch (error: any) {
      if (error.code === '23505') {
        throw new ConflictException('El consultorio ya existe');
      }
      throw error;
    }
  }

  async findAll() {
    return this.repo.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number) {
    const consultorio = await this.repo.findOne({ where: { id } });
    if (!consultorio) {
      throw new NotFoundException(`Consultorio con id ${id} no encontrado`);
    }
    return consultorio;
  }

  async update(id: number, dto: UpdateConsultorioDto) {
    const consultorio = await this.findOne(id);
    Object.assign(consultorio, dto);
    return this.repo.save(consultorio);
  }

  async remove(id: number) {
    const consultorio = await this.findOne(id);
    return this.repo.remove(consultorio);
  }
}
