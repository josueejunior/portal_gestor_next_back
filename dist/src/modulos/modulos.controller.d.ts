import { ModulosService, ModuloUsuario } from './modulos.service';
export declare class ModulosController {
    private readonly modulosService;
    constructor(modulosService: ModulosService);
    getMeusModulos(req: any): Promise<ModuloUsuario[]>;
    verificarPermissao(req: any, moduloSlug: string, acao: 'ler' | 'criar' | 'editar' | 'excluir'): Promise<{
        temPermissao: boolean;
    }>;
}
