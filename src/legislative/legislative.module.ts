import { Module } from '@nestjs/common';
import { LegislativeService } from './legislative.service';
import { LegislativeController } from './legislative.controller';
import { TenantModule } from '../tenant/tenant.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TenantModule, AuthModule],
  controllers: [LegislativeController],
  providers: [LegislativeService],
  exports: [LegislativeService],
})
export class LegislativeModule {}
