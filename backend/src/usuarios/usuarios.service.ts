import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from './entities/usuario.entity';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcryptjs';
import { PaginationHelper } from '../common/pagination/pagination.helper';
import { PaginatedResult } from '../common/pagination/pagination.interface';

@Injectable()
export class UsuariosService {
  private readonly logger = new Logger('UsuariosService');

  constructor(
    @InjectRepository(Usuario)
    private readonly usuariosRepo: Repository<Usuario>,
  ) {}

  async create(dto: CreateUsuarioDto): Promise<Usuario> {
    try {
      const hashedPassword = await bcrypt.hash(dto.password, 10);
      const usuario = this.usuariosRepo.create({
        ...dto,
        password: hashedPassword,
      });
      const saved = await this.usuariosRepo.save(usuario);
      const { password, ...result } = saved as any;
      return result;
    } catch (error: any) {
      if (error.code === '23505') {
        const detail = error.detail || '';
        if (detail.includes('email')) {
          throw new ConflictException('El email ya está registrado');
        }
        if (detail.includes('username')) {
          throw new ConflictException('El username ya existe');
        }
        throw new ConflictException('Registro duplicado');
      }
      this.logger.error('Error al crear usuario', error);
      throw new InternalServerErrorException('Error al crear usuario');
    }
  }

  async findAll(): Promise<Usuario[]> {
    const usuarios = await this.usuariosRepo
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.rol', 'rol')
      .orderBy('usuario.created_at', 'DESC')
      .getMany();
    return usuarios.map(({ password, ...rest }) => rest as any);
  }

  async findPaginated(query: {
    page?: number;
    limit?: number;
  }): Promise<PaginatedResult<Omit<Usuario, 'password'>>> {
    const qb = this.usuariosRepo
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.rol', 'rol')
      .orderBy('usuario.created_at', 'DESC');

    const result = await PaginationHelper.paginate(qb, query);
    return {
      ...result,
      data: result.data.map(({ password, ...rest }) => rest as any),
    };
  }

  async findOne(id: string): Promise<Usuario> {
    const usuario = await this.usuariosRepo
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.rol', 'rol')
      .where('usuario.id = :id', { id })
      .getOne();
    if (!usuario) {
      throw new NotFoundException(`Usuario con id ${id} no encontrado`);
    }
    const { password, ...result } = usuario as any;
    return result;
  }

  async findByUsername(username: string): Promise<Usuario | null> {
    return this.usuariosRepo
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.rol', 'rol')
      .where('usuario.username = :username', { username })
      .getOne();
  }

  async findByEmail(email: string): Promise<Usuario | null> {
    return this.usuariosRepo
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.rol', 'rol')
      .where('usuario.email = :email', { email })
      .getOne();
  }

  async update(id: string, dto: UpdateUsuarioDto): Promise<Usuario> {
    const usuario = await this.usuariosRepo.findOne({ where: { id } });
    if (!usuario) {
      throw new NotFoundException(`Usuario con id ${id} no encontrado`);
    }
    try {
      if (dto.password) {
        dto.password = await bcrypt.hash(dto.password, 10);
      }
      const { id_rol, ...rest } = dto;
      const updateData: any = { ...rest };
      if (id_rol !== undefined) {
        updateData.rol = id_rol ? { id_rol } : null;
      }
      if (updateData.phone_number === null) {
        updateData.phone_number = null;
      }
      await this.usuariosRepo.update(id, updateData);
      return this.findOne(id);
    } catch (error: any) {
      if (error.code === '23505') {
        const detail = error.detail || '';
        if (detail.includes('email')) {
          throw new ConflictException('El email ya está registrado');
        }
        if (detail.includes('username')) {
          throw new ConflictException('El username ya existe');
        }
        throw new ConflictException('Registro duplicado');
      }
      this.logger.error('Error al actualizar usuario', error);
      throw new InternalServerErrorException('Error al actualizar usuario');
    }
  }

  async remove(id: string): Promise<void> {
    const usuario = await this.usuariosRepo.findOne({ where: { id } });
    if (!usuario) {
      throw new NotFoundException(`Usuario con id ${id} no encontrado`);
    }
    await this.usuariosRepo.delete(id);
  }

  async generateResetToken(
    id: string,
    horasExpiracion: number,
  ): Promise<{ reset_token: string; expira_en: string }> {
    const usuario = await this.usuariosRepo.findOne({ where: { id } });
    if (!usuario) {
      throw new NotFoundException(`Usuario con id ${id} no encontrado`);
    }
    const resetToken = uuidv4();
    const expires = new Date();
    expires.setHours(expires.getHours() + horasExpiracion);
    await this.usuariosRepo.update(id, {
      reset_token: resetToken,
      reset_token_expires: expires,
    });
    return {
      reset_token: resetToken,
      expira_en: `${horasExpiracion} horas`,
    };
  }

  async resetPassword(resetToken: string, newPassword: string): Promise<void> {
    const usuario = await this.usuariosRepo.findOne({
      where: { reset_token: resetToken },
    });
    if (!usuario) {
      throw new NotFoundException('Token de recuperación inválido');
    }
    if (usuario.reset_token_expires < new Date()) {
      throw new UnauthorizedException('Token de recuperación expirado');
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.usuariosRepo.update(usuario.id, {
      password: hashedPassword,
      reset_token: null as any,
      reset_token_expires: null as any,
      intentos: 0,
    });
  }

  async incrementIntentos(id: string): Promise<void> {
    await this.usuariosRepo.increment({ id }, 'intentos', 1);
  }

  async resetIntentos(id: string): Promise<void> {
    await this.usuariosRepo.update(id, { intentos: 0 });
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.usuariosRepo.update(id, { last_login: new Date() });
  }
}
