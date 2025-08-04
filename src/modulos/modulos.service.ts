import { Injectable } from '@nestjs/common';
import { TenantConnectionService } from '../tenant/tenant-connection.service';

export interface ModuloUsuario {
  id: string;
  nome: string;
  slug: string;
  icone?: string;
  cor?: string;
  ordem: number;
  submenu?: SubModuloUsuario[];
  permissoes: {
    pode_ler: boolean;
    pode_criar: boolean;
    pode_editar: boolean;
    pode_excluir: boolean;
  };
}

export interface SubModuloUsuario {
  id: string;
  nome: string;
  slug: string;
  rota?: string;
  icone?: string;
  ordem: number;
  permissoes: {
    pode_ler: boolean;
    pode_criar: boolean;
    pode_editar: boolean;
    pode_excluir: boolean;
  };
}

@Injectable()
export class ModulosService {
  constructor(private tenantConnection: TenantConnectionService) {}

  async getModulosUsuario(usuarioId: string, tenantSlug: string): Promise<ModuloUsuario[]> {
    const prisma = await this.tenantConnection.getTenantConnection(tenantSlug);
    
    // Buscar permissões do usuário com módulos e submódulos
    const permissoes = await prisma.permissaoUsuario.findMany({
      where: {
        usuario_id: usuarioId,
        ativo: true,
      },
      include: {
        modulo: {
          include: {
            submenu: {
              where: { ativo: true },
              orderBy: { ordem: 'asc' },
            },
          },
        },
        sub_modulo: true,
      },
      orderBy: {
        modulo: {
          ordem: 'asc',
        },
      },
    });

    // Agrupar por módulo
    const modulosMap = new Map<string, ModuloUsuario>();

    for (const permissao of permissoes) {
      if (permissao.modulo) {
        const moduloId = permissao.modulo.id;
        
        if (!modulosMap.has(moduloId)) {
          modulosMap.set(moduloId, {
            id: permissao.modulo.id,
            nome: permissao.modulo.nome,
            slug: permissao.modulo.slug,
            icone: permissao.modulo.icone,
            cor: permissao.modulo.cor,
            ordem: permissao.modulo.ordem,
            submenu: [],
            permissoes: {
              pode_ler: permissao.pode_ler,
              pode_criar: permissao.pode_criar,
              pode_editar: permissao.pode_editar,
              pode_excluir: permissao.pode_excluir,
            },
          });
        }

        // Adicionar submódulos se o usuário tiver permissão para o módulo
        const modulo = modulosMap.get(moduloId)!;
        
        // Buscar permissões específicas para submódulos
        const submodulosPermissoes = await prisma.permissaoUsuario.findMany({
          where: {
            usuario_id: usuarioId,
            modulo_id: moduloId,
            sub_modulo_id: { not: null },
            ativo: true,
          },
          include: {
            sub_modulo: true,
          },
        });

        // Se houver permissões específicas para submódulos, usar elas
        if (submodulosPermissoes.length > 0) {
          for (const subPermissao of submodulosPermissoes) {
            if (subPermissao.sub_modulo) {
              modulo.submenu!.push({
                id: subPermissao.sub_modulo.id,
                nome: subPermissao.sub_modulo.nome,
                slug: subPermissao.sub_modulo.slug,
                rota: subPermissao.sub_modulo.rota,
                icone: subPermissao.sub_modulo.icone,
                ordem: subPermissao.sub_modulo.ordem,
                permissoes: {
                  pode_ler: subPermissao.pode_ler,
                  pode_criar: subPermissao.pode_criar,
                  pode_editar: subPermissao.pode_editar,
                  pode_excluir: subPermissao.pode_excluir,
                },
              });
            }
          }
        } else {
          // Se não houver permissões específicas, usar os submódulos do módulo
          for (const submenu of permissao.modulo.submenu) {
            modulo.submenu!.push({
              id: submenu.id,
              nome: submenu.nome,
              slug: submenu.slug,
              rota: submenu.rota,
              icone: submenu.icone,
              ordem: submenu.ordem,
              permissoes: modulo.permissoes, // Herdar permissões do módulo
            });
          }
        }
      }
    }

    return Array.from(modulosMap.values()).sort((a, b) => a.ordem - b.ordem);
  }

  async verificarPermissao(usuarioId: string, tenantSlug: string, moduloSlug: string, acao: 'ler' | 'criar' | 'editar' | 'excluir'): Promise<boolean> {
    const prisma = await this.tenantConnection.getTenantConnection(tenantSlug);
    
    const permissao = await prisma.permissaoUsuario.findFirst({
      where: {
        usuario_id: usuarioId,
        ativo: true,
        modulo: {
          slug: moduloSlug,
        },
      },
    });

    if (!permissao) return false;

    switch (acao) {
      case 'ler': return permissao.pode_ler;
      case 'criar': return permissao.pode_criar;
      case 'editar': return permissao.pode_editar;
      case 'excluir': return permissao.pode_excluir;
      default: return false;
    }
  }
}
