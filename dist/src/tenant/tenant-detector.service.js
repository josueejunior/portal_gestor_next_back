"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var TenantDetectorService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantDetectorService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const tenant_connection_service_1 = require("./tenant-connection.service");
let TenantDetectorService = TenantDetectorService_1 = class TenantDetectorService {
    constructor(tenantConnection, configService) {
        this.tenantConnection = tenantConnection;
        this.configService = configService;
        this.logger = new common_1.Logger(TenantDetectorService_1.name);
    }
    async detectTenant(request) {
        let tenantSlug = null;
        tenantSlug = this.detectBySubdomain(request);
        if (!tenantSlug) {
            tenantSlug = this.detectByHeader(request);
        }
        if (!tenantSlug) {
            tenantSlug = this.detectByQueryParam(request);
        }
        if (!tenantSlug) {
            tenantSlug = this.detectByPathParam(request);
        }
        if (!tenantSlug) {
            this.logger.warn('Nenhum tenant detectado na requisição');
            return {
                id: '',
                slug: '',
                nome: '',
                found: false,
            };
        }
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
        }
        catch (error) {
            this.logger.error(`Erro ao buscar tenant '${tenantSlug}':`, error);
            return {
                id: '',
                slug: tenantSlug,
                nome: '',
                found: false,
            };
        }
    }
    detectBySubdomain(request) {
        const host = request.headers.host || request.headers['x-forwarded-host'];
        if (!host) {
            return null;
        }
        const baseDomain = this.configService.get('BASE_DOMAIN', 'localhost:3000');
        if (host.includes('.') && host !== baseDomain) {
            const subdomain = host.split('.')[0];
            const ignoredSubdomains = ['www', 'api', 'admin', 'master'];
            if (!ignoredSubdomains.includes(subdomain)) {
                this.logger.debug(`Tenant detectado por subdomínio: ${subdomain}`);
                return subdomain;
            }
        }
        return null;
    }
    detectByHeader(request) {
        const tenantSlug = request.headers['x-tenant-slug'] || request.headers['X-Tenant-Slug'];
        if (tenantSlug) {
            this.logger.debug(`Tenant detectado por header: ${tenantSlug}`);
            return tenantSlug;
        }
        return null;
    }
    detectByQueryParam(request) {
        const tenantSlug = request.query?.tenant;
        if (tenantSlug) {
            this.logger.debug(`Tenant detectado por query param: ${tenantSlug}`);
            return tenantSlug;
        }
        return null;
    }
    detectByPathParam(request) {
        const url = request.url || request.path;
        if (!url) {
            return null;
        }
        const tenantPathMatch = url.match(/\/api\/tenant\/([^\/]+)/);
        if (tenantPathMatch) {
            const tenantSlug = tenantPathMatch[1];
            this.logger.debug(`Tenant detectado por path param: ${tenantSlug}`);
            return tenantSlug;
        }
        return null;
    }
    isValidTenantSlug(slug) {
        const slugRegex = /^[a-z0-9-]+$/;
        return slugRegex.test(slug) && slug.length >= 3 && slug.length <= 50;
    }
    async getAllTenantDomains() {
        const masterPrisma = this.tenantConnection.getMasterConnection();
        const tenants = await masterPrisma.tenant.findMany({
            where: { status: 'ATIVO' },
            select: {
                slug: true,
                dominio: true,
            },
        });
        const baseDomain = this.configService.get('BASE_DOMAIN', 'localhost:3000');
        const domains = [];
        tenants.forEach(tenant => {
            if (tenant.dominio) {
                domains.push(tenant.dominio);
            }
            domains.push(`${tenant.slug}.${baseDomain}`);
        });
        return domains;
    }
};
exports.TenantDetectorService = TenantDetectorService;
exports.TenantDetectorService = TenantDetectorService = TenantDetectorService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [tenant_connection_service_1.TenantConnectionService,
        config_1.ConfigService])
], TenantDetectorService);
//# sourceMappingURL=tenant-detector.service.js.map