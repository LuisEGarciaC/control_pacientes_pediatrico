import {
  Injectable,
  Logger,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TipoCita } from './entities/tipo_cita.entity';
import { CreateTipoCitaDto } from './dto/create-tipo_cita.dto';
import { UpdateTipoCitaDto } from './dto/update-tipo_cita.dto';

@Injectable()
export class TipoCitaService {
  private readonly logger = new Logger('TipoCitaService');

  constructor(
    @InjectRepository(TipoCita)
    private readonly repo: Repository<TipoCita>,
  ) {}

  async create(dto: CreateTipoCitaDto) {
    try {
      const tipo = this.repo.create(dto);
      return this.repo.save(tipo);
    } catch (error: any) {
      if (error.code === '23505') {
        throw new ConflictException('El tipo de cita ya existe');
      }
      throw error;
    }
  }

  async findAll() {
    return this.repo.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number) {
    const tipo = await this.repo.findOne({ where: { id } });
    if (!tipo) {
      throw new NotFoundException(`Tipo de cita con id ${id} no encontrado`);
    }
    return tipo;
  }

  async update(id: number, dto: UpdateTipoCitaDto) {
    const tipo = await this.findOne(id);
    Object.assign(tipo, dto);
    return this.repo.save(tipo);
  }

  async remove(id: number) {
    const tipo = await this.findOne(id);
    return this.repo.remove(tipo);
  }
}
