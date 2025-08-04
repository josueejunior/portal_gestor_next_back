import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TenantConnectionService } from './tenant-connection.service';
import { TenantDetectorService } from './tenant-detector.service';
import { TenantMiddleware } from './tenant.middleware';
import { TenantGuard } from './tenant.guard';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    TenantConnectionService,
    TenantDetectorService,
    TenantMiddleware,
    TenantGuard,
  ],
  exports: [
    TenantConnectionService,
    TenantDetectorService,
    TenantMiddleware,
    TenantGuard,
  ],
})
export class TenantModule {}
