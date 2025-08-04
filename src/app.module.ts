import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TenantModule } from './tenant/tenant.module';
import { TenantMiddleware } from './tenant/tenant.middleware';
import { AuthModule } from './auth/auth.module';
import { ClientsModule } from './clients/clients.module';
import { LegislativeModule } from './legislative/legislative.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { ModulosModule } from './modulos/modulos.module';
import { AutoProvisioningModule } from './auto-provisioning/auto-provisioning.module';
import { SetoresModule } from './setores/setores.module';
import { NoticiasModule } from './noticias/noticias.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TenantModule,
    AuthModule,
    ClientsModule,
    LegislativeModule,
    UsuariosModule,
    ModulosModule,
    AutoProvisioningModule,
    SetoresModule,
    NoticiasModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Aplica middleware de detecção de tenant em todas as rotas
    consumer
      .apply(TenantMiddleware)
      .forRoutes('*');
  }
}
