import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DatosVacuna } from './entities/datos_vacuna.entity';
import { CreateDatosVacunaDto } from './dto/create-datos_vacuna.dto';
import { UpdateDatosVacunaDto } from './dto/update-datos_vacuna.dto';

@Injectable()
export class DatosVacunaService {
  private readonly logger = new Logger('DatosVacunaService');

  constructor(
    @InjectRepository(DatosVacuna)
    private readonly repo: Repository<DatosVacuna>,
  ) {}

  async create(dto: CreateDatosVacunaDto) {
    const { id_num_historia, id_vacuna, ...rest } = dto;
    const record = this.repo.create({
      ...rest,
      paciente: { id: id_num_historia },
      vacuna: { id: id_vacuna },
    });
    return this.repo.save(record);
  }

  async findAll() {
    return this.repo.find({
      relations: { paciente: true, vacuna: true },
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number) {
    const record = await this.repo.findOne({
      where: { id },
      relations: { paciente: true, vacuna: true },
    });
    if (!record) {
      throw new NotFoundException(
        `Registro de vacuna con id ${id} no encontrado`,
      );
    }
    return record;
  }

  async findByHistoria(id_num_historia: number) {
    return this.repo.find({
      where: { paciente: { id: id_num_historia } as any },
      relations: { paciente: true, vacuna: true },
      order: { id: 'DESC' },
    });
  }

  async update(id: number, dto: UpdateDatosVacunaDto) {
    const record = await this.findOne(id);
    const { id_num_historia, id_vacuna, ...rest } = dto;
    if (id_num_historia !== undefined) {
      (record as any).paciente = { id: id_num_historia };
    }
    if (id_vacuna !== undefined) {
      (record as any).vacuna = { id: id_vacuna };
    }
    Object.assign(record, rest);
    return this.repo.save(record);
  }

  async remove(id: number) {
    const record = await this.findOne(id);
    return this.repo.remove(record);
  }
}
