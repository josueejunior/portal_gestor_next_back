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
var TenantMiddleware_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantMiddleware = void 0;
const common_1 = require("@nestjs/common");
const tenant_detector_service_1 = require("./tenant-detector.service");
let TenantMiddleware = TenantMiddleware_1 = class TenantMiddleware {
    constructor(tenantDetector) {
        this.tenantDetector = tenantDetector;
        this.logger = new common_1.Logger(TenantMiddleware_1.name);
    }
    async use(req, res, next) {
        try {
            const tenant = await this.tenantDetector.detectTenant(req);
            req.tenant = tenant;
            if (tenant.found) {
                this.logger.debug(`Requisição para tenant: ${tenant.slug} (${tenant.nome})`);
            }
            else {
                this.logger.debug('Requisição sem tenant detectado');
            }
            if (tenant.found) {
                res.setHeader('X-Tenant-Slug', tenant.slug);
                res.setHeader('X-Tenant-Name', tenant.nome);
            }
            next();
        }
        catch (error) {
            this.logger.error('Erro no middleware de tenant:', error);
            req.tenant = {
                id: '',
                slug: '',
                nome: '',
                found: false,
            };
            next();
        }
    }
};
exports.TenantMiddleware = TenantMiddleware;
exports.TenantMiddleware = TenantMiddleware = TenantMiddleware_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [tenant_detector_service_1.TenantDetectorService])
], TenantMiddleware);
//# sourceMappingURL=tenant.middleware.js.map