"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var RolesGuard_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RolesGuard = exports.RequirePermission = exports.PERMISSIONS_KEY = exports.Roles = exports.ROLES_KEY = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const auth_service_1 = require("./auth.service");
exports.ROLES_KEY = 'roles';
const Roles = (...roles) => (0, common_1.SetMetadata)(exports.ROLES_KEY, roles);
exports.Roles = Roles;
exports.PERMISSIONS_KEY = 'permissions';
const RequirePermission = (action, resource) => (0, common_1.SetMetadata)(exports.PERMISSIONS_KEY, { action, resource });
exports.RequirePermission = RequirePermission;
let RolesGuard = RolesGuard_1 = class RolesGuard {
    constructor(reflector, authService) {
        this.reflector = reflector;
        this.authService = authService;
        this.logger = new common_1.Logger(RolesGuard_1.name);
    }
    canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        if (!user) {
            throw new common_1.ForbiddenException('Usuário não autenticado');
        }
        const requiredRoles = this.reflector.getAllAndOverride(exports.ROLES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (requiredRoles) {
            const hasRole = requiredRoles.some(role => user.tipo === role);
            if (!hasRole) {
                this.logger.warn(`Acesso negado: usuário ${user.email} não tem role necessária. Necessário: ${requiredRoles.join(', ')}, Atual: ${user.tipo}`);
                throw new common_1.ForbiddenException('Você não tem permissão para acessar este recurso');
            }
        }
        const requiredPermission = this.reflector.getAllAndOverride(exports.PERMISSIONS_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (requiredPermission) {
            const hasPermission = this.authService.hasPermission(user.tipo, requiredPermission.action, requiredPermission.resource);
            if (!hasPermission) {
                this.logger.warn(`Acesso negado: usuário ${user.email} não tem permissão para ${requiredPermission.action} em ${requiredPermission.resource}`);
                throw new common_1.ForbiddenException('Você não tem permissão para realizar esta ação');
            }
        }
        if (user.tipo !== 'ADMIN_MASTER' && !user.tenant) {
            throw new common_1.ForbiddenException('Usuário deve estar associado a um tenant');
        }
        return true;
    }
};
exports.RolesGuard = RolesGuard;
exports.RolesGuard = RolesGuard = RolesGuard_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector,
        auth_service_1.AuthService])
], RolesGuard);
//# sourceMappingURL=roles.guard.js.map