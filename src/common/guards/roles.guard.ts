import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator.js';
import { Role } from '../enums/role.enum.js';
import { AuthUser } from '../interfaces/jwt-payload.interface.js';

/** À utiliser APRÈS JwtAuthGuard. Renvoie 403 si le rôle ne correspond pas. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) return true;

    const user: AuthUser | undefined = context
      .switchToHttp()
      .getRequest().user;
    return !!user && requiredRoles.includes(user.role);
  }
}
