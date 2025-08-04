import { Controller, Post, Body, UseGuards, Get, Param } from '@nestjs/common';
import { IsString, IsEmail, IsOptional } from 'class-validator';
import { AutoProvisioningService } from './auto-provisioning.service';
import { AuthGuard } from '../auth/auth.guard';

class CriarTenantDto {
  @IsString()
  nome: string;

  @IsString()
  slug: string;

  @IsOptional()
  @IsString()
  dominio?: string;

  @IsEmail()
  adminEmail: string;

  @IsString()
  adminNome: string;

  @IsString()
  adminPassword: string;

  @IsOptional()
  @IsString()
  plano?: string;
}

class ConfigurarPermissoesDto {
  @IsString()
  usuarioId: string;

  @IsString()
  tipoUsuario: string;
}

@Controller('auto-provisioning')
export class AutoProvisioningController {
  constructor(private readonly autoProvisioningService: AutoProvisioningService) {}

  /**
   * Cria um novo tenant completo (endpoint de teste)
   * POST /auto-provisioning/criar-tenant
   */
  @Post('criar-tenant')
  async criarTenant(@Body() createTenantDto: CriarTenantDto) {
    try {
      const result = await this.autoProvisioningService.criarNovoTenant(createTenantDto);
      return {
        success: true,
        message: 'Tenant criado com sucesso',
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Erro ao criar tenant',
        error: error.message,
      };
    }
  }

  /**
   * Endpoint para testar criação de tenant de demonstração
   * POST /auto-provisioning/criar-demo
   */
  @Post('criar-demo')
  async criarDemo() {
    const demoConfig = {
      nome: 'Município Demo',
      slug: 'demo',
      dominio: 'demo.localhost',
      adminEmail: 'admin@demo.com',
      adminNome: 'Administrador Demo',
      adminPassword: 'demo123',
      plano: 'demo',
    };

    try {
      const result = await this.autoProvisioningService.criarNovoTenant(demoConfig);
      return {
        success: true,
        message: 'Tenant demo criado com sucesso',
        credentials: {
          email: demoConfig.adminEmail,
          password: demoConfig.adminPassword,
        },
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Erro ao criar tenant demo',
        error: error.message,
      };
    }
  }

  /**
   * Configura permissões para um usuário específico
   * POST /auto-provisioning/configurar-permissoes/:tenantSlug
   */
  @Post('configurar-permissoes/:tenantSlug')
  @UseGuards(AuthGuard)
  async configurarPermissoes(
    @Param('tenantSlug') tenantSlug: string,
    @Body() configDto: ConfigurarPermissoesDto,
  ) {
    await this.autoProvisioningService.configurarPermissoesUsuario(
      tenantSlug,
      configDto.usuarioId,
      configDto.tipoUsuario,
    );
    
    return { message: 'Permissões configuradas com sucesso' };
  }

  /**
   * Webhook para quando um novo usuário é criado
   * POST /auto-provisioning/webhook/novo-usuario/:tenantSlug
   */
  @Post('webhook/novo-usuario/:tenantSlug')
  @UseGuards(AuthGuard)
  async webhookNovoUsuario(
    @Param('tenantSlug') tenantSlug: string,
    @Body() userData: { usuarioId: string; tipoUsuario: string },
  ) {
    await this.autoProvisioningService.onNovoUsuarioCriado(
      tenantSlug,
      userData.usuarioId,
      userData.tipoUsuario,
    );
    
    return { message: 'Usuário configurado automaticamente' };
  }

  /**
   * Webhook para quando o tipo de usuário muda
   * POST /auto-provisioning/webhook/tipo-alterado/:tenantSlug
   */
  @Post('webhook/tipo-alterado/:tenantSlug')
  @UseGuards(AuthGuard)
  async webhookTipoAlterado(
    @Param('tenantSlug') tenantSlug: string,
    @Body() userData: { usuarioId: string; novoTipo: string },
  ) {
    await this.autoProvisioningService.onTipoUsuarioAlterado(
      tenantSlug,
      userData.usuarioId,
      userData.novoTipo,
    );
    
    return { message: 'Permissões atualizadas automaticamente' };
  }

  /**
   * Lista todos os tenants criados
   * GET /auto-provisioning/tenants
   */
  @Get('tenants')
  async listarTenants() {
    try {
      const tenants = await this.autoProvisioningService.listarTenants();
      return {
        success: true,
        data: tenants,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Erro ao listar tenants',
        error: error.message,
      };
    }
  }

  /**
   * Verifica o status de um tenant
   * GET /auto-provisioning/status/:slug
   */
  @Get('status/:slug')
  async verificarStatus(@Param('slug') slug: string) {
    try {
      const status = await this.autoProvisioningService.verificarStatusTenant(slug);
      return {
        success: true,
        data: status,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Erro ao verificar status do tenant',
        error: error.message,
      };
    }
  }
}
