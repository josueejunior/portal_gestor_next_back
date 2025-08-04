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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ModulosService = void 0;
const common_1 = require("@nestjs/common");
const tenant_connection_service_1 = require("../tenant/tenant-connection.service");
let ModulosService = class ModulosService {
    constructor(tenantConnection) {
        this.tenantConnection = tenantConnection;
    }
    async getModulosUsuario(usuarioId, tenantSlug) {
        const prisma = await this.tenantConnection.getTenantConnection(tenantSlug);
        const permissoes = await prisma.permissaoUsuario.findMany({
            where: {
                usuario_id: usuarioId,
                ativo: true,
            },
            include: {
                modulo: {
                    include: {
                        submenu: {
                            where: { ativo: true },
                            orderBy: { ordem: 'asc' },
                        },
                    },
                },
                sub_modulo: true,
            },
            orderBy: {
                modulo: {
                    ordem: 'asc',
                },
            },
        });
        const modulosMap = new Map();
        for (const permissao of permissoes) {
            if (permissao.modulo) {
                const moduloId = permissao.modulo.id;
                if (!modulosMap.has(moduloId)) {
                    modulosMap.set(moduloId, {
                        id: permissao.modulo.id,
                        nome: permissao.modulo.nome,
                        slug: permissao.modulo.slug,
                        icone: permissao.modulo.icone,
                        cor: permissao.modulo.cor,
                        ordem: permissao.modulo.ordem,
                        submenu: [],
                        permissoes: {
                            pode_ler: permissao.pode_ler,
                            pode_criar: permissao.pode_criar,
                            pode_editar: permissao.pode_editar,
                            pode_excluir: permissao.pode_excluir,
                        },
                    });
                }
                const modulo = modulosMap.get(moduloId);
                const submodulosPermissoes = await prisma.permissaoUsuario.findMany({
                    where: {
                        usuario_id: usuarioId,
                        modulo_id: moduloId,
                        sub_modulo_id: { not: null },
                        ativo: true,
                    },
                    include: {
                        sub_modulo: true,
                    },
                });
                if (submodulosPermissoes.length > 0) {
                    for (const subPermissao of submodulosPermissoes) {
                        if (subPermissao.sub_modulo) {
                            modulo.submenu.push({
                                id: subPermissao.sub_modulo.id,
                                nome: subPermissao.sub_modulo.nome,
                                slug: subPermissao.sub_modulo.slug,
                                rota: subPermissao.sub_modulo.rota,
                                icone: subPermissao.sub_modulo.icone,
                                ordem: subPermissao.sub_modulo.ordem,
                                permissoes: {
                                    pode_ler: subPermissao.pode_ler,
                                    pode_criar: subPermissao.pode_criar,
                                    pode_editar: subPermissao.pode_editar,
                                    pode_excluir: subPermissao.pode_excluir,
                                },
                            });
                        }
                    }
                }
                else {
                    for (const submenu of permissao.modulo.submenu) {
                        modulo.submenu.push({
                            id: submenu.id,
                            nome: submenu.nome,
                            slug: submenu.slug,
                            rota: submenu.rota,
                            icone: submenu.icone,
                            ordem: submenu.ordem,
                            permissoes: modulo.permissoes,
                        });
                    }
                }
            }
        }
        return Array.from(modulosMap.values()).sort((a, b) => a.ordem - b.ordem);
    }
    async verificarPermissao(usuarioId, tenantSlug, moduloSlug, acao) {
        const prisma = await this.tenantConnection.getTenantConnection(tenantSlug);
        const permissao = await prisma.permissaoUsuario.findFirst({
            where: {
                usuario_id: usuarioId,
                ativo: true,
                modulo: {
                    slug: moduloSlug,
                },
            },
        });
        if (!permissao)
            return false;
        switch (acao) {
            case 'ler': return permissao.pode_ler;
            case 'criar': return permissao.pode_criar;
            case 'editar': return permissao.pode_editar;
            case 'excluir': return permissao.pode_excluir;
            default: return false;
        }
    }
};
exports.ModulosService = ModulosService;
exports.ModulosService = ModulosService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [tenant_connection_service_1.TenantConnectionService])
], ModulosService);
//# sourceMappingURL=modulos.service.js.map