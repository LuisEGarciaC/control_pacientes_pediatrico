import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DatosMaterno } from './entities/datos_materno.entity';
import { CreateDatosMaternoDto } from './dto/create-datos_materno.dto';
import { UpdateDatosMaternoDto } from './dto/update-datos_materno.dto';

@Injectable()
export class DatosMaternosService {
  private readonly logger = new Logger('DatosMaternosService');

  constructor(
    @InjectRepository(DatosMaterno)
    private readonly repo: Repository<DatosMaterno>,
  ) {}

  async create(dto: CreateDatosMaternoDto) {
    const exists = await this.repo.findOne({ where: { cedula: dto.cedula } });
    if (exists) {
      throw new ConflictException(
        `Ya existe un registro con cédula ${dto.cedula}`,
      );
    }
    const data = this.repo.create(dto);
    return this.repo.save(data);
  }

  async findAll() {
    return this.repo.find({ order: { nombres: 'ASC' } });
  }

  async findOne(cedula: string) {
    const data = await this.repo.findOne({ where: { cedula } });
    if (!data) {
      throw new NotFoundException(
        `Registro con cédula ${cedula} no encontrado`,
      );
    }
    return data;
  }

  async update(cedula: string, dto: UpdateDatosMaternoDto) {
    const data = await this.findOne(cedula);
    Object.assign(data, dto);
    return this.repo.save(data);
  }

  async remove(cedula: string) {
    const data = await this.findOne(cedula);
    return this.repo.remove(data);
  }
}
