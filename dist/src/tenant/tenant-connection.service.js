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
var TenantConnectionService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantConnectionService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const config_1 = require("@nestjs/config");
let TenantConnectionService = TenantConnectionService_1 = class TenantConnectionService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(TenantConnectionService_1.name);
        this.connections = new Map();
        this.masterPrisma = new client_1.PrismaClient({
            datasources: {
                db: {
                    url: this.configService.get('DATABASE_URL'),
                },
            },
        });
    }
    getMasterConnection() {
        return this.masterPrisma;
    }
    async getTenantConnection(tenantSlug) {
        if (this.connections.has(tenantSlug)) {
            return this.connections.get(tenantSlug).prisma;
        }
        const tenant = await this.masterPrisma.tenant.findUnique({
            where: { slug: tenantSlug, status: 'ATIVO' },
        });
        if (!tenant) {
            throw new Error(`Tenant '${tenantSlug}' não encontrado ou inativo`);
        }
        const tenantDatabaseUrl = this.buildTenantDatabaseUrl(tenant);
        const prismaClient = new client_1.PrismaClient({
            datasources: {
                db: {
                    url: tenantDatabaseUrl,
                },
            },
        });
        try {
            await prismaClient.$connect();
            this.logger.log(`Conexão estabelecida com banco do tenant: ${tenantSlug}`);
        }
        catch (error) {
            this.logger.error(`Erro ao conectar com banco do tenant ${tenantSlug}:`, error);
            throw new Error(`Falha na conexão com banco do tenant: ${tenantSlug}`);
        }
        this.connections.set(tenantSlug, {
            prisma: prismaClient,
            database_name: tenant.database_name,
            created_at: new Date(),
        });
        return prismaClient;
    }
    buildTenantDatabaseUrl(tenant) {
        const host = tenant.database_host;
        const port = tenant.database_port;
        const user = tenant.database_user;
        const password = tenant.database_password;
        const database = tenant.database_name;
        return `mysql://${user}:${password}@${host}:${port}/${database}`;
    }
    async getActiveTenants() {
        return this.masterPrisma.tenant.findMany({
            where: { status: 'ATIVO' },
            select: {
                id: true,
                nome: true,
                slug: true,
                dominio: true,
                plano: true,
                created_at: true,
            },
        });
    }
    async createTenant(data) {
        const { slug, adminEmail, adminNome, adminPassword, ...tenantData } = data;
        const databaseName = `${this.configService.get('TENANT_DB_PREFIX')}${slug}`;
        const dbConfig = {
            database_name: databaseName,
            database_host: this.configService.get('DB_HOST'),
            database_port: parseInt(this.configService.get('DB_PORT')),
            database_user: this.configService.get('DB_USER'),
            database_password: this.configService.get('DB_PASSWORD'),
        };
        try {
            const tenant = await this.masterPrisma.tenant.create({
                data: {
                    ...tenantData,
                    slug,
                    ...dbConfig,
                },
            });
            await this.createTenantDatabase(databaseName);
            await this.runTenantMigrations(databaseName);
            await this.createTenantAdmin(slug, {
                email: adminEmail,
                nome: adminNome,
                password: adminPassword,
            });
            this.logger.log(`Tenant '${slug}' criado com sucesso`);
            return tenant;
        }
        catch (error) {
            this.logger.error(`Erro ao criar tenant '${slug}':`, error);
            try {
                await this.masterPrisma.tenant.delete({ where: { slug } });
            }
            catch { }
            throw error;
        }
    }
    async createTenantDatabase(databaseName) {
        const adminConnection = new client_1.PrismaClient({
            datasources: {
                db: {
                    url: `mysql://${this.configService.get('DB_USER')}:${this.configService.get('DB_PASSWORD')}@${this.configService.get('DB_HOST')}:${this.configService.get('DB_PORT')}/mysql`,
                },
            },
        });
        try {
            await adminConnection.$executeRawUnsafe(`CREATE DATABASE IF NOT EXISTS \`${databaseName}\``);
            this.logger.log(`Banco '${databaseName}' criado com sucesso`);
        }
        finally {
            await adminConnection.$disconnect();
        }
    }
    async runTenantMigrations(databaseName) {
        this.logger.log(`Executando migrations no banco '${databaseName}'`);
        try {
            const tenantDatabaseUrl = `mysql://${this.configService.get('DB_USER')}:${this.configService.get('DB_PASSWORD')}@${this.configService.get('DB_HOST')}:${this.configService.get('DB_PORT')}/${databaseName}`;
            const tenantPrisma = new client_1.PrismaClient({
                datasources: {
                    db: {
                        url: tenantDatabaseUrl,
                    },
                },
            });
            const createTablesSQL = `
        -- Tabela de usuários
        CREATE TABLE IF NOT EXISTS usuarios (
          id VARCHAR(191) NOT NULL PRIMARY KEY,
          email VARCHAR(191) NOT NULL UNIQUE,
          nome VARCHAR(191) NOT NULL,
          password VARCHAR(191) NOT NULL,
          tipo ENUM('ADMIN_CLIENTE', 'SETOR', 'VEREADOR', 'CIDADAO') NOT NULL,
          ativo BOOLEAN NOT NULL DEFAULT true,
          setor_id VARCHAR(191),
          vereador_id VARCHAR(191),
          created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
          updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
          last_login DATETIME(3)
        );

        -- Tabela de setores
        CREATE TABLE IF NOT EXISTS setores (
          id VARCHAR(191) NOT NULL PRIMARY KEY,
          nome VARCHAR(191) NOT NULL,
          descricao TEXT,
          ativo BOOLEAN NOT NULL DEFAULT true,
          permissoes JSON NOT NULL,
          created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
          updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
        );

        -- Tabela de vereadores
        CREATE TABLE IF NOT EXISTS vereadores (
          id VARCHAR(191) NOT NULL PRIMARY KEY,
          nome VARCHAR(191) NOT NULL,
          nome_urna VARCHAR(191),
          partido VARCHAR(191),
          foto VARCHAR(191),
          biografia TEXT,
          ativo BOOLEAN NOT NULL DEFAULT true,
          email VARCHAR(191),
          telefone VARCHAR(191),
          gabinete VARCHAR(191),
          created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
          updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
        );

        -- Tabela de proposições
        CREATE TABLE IF NOT EXISTS proposicoes (
          id VARCHAR(191) NOT NULL PRIMARY KEY,
          numero VARCHAR(191) NOT NULL,
          ano INT NOT NULL,
          tipo ENUM('PROJETO_LEI', 'INDICACAO', 'REQUERIMENTO', 'MOCAO', 'DECRETO_LEGISLATIVO') NOT NULL,
          ementa TEXT NOT NULL,
          justificativa TEXT,
          status ENUM('TRAMITANDO', 'APROVADO', 'REJEITADO', 'RETIRADO', 'ARQUIVADO') NOT NULL DEFAULT 'TRAMITANDO',
          vereador_id VARCHAR(191) NOT NULL,
          data_criacao DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
          data_votacao DATETIME(3),
          resultado ENUM('APROVADO', 'REJEITADO', 'EMPATADO'),
          created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
          updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
        );

        -- Tabela de sessões legislativas
        CREATE TABLE IF NOT EXISTS sessoes_legislativas (
          id VARCHAR(191) NOT NULL PRIMARY KEY,
          numero INT NOT NULL,
          tipo ENUM('ORDINARIA', 'EXTRAORDINARIA', 'SOLENE', 'PUBLICA') NOT NULL,
          data_hora DATETIME(3) NOT NULL,
          local VARCHAR(191) NOT NULL DEFAULT 'Plenário da Câmara',
          status ENUM('AGENDADA', 'EM_ANDAMENTO', 'FINALIZADA', 'CANCELADA', 'ADIADA') NOT NULL DEFAULT 'AGENDADA',
          pauta TEXT,
          ata TEXT,
          video_url VARCHAR(191),
          audio_url VARCHAR(191),
          created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
          updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
        );

        -- Tabela de presenças
        CREATE TABLE IF NOT EXISTS presencas_vereadores (
          id VARCHAR(191) NOT NULL PRIMARY KEY,
          sessao_id VARCHAR(191) NOT NULL,
          vereador_id VARCHAR(191) NOT NULL,
          presente BOOLEAN NOT NULL DEFAULT false,
          justificativa VARCHAR(191),
          UNIQUE KEY unique_sessao_vereador (sessao_id, vereador_id)
        );

        -- Tabela de notícias
        CREATE TABLE IF NOT EXISTS noticias (
          id VARCHAR(191) NOT NULL PRIMARY KEY,
          titulo VARCHAR(191) NOT NULL,
          resumo TEXT,
          conteudo TEXT NOT NULL,
          slug VARCHAR(191) NOT NULL UNIQUE,
          destaque BOOLEAN NOT NULL DEFAULT false,
          publicada BOOLEAN NOT NULL DEFAULT false,
          imagem VARCHAR(191),
          galeria JSON,
          autor VARCHAR(191) NOT NULL,
          tags VARCHAR(191),
          visualizacoes INT NOT NULL DEFAULT 0,
          data_publicacao DATETIME(3),
          created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
          updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
        );

        -- Tabela de licitações
        CREATE TABLE IF NOT EXISTS licitacoes (
          id VARCHAR(191) NOT NULL PRIMARY KEY,
          numero VARCHAR(191) NOT NULL,
          ano INT NOT NULL,
          modalidade ENUM('CONVITE', 'TOMADA_PRECOS', 'CONCORRENCIA', 'PREGAO', 'DISPENSA', 'INEXIGIBILIDADE') NOT NULL,
          objeto TEXT NOT NULL,
          valor_estimado DECIMAL(15,2),
          status ENUM('PUBLICADO', 'EM_ANDAMENTO', 'FINALIZADO', 'CANCELADO', 'DESERTO', 'FRACASSADO') NOT NULL,
          data_abertura DATETIME(3),
          data_entrega DATETIME(3),
          edital_url VARCHAR(191),
          resultado_url VARCHAR(191),
          empresa_vencedora VARCHAR(191),
          valor_vencedor DECIMAL(15,2),
          created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
          updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
        );

        -- Tabela de documentos
        CREATE TABLE IF NOT EXISTS documentos (
          id VARCHAR(191) NOT NULL PRIMARY KEY,
          titulo VARCHAR(191) NOT NULL,
          descricao TEXT,
          categoria ENUM('LEI', 'DECRETO', 'PORTARIA', 'RESOLUCAO', 'ATA', 'REGIMENTO', 'ORGANOGRAMA', 'OUTROS') NOT NULL,
          arquivo_url VARCHAR(191) NOT NULL,
          publico BOOLEAN NOT NULL DEFAULT true,
          tamanho BIGINT,
          tipo_arquivo VARCHAR(191),
          autor VARCHAR(191),
          created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
          updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
        );

        -- Tabela de módulos do sistema
        CREATE TABLE IF NOT EXISTS modulos (
          id VARCHAR(191) NOT NULL PRIMARY KEY,
          nome VARCHAR(191) NOT NULL,
          slug VARCHAR(191) NOT NULL UNIQUE,
          descricao TEXT,
          icone VARCHAR(191),
          cor VARCHAR(191),
          ordem INT NOT NULL DEFAULT 0,
          ativo BOOLEAN NOT NULL DEFAULT true,
          created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
          updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
        );

        -- Tabela de sub-módulos
        CREATE TABLE IF NOT EXISTS sub_modulos (
          id VARCHAR(191) NOT NULL PRIMARY KEY,
          modulo_id VARCHAR(191) NOT NULL,
          nome VARCHAR(191) NOT NULL,
          slug VARCHAR(191) NOT NULL,
          descricao TEXT,
          icone VARCHAR(191),
          ordem INT NOT NULL DEFAULT 0,
          ativo BOOLEAN NOT NULL DEFAULT true,
          created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
          updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
          UNIQUE KEY unique_modulo_slug (modulo_id, slug)
        );

        -- Tabela de permissões de usuários
        CREATE TABLE IF NOT EXISTS permissoes_usuario (
          id VARCHAR(191) NOT NULL PRIMARY KEY,
          usuario_id VARCHAR(191) NOT NULL,
          modulo_id VARCHAR(191) NOT NULL,
          sub_modulo_id VARCHAR(191),
          pode_ler BOOLEAN NOT NULL DEFAULT false,
          pode_criar BOOLEAN NOT NULL DEFAULT false,
          pode_editar BOOLEAN NOT NULL DEFAULT false,
          pode_excluir BOOLEAN NOT NULL DEFAULT false,
          ativo BOOLEAN NOT NULL DEFAULT true,
          created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
          updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
          UNIQUE KEY unique_usuario_modulo (usuario_id, modulo_id, sub_modulo_id)
        );

        -- Tabela de atendimentos
        CREATE TABLE IF NOT EXISTS atendimentos_cidadao (
          id VARCHAR(191) NOT NULL PRIMARY KEY,
          protocolo VARCHAR(191) NOT NULL UNIQUE,
          nome_cidadao VARCHAR(191) NOT NULL,
          email_cidadao VARCHAR(191) NOT NULL,
          telefone VARCHAR(191),
          assunto VARCHAR(191) NOT NULL,
          mensagem TEXT NOT NULL,
          categoria ENUM('INFORMACAO', 'RECLAMACAO', 'SUGESTAO', 'DENUNCIA', 'SOLICITACAO', 'ELOGIO') NOT NULL,
          status ENUM('ABERTO', 'EM_ANDAMENTO', 'RESPONDIDO', 'FECHADO') NOT NULL DEFAULT 'ABERTO',
          resposta TEXT,
          respondido_por VARCHAR(191),
          data_resposta DATETIME(3),
          created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
          updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
        );

        -- Tabela de configurações
        CREATE TABLE IF NOT EXISTS configuracoes_sistema (
          id VARCHAR(191) NOT NULL PRIMARY KEY,
          chave VARCHAR(191) NOT NULL UNIQUE,
          valor TEXT NOT NULL,
          tipo VARCHAR(191) NOT NULL DEFAULT 'string',
          descricao VARCHAR(191),
          updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
        );

        -- Foreign Keys
        ALTER TABLE usuarios ADD CONSTRAINT fk_usuarios_setor 
          FOREIGN KEY (setor_id) REFERENCES setores(id) ON DELETE SET NULL;
        
        ALTER TABLE usuarios ADD CONSTRAINT fk_usuarios_vereador 
          FOREIGN KEY (vereador_id) REFERENCES vereadores(id) ON DELETE SET NULL;
        
        ALTER TABLE proposicoes ADD CONSTRAINT fk_proposicoes_vereador 
          FOREIGN KEY (vereador_id) REFERENCES vereadores(id) ON DELETE CASCADE;
        
        ALTER TABLE presencas_vereadores ADD CONSTRAINT fk_presencas_sessao 
          FOREIGN KEY (sessao_id) REFERENCES sessoes_legislativas(id) ON DELETE CASCADE;
        
        ALTER TABLE presencas_vereadores ADD CONSTRAINT fk_presencas_vereador 
          FOREIGN KEY (vereador_id) REFERENCES vereadores(id) ON DELETE CASCADE;

        -- Foreign Keys para módulos e permissões
        ALTER TABLE sub_modulos ADD CONSTRAINT fk_sub_modulos_modulo
          FOREIGN KEY (modulo_id) REFERENCES modulos(id) ON DELETE CASCADE;

        ALTER TABLE permissoes_usuario ADD CONSTRAINT fk_permissoes_usuario
          FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE;

        ALTER TABLE permissoes_usuario ADD CONSTRAINT fk_permissoes_modulo
          FOREIGN KEY (modulo_id) REFERENCES modulos(id) ON DELETE CASCADE;

        ALTER TABLE permissoes_usuario ADD CONSTRAINT fk_permissoes_sub_modulo
          FOREIGN KEY (sub_modulo_id) REFERENCES sub_modulos(id) ON DELETE CASCADE;
      `;
            const statements = createTablesSQL.split(';').filter(stmt => stmt.trim());
            for (const statement of statements) {
                if (statement.trim()) {
                    await tenantPrisma.$executeRawUnsafe(statement.trim());
                }
            }
            await tenantPrisma.$disconnect();
            this.logger.log(`Migrations executadas com sucesso no banco '${databaseName}'`);
        }
        catch (error) {
            this.logger.error(`Erro ao executar migrations no banco '${databaseName}':`, error);
            throw error;
        }
    }
    async createTenantAdmin(tenantSlug, adminData) {
        const tenantPrisma = await this.getTenantConnection(tenantSlug);
        const hashedPassword = adminData.password;
        await tenantPrisma.usuario.create({
            data: {
                email: adminData.email,
                nome: adminData.nome,
                password: hashedPassword,
                tipo: 'ADMIN_CLIENTE',
                ativo: true,
            },
        });
        this.logger.log(`Admin criado para tenant '${tenantSlug}': ${adminData.email}`);
    }
    async closeAllConnections() {
        for (const [slug, connection] of this.connections) {
            await connection.prisma.$disconnect();
            this.logger.log(`Conexão fechada para tenant: ${slug}`);
        }
        await this.masterPrisma.$disconnect();
        this.connections.clear();
    }
    async closeTenantConnection(tenantSlug) {
        const connection = this.connections.get(tenantSlug);
        if (connection) {
            await connection.prisma.$disconnect();
            this.connections.delete(tenantSlug);
            this.logger.log(`Conexão fechada para tenant: ${tenantSlug}`);
        }
    }
};
exports.TenantConnectionService = TenantConnectionService;
exports.TenantConnectionService = TenantConnectionService = TenantConnectionService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], TenantConnectionService);
//# sourceMappingURL=tenant-connection.service.js.map