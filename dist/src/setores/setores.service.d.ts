import { TenantConnectionService } from '../tenant/tenant-connection.service';
import { CreateSetorDto, UpdateSetorDto, SetorFilters } from './dto/setor.dto';
export declare class SetoresService {
    private tenantConnection;
    constructor(tenantConnection: TenantConnectionService);
    findAll(filters: SetorFilters): Promise<{
        setores: ({
            _count: {
                usuarios: number;
            };
        } & {
            id: string;
            nome: string;
            descricao: string | null;
            ativo: boolean;
            permissoes: import("@prisma/client/runtime/library").JsonValue;
            created_at: Date;
            updated_at: Date;
        })[];
        total: number;
        page: number;
        totalPages: number;
    }>;
    findOne(id: string): Promise<{
        usuarios: {
            id: string;
            nome: string;
            ativo: boolean;
            email: string;
        }[];
        _count: {
            usuarios: number;
        };
    } & {
        id: string;
        nome: string;
        descricao: string | null;
        ativo: boolean;
        permissoes: import("@prisma/client/runtime/library").JsonValue;
        created_at: Date;
        updated_at: Date;
    }>;
    create(createSetorDto: CreateSetorDto): Promise<{
        id: string;
        nome: string;
        descricao: string | null;
        ativo: boolean;
        permissoes: import("@prisma/client/runtime/library").JsonValue;
        created_at: Date;
        updated_at: Date;
    }>;
    update(id: string, updateSetorDto: UpdateSetorDto): Promise<{
        _count: {
            usuarios: number;
        };
    } & {
        id: string;
        nome: string;
        descricao: string | null;
        ativo: boolean;
        permissoes: import("@prisma/client/runtime/library").JsonValue;
        created_at: Date;
        updated_at: Date;
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
    toggleStatus(id: string): Promise<{
        _count: {
            usuarios: number;
        };
    } & {
        id: string;
        nome: string;
        descricao: string | null;
        ativo: boolean;
        permissoes: import("@prisma/client/runtime/library").JsonValue;
        created_at: Date;
        updated_at: Date;
    }>;
}
