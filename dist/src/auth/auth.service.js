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
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const tenant_connection_service_1 = require("../tenant/tenant-connection.service");
const bcrypt = require("bcrypt");
let AuthService = AuthService_1 = class AuthService {
    constructor(jwtService, configService, tenantConnection) {
        this.jwtService = jwtService;
        this.configService = configService;
        this.tenantConnection = tenantConnection;
        this.logger = new common_1.Logger(AuthService_1.name);
    }
    async loginTenant(email, password, tenantSlug) {
        try {
            const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);
            const user = await tenantPrisma.usuario.findUnique({
                where: { email, ativo: true },
                include: {
                    setor: true,
                    vereador: true,
                },
            });
            if (!user) {
                throw new common_1.UnauthorizedException('Credenciais inválidas');
            }
            const isPasswordValid = await bcrypt.compare(password, user.password);
            if (!isPasswordValid) {
                throw new common_1.UnauthorizedException('Credenciais inválidas');
            }
            const masterPrisma = this.tenantConnection.getMasterConnection();
            const tenant = await masterPrisma.tenant.findUnique({
                where: { slug: tenantSlug },
                select: { id: true, slug: true, nome: true },
            });
            if (!tenant) {
                throw new common_1.UnauthorizedException('Tenant não encontrado');
            }
            await tenantPrisma.usuario.update({
                where: { id: user.id },
                data: { last_login: new Date() },
            });
            const payload = {
                sub: user.id,
                email: user.email,
                nome: user.nome,
                tipo: user.tipo,
                tenant: {
                    id: tenant.id,
                    slug: tenant.slug,
                    nome: tenant.nome,
                },
            };
            const access_token = this.jwtService.sign(payload);
            this.logger.log(`Login realizado: ${email} no tenant ${tenantSlug}`);
            return {
                access_token,
                user: {
                    id: user.id,
                    email: user.email,
                    nome: user.nome,
                    tipo: user.tipo,
                    tenant: payload.tenant,
                },
            };
        }
        catch (error) {
            this.logger.error(`Erro no login tenant:`, error);
            if (error instanceof common_1.UnauthorizedException) {
                throw error;
            }
            throw new common_1.UnauthorizedException('Erro interno no login');
        }
    }
    async loginMaster(email, password) {
        try {
            const masterPrisma = this.tenantConnection.getMasterConnection();
            const admin = await masterPrisma.adminMaster.findUnique({
                where: { email, ativo: true },
            });
            if (!admin) {
                throw new common_1.UnauthorizedException('Credenciais inválidas');
            }
            const isPasswordValid = await bcrypt.compare(password, admin.password);
            if (!isPasswordValid) {
                throw new common_1.UnauthorizedException('Credenciais inválidas');
            }
            const payload = {
                sub: admin.id,
                email: admin.email,
                nome: admin.nome,
                tipo: 'ADMIN_MASTER',
                isMaster: true,
            };
            const access_token = this.jwtService.sign(payload);
            this.logger.log(`Login master realizado: ${email}`);
            return {
                access_token,
                user: {
                    id: admin.id,
                    email: admin.email,
                    nome: admin.nome,
                    tipo: 'ADMIN_MASTER',
                },
            };
        }
        catch (error) {
            this.logger.error(`Erro no login master:`, error);
            if (error instanceof common_1.UnauthorizedException) {
                throw error;
            }
            throw new common_1.UnauthorizedException('Erro interno no login');
        }
    }
    async validateToken(token) {
        try {
            const payload = this.jwtService.verify(token);
            return payload;
        }
        catch (error) {
            this.logger.warn('Token inválido ou expirado');
            return null;
        }
    }
    hasPermission(userType, action, resource) {
        const permissions = {
            ADMIN_MASTER: ['*'],
            ADMIN_CLIENTE: [
                'usuarios:*',
                'noticias:*',
                'licitacoes:*',
                'documentos:*',
                'vereadores:*',
                'sessoes:*',
                'proposicoes:read',
                'atendimentos:*',
                'configuracoes:*',
            ],
            SETOR: [
                'noticias:read,create,update',
                'licitacoes:read,create,update',
                'documentos:read,create,update',
                'atendimentos:read,update',
            ],
            VEREADOR: [
                'proposicoes:*',
                'sessoes:read',
                'noticias:read',
                'documentos:read',
            ],
            CIDADAO: [
                'noticias:read',
                'documentos:read',
                'sessoes:read',
                'proposicoes:read',
                'atendimentos:create,read',
            ],
        };
        const userPermissions = permissions[userType] || [];
        if (userPermissions.includes('*')) {
            return true;
        }
        const resourceActions = userPermissions.find(p => p.startsWith(`${resource}:`));
        if (!resourceActions) {
            return false;
        }
        const actions = resourceActions.split(':')[1];
        return actions === '*' || actions.split(',').includes(action);
    }
    async hashPassword(password) {
        const saltRounds = 12;
        return bcrypt.hash(password, saltRounds);
    }
    generateRandomPassword(length = 12) {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&*';
        let password = '';
        for (let i = 0; i < length; i++) {
            password += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return password;
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        config_1.ConfigService,
        tenant_connection_service_1.TenantConnectionService])
], AuthService);
//# sourceMappingURL=auth.service.js.map