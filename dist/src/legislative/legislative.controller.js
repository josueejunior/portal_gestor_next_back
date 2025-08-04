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
exports.LegislativeController = void 0;
const common_1 = require("@nestjs/common");
const legislative_service_1 = require("./legislative.service");
const auth_guard_1 = require("../auth/auth.guard");
const roles_guard_1 = require("../auth/roles.guard");
const tenant_guard_1 = require("../tenant/tenant.guard");
let LegislativeController = class LegislativeController {
    constructor(legislativeService) {
        this.legislativeService = legislativeService;
    }
    async findAllProposicoes(req, tipo, status, vereador_id, ano) {
        const tenantSlug = req.tenant.slug;
        const filters = {};
        if (tipo)
            filters.tipo = tipo;
        if (status)
            filters.status = status;
        if (vereador_id)
            filters.vereador_id = vereador_id;
        if (ano)
            filters.ano = parseInt(ano);
        return this.legislativeService.findAllProposicoes(tenantSlug, filters);
    }
    async findOneProposicao(req, id) {
        const tenantSlug = req.tenant.slug;
        return this.legislativeService.findOneProposicao(tenantSlug, id);
    }
    async createProposicao(req, createDto) {
        const tenantSlug = req.tenant.slug;
        const userId = req.user.sub;
        const userType = req.user.tipo;
        return this.legislativeService.createProposicao(tenantSlug, createDto, userId, userType);
    }
    async updateProposicao(req, id, updateDto) {
        const tenantSlug = req.tenant.slug;
        const userId = req.user.sub;
        const userType = req.user.tipo;
        return this.legislativeService.updateProposicao(tenantSlug, id, updateDto, userId, userType);
    }
    async findAllSessoes(req, tipo, status, ano, mes) {
        const tenantSlug = req.tenant.slug;
        const filters = {};
        if (tipo)
            filters.tipo = tipo;
        if (status)
            filters.status = status;
        if (ano)
            filters.ano = parseInt(ano);
        if (mes)
            filters.mes = parseInt(mes);
        return this.legislativeService.findAllSessoes(tenantSlug, filters);
    }
    async findOneSessao(req, id) {
        const tenantSlug = req.tenant.slug;
        return this.legislativeService.findOneSessao(tenantSlug, id);
    }
    async createSessao(req, createDto) {
        const tenantSlug = req.tenant.slug;
        return this.legislativeService.createSessao(tenantSlug, createDto);
    }
    async updatePresenca(req, sessaoId, vereadorId, body) {
        const tenantSlug = req.tenant.slug;
        return this.legislativeService.updatePresenca(tenantSlug, sessaoId, vereadorId, body.presente, body.justificativa);
    }
    async findAllVereadores(req, ativos) {
        const tenantSlug = req.tenant.slug;
        const apenasAtivos = ativos !== 'false';
        return this.legislativeService.findAllVereadores(tenantSlug, apenasAtivos);
    }
    async findOneVereador(req, id) {
        const tenantSlug = req.tenant.slug;
        return this.legislativeService.findOneVereador(tenantSlug, id);
    }
};
exports.LegislativeController = LegislativeController;
__decorate([
    (0, common_1.Get)('proposicoes'),
    (0, roles_guard_1.Roles)('ADMIN_CLIENTE', 'SETOR', 'VEREADOR', 'CIDADAO'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('tipo')),
    __param(2, (0, common_1.Query)('status')),
    __param(3, (0, common_1.Query)('vereador_id')),
    __param(4, (0, common_1.Query)('ano')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String]),
    __metadata("design:returntype", Promise)
], LegislativeController.prototype, "findAllProposicoes", null);
__decorate([
    (0, common_1.Get)('proposicoes/:id'),
    (0, roles_guard_1.Roles)('ADMIN_CLIENTE', 'SETOR', 'VEREADOR', 'CIDADAO'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], LegislativeController.prototype, "findOneProposicao", null);
__decorate([
    (0, common_1.Post)('proposicoes'),
    (0, roles_guard_1.Roles)('ADMIN_CLIENTE', 'VEREADOR'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], LegislativeController.prototype, "createProposicao", null);
__decorate([
    (0, common_1.Patch)('proposicoes/:id'),
    (0, roles_guard_1.Roles)('ADMIN_CLIENTE', 'VEREADOR'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], LegislativeController.prototype, "updateProposicao", null);
__decorate([
    (0, common_1.Get)('sessoes'),
    (0, roles_guard_1.Roles)('ADMIN_CLIENTE', 'SETOR', 'VEREADOR', 'CIDADAO'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('tipo')),
    __param(2, (0, common_1.Query)('status')),
    __param(3, (0, common_1.Query)('ano')),
    __param(4, (0, common_1.Query)('mes')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String]),
    __metadata("design:returntype", Promise)
], LegislativeController.prototype, "findAllSessoes", null);
__decorate([
    (0, common_1.Get)('sessoes/:id'),
    (0, roles_guard_1.Roles)('ADMIN_CLIENTE', 'SETOR', 'VEREADOR', 'CIDADAO'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], LegislativeController.prototype, "findOneSessao", null);
__decorate([
    (0, common_1.Post)('sessoes'),
    (0, roles_guard_1.Roles)('ADMIN_CLIENTE', 'SETOR'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], LegislativeController.prototype, "createSessao", null);
__decorate([
    (0, common_1.Patch)('sessoes/:sessaoId/presencas/:vereadorId'),
    (0, roles_guard_1.Roles)('ADMIN_CLIENTE', 'SETOR'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('sessaoId')),
    __param(2, (0, common_1.Param)('vereadorId')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, Object]),
    __metadata("design:returntype", Promise)
], LegislativeController.prototype, "updatePresenca", null);
__decorate([
    (0, common_1.Get)('vereadores'),
    (0, roles_guard_1.Roles)('ADMIN_CLIENTE', 'SETOR', 'VEREADOR', 'CIDADAO'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('ativos')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], LegislativeController.prototype, "findAllVereadores", null);
__decorate([
    (0, common_1.Get)('vereadores/:id'),
    (0, roles_guard_1.Roles)('ADMIN_CLIENTE', 'SETOR', 'VEREADOR', 'CIDADAO'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], LegislativeController.prototype, "findOneVereador", null);
exports.LegislativeController = LegislativeController = __decorate([
    (0, common_1.Controller)('legislative'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard, roles_guard_1.RolesGuard, tenant_guard_1.TenantGuard),
    (0, tenant_guard_1.RequireTenant)(),
    __metadata("design:paramtypes", [legislative_service_1.LegislativeService])
], LegislativeController);
//# sourceMappingURL=legislative.controller.js.map