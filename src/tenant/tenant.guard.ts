import { Injectable, CanActivate, ExecutionContext, ForbiddenException, Logger, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';

// Decorator para marcar rotas que precisam de tenant
export const REQUIRE_TENANT_KEY = 'requireTenant';
export const RequireTenant = () => SetMetadata(REQUIRE_TENANT_KEY, true);

@Injectable()
export class TenantGuard implements CanActivate {
  private readonly logger = new Logger(TenantGuard.name);

  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Verifica se a rota requer tenant
    const requireTenant = this.reflector.getAllAndOverride<boolean>(REQUIRE_TENANT_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Se não requer tenant, libera
    if (!requireTenant) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const tenant = request.tenant;

    // Verifica se tenant foi detectado
    if (!tenant || !tenant.found) {
      this.logger.warn('Tentativa de acesso a rota protegida sem tenant válido');
      throw new ForbiddenException('Tenant não encontrado ou inválido');
    }

    this.logger.debug(`Acesso autorizado para tenant: ${tenant.slug}`);
    return true;
  }
}
