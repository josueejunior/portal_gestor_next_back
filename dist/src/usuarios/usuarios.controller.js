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
exports.UsuariosController = void 0;
const common_1 = require("@nestjs/common");
const usuarios_service_1 = require("./usuarios.service");
const auth_guard_1 = require("../auth/auth.guard");
const roles_guard_1 = require("../auth/roles.guard");
const tenant_guard_1 = require("../tenant/tenant.guard");
let UsuariosController = class UsuariosController {
    constructor(usuariosService) {
        this.usuariosService = usuariosService;
    }
    async findAll(req, page = 1, limit = 10, search, tipo, ativo) {
        const tenantSlug = req.tenant.slug;
        const ativoBoolean = ativo === 'true' ? true : ativo === 'false' ? false : undefined;
        return this.usuariosService.findAll(tenantSlug, page, limit, search, tipo, ativoBoolean);
    }
    async findOne(req, id) {
        const tenantSlug = req.tenant.slug;
        return this.usuariosService.findOne(tenantSlug, id);
    }
    async create(req, createDto) {
        const tenantSlug = req.tenant.slug;
        const currentUserId = req.user.sub;
        const currentUserType = req.user.tipo;
        return this.usuariosService.create(tenantSlug, createDto, currentUserId, currentUserType);
    }
    async update(req, id, updateDto) {
        const tenantSlug = req.tenant.slug;
        const currentUserId = req.user.sub;
        const currentUserType = req.user.tipo;
        return this.usuariosService.update(tenantSlug, id, updateDto, currentUserId, currentUserType);
    }
    async remove(req, id) {
        const tenantSlug = req.tenant.slug;
        const currentUserId = req.user.sub;
        const currentUserType = req.user.tipo;
        return this.usuariosService.remove(tenantSlug, id, currentUserId, currentUserType);
    }
    async resetPassword(req, id) {
        const tenantSlug = req.tenant.slug;
        const currentUserId = req.user.sub;
        const currentUserType = req.user.tipo;
        return this.usuariosService.resetPassword(tenantSlug, id, currentUserId, currentUserType);
    }
    async getSetores(req) {
        const tenantSlug = req.tenant.slug;
        return this.usuariosService.getSetores(tenantSlug);
    }
    async getVereadores(req) {
        const tenantSlug = req.tenant.slug;
        return this.usuariosService.getVereadores(tenantSlug);
    }
};
exports.UsuariosController = UsuariosController;
__decorate([
    (0, common_1.Get)(),
    (0, roles_guard_1.Roles)('ADMIN_CLIENTE', 'SETOR'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('page', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Query)('limit', common_1.ParseIntPipe)),
    __param(3, (0, common_1.Query)('search')),
    __param(4, (0, common_1.Query)('tipo')),
    __param(5, (0, common_1.Query)('ativo')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, Number, String, String, String]),
    __metadata("design:returntype", Promise)
], UsuariosController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, roles_guard_1.Roles)('ADMIN_CLIENTE', 'SETOR', 'VEREADOR'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], UsuariosController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    (0, roles_guard_1.Roles)('ADMIN_CLIENTE'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], UsuariosController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, roles_guard_1.Roles)('ADMIN_CLIENTE', 'SETOR', 'VEREADOR'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], UsuariosController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, roles_guard_1.Roles)('ADMIN_CLIENTE'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], UsuariosController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)(':id/reset-password'),
    (0, roles_guard_1.Roles)('ADMIN_CLIENTE', 'SETOR', 'VEREADOR'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], UsuariosController.prototype, "resetPassword", null);
__decorate([
    (0, common_1.Get)('options/setores'),
    (0, roles_guard_1.Roles)('ADMIN_CLIENTE', 'SETOR'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UsuariosController.prototype, "getSetores", null);
__decorate([
    (0, common_1.Get)('options/vereadores'),
    (0, roles_guard_1.Roles)('ADMIN_CLIENTE', 'SETOR'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UsuariosController.prototype, "getVereadores", null);
exports.UsuariosController = UsuariosController = __decorate([
    (0, common_1.Controller)('usuarios'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard, roles_guard_1.RolesGuard, tenant_guard_1.TenantGuard),
    (0, tenant_guard_1.RequireTenant)(),
    __metadata("design:paramtypes", [usuarios_service_1.UsuariosService])
], UsuariosController);
//# sourceMappingURL=usuarios.controller.js.map