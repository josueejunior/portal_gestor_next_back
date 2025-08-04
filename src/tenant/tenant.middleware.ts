import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { TenantDetectorService, TenantInfo } from './tenant-detector.service';

// Estende o Request para incluir dados do tenant
declare global {
  namespace Express {
    interface Request {
      tenant?: TenantInfo;
    }
  }
}

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  private readonly logger = new Logger(TenantMiddleware.name);

  constructor(private tenantDetector: TenantDetectorService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    try {
      // Detecta o tenant baseado na requisição
      const tenant = await this.tenantDetector.detectTenant(req);
      
      // Adiciona dados do tenant ao request
      req.tenant = tenant;

      // Log para debug
      if (tenant.found) {
        this.logger.debug(`Requisição para tenant: ${tenant.slug} (${tenant.nome})`);
      } else {
        this.logger.debug('Requisição sem tenant detectado');
      }

      // Adiciona headers de resposta para identificação
      if (tenant.found) {
        res.setHeader('X-Tenant-Slug', tenant.slug);
        res.setHeader('X-Tenant-Name', tenant.nome);
      }

      next();
    } catch (error) {
      this.logger.error('Erro no middleware de tenant:', error);
      
      // Em caso de erro, continua sem tenant
      req.tenant = {
        id: '',
        slug: '',
        nome: '',
        found: false,
      };
      
      next();
    }
  }
}
