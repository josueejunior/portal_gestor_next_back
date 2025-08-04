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
exports.NoticiasController = void 0;
const common_1 = require("@nestjs/common");
const noticias_service_1 = require("./noticias.service");
const noticia_dto_1 = require("./dto/noticia.dto");
const auth_guard_1 = require("../auth/auth.guard");
const tenant_guard_1 = require("../tenant/tenant.guard");
let NoticiasController = class NoticiasController {
    constructor(noticiasService) {
        this.noticiasService = noticiasService;
    }
    async findAll(page, limit, search, autor, publicada, destaque, tags, data_inicio, data_fim) {
        const filters = {
            page,
            limit,
            search,
            autor,
            publicada,
            destaque,
            tags,
            data_inicio,
            data_fim,
        };
        return this.noticiasService.findAll(filters);
    }
    async getStats() {
        return this.noticiasService.getStats();
    }
    async findBySlug(slug) {
        return this.noticiasService.findBySlug(slug);
    }
    async findOne(id) {
        return this.noticiasService.findOne(id);
    }
    async create(createNoticiaDto) {
        return this.noticiasService.create(createNoticiaDto);
    }
    async generateSlug(titulo) {
        const slug = await this.noticiasService.generateSlug(titulo);
        return { slug };
    }
    async update(id, updateNoticiaDto) {
        return this.noticiasService.update(id, updateNoticiaDto);
    }
    async togglePublished(id) {
        return this.noticiasService.togglePublished(id);
    }
    async toggleDestaque(id) {
        return this.noticiasService.toggleDestaque(id);
    }
    async remove(id) {
        return this.noticiasService.remove(id);
    }
};
exports.NoticiasController = NoticiasController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('page', new common_1.DefaultValuePipe(1), common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('limit', new common_1.DefaultValuePipe(10), common_1.ParseIntPipe)),
    __param(2, (0, common_1.Query)('search')),
    __param(3, (0, common_1.Query)('autor')),
    __param(4, (0, common_1.Query)('publicada')),
    __param(5, (0, common_1.Query)('destaque')),
    __param(6, (0, common_1.Query)('tags')),
    __param(7, (0, common_1.Query)('data_inicio')),
    __param(8, (0, common_1.Query)('data_fim')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String, String, Boolean, Boolean, String, String, String]),
    __metadata("design:returntype", Promise)
], NoticiasController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('stats'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], NoticiasController.prototype, "getStats", null);
__decorate([
    (0, common_1.Get)('slug/:slug'),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], NoticiasController.prototype, "findBySlug", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], NoticiasController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [noticia_dto_1.CreateNoticiaDto]),
    __metadata("design:returntype", Promise)
], NoticiasController.prototype, "create", null);
__decorate([
    (0, common_1.Post)('generate-slug'),
    __param(0, (0, common_1.Body)('titulo')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], NoticiasController.prototype, "generateSlug", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, noticia_dto_1.UpdateNoticiaDto]),
    __metadata("design:returntype", Promise)
], NoticiasController.prototype, "update", null);
__decorate([
    (0, common_1.Patch)(':id/toggle-published'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], NoticiasController.prototype, "togglePublished", null);
__decorate([
    (0, common_1.Patch)(':id/toggle-destaque'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], NoticiasController.prototype, "toggleDestaque", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], NoticiasController.prototype, "remove", null);
exports.NoticiasController = NoticiasController = __decorate([
    (0, common_1.Controller)('noticias'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard, tenant_guard_1.TenantGuard),
    __metadata("design:paramtypes", [noticias_service_1.NoticiasService])
], NoticiasController);
//# sourceMappingURL=noticias.controller.js.map