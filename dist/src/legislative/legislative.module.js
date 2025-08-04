"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LegislativeModule = void 0;
const common_1 = require("@nestjs/common");
const legislative_service_1 = require("./legislative.service");
const legislative_controller_1 = require("./legislative.controller");
const tenant_module_1 = require("../tenant/tenant.module");
const auth_module_1 = require("../auth/auth.module");
let LegislativeModule = class LegislativeModule {
};
exports.LegislativeModule = LegislativeModule;
exports.LegislativeModule = LegislativeModule = __decorate([
    (0, common_1.Module)({
        imports: [tenant_module_1.TenantModule, auth_module_1.AuthModule],
        controllers: [legislative_controller_1.LegislativeController],
        providers: [legislative_service_1.LegislativeService],
        exports: [legislative_service_1.LegislativeService],
    })
], LegislativeModule);
//# sourceMappingURL=legislative.module.js.map