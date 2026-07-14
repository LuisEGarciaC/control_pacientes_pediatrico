import {
  BadRequestException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateRolDto } from './dto/create-rol.dto';
import { UpdateRolDto } from './dto/update-rol.dto';
import { Rol } from './entities/rol.entity';
import { Usuario } from '../usuarios/entities/usuario.entity';

@Injectable()
export class RolService {
  private readonly logger = new Logger('RolService');

  constructor(
    @InjectRepository(Rol)
    private readonly repository: Repository<Rol>,
    @InjectRepository(Usuario)
    private readonly usuarioRepo: Repository<Usuario>,
  ) {}

  async create(dto: CreateRolDto) {
    try {
      const nuevo = this.repository.create(dto);
      await this.repository.save(nuevo);
      return nuevo;
    } catch (error) {
      this.handleDBExceptions(error);
    }
  }

  async findAll() {
    try {
      const datos = await this.repository.find({ order: { id_rol: 'ASC' } });
      const counts = await this.usuarioRepo
        .createQueryBuilder('u')
        .select('u.id_rol', 'rol_id')
        .addSelect('COUNT(*)', 'count')
        .groupBy('u.id_rol')
        .getRawMany();
      const countMap = new Map<number, number>();
      for (const c of counts) {
        countMap.set(Number(c.rol_id), Number(c.count));
      }
      return datos.map((rol) => ({
        id_rol: rol.id_rol,
        nombre: rol.rol_user,
        _count: { usuarios: countMap.get(rol.id_rol) ?? 0 },
      }));
    } catch (error) {
      this.handleDBExceptions(error);
    }
  }

  async findOne(id: number) {
    try {
      const item = await this.repository.findOneBy({ id_rol: id });
      if (!item) {
        this.logger.warn(`Rol con ID ${id} no encontrado`);
        return `Rol con ID ${id} no encontrado`;
      }
      return item;
    } catch (error) {
      this.handleDBExceptions(error);
    }
  }

  async update(id: number, dto: UpdateRolDto) {
    try {
      const item = await this.repository.preload({ id_rol: id, ...dto });
      if (!item) throw new BadRequestException(`Rol with ID ${id} not found`);
      await this.repository.save(item);
      return item;
    } catch (error) {
      this.handleDBExceptions(error);
    }
  }

  async remove(id: number) {
    try {
      const item = await this.repository.findOneBy({ id_rol: id });
      if (!item) throw new BadRequestException(`Rol with ID ${id} not found`);
      await this.repository.remove(item);
      return { message: `${item.rol_user} ha sido eliminado exitosamente` };
    } catch (error) {
      this.handleDBExceptions(error);
    }
  }

  private handleDBExceptions(error: unknown) {
    if (error instanceof HttpException) throw error;
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error as any).code === '23505'
    ) {
      throw new BadRequestException(
        (error as any).detail ?? 'Duplicate resource',
      );
    }
    this.logger.error(error);
    throw new InternalServerErrorException(
      'Unexpected error, check server logs',
    );
  }
}
