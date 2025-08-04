"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const tenant_module_1 = require("./tenant/tenant.module");
const tenant_middleware_1 = require("./tenant/tenant.middleware");
const auth_module_1 = require("./auth/auth.module");
const clients_module_1 = require("./clients/clients.module");
const legislative_module_1 = require("./legislative/legislative.module");
const usuarios_module_1 = require("./usuarios/usuarios.module");
const modulos_module_1 = require("./modulos/modulos.module");
const auto_provisioning_module_1 = require("./auto-provisioning/auto-provisioning.module");
const setores_module_1 = require("./setores/setores.module");
const noticias_module_1 = require("./noticias/noticias.module");
let AppModule = class AppModule {
    configure(consumer) {
        consumer
            .apply(tenant_middleware_1.TenantMiddleware)
            .forRoutes('*');
    }
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
            }),
            tenant_module_1.TenantModule,
            auth_module_1.AuthModule,
            clients_module_1.ClientsModule,
            legislative_module_1.LegislativeModule,
            usuarios_module_1.UsuariosModule,
            modulos_module_1.ModulosModule,
            auto_provisioning_module_1.AutoProvisioningModule,
            setores_module_1.SetoresModule,
            noticias_module_1.NoticiasModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map