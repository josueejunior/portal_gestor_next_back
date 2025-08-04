import { Controller, Get, Post, Body, Patch, Param, Query, UseGuards, Request } from '@nestjs/common';
import { LegislativeService, CreateProposicaoDto, UpdateProposicaoDto, CreateSessaoDto } from './legislative.service';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard, Roles, RequirePermission } from '../auth/roles.guard';
import { TenantGuard, RequireTenant } from '../tenant/tenant.guard';

@Controller('legislative')
@UseGuards(AuthGuard, RolesGuard, TenantGuard)
@RequireTenant()
export class LegislativeController {
  constructor(private readonly legislativeService: LegislativeService) {}

  // ================================
  // PROPOSIÇÕES
  // ================================

  /**
   * Lista proposições do tenant
   * GET /legislative/proposicoes
   */
  @Get('proposicoes')
  @Roles('ADMIN_CLIENTE', 'SETOR', 'VEREADOR', 'CIDADAO')
  async findAllProposicoes(
    @Request() req,
    @Query('tipo') tipo?: string,
    @Query('status') status?: string,
    @Query('vereador_id') vereador_id?: string,
    @Query('ano') ano?: string,
  ) {
    const tenantSlug = req.tenant.slug;
    
    const filters: any = {};
    if (tipo) filters.tipo = tipo;
    if (status) filters.status = status;
    if (vereador_id) filters.vereador_id = vereador_id;
    if (ano) filters.ano = parseInt(ano);

    return this.legislativeService.findAllProposicoes(tenantSlug, filters);
  }

  /**
   * Busca proposição por ID
   * GET /legislative/proposicoes/:id
   */
  @Get('proposicoes/:id')
  @Roles('ADMIN_CLIENTE', 'SETOR', 'VEREADOR', 'CIDADAO')
  async findOneProposicao(@Request() req, @Param('id') id: string) {
    const tenantSlug = req.tenant.slug;
    return this.legislativeService.findOneProposicao(tenantSlug, id);
  }

  /**
   * Cria nova proposição
   * POST /legislative/proposicoes
   */
  @Post('proposicoes')
  @Roles('ADMIN_CLIENTE', 'VEREADOR')
  async createProposicao(@Request() req, @Body() createDto: CreateProposicaoDto) {
    const tenantSlug = req.tenant.slug;
    const userId = req.user.sub;
    const userType = req.user.tipo;

    return this.legislativeService.createProposicao(tenantSlug, createDto, userId, userType);
  }

  /**
   * Atualiza proposição
   * PATCH /legislative/proposicoes/:id
   */
  @Patch('proposicoes/:id')
  @Roles('ADMIN_CLIENTE', 'VEREADOR')
  async updateProposicao(
    @Request() req,
    @Param('id') id: string,
    @Body() updateDto: UpdateProposicaoDto,
  ) {
    const tenantSlug = req.tenant.slug;
    const userId = req.user.sub;
    const userType = req.user.tipo;

    return this.legislativeService.updateProposicao(tenantSlug, id, updateDto, userId, userType);
  }

  // ================================
  // SESSÕES LEGISLATIVAS
  // ================================

  /**
   * Lista sessões legislativas
   * GET /legislative/sessoes
   */
  @Get('sessoes')
  @Roles('ADMIN_CLIENTE', 'SETOR', 'VEREADOR', 'CIDADAO')
  async findAllSessoes(
    @Request() req,
    @Query('tipo') tipo?: string,
    @Query('status') status?: string,
    @Query('ano') ano?: string,
    @Query('mes') mes?: string,
  ) {
    const tenantSlug = req.tenant.slug;
    
    const filters: any = {};
    if (tipo) filters.tipo = tipo;
    if (status) filters.status = status;
    if (ano) filters.ano = parseInt(ano);
    if (mes) filters.mes = parseInt(mes);

    return this.legislativeService.findAllSessoes(tenantSlug, filters);
  }

  /**
   * Busca sessão por ID
   * GET /legislative/sessoes/:id
   */
  @Get('sessoes/:id')
  @Roles('ADMIN_CLIENTE', 'SETOR', 'VEREADOR', 'CIDADAO')
  async findOneSessao(@Request() req, @Param('id') id: string) {
    const tenantSlug = req.tenant.slug;
    return this.legislativeService.findOneSessao(tenantSlug, id);
  }

  /**
   * Cria nova sessão
   * POST /legislative/sessoes
   */
  @Post('sessoes')
  @Roles('ADMIN_CLIENTE', 'SETOR')
  async createSessao(@Request() req, @Body() createDto: CreateSessaoDto) {
    const tenantSlug = req.tenant.slug;
    return this.legislativeService.createSessao(tenantSlug, createDto);
  }

  /**
   * Atualiza presença de vereador em sessão
   * PATCH /legislative/sessoes/:sessaoId/presencas/:vereadorId
   */
  @Patch('sessoes/:sessaoId/presencas/:vereadorId')
  @Roles('ADMIN_CLIENTE', 'SETOR')
  async updatePresenca(
    @Request() req,
    @Param('sessaoId') sessaoId: string,
    @Param('vereadorId') vereadorId: string,
    @Body() body: { presente: boolean; justificativa?: string },
  ) {
    const tenantSlug = req.tenant.slug;
    return this.legislativeService.updatePresenca(
      tenantSlug,
      sessaoId,
      vereadorId,
      body.presente,
      body.justificativa,
    );
  }

  // ================================
  // VEREADORES
  // ================================

  /**
   * Lista vereadores
   * GET /legislative/vereadores
   */
  @Get('vereadores')
  @Roles('ADMIN_CLIENTE', 'SETOR', 'VEREADOR', 'CIDADAO')
  async findAllVereadores(
    @Request() req,
    @Query('ativos') ativos?: string,
  ) {
    const tenantSlug = req.tenant.slug;
    const apenasAtivos = ativos !== 'false';
    
    return this.legislativeService.findAllVereadores(tenantSlug, apenasAtivos);
  }

  /**
   * Busca vereador por ID
   * GET /legislative/vereadores/:id
   */
  @Get('vereadores/:id')
  @Roles('ADMIN_CLIENTE', 'SETOR', 'VEREADOR', 'CIDADAO')
  async findOneVereador(@Request() req, @Param('id') id: string) {
    const tenantSlug = req.tenant.slug;
    return this.legislativeService.findOneVereador(tenantSlug, id);
  }
}
