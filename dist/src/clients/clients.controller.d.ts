import { ClientsService, CreateTenantDto, UpdateTenantDto } from './clients.service';
export declare class ClientsController {
    private readonly clientsService;
    constructor(clientsService: ClientsService);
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
    create(createClientDto: CreateTenantDto): Promise<{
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
    update(id: string, updateClientDto: UpdateTenantDto): Promise<{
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
    getStatistics(slug: string): Promise<{
        usuarios: number;
        noticias: number;
        licitacoes: number;
        proposicoes: number;
        atendimentos: number;
    }>;
    testConnection(slug: string): Promise<{
        status: string;
        message: any;
        timestamp: Date;
    }>;
}
