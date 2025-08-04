import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, Logger } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { AuthService, JwtPayload } from './auth.service';

// Estende o Request para incluir dados do usuário
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

@Injectable()
export class AuthGuard implements CanActivate {
  private readonly logger = new Logger(AuthGuard.name);

  constructor(
    private authService: AuthService,
    private reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    
    // Extrai token do header Authorization
    const token = this.extractTokenFromHeader(request);
    
    if (!token) {
      throw new UnauthorizedException('Token de acesso não fornecido');
    }

    try {
      // Valida o token
      const payload = await this.authService.validateToken(token);
      
      if (!payload) {
        throw new UnauthorizedException('Token inválido ou expirado');
      }

      // Adiciona dados do usuário ao request
      request.user = payload;
      
      this.logger.debug(`Usuário autenticado: ${payload.email} (${payload.tipo})`);
      return true;

    } catch (error) {
      this.logger.warn(`Falha na autenticação: ${error.message}`);
      throw new UnauthorizedException('Token inválido');
    }
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const authorization = request.headers.authorization;
    
    if (!authorization) {
      return undefined;
    }

    const [type, token] = authorization.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
