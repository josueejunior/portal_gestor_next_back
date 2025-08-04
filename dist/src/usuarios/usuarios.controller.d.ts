import { UsuariosService, CreateUsuarioDto, UpdateUsuarioDto } from './usuarios.service';
export declare class UsuariosController {
    private readonly usuariosService;
    constructor(usuariosService: UsuariosService);
    findAll(req: any, page?: number, limit?: number, search?: string, tipo?: string, ativo?: string): Promise<import("./usuarios.service").UsuarioListResponse>;
    findOne(req: any, id: string): Promise<{
        setor: {
            id: string;
            nome: string;
            descricao: string;
        };
        vereador: {
            id: string;
            nome: string;
            nome_urna: string;
            partido: string;
            foto: string;
        };
        id: string;
        nome: string;
        created_at: Date;
        updated_at: Date;
        email: string;
        ativo: boolean;
        tipo: import(".prisma/client").$Enums.TipoUsuario;
        setor_id: string | null;
        vereador_id: string | null;
        last_login: Date | null;
    }>;
    create(req: any, createDto: CreateUsuarioDto): Promise<{
        user: {
            setor: {
                id: string;
                nome: string;
            };
            vereador: {
                id: string;
                nome: string;
                partido: string;
            };
            id: string;
            nome: string;
            created_at: Date;
            updated_at: Date;
            email: string;
            ativo: boolean;
            tipo: import(".prisma/client").$Enums.TipoUsuario;
            setor_id: string | null;
            vereador_id: string | null;
            last_login: Date | null;
        };
        tempPassword: string;
    }>;
    update(req: any, id: string, updateDto: UpdateUsuarioDto): Promise<{
        setor: {
            id: string;
            nome: string;
        };
        vereador: {
            id: string;
            nome: string;
            partido: string;
        };
        id: string;
        nome: string;
        created_at: Date;
        updated_at: Date;
        email: string;
        ativo: boolean;
        tipo: import(".prisma/client").$Enums.TipoUsuario;
        setor_id: string | null;
        vereador_id: string | null;
        last_login: Date | null;
    }>;
    remove(req: any, id: string): Promise<{
        message: string;
    }>;
    resetPassword(req: any, id: string): Promise<{
        message: string;
        tempPassword: string;
    }>;
    getSetores(req: any): Promise<{
        id: string;
        nome: string;
        descricao: string;
    }[]>;
    getVereadores(req: any): Promise<{
        id: string;
        nome: string;
        nome_urna: string;
        partido: string;
    }[]>;
}
