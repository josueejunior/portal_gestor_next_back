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
var UsuariosService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsuariosService = void 0;
const common_1 = require("@nestjs/common");
const tenant_connection_service_1 = require("../tenant/tenant-connection.service");
const auth_service_1 = require("../auth/auth.service");
const auto_provisioning_service_1 = require("../auto-provisioning/auto-provisioning.service");
let UsuariosService = UsuariosService_1 = class UsuariosService {
    constructor(tenantConnectionService, authService, autoProvisioningService) {
        this.tenantConnectionService = tenantConnectionService;
        this.authService = authService;
        this.autoProvisioningService = autoProvisioningService;
        this.logger = new common_1.Logger(UsuariosService_1.name);
    }
    get tenantConnection() {
        return this.tenantConnectionService;
    }
    async findAll(tenantSlug, page = 1, limit = 10, search, tipo, ativo) {
        const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);
        const skip = (page - 1) * limit;
        const where = {};
        if (search) {
            where.OR = [
                { nome: { contains: search } },
                { email: { contains: search } },
            ];
        }
        if (tipo) {
            where.tipo = tipo;
        }
        if (ativo !== undefined) {
            where.ativo = ativo;
        }
        const [usuarios, total] = await Promise.all([
            tenantPrisma.usuario.findMany({
                where,
                skip,
                take: limit,
                include: {
                    setor: {
                        select: {
                            id: true,
                            nome: true,
                        },
                    },
                    vereador: {
                        select: {
                            id: true,
                            nome: true,
                            partido: true,
                        },
                    },
                },
                orderBy: {
                    created_at: 'desc',
                },
            }),
            tenantPrisma.usuario.count({ where }),
        ]);
        const usuariosSafe = usuarios.map(user => {
            const { password, ...safeUser } = user;
            return safeUser;
        });
        return {
            usuarios: usuariosSafe,
            total,
            page,
            totalPages: Math.ceil(total / limit),
        };
    }
    async findOne(tenantSlug, id) {
        const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);
        const usuario = await tenantPrisma.usuario.findUnique({
            where: { id },
            include: {
                setor: {
                    select: {
                        id: true,
                        nome: true,
                        descricao: true,
                    },
                },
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
        if (!usuario) {
            throw new common_1.NotFoundException('Usuário não encontrado');
        }
        const { password, ...safeUser } = usuario;
        return safeUser;
    }
    async create(tenantSlug, createDto, currentUserId, currentUserType) {
        const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);
        if (currentUserType !== 'ADMIN_CLIENTE') {
            throw new common_1.ForbiddenException('Apenas administradores podem criar usuários');
        }
        const existingUser = await tenantPrisma.usuario.findUnique({
            where: { email: createDto.email },
        });
        if (existingUser) {
            throw new common_1.ConflictException('Email já está em uso');
        }
        if (createDto.tipo === 'SETOR' && !createDto.setor_id) {
            throw new common_1.ConflictException('Setor é obrigatório para usuários do tipo SETOR');
        }
        if (createDto.tipo === 'VEREADOR' && !createDto.vereador_id) {
            throw new common_1.ConflictException('Vereador é obrigatório para usuários do tipo VEREADOR');
        }
        if (createDto.setor_id) {
            const setor = await tenantPrisma.setor.findUnique({
                where: { id: createDto.setor_id },
            });
            if (!setor) {
                throw new common_1.NotFoundException('Setor não encontrado');
            }
        }
        if (createDto.vereador_id) {
            const vereador = await tenantPrisma.vereador.findUnique({
                where: { id: createDto.vereador_id },
            });
            if (!vereador) {
                throw new common_1.NotFoundException('Vereador não encontrado');
            }
            const existingVereadorUser = await tenantPrisma.usuario.findFirst({
                where: { vereador_id: createDto.vereador_id },
            });
            if (existingVereadorUser) {
                throw new common_1.ConflictException('Este vereador já possui um usuário associado');
            }
        }
        const password = createDto.password || this.authService.generateRandomPassword();
        const hashedPassword = await this.authService.hashPassword(password);
        const usuario = await tenantPrisma.usuario.create({
            data: {
                email: createDto.email,
                nome: createDto.nome,
                password: hashedPassword,
                tipo: createDto.tipo,
                setor_id: createDto.setor_id,
                vereador_id: createDto.vereador_id,
                ativo: createDto.ativo ?? true,
            },
            include: {
                setor: {
                    select: {
                        id: true,
                        nome: true,
                    },
                },
                vereador: {
                    select: {
                        id: true,
                        nome: true,
                        partido: true,
                    },
                },
            },
        });
        this.logger.log(`Usuário criado no tenant ${tenantSlug}: ${createDto.email}`);
        try {
            await this.autoProvisioningService.configurarPermissoesUsuario(tenantSlug, usuario.id, createDto.tipo);
            this.logger.log(`Permissões configuradas automaticamente para usuário ${usuario.id} no tenant ${tenantSlug}`);
        }
        catch (error) {
            this.logger.warn(`Erro ao configurar permissões para usuário ${usuario.id}: ${error.message}`);
        }
        const { password: _, ...safeUser } = usuario;
        return {
            user: safeUser,
            tempPassword: createDto.password ? undefined : password,
        };
    }
    async update(tenantSlug, id, updateDto, currentUserId, currentUserType) {
        const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);
        const usuario = await tenantPrisma.usuario.findUnique({
            where: { id },
        });
        if (!usuario) {
            throw new common_1.NotFoundException('Usuário não encontrado');
        }
        if (currentUserType !== 'ADMIN_CLIENTE' && currentUserId !== id) {
            throw new common_1.ForbiddenException('Você só pode editar seu próprio perfil');
        }
        if (updateDto.email && updateDto.email !== usuario.email) {
            const existingUser = await tenantPrisma.usuario.findUnique({
                where: { email: updateDto.email },
            });
            if (existingUser) {
                throw new common_1.ConflictException('Email já está em uso');
            }
        }
        if (updateDto.tipo === 'SETOR' && !updateDto.setor_id) {
            throw new common_1.ConflictException('Setor é obrigatório para usuários do tipo SETOR');
        }
        if (updateDto.tipo === 'VEREADOR' && !updateDto.vereador_id) {
            throw new common_1.ConflictException('Vereador é obrigatório para usuários do tipo VEREADOR');
        }
        const updatedUser = await tenantPrisma.usuario.update({
            where: { id },
            data: updateDto,
            include: {
                setor: {
                    select: {
                        id: true,
                        nome: true,
                    },
                },
                vereador: {
                    select: {
                        id: true,
                        nome: true,
                        partido: true,
                    },
                },
            },
        });
        this.logger.log(`Usuário atualizado no tenant ${tenantSlug}: ${updateDto.email || usuario.email}`);
        if (updateDto.tipo && updateDto.tipo !== usuario.tipo) {
            try {
                await this.autoProvisioningService.configurarPermissoesUsuario(tenantSlug, id, updateDto.tipo);
                this.logger.log(`Permissões reconfiguradas para usuário ${id} no tenant ${tenantSlug} - novo tipo: ${updateDto.tipo}`);
            }
            catch (error) {
                this.logger.warn(`Erro ao reconfigurar permissões para usuário ${id}: ${error.message}`);
            }
        }
        const { password, ...safeUser } = updatedUser;
        return safeUser;
    }
    async remove(tenantSlug, id, currentUserId, currentUserType) {
        const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);
        if (currentUserType !== 'ADMIN_CLIENTE') {
            throw new common_1.ForbiddenException('Apenas administradores podem remover usuários');
        }
        if (currentUserId === id) {
            throw new common_1.ForbiddenException('Você não pode remover sua própria conta');
        }
        const usuario = await tenantPrisma.usuario.findUnique({
            where: { id },
        });
        if (!usuario) {
            throw new common_1.NotFoundException('Usuário não encontrado');
        }
        await tenantPrisma.usuario.update({
            where: { id },
            data: { ativo: false },
        });
        this.logger.log(`Usuário desativado no tenant ${tenantSlug}: ${usuario.email}`);
        return { message: 'Usuário removido com sucesso' };
    }
    async resetPassword(tenantSlug, id, currentUserId, currentUserType) {
        const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);
        if (currentUserType !== 'ADMIN_CLIENTE' && currentUserId !== id) {
            throw new common_1.ForbiddenException('Você só pode redefinir sua própria senha');
        }
        const usuario = await tenantPrisma.usuario.findUnique({
            where: { id },
        });
        if (!usuario) {
            throw new common_1.NotFoundException('Usuário não encontrado');
        }
        const newPassword = this.authService.generateRandomPassword();
        const hashedPassword = await this.authService.hashPassword(newPassword);
        await tenantPrisma.usuario.update({
            where: { id },
            data: { password: hashedPassword },
        });
        this.logger.log(`Senha redefinida para usuário no tenant ${tenantSlug}: ${usuario.email}`);
        return {
            message: 'Senha redefinida com sucesso',
            tempPassword: newPassword,
        };
    }
    async getSetores(tenantSlug) {
        const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);
        return tenantPrisma.setor.findMany({
            where: { ativo: true },
            select: {
                id: true,
                nome: true,
                descricao: true,
            },
            orderBy: {
                nome: 'asc',
            },
        });
    }
    async getVereadores(tenantSlug) {
        const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);
        return tenantPrisma.vereador.findMany({
            where: { ativo: true },
            select: {
                id: true,
                nome: true,
                nome_urna: true,
                partido: true,
            },
            orderBy: {
                nome: 'asc',
            },
        });
    }
};
exports.UsuariosService = UsuariosService;
exports.UsuariosService = UsuariosService = UsuariosService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, common_1.Inject)((0, common_1.forwardRef)(() => auth_service_1.AuthService))),
    __metadata("design:paramtypes", [tenant_connection_service_1.TenantConnectionService,
        auth_service_1.AuthService,
        auto_provisioning_service_1.AutoProvisioningService])
], UsuariosService);
//# sourceMappingURL=usuarios.service.js.map