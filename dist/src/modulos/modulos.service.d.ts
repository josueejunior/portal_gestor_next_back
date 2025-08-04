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
export declare class ModulosService {
    private tenantConnection;
    constructor(tenantConnection: TenantConnectionService);
    getModulosUsuario(usuarioId: string, tenantSlug: string): Promise<ModuloUsuario[]>;
    verificarPermissao(usuarioId: string, tenantSlug: string, moduloSlug: string, acao: 'ler' | 'criar' | 'editar' | 'excluir'): Promise<boolean>;
}
