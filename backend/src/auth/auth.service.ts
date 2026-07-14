import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsuariosService } from '../usuarios/usuarios.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  private readonly logger = new Logger('AuthService');

  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(username: string, password: string): Promise<any> {
    const usuario = await this.usuariosService.findByUsername(username);
    if (!usuario) {
      return null;
    }
    if (!usuario.is_active) {
      throw new UnauthorizedException(
        'Cuenta desactivada. Contacte al administrador.',
      );
    }
    if (usuario.intentos >= usuario.maximo_intentos) {
      throw new UnauthorizedException(
        'Cuenta bloqueada por demasiados intentos fallidos.',
      );
    }
    const passwordValid = await bcrypt.compare(password, usuario.password);
    if (!passwordValid) {
      await this.usuariosService.incrementIntentos(usuario.id);
      const intentosRestantes =
        usuario.maximo_intentos - (usuario.intentos + 1);
      throw new UnauthorizedException(
        `Credenciales inválidas. Intentos restantes: ${Math.max(0, intentosRestantes)}`,
      );
    }
    await this.usuariosService.resetIntentos(usuario.id);
    await this.usuariosService.updateLastLogin(usuario.id);
    const { password: _, ...result } = usuario as any;
    return result;
  }

  async login(user: any) {
    const payload = {
      sub: user.id,
      username: user.username,
      email: user.email,
      id_rol: user.rol?.id_rol,
    };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        nombre: user.nombre,
        apellido: user.apellido,
        email: user.email,
        username: user.username,
        rol: user.rol,
      },
    };
  }

  async register(dto: {
    nombre: string;
    apellido: string;
    email: string;
    password: string;
    username: string;
    phone_number?: string;
  }) {
    try {
      await this.usuariosService.create(dto);
      const fullUser = await this.usuariosService.findByUsername(dto.username);
      return this.login(fullUser);
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      this.logger.error('Error al registrar usuario', error);
      throw new InternalServerErrorException('Error al registrar usuario');
    }
  }
}
