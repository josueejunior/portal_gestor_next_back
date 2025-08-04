import { NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { TenantDetectorService, TenantInfo } from './tenant-detector.service';
declare global {
    namespace Express {
        interface Request {
            tenant?: TenantInfo;
        }
    }
}
export declare class TenantMiddleware implements NestMiddleware {
    private tenantDetector;
    private readonly logger;
    constructor(tenantDetector: TenantDetectorService);
    use(req: Request, res: Response, next: NextFunction): Promise<void>;
}
