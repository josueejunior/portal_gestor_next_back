import { Injectable, CanActivate, ExecutionContext, ForbiddenException, Logger, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { AuthService } from './auth.service';

// Decorator para definir roles necessárias
export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);

// Decorator para definir permissões necessárias
export const PERMISSIONS_KEY = 'permissions';
export const RequirePermission = (action: string, resource: string) => 
  SetMetadata(PERMISSIONS_KEY, { action, resource });

@Injectable()
export class RolesGuard implements CanActivate {
  private readonly logger = new Logger(RolesGuard.name);

  constructor(
    private reflector: Reflector,
    private authService: AuthService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Usuário não autenticado');
    }

    // Verifica roles necessárias
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (requiredRoles) {
      const hasRole = requiredRoles.some(role => user.tipo === role);
      if (!hasRole) {
        this.logger.warn(`Acesso negado: usuário ${user.email} não tem role necessária. Necessário: ${requiredRoles.join(', ')}, Atual: ${user.tipo}`);
        throw new ForbiddenException('Você não tem permissão para acessar este recurso');
      }
    }

    // Verifica permissões específicas
    const requiredPermission = this.reflector.getAllAndOverride<{action: string, resource: string}>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (requiredPermission) {
      const hasPermission = this.authService.hasPermission(
        user.tipo,
        requiredPermission.action,
        requiredPermission.resource,
      );

      if (!hasPermission) {
        this.logger.warn(`Acesso negado: usuário ${user.email} não tem permissão para ${requiredPermission.action} em ${requiredPermission.resource}`);
        throw new ForbiddenException('Você não tem permissão para realizar esta ação');
      }
    }

    // Validações específicas por tipo de usuário
    if (user.tipo !== 'ADMIN_MASTER' && !user.tenant) {
      throw new ForbiddenException('Usuário deve estar associado a um tenant');
    }

    // Se chegou até aqui, tem permissão
    return true;
  }
}
