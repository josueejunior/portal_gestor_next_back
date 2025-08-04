import { ConfigService } from '@nestjs/config';
import { TenantConnectionService } from './tenant-connection.service';
export interface TenantInfo {
    id: string;
    slug: string;
    nome: string;
    dominio?: string;
    found: boolean;
}
export declare class TenantDetectorService {
    private tenantConnection;
    private configService;
    private readonly logger;
    constructor(tenantConnection: TenantConnectionService, configService: ConfigService);
    detectTenant(request: any): Promise<TenantInfo>;
    private detectBySubdomain;
    private detectByHeader;
    private detectByQueryParam;
    private detectByPathParam;
    isValidTenantSlug(slug: string): boolean;
    getAllTenantDomains(): Promise<string[]>;
}
