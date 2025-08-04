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
exports.ModulosController = void 0;
const common_1 = require("@nestjs/common");
const auth_guard_1 = require("../auth/auth.guard");
const tenant_guard_1 = require("../tenant/tenant.guard");
const modulos_service_1 = require("./modulos.service");
let ModulosController = class ModulosController {
    constructor(modulosService) {
        this.modulosService = modulosService;
    }
    async getMeusModulos(req) {
        const usuarioId = req.user.sub;
        const tenantSlug = req.tenant.slug;
        return this.modulosService.getModulosUsuario(usuarioId, tenantSlug);
    }
    async verificarPermissao(req, moduloSlug, acao) {
        const usuarioId = req.user.sub;
        const tenantSlug = req.tenant.slug;
        const temPermissao = await this.modulosService.verificarPermissao(usuarioId, tenantSlug, moduloSlug, acao);
        return { temPermissao };
    }
};
exports.ModulosController = ModulosController;
__decorate([
    (0, common_1.Get)('meus-modulos'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ModulosController.prototype, "getMeusModulos", null);
__decorate([
    (0, common_1.Get)('verificar-permissao/:moduloSlug/:acao'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('moduloSlug')),
    __param(2, (0, common_1.Param)('acao')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], ModulosController.prototype, "verificarPermissao", null);
exports.ModulosController = ModulosController = __decorate([
    (0, common_1.Controller)('modulos'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard, tenant_guard_1.TenantGuard),
    __metadata("design:paramtypes", [modulos_service_1.ModulosService])
], ModulosController);
//# sourceMappingURL=modulos.controller.js.map