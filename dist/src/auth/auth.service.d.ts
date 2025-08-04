import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { TenantConnectionService } from '../tenant/tenant-connection.service';
export interface JwtPayload {
    sub: string;
    email: string;
    nome: string;
    tipo: string;
    tenant?: {
        id: string;
        slug: string;
        nome: string;
    };
    isMaster?: boolean;
    iat?: number;
    exp?: number;
}
export interface LoginResponse {
    access_token: string;
    user: {
        id: string;
        email: string;
        nome: string;
        tipo: string;
        tenant?: {
            id: string;
            slug: string;
            nome: string;
        };
    };
}
export declare class AuthService {
    private jwtService;
    private configService;
    private tenantConnection;
    private readonly logger;
    constructor(jwtService: JwtService, configService: ConfigService, tenantConnection: TenantConnectionService);
    loginTenant(email: string, password: string, tenantSlug: string): Promise<LoginResponse>;
    loginMaster(email: string, password: string): Promise<LoginResponse>;
    validateToken(token: string): Promise<JwtPayload | null>;
    hasPermission(userType: string, action: string, resource: string): boolean;
    hashPassword(password: string): Promise<string>;
    generateRandomPassword(length?: number): string;
}
