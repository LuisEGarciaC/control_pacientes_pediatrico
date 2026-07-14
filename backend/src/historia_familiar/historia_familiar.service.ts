import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HistoriaFamiliar } from './entities/historia_familiar.entity';
import { CreateHistoriaFamiliarDto } from './dto/create-historia_familiar.dto';
import { UpdateHistoriaFamiliarDto } from './dto/update-historia_familiar.dto';

@Injectable()
export class HistoriaFamiliarService {
  private readonly logger = new Logger('HistoriaFamiliarService');

  constructor(
    @InjectRepository(HistoriaFamiliar)
    private readonly repo: Repository<HistoriaFamiliar>,
  ) {}

  async create(dto: CreateHistoriaFamiliarDto) {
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
      throw new NotFoundException(`Registro con id ${id} no encontrado`);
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

  async update(id: number, dto: UpdateHistoriaFamiliarDto) {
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
