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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AutoProvisioningController = void 0;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
const auto_provisioning_service_1 = require("./auto-provisioning.service");
const auth_guard_1 = require("../auth/auth.guard");
class CriarTenantDto {
}
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CriarTenantDto.prototype, "nome", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CriarTenantDto.prototype, "slug", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CriarTenantDto.prototype, "dominio", void 0);
__decorate([
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], CriarTenantDto.prototype, "adminEmail", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CriarTenantDto.prototype, "adminNome", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CriarTenantDto.prototype, "adminPassword", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CriarTenantDto.prototype, "plano", void 0);
class ConfigurarPermissoesDto {
}
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ConfigurarPermissoesDto.prototype, "usuarioId", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ConfigurarPermissoesDto.prototype, "tipoUsuario", void 0);
let AutoProvisioningController = class AutoProvisioningController {
    constructor(autoProvisioningService) {
        this.autoProvisioningService = autoProvisioningService;
    }
    async criarTenant(createTenantDto) {
        try {
            const result = await this.autoProvisioningService.criarNovoTenant(createTenantDto);
            return {
                success: true,
                message: 'Tenant criado com sucesso',
                data: result,
            };
        }
        catch (error) {
            return {
                success: false,
                message: 'Erro ao criar tenant',
                error: error.message,
            };
        }
    }
    async criarDemo() {
        const demoConfig = {
            nome: 'Município Demo',
            slug: 'demo',
            dominio: 'demo.localhost',
            adminEmail: 'admin@demo.com',
            adminNome: 'Administrador Demo',
            adminPassword: 'demo123',
            plano: 'demo',
        };
        try {
            const result = await this.autoProvisioningService.criarNovoTenant(demoConfig);
            return {
                success: true,
                message: 'Tenant demo criado com sucesso',
                credentials: {
                    email: demoConfig.adminEmail,
                    password: demoConfig.adminPassword,
                },
                data: result,
            };
        }
        catch (error) {
            return {
                success: false,
                message: 'Erro ao criar tenant demo',
                error: error.message,
            };
        }
    }
    async configurarPermissoes(tenantSlug, configDto) {
        await this.autoProvisioningService.configurarPermissoesUsuario(tenantSlug, configDto.usuarioId, configDto.tipoUsuario);
        return { message: 'Permissões configuradas com sucesso' };
    }
    async webhookNovoUsuario(tenantSlug, userData) {
        await this.autoProvisioningService.onNovoUsuarioCriado(tenantSlug, userData.usuarioId, userData.tipoUsuario);
        return { message: 'Usuário configurado automaticamente' };
    }
    async webhookTipoAlterado(tenantSlug, userData) {
        await this.autoProvisioningService.onTipoUsuarioAlterado(tenantSlug, userData.usuarioId, userData.novoTipo);
        return { message: 'Permissões atualizadas automaticamente' };
    }
    async listarTenants() {
        try {
            const tenants = await this.autoProvisioningService.listarTenants();
            return {
                success: true,
                data: tenants,
            };
        }
        catch (error) {
            return {
                success: false,
                message: 'Erro ao listar tenants',
                error: error.message,
            };
        }
    }
    async verificarStatus(slug) {
        try {
            const status = await this.autoProvisioningService.verificarStatusTenant(slug);
            return {
                success: true,
                data: status,
            };
        }
        catch (error) {
            return {
                success: false,
                message: 'Erro ao verificar status do tenant',
                error: error.message,
            };
        }
    }
};
exports.AutoProvisioningController = AutoProvisioningController;
__decorate([
    (0, common_1.Post)('criar-tenant'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CriarTenantDto]),
    __metadata("design:returntype", Promise)
], AutoProvisioningController.prototype, "criarTenant", null);
__decorate([
    (0, common_1.Post)('criar-demo'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AutoProvisioningController.prototype, "criarDemo", null);
__decorate([
    (0, common_1.Post)('configurar-permissoes/:tenantSlug'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Param)('tenantSlug')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, ConfigurarPermissoesDto]),
    __metadata("design:returntype", Promise)
], AutoProvisioningController.prototype, "configurarPermissoes", null);
__decorate([
    (0, common_1.Post)('webhook/novo-usuario/:tenantSlug'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Param)('tenantSlug')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AutoProvisioningController.prototype, "webhookNovoUsuario", null);
__decorate([
    (0, common_1.Post)('webhook/tipo-alterado/:tenantSlug'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Param)('tenantSlug')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AutoProvisioningController.prototype, "webhookTipoAlterado", null);
__decorate([
    (0, common_1.Get)('tenants'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AutoProvisioningController.prototype, "listarTenants", null);
__decorate([
    (0, common_1.Get)('status/:slug'),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AutoProvisioningController.prototype, "verificarStatus", null);
exports.AutoProvisioningController = AutoProvisioningController = __decorate([
    (0, common_1.Controller)('auto-provisioning'),
    __metadata("design:paramtypes", [auto_provisioning_service_1.AutoProvisioningService])
], AutoProvisioningController);
//# sourceMappingURL=auto-provisioning.controller.js.map