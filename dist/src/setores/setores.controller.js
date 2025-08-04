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
exports.SetoresController = void 0;
const common_1 = require("@nestjs/common");
const setores_service_1 = require("./setores.service");
const setor_dto_1 = require("./dto/setor.dto");
const auth_guard_1 = require("../auth/auth.guard");
const tenant_guard_1 = require("../tenant/tenant.guard");
let SetoresController = class SetoresController {
    constructor(setoresService) {
        this.setoresService = setoresService;
    }
    async findAll(page = '1', limit = '10', search, ativo) {
        const pageNumber = parseInt(page, 10);
        const limitNumber = parseInt(limit, 10);
        const isActive = ativo === 'true' ? true : ativo === 'false' ? false : undefined;
        return this.setoresService.findAll({
            page: pageNumber,
            limit: limitNumber,
            search,
            ativo: isActive,
        });
    }
    async findOne(id) {
        return this.setoresService.findOne(id);
    }
    async create(createSetorDto) {
        return this.setoresService.create(createSetorDto);
    }
    async update(id, updateSetorDto) {
        return this.setoresService.update(id, updateSetorDto);
    }
    async remove(id) {
        return this.setoresService.remove(id);
    }
    async toggleStatus(id) {
        return this.setoresService.toggleStatus(id);
    }
};
exports.SetoresController = SetoresController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('search')),
    __param(3, (0, common_1.Query)('ativo')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", Promise)
], SetoresController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SetoresController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [setor_dto_1.CreateSetorDto]),
    __metadata("design:returntype", Promise)
], SetoresController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, setor_dto_1.UpdateSetorDto]),
    __metadata("design:returntype", Promise)
], SetoresController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SetoresController.prototype, "remove", null);
__decorate([
    (0, common_1.Put)(':id/toggle-status'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SetoresController.prototype, "toggleStatus", null);
exports.SetoresController = SetoresController = __decorate([
    (0, common_1.Controller)('setores'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard, tenant_guard_1.TenantGuard),
    __metadata("design:paramtypes", [setores_service_1.SetoresService])
], SetoresController);
//# sourceMappingURL=setores.controller.js.map