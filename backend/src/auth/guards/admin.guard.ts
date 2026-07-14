import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { UsuariosService } from '../../usuarios/usuarios.service';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly usuariosService: UsuariosService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user || !user.id) {
      throw new ForbiddenException('No autenticado');
    }
    const usuario = await this.usuariosService.findOne(user.id);
    if (!usuario || !usuario.rol || usuario.rol.rol_user !== 'Administrador') {
      throw new ForbiddenException(
        'Solo los administradores pueden realizar esta acción',
      );
    }
    return true;
  }
}
