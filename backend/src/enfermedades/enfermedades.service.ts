import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Enfermedad } from './entities/enfermedad.entity';
import { CreateEnfermedadDto } from './dto/create-enfermedad.dto';
import { UpdateEnfermedadDto } from './dto/update-enfermedad.dto';

@Injectable()
export class EnfermedadesService {
  private readonly logger = new Logger('EnfermedadesService');

  constructor(
    @InjectRepository(Enfermedad)
    private readonly repo: Repository<Enfermedad>,
  ) {}

  async create(dto: CreateEnfermedadDto) {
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
      throw new NotFoundException(`Enfermedad con id ${id} no encontrada`);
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

  async update(id: number, dto: UpdateEnfermedadDto) {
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
