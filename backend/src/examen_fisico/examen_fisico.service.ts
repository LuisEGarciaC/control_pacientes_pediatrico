import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ExamenFisico } from './entities/examen_fisico.entity';
import { CreateExamenFisicoDto } from './dto/create-examen_fisico.dto';
import { UpdateExamenFisicoDto } from './dto/update-examen_fisico.dto';

@Injectable()
export class ExamenFisicoService {
  private readonly logger = new Logger('ExamenFisicoService');

  constructor(
    @InjectRepository(ExamenFisico)
    private readonly repo: Repository<ExamenFisico>,
  ) {}

  async create(dto: CreateExamenFisicoDto) {
    const { id_num_historia, ...rest } = dto;
    const record = this.repo.create({
      ...rest,
      paciente: { id: id_num_historia },
    });
    return this.repo.save(record);
  }

  async findAll() {
    return this.repo.find({
      relations: { paciente: true },
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number) {
    const record = await this.repo.findOne({
      where: { id },
      relations: { paciente: true },
    });
    if (!record) {
      throw new NotFoundException(`Examen físico con id ${id} no encontrado`);
    }
    return record;
  }

  async findByHistoria(id_num_historia: number) {
    return this.repo.find({
      where: { paciente: { id: id_num_historia } as any },
      relations: { paciente: true },
      order: { id: 'DESC' },
    });
  }

  async update(id: number, dto: UpdateExamenFisicoDto) {
    const record = await this.findOne(id);
    const { id_num_historia, ...rest } = dto;
    if (id_num_historia !== undefined) {
      (record as any).paciente = { id: id_num_historia };
    }
    Object.assign(record, rest);
    return this.repo.save(record);
  }

  async remove(id: number) {
    const record = await this.findOne(id);
    return this.repo.remove(record);
  }
}
