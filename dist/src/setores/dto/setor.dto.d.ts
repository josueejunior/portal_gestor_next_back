export declare class CreateSetorDto {
    nome: string;
    descricao: string;
    responsavel?: string;
    telefone?: string;
    email?: string;
    ativo?: boolean;
}
export declare class UpdateSetorDto {
    nome?: string;
    descricao?: string;
    responsavel?: string;
    telefone?: string;
    email?: string;
    ativo?: boolean;
}
export interface SetorFilters {
    page?: number;
    limit?: number;
    search?: string;
    ativo?: boolean;
}
