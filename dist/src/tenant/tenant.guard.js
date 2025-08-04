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
var TenantGuard_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantGuard = exports.RequireTenant = exports.REQUIRE_TENANT_KEY = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
exports.REQUIRE_TENANT_KEY = 'requireTenant';
const RequireTenant = () => (0, common_1.SetMetadata)(exports.REQUIRE_TENANT_KEY, true);
exports.RequireTenant = RequireTenant;
let TenantGuard = TenantGuard_1 = class TenantGuard {
    constructor(reflector) {
        this.reflector = reflector;
        this.logger = new common_1.Logger(TenantGuard_1.name);
    }
    canActivate(context) {
        const requireTenant = this.reflector.getAllAndOverride(exports.REQUIRE_TENANT_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (!requireTenant) {
            return true;
        }
        const request = context.switchToHttp().getRequest();
        const tenant = request.tenant;
        if (!tenant || !tenant.found) {
            this.logger.warn('Tentativa de acesso a rota protegida sem tenant válido');
            throw new common_1.ForbiddenException('Tenant não encontrado ou inválido');
        }
        this.logger.debug(`Acesso autorizado para tenant: ${tenant.slug}`);
        return true;
    }
};
exports.TenantGuard = TenantGuard;
exports.TenantGuard = TenantGuard = TenantGuard_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector])
], TenantGuard);
//# sourceMappingURL=tenant.guard.js.map