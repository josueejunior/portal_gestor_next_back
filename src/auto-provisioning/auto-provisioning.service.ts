import { Injectable, Logger } from '@nestjs/common';
import { TenantConnectionService } from '../tenant/tenant-connection.service';
import { AuthService } from '../auth/auth.service';

interface NovoTenantConfig {
  nome: string;
  slug: string;
  dominio?: string;
  adminEmail: string;
  adminNome: string;
  adminPassword: string;
  plano?: string;
}

interface ModulosPadrao {
  [tipo: string]: {
    modulos: string[];
    permissoes: {
      [modulo: string]: {
        pode_ler: boolean;
        pode_criar: boolean;
        pode_editar: boolean;
        pode_excluir: boolean;
      };
    };
  };
}

@Injectable()
export class AutoProvisioningService {
  private readonly logger = new Logger(AutoProvisioningService.name);

  constructor(
    private tenantConnection: TenantConnectionService,
    private authService: AuthService,
  ) {}

  // Configuração padrão de módulos por tipo de usuário
  private modulosPadrao: ModulosPadrao = {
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

  /**
   * Cria um novo tenant completo com banco e configurações
   */
  async criarNovoTenant(config: NovoTenantConfig): Promise<{ tenantId: string; databaseName: string }> {
    this.logger.log(`🏗️  Criando novo tenant: ${config.slug}`);

    try {
      // 1. Criar o tenant no sistema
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

      // 2. Configurar módulos padrão
      await this.configurarModulosPadrao(config.slug);

      // 3. Criar usuário admin e configurar permissões
      await this.criarUsuarioAdmin(config.slug, config.adminEmail, config.adminNome, config.adminPassword);

      return {
        tenantId: result.id,
        databaseName: result.database_name,
      };
    } catch (error) {
      this.logger.error(`❌ Erro ao criar tenant ${config.slug}:`, error);
      throw error;
    }
  }

  /**
   * Configura módulos e permissões automaticamente para um novo usuário
   */
  async configurarPermissoesUsuario(tenantSlug: string, usuarioId: string, tipoUsuario: string): Promise<void> {
    this.logger.log(`🔐 Configurando permissões para usuário ${usuarioId} (${tipoUsuario})`);

    try {
      const prisma = await this.tenantConnection.getTenantConnection(tenantSlug);
      
      // Buscar configuração padrão para o tipo de usuário
      const config = this.modulosPadrao[tipoUsuario];
      if (!config) {
        this.logger.warn(`⚠️  Tipo de usuário desconhecido: ${tipoUsuario}`);
        return;
      }

      // Buscar módulos do tenant
      const modulos = await prisma.modulo.findMany({
        where: {
          slug: { in: config.modulos },
          ativo: true,
        },
      });

      // Criar permissões para cada módulo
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

      // Inserir permissões no banco
      if (permissoes.length > 0) {
        await prisma.permissaoUsuario.createMany({
          data: permissoes,
          skipDuplicates: true,
        });

        this.logger.log(`✅ ${permissoes.length} permissões configuradas para usuário ${usuarioId}`);
      }
    } catch (error) {
      this.logger.error(`❌ Erro ao configurar permissões:`, error);
      throw error;
    }
  }

  /**
   * Configura módulos padrão do sistema em um tenant
   */
  private async configurarModulosPadrao(tenantSlug: string): Promise<void> {
    this.logger.log(`🧩 Configurando módulos padrão para tenant: ${tenantSlug}`);

    try {
      const prisma = await this.tenantConnection.getTenantConnection(tenantSlug);

      // Módulos padrão do sistema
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
    } catch (error) {
      this.logger.error(`❌ Erro ao configurar módulos padrão:`, error);
      throw error;
    }
  }

  /**
   * Cria usuário admin inicial do tenant
   */
  private async criarUsuarioAdmin(tenantSlug: string, email: string, nome: string, password: string): Promise<void> {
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

      // Configurar permissões completas para o admin
      await this.configurarPermissoesUsuario(tenantSlug, usuario.id, 'ADMIN_CLIENTE');

      this.logger.log(`✅ Usuário admin criado: ${email}`);
    } catch (error) {
      this.logger.error(`❌ Erro ao criar usuário admin:`, error);
      throw error;
    }
  }

  /**
   * Hook que é chamado quando um novo usuário é criado
   */
  async onNovoUsuarioCriado(tenantSlug: string, usuarioId: string, tipoUsuario: string): Promise<void> {
    this.logger.log(`🎯 Novo usuário detectado: ${usuarioId} (${tipoUsuario})`);
    
    // Configurar permissões automaticamente
    await this.configurarPermissoesUsuario(tenantSlug, usuarioId, tipoUsuario);
  }

  /**
   * Atualiza permissões quando o tipo do usuário muda
   */
  async onTipoUsuarioAlterado(tenantSlug: string, usuarioId: string, novoTipo: string): Promise<void> {
    this.logger.log(`🔄 Tipo de usuário alterado: ${usuarioId} -> ${novoTipo}`);

    try {
      const prisma = await this.tenantConnection.getTenantConnection(tenantSlug);

      // Remover permissões antigas
      await prisma.permissaoUsuario.deleteMany({
        where: { usuario_id: usuarioId },
      });

      // Configurar novas permissões
      await this.configurarPermissoesUsuario(tenantSlug, usuarioId, novoTipo);

      this.logger.log(`✅ Permissões atualizadas para usuário ${usuarioId}`);
    } catch (error) {
      this.logger.error(`❌ Erro ao atualizar permissões:`, error);
      throw error;
    }
  }

  /**
   * Lista todos os tenants do sistema
   */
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

  /**
   * Verifica o status e informações de um tenant
   */
  async verificarStatusTenant(slug: string) {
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

    // Verificar se consegue conectar no banco do tenant
    let connectionStatus = 'disconnected';
    let modulosCount = 0;
    let usuariosCount = 0;
    
    try {
      const tenantPrisma = await this.tenantConnection.getTenantConnection(slug);
      connectionStatus = 'connected';
      
      // Contar módulos e usuários
      const [modulos, usuarios] = await Promise.all([
        tenantPrisma.modulo.count(),
        tenantPrisma.usuario.count(),
      ]);
      
      modulosCount = modulos;
      usuariosCount = usuarios;
    } catch (error) {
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
}
