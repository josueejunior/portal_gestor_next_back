import { TenantConnectionService } from '../tenant/tenant-connection.service';
import { AuthService } from '../auth/auth.service';
interface NovoTenantConfig {
    nome: string;
    slug: string;
    dominio?: string;
    adminEmail: string;
    adminNome: string;
    adminPassword: string;
    plano?: string;
}
export declare class AutoProvisioningService {
    private tenantConnection;
    private authService;
    private readonly logger;
    constructor(tenantConnection: TenantConnectionService, authService: AuthService);
    private modulosPadrao;
    criarNovoTenant(config: NovoTenantConfig): Promise<{
        tenantId: string;
        databaseName: string;
    }>;
    configurarPermissoesUsuario(tenantSlug: string, usuarioId: string, tipoUsuario: string): Promise<void>;
    private configurarModulosPadrao;
    private criarUsuarioAdmin;
    onNovoUsuarioCriado(tenantSlug: string, usuarioId: string, tipoUsuario: string): Promise<void>;
    onTipoUsuarioAlterado(tenantSlug: string, usuarioId: string, novoTipo: string): Promise<void>;
    listarTenants(): Promise<{
        id: string;
        nome: string;
        slug: string;
        dominio: string;
        status: import(".prisma/client").$Enums.TenantStatus;
        plano: string;
        created_at: Date;
        updated_at: Date;
    }[]>;
    verificarStatusTenant(slug: string): Promise<{
        connectionStatus: string;
        stats: {
            modulosCount: number;
            usuariosCount: number;
        };
        id: string;
        nome: string;
        slug: string;
        dominio: string;
        status: import(".prisma/client").$Enums.TenantStatus;
        database_name: string;
        plano: string;
        created_at: Date;
        updated_at: Date;
    }>;
}
export {};
