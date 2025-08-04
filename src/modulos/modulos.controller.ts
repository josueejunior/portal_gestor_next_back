import { Controller, Get, UseGuards, Request, Param } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { TenantGuard } from '../tenant/tenant.guard';
import { ModulosService, ModuloUsuario } from './modulos.service';

@Controller('modulos')
@UseGuards(AuthGuard, TenantGuard)
export class ModulosController {
  constructor(private readonly modulosService: ModulosService) {}

  @Get('meus-modulos')
  async getMeusModulos(@Request() req): Promise<ModuloUsuario[]> {
    const usuarioId = req.user.sub;
    const tenantSlug = req.tenant.slug;
    
    return this.modulosService.getModulosUsuario(usuarioId, tenantSlug);
  }

  @Get('verificar-permissao/:moduloSlug/:acao')
  async verificarPermissao(
    @Request() req,
    @Param('moduloSlug') moduloSlug: string,
    @Param('acao') acao: 'ler' | 'criar' | 'editar' | 'excluir'
  ): Promise<{ temPermissao: boolean }> {
    const usuarioId = req.user.sub;
    const tenantSlug = req.tenant.slug;
    
    const temPermissao = await this.modulosService.verificarPermissao(
      usuarioId, 
      tenantSlug, 
      moduloSlug, 
      acao
    );
    
    return { temPermissao };
  }
}
