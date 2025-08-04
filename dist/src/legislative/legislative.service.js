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
var LegislativeService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LegislativeService = void 0;
const common_1 = require("@nestjs/common");
const tenant_connection_service_1 = require("../tenant/tenant-connection.service");
let LegislativeService = LegislativeService_1 = class LegislativeService {
    constructor(tenantConnection) {
        this.tenantConnection = tenantConnection;
        this.logger = new common_1.Logger(LegislativeService_1.name);
    }
    async findAllProposicoes(tenantSlug, filters) {
        const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);
        const where = {};
        if (filters?.tipo)
            where.tipo = filters.tipo;
        if (filters?.status)
            where.status = filters.status;
        if (filters?.vereador_id)
            where.vereador_id = filters.vereador_id;
        if (filters?.ano)
            where.ano = filters.ano;
        return tenantPrisma.proposicao.findMany({
            where,
            include: {
                vereador: {
                    select: {
                        id: true,
                        nome: true,
                        partido: true,
                    },
                },
            },
            orderBy: [
                { ano: 'desc' },
                { numero: 'desc' },
            ],
        });
    }
    async findOneProposicao(tenantSlug, id) {
        const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);
        const proposicao = await tenantPrisma.proposicao.findUnique({
            where: { id },
            include: {
                vereador: {
                    select: {
                        id: true,
                        nome: true,
                        nome_urna: true,
                        partido: true,
                        foto: true,
                    },
                },
            },
        });
        if (!proposicao) {
            throw new common_1.NotFoundException('Proposição não encontrada');
        }
        return proposicao;
    }
    async createProposicao(tenantSlug, createDto, userId, userType) {
        const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);
        const vereador = await tenantPrisma.vereador.findUnique({
            where: { id: createDto.vereador_id },
        });
        if (!vereador) {
            throw new common_1.NotFoundException('Vereador não encontrado');
        }
        if (userType === 'VEREADOR') {
            const userVereador = await tenantPrisma.usuario.findUnique({
                where: { id: userId },
                include: { vereador: true },
            });
            if (!userVereador?.vereador || userVereador.vereador.id !== createDto.vereador_id) {
                throw new common_1.ForbiddenException('Vereador só pode criar proposições para si mesmo');
            }
        }
        return tenantPrisma.proposicao.create({
            data: createDto,
            include: {
                vereador: {
                    select: {
                        id: true,
                        nome: true,
                        partido: true,
                    },
                },
            },
        });
    }
    async updateProposicao(tenantSlug, id, updateDto, userId, userType) {
        const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);
        const proposicao = await tenantPrisma.proposicao.findUnique({
            where: { id },
            include: { vereador: true },
        });
        if (!proposicao) {
            throw new common_1.NotFoundException('Proposição não encontrada');
        }
        if (userType === 'VEREADOR') {
            const userVereador = await tenantPrisma.usuario.findUnique({
                where: { id: userId },
                include: { vereador: true },
            });
            if (!userVereador?.vereador || userVereador.vereador.id !== proposicao.vereador_id) {
                throw new common_1.ForbiddenException('Vereador só pode editar suas próprias proposições');
            }
        }
        return tenantPrisma.proposicao.update({
            where: { id },
            data: updateDto,
            include: {
                vereador: {
                    select: {
                        id: true,
                        nome: true,
                        partido: true,
                    },
                },
            },
        });
    }
    async findAllSessoes(tenantSlug, filters) {
        const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);
        const where = {};
        if (filters?.tipo)
            where.tipo = filters.tipo;
        if (filters?.status)
            where.status = filters.status;
        if (filters?.ano) {
            const startDate = new Date(filters.ano, 0, 1);
            const endDate = new Date(filters.ano + 1, 0, 1);
            where.data_hora = {
                gte: startDate,
                lt: endDate,
            };
        }
        if (filters?.mes && filters?.ano) {
            const startDate = new Date(filters.ano, filters.mes - 1, 1);
            const endDate = new Date(filters.ano, filters.mes, 1);
            where.data_hora = {
                gte: startDate,
                lt: endDate,
            };
        }
        return tenantPrisma.sessaoLegislativa.findMany({
            where,
            include: {
                presencas: {
                    include: {
                        vereador: {
                            select: {
                                id: true,
                                nome: true,
                                partido: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                data_hora: 'desc',
            },
        });
    }
    async findOneSessao(tenantSlug, id) {
        const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);
        const sessao = await tenantPrisma.sessaoLegislativa.findUnique({
            where: { id },
            include: {
                presencas: {
                    include: {
                        vereador: {
                            select: {
                                id: true,
                                nome: true,
                                nome_urna: true,
                                partido: true,
                                foto: true,
                            },
                        },
                    },
                },
            },
        });
        if (!sessao) {
            throw new common_1.NotFoundException('Sessão não encontrada');
        }
        return sessao;
    }
    async createSessao(tenantSlug, createDto) {
        const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);
        const sessao = await tenantPrisma.sessaoLegislativa.create({
            data: createDto,
        });
        const vereadores = await tenantPrisma.vereador.findMany({
            where: { ativo: true },
            select: { id: true },
        });
        if (vereadores.length > 0) {
            await tenantPrisma.presencaVereador.createMany({
                data: vereadores.map(vereador => ({
                    sessao_id: sessao.id,
                    vereador_id: vereador.id,
                    presente: false,
                })),
            });
        }
        return this.findOneSessao(tenantSlug, sessao.id);
    }
    async updatePresenca(tenantSlug, sessaoId, vereadorId, presente, justificativa) {
        const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);
        return tenantPrisma.presencaVereador.upsert({
            where: {
                sessao_id_vereador_id: {
                    sessao_id: sessaoId,
                    vereador_id: vereadorId,
                },
            },
            update: {
                presente,
                justificativa,
            },
            create: {
                sessao_id: sessaoId,
                vereador_id: vereadorId,
                presente,
                justificativa,
            },
        });
    }
    async findAllVereadores(tenantSlug, apenasAtivos = true) {
        const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);
        const where = apenasAtivos ? { ativo: true } : {};
        return tenantPrisma.vereador.findMany({
            where,
            select: {
                id: true,
                nome: true,
                nome_urna: true,
                partido: true,
                foto: true,
                email: true,
                telefone: true,
                gabinete: true,
                ativo: true,
                created_at: true,
            },
            orderBy: {
                nome: 'asc',
            },
        });
    }
    async findOneVereador(tenantSlug, id) {
        const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);
        const vereador = await tenantPrisma.vereador.findUnique({
            where: { id },
            include: {
                proposicoes: {
                    select: {
                        id: true,
                        numero: true,
                        ano: true,
                        tipo: true,
                        ementa: true,
                        status: true,
                        created_at: true,
                    },
                    orderBy: {
                        created_at: 'desc',
                    },
                    take: 10,
                },
                presencas: {
                    include: {
                        sessao: {
                            select: {
                                id: true,
                                numero: true,
                                tipo: true,
                                data_hora: true,
                            },
                        },
                    },
                    orderBy: {
                        sessao: {
                            data_hora: 'desc',
                        },
                    },
                    take: 10,
                },
            },
        });
        if (!vereador) {
            throw new common_1.NotFoundException('Vereador não encontrado');
        }
        return vereador;
    }
};
exports.LegislativeService = LegislativeService;
exports.LegislativeService = LegislativeService = LegislativeService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [tenant_connection_service_1.TenantConnectionService])
], LegislativeService);
//# sourceMappingURL=legislative.service.js.map