export declare class CreateNoticiaDto {
    titulo: string;
    resumo?: string;
    conteudo: string;
    slug: string;
    destaque?: boolean;
    publicada?: boolean;
    imagem?: string;
    galeria?: any[];
    autor: string;
    tags?: string;
    data_publicacao?: string;
}
export declare class UpdateNoticiaDto {
    titulo?: string;
    resumo?: string;
    conteudo?: string;
    slug?: string;
    destaque?: boolean;
    publicada?: boolean;
    imagem?: string;
    galeria?: any[];
    autor?: string;
    tags?: string;
    data_publicacao?: string;
}
export interface NoticiaFilters {
    page?: number;
    limit?: number;
    search?: string;
    autor?: string;
    publicada?: boolean;
    destaque?: boolean;
    tags?: string;
    data_inicio?: string;
    data_fim?: string;
}
