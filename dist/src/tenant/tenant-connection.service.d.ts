import { PrismaClient } from '@prisma/client';
import { ConfigService } from '@nestjs/config';
export declare class TenantConnectionService {
    private configService;
    private readonly logger;
    private readonly connections;
    private readonly masterPrisma;
    constructor(configService: ConfigService);
    getMasterConnection(): PrismaClient;
    getTenantConnection(tenantSlug: string): Promise<PrismaClient>;
    private buildTenantDatabaseUrl;
    getActiveTenants(): Promise<{
        id: string;
        nome: string;
        slug: string;
        dominio: string;
        plano: string;
        created_at: Date;
    }[]>;
    createTenant(data: {
        nome: string;
        slug: string;
        dominio?: string;
        plano?: string;
        adminEmail: string;
        adminNome: string;
        adminPassword: string;
    }): Promise<{
        id: string;
        nome: string;
        slug: string;
        dominio: string | null;
        status: import(".prisma/client").$Enums.TenantStatus;
        database_name: string;
        database_host: string;
        database_port: number;
        database_user: string;
        database_password: string;
        config_json: import("@prisma/client/runtime/library").JsonValue | null;
        plano: string;
        created_at: Date;
        updated_at: Date;
    }>;
    private createTenantDatabase;
    private runTenantMigrations;
    private createTenantAdmin;
    closeAllConnections(): Promise<void>;
    closeTenantConnection(tenantSlug: string): Promise<void>;
}
