import { Injectable, Logger, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ControlVista } from './entities/control_vista.entity';
import { CreateControlVistaDto } from './dto/create-control_vista.dto';
import { UpdateControlVistaDto } from './dto/update-control_vista.dto';

@Injectable()
export class ControlVistaService {
  private readonly logger = new Logger('ControlVistaService');

  constructor(
    @InjectRepository(ControlVista)
    private readonly repo: Repository<ControlVista>,
  ) {}

  async create(dto: CreateControlVistaDto) {
    try {
      const existing = await this.repo.findOne({
        where: { rol_id: dto.rol_id, pagina: dto.pagina },
      });
      if (existing) {
        throw new ConflictException('Ya existe un registro para este rol y página');
      }
      const item = this.repo.create(dto);
      return this.repo.save(item);
    } catch (error: any) {
      if (error.code === '23505') {
        throw new ConflictException('Registro duplicado');
      }
      throw error;
    }
  }

  async findAll() {
    return this.repo.find({ relations: { rol: true }, order: { id: 'ASC' } });
  }

  async findByRol(rolId: number) {
    return this.repo.find({ where: { rol_id: rolId }, order: { pagina: 'ASC' } });
  }

  async findOne(id: number) {
    const item = await this.repo.findOne({ where: { id }, relations: { rol: true } });
    if (!item) {
      throw new NotFoundException(`ControlVista con id ${id} no encontrado`);
    }
    return item;
  }

  async update(id: number, dto: UpdateControlVistaDto) {
    const item = await this.findOne(id);
    Object.assign(item, dto);
    return this.repo.save(item);
  }

  async bulkUpdate(updates: { id: number; visible: boolean }[]) {
    for (const u of updates) {
      await this.repo.update(u.id, { visible: u.visible });
    }
    return { message: 'Permisos actualizados correctamente' };
  }

  async remove(id: number) {
    const item = await this.findOne(id);
    return this.repo.remove(item);
  }
}
