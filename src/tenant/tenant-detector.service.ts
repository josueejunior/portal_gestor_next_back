import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TenantConnectionService } from './tenant-connection.service';

export interface TenantInfo {
  id: string;
  slug: string;
  nome: string;
  dominio?: string;
  found: boolean;
}

@Injectable()
export class TenantDetectorService {
  private readonly logger = new Logger(TenantDetectorService.name);

  constructor(
    private tenantConnection: TenantConnectionService,
    private configService: ConfigService,
  ) {}

  /**
   * Detecta o tenant baseado no request
   * Prioridade: subdomínio > header > query param > path param
   */
  async detectTenant(request: any): Promise<TenantInfo> {
    let tenantSlug: string | null = null;

    // 1. Tenta detectar por subdomínio
    tenantSlug = this.detectBySubdomain(request);

    // 2. Se não encontrou, tenta por header customizado
    if (!tenantSlug) {
      tenantSlug = this.detectByHeader(request);
    }

    // 3. Se não encontrou, tenta por query parameter
    if (!tenantSlug) {
      tenantSlug = this.detectByQueryParam(request);
    }

    // 4. Se não encontrou, tenta por path parameter
    if (!tenantSlug) {
      tenantSlug = this.detectByPathParam(request);
    }

    // Se não detectou nenhum tenant
    if (!tenantSlug) {
      this.logger.warn('Nenhum tenant detectado na requisição');
      return {
        id: '',
        slug: '',
        nome: '',
        found: false,
      };
    }

    // Busca dados do tenant no banco master
    try {
      const masterPrisma = this.tenantConnection.getMasterConnection();
      const tenant = await masterPrisma.tenant.findUnique({
        where: { 
          slug: tenantSlug,
          status: 'ATIVO',
        },
        select: {
          id: true,
          slug: true,
          nome: true,
          dominio: true,
        },
      });

      if (!tenant) {
        this.logger.warn(`Tenant '${tenantSlug}' não encontrado ou inativo`);
        return {
          id: '',
          slug: tenantSlug,
          nome: '',
          found: false,
        };
      }

      this.logger.log(`Tenant detectado: ${tenant.slug} (${tenant.nome})`);
      return {
        ...tenant,
        found: true,
      };

    } catch (error) {
      this.logger.error(`Erro ao buscar tenant '${tenantSlug}':`, error);
      return {
        id: '',
        slug: tenantSlug,
        nome: '',
        found: false,
      };
    }
  }

  /**
   * Detecta tenant por subdomínio
   * Exemplo: camara-x.portalgestor.com -> camara-x
   */
  private detectBySubdomain(request: any): string | null {
    const host = request.headers.host || request.headers['x-forwarded-host'];
    
    if (!host) {
      return null;
    }

    const baseDomain = this.configService.get<string>('BASE_DOMAIN', 'localhost:3000');
    
    // Remove o domínio base para pegar só o subdomínio
    if (host.includes('.') && host !== baseDomain) {
      const subdomain = host.split('.')[0];
      
      // Ignora subdomínios especiais
      const ignoredSubdomains = ['www', 'api', 'admin', 'master'];
      if (!ignoredSubdomains.includes(subdomain)) {
        this.logger.debug(`Tenant detectado por subdomínio: ${subdomain}`);
        return subdomain;
      }
    }

    return null;
  }

  /**
   * Detecta tenant por header HTTP customizado
   * Header: X-Tenant-Slug: camara-x
   */
  private detectByHeader(request: any): string | null {
    const tenantSlug = request.headers['x-tenant-slug'] || request.headers['X-Tenant-Slug'];
    
    if (tenantSlug) {
      this.logger.debug(`Tenant detectado por header: ${tenantSlug}`);
      return tenantSlug;
    }

    return null;
  }

  /**
   * Detecta tenant por query parameter
   * URL: /api/noticias?tenant=camara-x
   */
  private detectByQueryParam(request: any): string | null {
    const tenantSlug = request.query?.tenant;
    
    if (tenantSlug) {
      this.logger.debug(`Tenant detectado por query param: ${tenantSlug}`);
      return tenantSlug;
    }

    return null;
  }

  /**
   * Detecta tenant por path parameter
   * URL: /api/tenant/camara-x/noticias
   */
  private detectByPathParam(request: any): string | null {
    const url = request.url || request.path;
    
    if (!url) {
      return null;
    }

    // Padrão: /api/tenant/{slug}/...
    const tenantPathMatch = url.match(/\/api\/tenant\/([^\/]+)/);
    if (tenantPathMatch) {
      const tenantSlug = tenantPathMatch[1];
      this.logger.debug(`Tenant detectado por path param: ${tenantSlug}`);
      return tenantSlug;
    }

    return null;
  }

  /**
   * Valida se um slug de tenant é válido
   */
  isValidTenantSlug(slug: string): boolean {
    // Regex para slug válido: letras, números, hífen
    const slugRegex = /^[a-z0-9-]+$/;
    return slugRegex.test(slug) && slug.length >= 3 && slug.length <= 50;
  }

  /**
   * Lista todos os domínios/subdomínios configurados
   */
  async getAllTenantDomains(): Promise<string[]> {
    const masterPrisma = this.tenantConnection.getMasterConnection();
    
    const tenants = await masterPrisma.tenant.findMany({
      where: { status: 'ATIVO' },
      select: {
        slug: true,
        dominio: true,
      },
    });

    const baseDomain = this.configService.get<string>('BASE_DOMAIN', 'localhost:3000');
    const domains: string[] = [];

    tenants.forEach(tenant => {
      // Domínio personalizado
      if (tenant.dominio) {
        domains.push(tenant.dominio);
      }
      
      // Subdomínio padrão
      domains.push(`${tenant.slug}.${baseDomain}`);
    });

    return domains;
  }
}
