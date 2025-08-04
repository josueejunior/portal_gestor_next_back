import { AuthService, LoginResponse } from './auth.service';
declare class LoginTenantDto {
    email: string;
    password: string;
    tenant: string;
}
declare class LoginMasterDto {
    email: string;
    password: string;
}
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    loginTenant(loginDto: LoginTenantDto): Promise<LoginResponse>;
    loginMaster(loginDto: LoginMasterDto): Promise<LoginResponse>;
    getProfile(req: any): Promise<{
        id: any;
        email: any;
        nome: any;
        tipo: any;
        tenant: any;
        isMaster: any;
    }>;
    validateToken(req: any): Promise<{
        valid: boolean;
        user: {
            id: any;
            email: any;
            nome: any;
            tipo: any;
            tenant: any;
        };
    }>;
    masterOnly(req: any): Promise<{
        message: string;
        user: any;
    }>;
}
export {};
