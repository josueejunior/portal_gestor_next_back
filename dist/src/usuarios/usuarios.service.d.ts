import { TenantConnectionService } from '../tenant/tenant-connection.service';
import { AuthService } from '../auth/auth.service';
import { AutoProvisioningService } from '../auto-provisioning/auto-provisioning.service';
export interface CreateUsuarioDto {
    email: string;
    nome: string;
    password?: string;
    tipo: 'ADMIN_CLIENTE' | 'SETOR' | 'VEREADOR' | 'CIDADAO';
    setor_id?: string;
    vereador_id?: string;
    ativo?: boolean;
}
export interface UpdateUsuarioDto {
    nome?: string;
    email?: string;
    tipo?: 'ADMIN_CLIENTE' | 'SETOR' | 'VEREADOR' | 'CIDADAO';
    setor_id?: string;
    vereador_id?: string;
    ativo?: boolean;
}
export interface UsuarioListResponse {
    usuarios: any[];
    total: number;
    page: number;
    totalPages: number;
}
export declare class UsuariosService {
    private readonly tenantConnectionService;
    private readonly authService;
    private readonly autoProvisioningService;
    private readonly logger;
    constructor(tenantConnectionService: TenantConnectionService, authService: AuthService, autoProvisioningService: AutoProvisioningService);
    private get tenantConnection();
    findAll(tenantSlug: string, page?: number, limit?: number, search?: string, tipo?: string, ativo?: boolean): Promise<UsuarioListResponse>;
    findOne(tenantSlug: string, id: string): Promise<{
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
    create(tenantSlug: string, createDto: CreateUsuarioDto, currentUserId: string, currentUserType: string): Promise<{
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
    update(tenantSlug: string, id: string, updateDto: UpdateUsuarioDto, currentUserId: string, currentUserType: string): Promise<{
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
    remove(tenantSlug: string, id: string, currentUserId: string, currentUserType: string): Promise<{
        message: string;
    }>;
    resetPassword(tenantSlug: string, id: string, currentUserId: string, currentUserType: string): Promise<{
        message: string;
        tempPassword: string;
    }>;
    getSetores(tenantSlug: string): Promise<{
        id: string;
        nome: string;
        descricao: string;
    }[]>;
    getVereadores(tenantSlug: string): Promise<{
        id: string;
        nome: string;
        nome_urna: string;
        partido: string;
    }[]>;
}
