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
var ClientsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientsService = void 0;
const common_1 = require("@nestjs/common");
const tenant_connection_service_1 = require("../tenant/tenant-connection.service");
const auth_service_1 = require("../auth/auth.service");
const auto_provisioning_service_1 = require("../auto-provisioning/auto-provisioning.service");
let ClientsService = ClientsService_1 = class ClientsService {
    constructor(tenantConnection, authService, autoProvisioningService) {
        this.tenantConnection = tenantConnection;
        this.authService = authService;
        this.autoProvisioningService = autoProvisioningService;
        this.logger = new common_1.Logger(ClientsService_1.name);
    }
    async findAll() {
        const masterPrisma = this.tenantConnection.getMasterConnection();
        return masterPrisma.tenant.findMany({
            select: {
                id: true,
                nome: true,
                slug: true,
                dominio: true,
                status: true,
                plano: true,
                created_at: true,
                updated_at: true,
            },
            orderBy: {
                created_at: 'desc',
            },
        });
    }
    async findOne(id) {
        const masterPrisma = this.tenantConnection.getMasterConnection();
        const tenant = await masterPrisma.tenant.findUnique({
            where: { id },
            select: {
                id: true,
                nome: true,
                slug: true,
                dominio: true,
                status: true,
                plano: true,
                database_name: true,
                created_at: true,
                updated_at: true,
                config_json: true,
            },
        });
        if (!tenant) {
            throw new common_1.NotFoundException('Cliente não encontrado');
        }
        return tenant;
    }
    async create(createDto) {
        const masterPrisma = this.tenantConnection.getMasterConnection();
        const existingTenant = await masterPrisma.tenant.findUnique({
            where: { slug: createDto.slug },
        });
        if (existingTenant) {
            throw new common_1.ConflictException('Slug já está em uso');
        }
        if (createDto.adminEmail) {
            const existingEmail = await masterPrisma.adminMaster.findUnique({
                where: { email: createDto.adminEmail },
            });
            if (existingEmail) {
                throw new common_1.ConflictException('Email já está em uso');
            }
        }
        const adminPassword = createDto.adminPassword || this.authService.generateRandomPassword();
        try {
            const result = await this.autoProvisioningService.criarNovoTenant({
                nome: createDto.nome,
                slug: createDto.slug,
                dominio: createDto.dominio,
                plano: createDto.plano || 'basico',
                adminEmail: createDto.adminEmail,
                adminNome: createDto.adminNome,
                adminPassword: adminPassword,
            });
            this.logger.log(`Cliente criado com auto-provisioning completo: ${createDto.slug}`);
            const tenant = await masterPrisma.tenant.findUnique({
                where: { id: result.tenantId },
                select: {
                    id: true,
                    nome: true,
                    slug: true,
                    dominio: true,
                    status: true,
                    plano: true,
                    database_name: true,
                    created_at: true,
                },
            });
            return {
                tenant: tenant,
                adminCredentials: {
                    email: createDto.adminEmail,
                    password: adminPassword,
                },
                tenantId: result.tenantId,
                databaseName: result.databaseName,
            };
        }
        catch (error) {
            this.logger.error(`Erro ao criar cliente com auto-provisioning:`, error);
            throw error;
        }
    }
    async update(id, updateDto) {
        const masterPrisma = this.tenantConnection.getMasterConnection();
        const tenant = await masterPrisma.tenant.findUnique({
            where: { id },
        });
        if (!tenant) {
            throw new common_1.NotFoundException('Cliente não encontrado');
        }
        const updatedTenant = await masterPrisma.tenant.update({
            where: { id },
            data: {
                ...updateDto,
                updated_at: new Date(),
            },
            select: {
                id: true,
                nome: true,
                slug: true,
                dominio: true,
                status: true,
                plano: true,
                updated_at: true,
            },
        });
        this.logger.log(`Cliente atualizado: ${tenant.slug}`);
        return updatedTenant;
    }
    async remove(id) {
        const masterPrisma = this.tenantConnection.getMasterConnection();
        const tenant = await masterPrisma.tenant.findUnique({
            where: { id },
        });
        if (!tenant) {
            throw new common_1.NotFoundException('Cliente não encontrado');
        }
        await masterPrisma.tenant.update({
            where: { id },
            data: {
                status: 'INATIVO',
                updated_at: new Date(),
            },
        });
        await this.tenantConnection.closeTenantConnection(tenant.slug);
        this.logger.log(`Cliente desativado: ${tenant.slug}`);
        return { message: 'Cliente desativado com sucesso' };
    }
    async getStatistics(tenantSlug) {
        try {
            const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);
            const [totalUsuarios, totalNoticias, totalLicitacoes, totalProposicoes, totalAtendimentos,] = await Promise.all([
                tenantPrisma.usuario.count({ where: { ativo: true } }),
                tenantPrisma.noticia.count({ where: { publicada: true } }),
                tenantPrisma.licitacao.count(),
                tenantPrisma.proposicao.count(),
                tenantPrisma.atendimentoCidadao.count(),
            ]);
            return {
                usuarios: totalUsuarios,
                noticias: totalNoticias,
                licitacoes: totalLicitacoes,
                proposicoes: totalProposicoes,
                atendimentos: totalAtendimentos,
            };
        }
        catch (error) {
            this.logger.error(`Erro ao obter estatísticas do tenant ${tenantSlug}:`, error);
            throw error;
        }
    }
    async testConnection(tenantSlug) {
        try {
            const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);
            await tenantPrisma.$queryRaw `SELECT 1`;
            return {
                status: 'success',
                message: 'Conexão estabelecida com sucesso',
                timestamp: new Date(),
            };
        }
        catch (error) {
            this.logger.error(`Erro na conexão com tenant ${tenantSlug}:`, error);
            return {
                status: 'error',
                message: error.message,
                timestamp: new Date(),
            };
        }
    }
};
exports.ClientsService = ClientsService;
exports.ClientsService = ClientsService = ClientsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [tenant_connection_service_1.TenantConnectionService,
        auth_service_1.AuthService,
        auto_provisioning_service_1.AutoProvisioningService])
], ClientsService);
//# sourceMappingURL=clients.service.js.map