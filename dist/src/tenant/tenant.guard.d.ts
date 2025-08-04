import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
export declare const REQUIRE_TENANT_KEY = "requireTenant";
export declare const RequireTenant: () => import("@nestjs/common").CustomDecorator<string>;
export declare class TenantGuard implements CanActivate {
    private reflector;
    private readonly logger;
    constructor(reflector: Reflector);
    canActivate(context: ExecutionContext): boolean;
}
