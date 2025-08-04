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
var AutoProvisioningService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AutoProvisioningService = void 0;
const common_1 = require("@nestjs/common");
const tenant_connection_service_1 = require("../tenant/tenant-connection.service");
const auth_service_1 = require("../auth/auth.service");
let AutoProvisioningService = AutoProvisioningService_1 = class AutoProvisioningService {
    constructor(tenantConnection, authService) {
        this.tenantConnection = tenantConnection;
        this.authService = authService;
        this.logger = new common_1.Logger(AutoProvisioningService_1.name);
        this.modulosPadrao = {
            ADMIN_CLIENTE: {
                modulos: ['dashboard', 'usuarios', 'legislativo', 'transparencia', 'documentos', 'relatorios', 'configuracoes'],
                permissoes: {
                    dashboard: { pode_ler: true, pode_criar: false, pode_editar: false, pode_excluir: false },
                    usuarios: { pode_ler: true, pode_criar: true, pode_editar: true, pode_excluir: true },
                    legislativo: { pode_ler: true, pode_criar: true, pode_editar: true, pode_excluir: true },
                    transparencia: { pode_ler: true, pode_criar: true, pode_editar: true, pode_excluir: false },
                    documentos: { pode_ler: true, pode_criar: true, pode_editar: true, pode_excluir: true },
                    relatorios: { pode_ler: true, pode_criar: false, pode_editar: false, pode_excluir: false },
                    configuracoes: { pode_ler: true, pode_criar: true, pode_editar: true, pode_excluir: false },
                },
            },
            SETOR: {
                modulos: ['dashboard', 'documentos', 'usuarios'],
                permissoes: {
                    dashboard: { pode_ler: true, pode_criar: false, pode_editar: false, pode_excluir: false },
                    documentos: { pode_ler: true, pode_criar: true, pode_editar: true, pode_excluir: false },
                    usuarios: { pode_ler: true, pode_criar: false, pode_editar: false, pode_excluir: false },
                },
            },
            VEREADOR: {
                modulos: ['dashboard', 'legislativo', 'transparencia'],
                permissoes: {
                    dashboard: { pode_ler: true, pode_criar: false, pode_editar: false, pode_excluir: false },
                    legislativo: { pode_ler: true, pode_criar: true, pode_editar: true, pode_excluir: false },
                    transparencia: { pode_ler: true, pode_criar: false, pode_editar: false, pode_excluir: false },
                },
            },
            CIDADAO: {
                modulos: ['transparencia'],
                permissoes: {
                    transparencia: { pode_ler: true, pode_criar: false, pode_editar: false, pode_excluir: false },
                },
            },
        };
    }
    async criarNovoTenant(config) {
        this.logger.log(`🏗️  Criando novo tenant: ${config.slug}`);
        try {
            const result = await this.tenantConnection.createTenant({
                nome: config.nome,
                slug: config.slug,
                dominio: config.dominio || `${config.slug}.localhost`,
                adminEmail: config.adminEmail,
                adminNome: config.adminNome,
                adminPassword: config.adminPassword,
                plano: config.plano || 'basico',
            });
            this.logger.log(`✅ Tenant criado: ${result.slug}`);
            await this.configurarModulosPadrao(config.slug);
            await this.criarUsuarioAdmin(config.slug, config.adminEmail, config.adminNome, config.adminPassword);
            return {
                tenantId: result.id,
                databaseName: result.database_name,
            };
        }
        catch (error) {
            this.logger.error(`❌ Erro ao criar tenant ${config.slug}:`, error);
            throw error;
        }
    }
    async configurarPermissoesUsuario(tenantSlug, usuarioId, tipoUsuario) {
        this.logger.log(`🔐 Configurando permissões para usuário ${usuarioId} (${tipoUsuario})`);
        try {
            const prisma = await this.tenantConnection.getTenantConnection(tenantSlug);
            const config = this.modulosPadrao[tipoUsuario];
            if (!config) {
                this.logger.warn(`⚠️  Tipo de usuário desconhecido: ${tipoUsuario}`);
                return;
            }
            const modulos = await prisma.modulo.findMany({
                where: {
                    slug: { in: config.modulos },
                    ativo: true,
                },
            });
            const permissoes = [];
            for (const modulo of modulos) {
                const permissaoConfig = config.permissoes[modulo.slug];
                if (permissaoConfig) {
                    permissoes.push({
                        id: `perm_${usuarioId}_${modulo.id}`,
                        usuario_id: usuarioId,
                        modulo_id: modulo.id,
                        pode_ler: permissaoConfig.pode_ler,
                        pode_criar: permissaoConfig.pode_criar,
                        pode_editar: permissaoConfig.pode_editar,
                        pode_excluir: permissaoConfig.pode_excluir,
                        ativo: true,
                    });
                }
            }
            if (permissoes.length > 0) {
                await prisma.permissaoUsuario.createMany({
                    data: permissoes,
                    skipDuplicates: true,
                });
                this.logger.log(`✅ ${permissoes.length} permissões configuradas para usuário ${usuarioId}`);
            }
        }
        catch (error) {
            this.logger.error(`❌ Erro ao configurar permissões:`, error);
            throw error;
        }
    }
    async configurarModulosPadrao(tenantSlug) {
        this.logger.log(`🧩 Configurando módulos padrão para tenant: ${tenantSlug}`);
        try {
            const prisma = await this.tenantConnection.getTenantConnection(tenantSlug);
            const modulosPadrao = [
                {
                    id: 'mod_dashboard',
                    nome: 'Dashboard',
                    slug: 'dashboard',
                    descricao: 'Painel principal do sistema',
                    icone: 'LayoutDashboard',
                    cor: '#3B82F6',
                    ordem: 1,
                    ativo: true,
                },
                {
                    id: 'mod_usuarios',
                    nome: 'Usuários',
                    slug: 'usuarios',
                    descricao: 'Gerenciamento de usuários',
                    icone: 'Users',
                    cor: '#10B981',
                    ordem: 2,
                    ativo: true,
                },
                {
                    id: 'mod_legislativo',
                    nome: 'Legislativo',
                    slug: 'legislativo',
                    descricao: 'Sistema legislativo',
                    icone: 'Gavel',
                    cor: '#8B5CF6',
                    ordem: 3,
                    ativo: true,
                },
                {
                    id: 'mod_transparencia',
                    nome: 'Transparência',
                    slug: 'transparencia',
                    descricao: 'Portal de transparência',
                    icone: 'Eye',
                    cor: '#F59E0B',
                    ordem: 4,
                    ativo: true,
                },
                {
                    id: 'mod_documentos',
                    nome: 'Documentos',
                    slug: 'documentos',
                    descricao: 'Gestão de documentos',
                    icone: 'FileText',
                    cor: '#EF4444',
                    ordem: 5,
                    ativo: true,
                },
                {
                    id: 'mod_relatorios',
                    nome: 'Relatórios',
                    slug: 'relatorios',
                    descricao: 'Relatórios e estatísticas',
                    icone: 'BarChart3',
                    cor: '#6366F1',
                    ordem: 6,
                    ativo: true,
                },
                {
                    id: 'mod_configuracoes',
                    nome: 'Configurações',
                    slug: 'configuracoes',
                    descricao: 'Configurações do sistema',
                    icone: 'Settings',
                    cor: '#64748B',
                    ordem: 7,
                    ativo: true,
                },
            ];
            await prisma.modulo.createMany({
                data: modulosPadrao,
                skipDuplicates: true,
            });
            this.logger.log(`✅ Módulos padrão configurados`);
        }
        catch (error) {
            this.logger.error(`❌ Erro ao configurar módulos padrão:`, error);
            throw error;
        }
    }
    async criarUsuarioAdmin(tenantSlug, email, nome, password) {
        this.logger.log(`👤 Criando usuário admin para tenant: ${tenantSlug}`);
        try {
            const prisma = await this.tenantConnection.getTenantConnection(tenantSlug);
            const hashedPassword = await this.authService.hashPassword(password);
            const usuario = await prisma.usuario.create({
                data: {
                    id: `admin_${tenantSlug}`,
                    email,
                    nome,
                    password: hashedPassword,
                    tipo: 'ADMIN_CLIENTE',
                    ativo: true,
                },
            });
            await this.configurarPermissoesUsuario(tenantSlug, usuario.id, 'ADMIN_CLIENTE');
            this.logger.log(`✅ Usuário admin criado: ${email}`);
        }
        catch (error) {
            this.logger.error(`❌ Erro ao criar usuário admin:`, error);
            throw error;
        }
    }
    async onNovoUsuarioCriado(tenantSlug, usuarioId, tipoUsuario) {
        this.logger.log(`🎯 Novo usuário detectado: ${usuarioId} (${tipoUsuario})`);
        await this.configurarPermissoesUsuario(tenantSlug, usuarioId, tipoUsuario);
    }
    async onTipoUsuarioAlterado(tenantSlug, usuarioId, novoTipo) {
        this.logger.log(`🔄 Tipo de usuário alterado: ${usuarioId} -> ${novoTipo}`);
        try {
            const prisma = await this.tenantConnection.getTenantConnection(tenantSlug);
            await prisma.permissaoUsuario.deleteMany({
                where: { usuario_id: usuarioId },
            });
            await this.configurarPermissoesUsuario(tenantSlug, usuarioId, novoTipo);
            this.logger.log(`✅ Permissões atualizadas para usuário ${usuarioId}`);
        }
        catch (error) {
            this.logger.error(`❌ Erro ao atualizar permissões:`, error);
            throw error;
        }
    }
    async listarTenants() {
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
    async verificarStatusTenant(slug) {
        const masterPrisma = this.tenantConnection.getMasterConnection();
        const tenant = await masterPrisma.tenant.findUnique({
            where: { slug },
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
            },
        });
        if (!tenant) {
            throw new Error(`Tenant '${slug}' não encontrado`);
        }
        let connectionStatus = 'disconnected';
        let modulosCount = 0;
        let usuariosCount = 0;
        try {
            const tenantPrisma = await this.tenantConnection.getTenantConnection(slug);
            connectionStatus = 'connected';
            const [modulos, usuarios] = await Promise.all([
                tenantPrisma.modulo.count(),
                tenantPrisma.usuario.count(),
            ]);
            modulosCount = modulos;
            usuariosCount = usuarios;
        }
        catch (error) {
            this.logger.warn(`Erro ao conectar com tenant ${slug}:`, error.message);
        }
        return {
            ...tenant,
            connectionStatus,
            stats: {
                modulosCount,
                usuariosCount,
            },
        };
    }
};
exports.AutoProvisioningService = AutoProvisioningService;
exports.AutoProvisioningService = AutoProvisioningService = AutoProvisioningService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [tenant_connection_service_1.TenantConnectionService,
        auth_service_1.AuthService])
], AutoProvisioningService);
//# sourceMappingURL=auto-provisioning.service.js.map