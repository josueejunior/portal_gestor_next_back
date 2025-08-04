import { TenantConnectionService } from '../tenant/tenant-connection.service';
import { AuthService } from '../auth/auth.service';
import { AutoProvisioningService } from '../auto-provisioning/auto-provisioning.service';
export interface CreateTenantDto {
    nome: string;
    slug: string;
    dominio?: string;
    plano?: string;
    adminEmail: string;
    adminNome: string;
    adminPassword?: string;
}
export interface UpdateTenantDto {
    nome?: string;
    dominio?: string;
    plano?: string;
    status?: 'ATIVO' | 'INATIVO' | 'SUSPENSO' | 'MANUTENCAO';
}
export declare class ClientsService {
    private tenantConnection;
    private authService;
    private autoProvisioningService;
    private readonly logger;
    constructor(tenantConnection: TenantConnectionService, authService: AuthService, autoProvisioningService: AutoProvisioningService);
    findAll(): Promise<{
        id: string;
        nome: string;
        slug: string;
        dominio: string;
        status: import(".prisma/client").$Enums.TenantStatus;
        plano: string;
        created_at: Date;
        updated_at: Date;
    }[]>;
    findOne(id: string): Promise<{
        id: string;
        nome: string;
        slug: string;
        dominio: string;
        status: import(".prisma/client").$Enums.TenantStatus;
        database_name: string;
        config_json: import("@prisma/client/runtime/library").JsonValue;
        plano: string;
        created_at: Date;
        updated_at: Date;
    }>;
    create(createDto: CreateTenantDto): Promise<{
        tenant: {
            id: string;
            nome: string;
            slug: string;
            dominio: string;
            status: import(".prisma/client").$Enums.TenantStatus;
            database_name: string;
            plano: string;
            created_at: Date;
        };
        adminCredentials: {
            email: string;
            password: string;
        };
        tenantId: string;
        databaseName: string;
    }>;
    update(id: string, updateDto: UpdateTenantDto): Promise<{
        id: string;
        nome: string;
        slug: string;
        dominio: string;
        status: import(".prisma/client").$Enums.TenantStatus;
        plano: string;
        updated_at: Date;
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
    getStatistics(tenantSlug: string): Promise<{
        usuarios: number;
        noticias: number;
        licitacoes: number;
        proposicoes: number;
        atendimentos: number;
    }>;
    testConnection(tenantSlug: string): Promise<{
        status: string;
        message: any;
        timestamp: Date;
    }>;
}
