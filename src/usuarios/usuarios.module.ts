import { Module, forwardRef } from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { UsuariosController } from './usuarios.controller';
import { TenantModule } from '../tenant/tenant.module';
import { AuthModule } from '../auth/auth.module';
import { AutoProvisioningModule } from '../auto-provisioning/auto-provisioning.module';

@Module({
  imports: [
    TenantModule, 
    forwardRef(() => AuthModule),
    AutoProvisioningModule
  ],
  controllers: [UsuariosController],
  providers: [UsuariosService],
  exports: [UsuariosService],
})
export class UsuariosModule {}
