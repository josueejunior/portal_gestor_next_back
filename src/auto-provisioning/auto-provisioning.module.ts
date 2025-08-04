import { Module } from '@nestjs/common';
import { AutoProvisioningController } from './auto-provisioning.controller';
import { AutoProvisioningService } from './auto-provisioning.service';
import { TenantModule } from '../tenant/tenant.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TenantModule, AuthModule],
  controllers: [AutoProvisioningController],
  providers: [AutoProvisioningService],
  exports: [AutoProvisioningService],
})
export class AutoProvisioningModule {}
