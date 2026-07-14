import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NacimientoDesarrollo } from './entities/nacimiento_desarrollo.entity';
import { CreateNacimientoDesarrolloDto } from './dto/create-nacimiento_desarrollo.dto';
import { UpdateNacimientoDesarrolloDto } from './dto/update-nacimiento_desarrollo.dto';

@Injectable()
export class NacimientoDesarrolloService {
  private readonly logger = new Logger('NacimientoDesarrolloService');

  constructor(
    @InjectRepository(NacimientoDesarrollo)
    private readonly repo: Repository<NacimientoDesarrollo>,
  ) {}

  async create(dto: CreateNacimientoDesarrolloDto) {
    const { num_historia, ...rest } = dto;
    const record = this.repo.create({
      ...rest,
      paciente: { id: num_historia },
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
      throw new NotFoundException(
        `Nacimiento/Desarrollo con id ${id} no encontrado`,
      );
    }
    return record;
  }

  async findByHistoria(num_historia: number) {
    return this.repo.find({
      where: { paciente: { id: num_historia } as any },
      relations: { paciente: true },
      order: { id: 'DESC' },
    });
  }

  async update(id: number, dto: UpdateNacimientoDesarrolloDto) {
    const record = await this.findOne(id);
    const { num_historia, ...rest } = dto;
    if (num_historia !== undefined) {
      (record as any).paciente = { id: num_historia };
    }
    Object.assign(record, rest);
    return this.repo.save(record);
  }

  async remove(id: number) {
    const record = await this.findOne(id);
    return this.repo.remove(record);
  }
}
