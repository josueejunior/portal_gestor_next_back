import { AutoProvisioningService } from './auto-provisioning.service';
declare class CriarTenantDto {
    nome: string;
    slug: string;
    dominio?: string;
    adminEmail: string;
    adminNome: string;
    adminPassword: string;
    plano?: string;
}
declare class ConfigurarPermissoesDto {
    usuarioId: string;
    tipoUsuario: string;
}
export declare class AutoProvisioningController {
    private readonly autoProvisioningService;
    constructor(autoProvisioningService: AutoProvisioningService);
    criarTenant(createTenantDto: CriarTenantDto): Promise<{
        success: boolean;
        message: string;
        data: {
            tenantId: string;
            databaseName: string;
        };
        error?: undefined;
    } | {
        success: boolean;
        message: string;
        error: any;
        data?: undefined;
    }>;
    criarDemo(): Promise<{
        success: boolean;
        message: string;
        credentials: {
            email: string;
            password: string;
        };
        data: {
            tenantId: string;
            databaseName: string;
        };
        error?: undefined;
    } | {
        success: boolean;
        message: string;
        error: any;
        credentials?: undefined;
        data?: undefined;
    }>;
    configurarPermissoes(tenantSlug: string, configDto: ConfigurarPermissoesDto): Promise<{
        message: string;
    }>;
    webhookNovoUsuario(tenantSlug: string, userData: {
        usuarioId: string;
        tipoUsuario: string;
    }): Promise<{
        message: string;
    }>;
    webhookTipoAlterado(tenantSlug: string, userData: {
        usuarioId: string;
        novoTipo: string;
    }): Promise<{
        message: string;
    }>;
    listarTenants(): Promise<{
        success: boolean;
        data: {
            id: string;
            nome: string;
            slug: string;
            dominio: string;
            status: import(".prisma/client").$Enums.TenantStatus;
            plano: string;
            created_at: Date;
            updated_at: Date;
        }[];
        message?: undefined;
        error?: undefined;
    } | {
        success: boolean;
        message: string;
        error: any;
        data?: undefined;
    }>;
    verificarStatus(slug: string): Promise<{
        success: boolean;
        data: {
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
        };
        message?: undefined;
        error?: undefined;
    } | {
        success: boolean;
        message: string;
        error: any;
        data?: undefined;
    }>;
}
export {};
