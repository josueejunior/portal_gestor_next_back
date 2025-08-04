import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { UsuariosService, CreateUsuarioDto, UpdateUsuarioDto } from './usuarios.service';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard, Roles } from '../auth/roles.guard';
import { TenantGuard, RequireTenant } from '../tenant/tenant.guard';

@Controller('usuarios')
@UseGuards(AuthGuard, RolesGuard, TenantGuard)
@RequireTenant()
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  /**
   * Lista usuários do tenant com paginação e filtros
   * GET /usuarios?page=1&limit=10&search=joao&tipo=SETOR&ativo=true
   */
  @Get()
  @Roles('ADMIN_CLIENTE', 'SETOR')
  async findAll(
    @Request() req,
    @Query('page', ParseIntPipe) page: number = 1,
    @Query('limit', ParseIntPipe) limit: number = 10,
    @Query('search') search?: string,
    @Query('tipo') tipo?: string,
    @Query('ativo') ativo?: string,
  ) {
    const tenantSlug = req.tenant.slug;
    const ativoBoolean = ativo === 'true' ? true : ativo === 'false' ? false : undefined;

    return this.usuariosService.findAll(
      tenantSlug,
      page,
      limit,
      search,
      tipo,
      ativoBoolean,
    );
  }

  /**
   * Busca usuário por ID
   * GET /usuarios/:id
   */
  @Get(':id')
  @Roles('ADMIN_CLIENTE', 'SETOR', 'VEREADOR')
  async findOne(@Request() req, @Param('id') id: string) {
    const tenantSlug = req.tenant.slug;
    return this.usuariosService.findOne(tenantSlug, id);
  }

  /**
   * Cria novo usuário
   * POST /usuarios
   */
  @Post()
  @Roles('ADMIN_CLIENTE')
  async create(@Request() req, @Body() createDto: CreateUsuarioDto) {
    const tenantSlug = req.tenant.slug;
    const currentUserId = req.user.sub;
    const currentUserType = req.user.tipo;

    return this.usuariosService.create(tenantSlug, createDto, currentUserId, currentUserType);
  }

  /**
   * Atualiza usuário
   * PATCH /usuarios/:id
   */
  @Patch(':id')
  @Roles('ADMIN_CLIENTE', 'SETOR', 'VEREADOR')
  async update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateDto: UpdateUsuarioDto,
  ) {
    const tenantSlug = req.tenant.slug;
    const currentUserId = req.user.sub;
    const currentUserType = req.user.tipo;

    return this.usuariosService.update(tenantSlug, id, updateDto, currentUserId, currentUserType);
  }

  /**
   * Remove usuário
   * DELETE /usuarios/:id
   */
  @Delete(':id')
  @Roles('ADMIN_CLIENTE')
  async remove(@Request() req, @Param('id') id: string) {
    const tenantSlug = req.tenant.slug;
    const currentUserId = req.user.sub;
    const currentUserType = req.user.tipo;

    return this.usuariosService.remove(tenantSlug, id, currentUserId, currentUserType);
  }

  /**
   * Redefine senha do usuário
   * POST /usuarios/:id/reset-password
   */
  @Post(':id/reset-password')
  @Roles('ADMIN_CLIENTE', 'SETOR', 'VEREADOR')
  async resetPassword(@Request() req, @Param('id') id: string) {
    const tenantSlug = req.tenant.slug;
    const currentUserId = req.user.sub;
    const currentUserType = req.user.tipo;

    return this.usuariosService.resetPassword(tenantSlug, id, currentUserId, currentUserType);
  }

  /**
   * Lista setores disponíveis
   * GET /usuarios/options/setores
   */
  @Get('options/setores')
  @Roles('ADMIN_CLIENTE', 'SETOR')
  async getSetores(@Request() req) {
    const tenantSlug = req.tenant.slug;
    return this.usuariosService.getSetores(tenantSlug);
  }

  /**
   * Lista vereadores disponíveis
   * GET /usuarios/options/vereadores
   */
  @Get('options/vereadores')
  @Roles('ADMIN_CLIENTE', 'SETOR')
  async getVereadores(@Request() req) {
    const tenantSlug = req.tenant.slug;
    return this.usuariosService.getVereadores(tenantSlug);
  }
}
