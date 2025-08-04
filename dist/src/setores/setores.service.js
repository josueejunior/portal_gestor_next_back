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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SetoresService = void 0;
const common_1 = require("@nestjs/common");
const tenant_connection_service_1 = require("../tenant/tenant-connection.service");
let SetoresService = class SetoresService {
    constructor(tenantConnection) {
        this.tenantConnection = tenantConnection;
    }
    async findAll(filters) {
        const prisma = await this.tenantConnection.getTenantConnection('default');
        const { page = 1, limit = 10, search, ativo } = filters;
        const skip = (page - 1) * limit;
        const where = {};
        if (search) {
            where.OR = [
                { nome: { contains: search, mode: 'insensitive' } },
                { descricao: { contains: search, mode: 'insensitive' } },
                { responsavel: { contains: search, mode: 'insensitive' } },
            ];
        }
        if (ativo !== undefined) {
            where.ativo = ativo;
        }
        const [setores, total] = await Promise.all([
            prisma.setor.findMany({
                where,
                skip,
                take: limit,
                include: {
                    _count: {
                        select: {
                            usuarios: true,
                        },
                    },
                },
                orderBy: {
                    created_at: 'desc',
                },
            }),
            prisma.setor.count({ where }),
        ]);
        return {
            setores,
            total,
            page,
            totalPages: Math.ceil(total / limit),
        };
    }
    async findOne(id) {
        const prisma = await this.tenantConnection.getTenantConnection('default');
        const setor = await prisma.setor.findUnique({
            where: { id },
            include: {
                usuarios: {
                    select: {
                        id: true,
                        nome: true,
                        email: true,
                        ativo: true,
                    },
                },
                _count: {
                    select: {
                        usuarios: true,
                    },
                },
            },
        });
        if (!setor) {
            throw new common_1.NotFoundException('Setor não encontrado');
        }
        return setor;
    }
    async create(createSetorDto) {
        const prisma = await this.tenantConnection.getTenantConnection('default');
        const setor = await prisma.setor.create({
            data: {
                ...createSetorDto,
                created_at: new Date(),
                updated_at: new Date(),
            },
            include: {
                _count: {
                    select: {
                        usuarios: true,
                    },
                },
            },
        });
        return setor;
    }
    async update(id, updateSetorDto) {
        const existingSetor = await this.findOne(id);
        const prisma = await this.tenantConnection.getTenantConnection('default');
        const setor = await prisma.setor.update({
            where: { id },
            data: {
                ...updateSetorDto,
                updated_at: new Date(),
            },
            include: {
                _count: {
                    select: {
                        usuarios: true,
                    },
                },
            },
        });
        return setor;
    }
    async remove(id) {
        const existingSetor = await this.findOne(id);
        const prisma = await this.tenantConnection.getTenantConnection('default');
        const usuariosCount = await prisma.usuario.count({
            where: { setor_id: id },
        });
        if (usuariosCount > 0) {
            throw new Error('Não é possível excluir um setor com usuários vinculados');
        }
        await prisma.setor.delete({
            where: { id },
        });
        return { message: 'Setor excluído com sucesso' };
    }
    async toggleStatus(id) {
        const setor = await this.findOne(id);
        const prisma = await this.tenantConnection.getTenantConnection('default');
        const updatedSetor = await prisma.setor.update({
            where: { id },
            data: {
                ativo: !setor.ativo,
                updated_at: new Date(),
            },
            include: {
                _count: {
                    select: {
                        usuarios: true,
                    },
                },
            },
        });
        return updatedSetor;
    }
};
exports.SetoresService = SetoresService;
exports.SetoresService = SetoresService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [tenant_connection_service_1.TenantConnectionService])
], SetoresService);
//# sourceMappingURL=setores.service.js.map