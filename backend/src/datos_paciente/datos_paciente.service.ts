import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { DatosPaciente } from './entities/datos_paciente.entity';
import { CreateDatosPacienteDto } from './dto/create-datos_paciente.dto';
import { UpdateDatosPacienteDto } from './dto/update-datos_paciente.dto';

@Injectable()
export class DatosPacienteService {
  private readonly logger = new Logger('DatosPacienteService');

  constructor(
    @InjectRepository(DatosPaciente)
    private readonly repo: Repository<DatosPaciente>,
  ) {}

  async create(dto: CreateDatosPacienteDto) {
    const paciente = this.repo.create({ ...dto, id_num_historia: uuidv4() });
    return this.repo.save(paciente);
  }

  async findAll() {
    return this.repo.find({ order: { created_at: 'DESC' } });
  }

  async findOne(id: number) {
    const paciente = await this.repo.findOne({ where: { id } });
    if (!paciente) {
      throw new NotFoundException(`Paciente con id ${id} no encontrado`);
    }
    return paciente;
  }

  async findOneByHistoria(id_num_historia: string) {
    const paciente = await this.repo.findOne({ where: { id_num_historia } });
    if (!paciente) {
      throw new NotFoundException(`Paciente con historia ${id_num_historia} no encontrado`);
    }
    return paciente;
  }

  async findOneByCedulaRepresentante(cedula: string) {
    const paciente = await this.repo.findOne({ where: { cedula_representante: cedula } });
    if (!paciente) {
      throw new NotFoundException(`Paciente con cédula ${cedula} no encontrado`);
    }
    return paciente;
  }

  async update(id: number, dto: UpdateDatosPacienteDto) {
    const paciente = await this.findOne(id);
    Object.assign(paciente, dto);
    return this.repo.save(paciente);
  }

  async remove(id: number) {
    const paciente = await this.findOne(id);
    return this.repo.remove(paciente);
  }
}
