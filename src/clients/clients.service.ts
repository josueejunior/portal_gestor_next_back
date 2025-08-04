import { Injectable, ConflictException, NotFoundException, Logger } from '@nestjs/common';
import { TenantConnectionService } from '../tenant/tenant-connection.service';
import { AuthService } from '../auth/auth.service';
import { AutoProvisioningService } from '../auto-provisioning/auto-provisioning.service';

export interface CreateTenantDto {
  nome: string;
  slug: string;
  dominio?: string;
  plano?: string;
  adminEmail: string;
  adminNome: string;
  adminPassword?: string; // se não fornecido, gera automaticamente
}

export interface UpdateTenantDto {
  nome?: string;
  dominio?: string;
  plano?: string;
  status?: 'ATIVO' | 'INATIVO' | 'SUSPENSO' | 'MANUTENCAO';
}

@Injectable()
export class ClientsService {
  private readonly logger = new Logger(ClientsService.name);

  constructor(
    private tenantConnection: TenantConnectionService,
    private authService: AuthService,
    private autoProvisioningService: AutoProvisioningService,
  ) {}

  /**
   * Lista todos os clientes/tenants
   */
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

  /**
   * Busca cliente por ID
   */
  async findOne(id: string) {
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
      throw new NotFoundException('Cliente não encontrado');
    }

    return tenant;
  }

  /**
   * Cria novo cliente/tenant com auto-provisioning completo
   */
  async create(createDto: CreateTenantDto) {
    const masterPrisma = this.tenantConnection.getMasterConnection();

    // Verifica se slug já existe
    const existingTenant = await masterPrisma.tenant.findUnique({
      where: { slug: createDto.slug },
    });

    if (existingTenant) {
      throw new ConflictException('Slug já está em uso');
    }

    // Verifica se email já existe
    if (createDto.adminEmail) {
      const existingEmail = await masterPrisma.adminMaster.findUnique({
        where: { email: createDto.adminEmail },
      });

      if (existingEmail) {
        throw new ConflictException('Email já está em uso');
      }
    }

    // Gera senha se não fornecida
    const adminPassword = createDto.adminPassword || this.authService.generateRandomPassword();

    try {
      // Usa o AutoProvisioningService para criar tudo automaticamente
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

      // Buscar os dados completos do tenant criado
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

    } catch (error) {
      this.logger.error(`Erro ao criar cliente com auto-provisioning:`, error);
      throw error;
    }
  }

  /**
   * Atualiza cliente
   */
  async update(id: string, updateDto: UpdateTenantDto) {
    const masterPrisma = this.tenantConnection.getMasterConnection();

    const tenant = await masterPrisma.tenant.findUnique({
      where: { id },
    });

    if (!tenant) {
      throw new NotFoundException('Cliente não encontrado');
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

  /**
   * Remove cliente (soft delete)
   */
  async remove(id: string) {
    const masterPrisma = this.tenantConnection.getMasterConnection();

    const tenant = await masterPrisma.tenant.findUnique({
      where: { id },
    });

    if (!tenant) {
      throw new NotFoundException('Cliente não encontrado');
    }

    // Desativa ao invés de deletar
    await masterPrisma.tenant.update({
      where: { id },
      data: {
        status: 'INATIVO',
        updated_at: new Date(),
      },
    });

    // Fecha conexão do tenant
    await this.tenantConnection.closeTenantConnection(tenant.slug);

    this.logger.log(`Cliente desativado: ${tenant.slug}`);
    return { message: 'Cliente desativado com sucesso' };
  }

  /**
   * Obtém estatísticas do cliente
   */
  async getStatistics(tenantSlug: string) {
    try {
      const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);

      const [
        totalUsuarios,
        totalNoticias,
        totalLicitacoes,
        totalProposicoes,
        totalAtendimentos,
      ] = await Promise.all([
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

    } catch (error) {
      this.logger.error(`Erro ao obter estatísticas do tenant ${tenantSlug}:`, error);
      throw error;
    }
  }

  /**
   * Testa conexão com banco do tenant
   */
  async testConnection(tenantSlug: string) {
    try {
      const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);
      
      // Testa com uma query simples
      await tenantPrisma.$queryRaw`SELECT 1`;
      
      return { 
        status: 'success',
        message: 'Conexão estabelecida com sucesso',
        timestamp: new Date(),
      };

    } catch (error) {
      this.logger.error(`Erro na conexão com tenant ${tenantSlug}:`, error);
      return {
        status: 'error',
        message: error.message,
        timestamp: new Date(),
      };
    }
  }
}
