"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const tenant_connection_service_1 = require("./tenant-connection.service");
const tenant_detector_service_1 = require("./tenant-detector.service");
const tenant_middleware_1 = require("./tenant.middleware");
const tenant_guard_1 = require("./tenant.guard");
let TenantModule = class TenantModule {
};
exports.TenantModule = TenantModule;
exports.TenantModule = TenantModule = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({
        imports: [config_1.ConfigModule],
        providers: [
            tenant_connection_service_1.TenantConnectionService,
            tenant_detector_service_1.TenantDetectorService,
            tenant_middleware_1.TenantMiddleware,
            tenant_guard_1.TenantGuard,
        ],
        exports: [
            tenant_connection_service_1.TenantConnectionService,
            tenant_detector_service_1.TenantDetectorService,
            tenant_middleware_1.TenantMiddleware,
            tenant_guard_1.TenantGuard,
        ],
    })
], TenantModule);
//# sourceMappingURL=tenant.module.js.map