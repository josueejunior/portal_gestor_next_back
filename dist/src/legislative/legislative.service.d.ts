import { TenantConnectionService } from '../tenant/tenant-connection.service';
export interface CreateProposicaoDto {
    numero: string;
    ano: number;
    tipo: 'PROJETO_LEI' | 'INDICACAO' | 'REQUERIMENTO' | 'MOCAO' | 'DECRETO_LEGISLATIVO';
    ementa: string;
    justificativa?: string;
    vereador_id: string;
}
export interface UpdateProposicaoDto {
    ementa?: string;
    justificativa?: string;
    status?: 'TRAMITANDO' | 'APROVADO' | 'REJEITADO' | 'RETIRADO' | 'ARQUIVADO';
    data_votacao?: Date;
    resultado?: 'APROVADO' | 'REJEITADO' | 'EMPATADO';
}
export interface CreateSessaoDto {
    numero: number;
    tipo: 'ORDINARIA' | 'EXTRAORDINARIA' | 'SOLENE' | 'PUBLICA';
    data_hora: Date;
    local?: string;
    pauta?: string;
}
export declare class LegislativeService {
    private tenantConnection;
    private readonly logger;
    constructor(tenantConnection: TenantConnectionService);
    findAllProposicoes(tenantSlug: string, filters?: {
        tipo?: string;
        status?: string;
        vereador_id?: string;
        ano?: number;
    }): Promise<({
        vereador: {
            id: string;
            nome: string;
            partido: string;
        };
    } & {
        id: string;
        status: import(".prisma/client").$Enums.StatusProposicao;
        created_at: Date;
        updated_at: Date;
        tipo: import(".prisma/client").$Enums.TipoProposicao;
        vereador_id: string;
        numero: string;
        ano: number;
        ementa: string;
        justificativa: string | null;
        data_criacao: Date;
        data_votacao: Date | null;
        resultado: import(".prisma/client").$Enums.ResultadoVotacao | null;
    })[]>;
    findOneProposicao(tenantSlug: string, id: string): Promise<{
        vereador: {
            id: string;
            nome: string;
            nome_urna: string;
            partido: string;
            foto: string;
        };
    } & {
        id: string;
        status: import(".prisma/client").$Enums.StatusProposicao;
        created_at: Date;
        updated_at: Date;
        tipo: import(".prisma/client").$Enums.TipoProposicao;
        vereador_id: string;
        numero: string;
        ano: number;
        ementa: string;
        justificativa: string | null;
        data_criacao: Date;
        data_votacao: Date | null;
        resultado: import(".prisma/client").$Enums.ResultadoVotacao | null;
    }>;
    createProposicao(tenantSlug: string, createDto: CreateProposicaoDto, userId: string, userType: string): Promise<{
        vereador: {
            id: string;
            nome: string;
            partido: string;
        };
    } & {
        id: string;
        status: import(".prisma/client").$Enums.StatusProposicao;
        created_at: Date;
        updated_at: Date;
        tipo: import(".prisma/client").$Enums.TipoProposicao;
        vereador_id: string;
        numero: string;
        ano: number;
        ementa: string;
        justificativa: string | null;
        data_criacao: Date;
        data_votacao: Date | null;
        resultado: import(".prisma/client").$Enums.ResultadoVotacao | null;
    }>;
    updateProposicao(tenantSlug: string, id: string, updateDto: UpdateProposicaoDto, userId: string, userType: string): Promise<{
        vereador: {
            id: string;
            nome: string;
            partido: string;
        };
    } & {
        id: string;
        status: import(".prisma/client").$Enums.StatusProposicao;
        created_at: Date;
        updated_at: Date;
        tipo: import(".prisma/client").$Enums.TipoProposicao;
        vereador_id: string;
        numero: string;
        ano: number;
        ementa: string;
        justificativa: string | null;
        data_criacao: Date;
        data_votacao: Date | null;
        resultado: import(".prisma/client").$Enums.ResultadoVotacao | null;
    }>;
    findAllSessoes(tenantSlug: string, filters?: {
        tipo?: string;
        status?: string;
        ano?: number;
        mes?: number;
    }): Promise<({
        presencas: ({
            vereador: {
                id: string;
                nome: string;
                partido: string;
            };
        } & {
            id: string;
            vereador_id: string;
            justificativa: string | null;
            sessao_id: string;
            presente: boolean;
        })[];
    } & {
        id: string;
        status: import(".prisma/client").$Enums.StatusSessao;
        created_at: Date;
        updated_at: Date;
        tipo: import(".prisma/client").$Enums.TipoSessao;
        numero: number;
        data_hora: Date;
        local: string;
        pauta: string | null;
        ata: string | null;
        video_url: string | null;
        audio_url: string | null;
    })[]>;
    findOneSessao(tenantSlug: string, id: string): Promise<{
        presencas: ({
            vereador: {
                id: string;
                nome: string;
                nome_urna: string;
                partido: string;
                foto: string;
            };
        } & {
            id: string;
            vereador_id: string;
            justificativa: string | null;
            sessao_id: string;
            presente: boolean;
        })[];
    } & {
        id: string;
        status: import(".prisma/client").$Enums.StatusSessao;
        created_at: Date;
        updated_at: Date;
        tipo: import(".prisma/client").$Enums.TipoSessao;
        numero: number;
        data_hora: Date;
        local: string;
        pauta: string | null;
        ata: string | null;
        video_url: string | null;
        audio_url: string | null;
    }>;
    createSessao(tenantSlug: string, createDto: CreateSessaoDto): Promise<{
        presencas: ({
            vereador: {
                id: string;
                nome: string;
                nome_urna: string;
                partido: string;
                foto: string;
            };
        } & {
            id: string;
            vereador_id: string;
            justificativa: string | null;
            sessao_id: string;
            presente: boolean;
        })[];
    } & {
        id: string;
        status: import(".prisma/client").$Enums.StatusSessao;
        created_at: Date;
        updated_at: Date;
        tipo: import(".prisma/client").$Enums.TipoSessao;
        numero: number;
        data_hora: Date;
        local: string;
        pauta: string | null;
        ata: string | null;
        video_url: string | null;
        audio_url: string | null;
    }>;
    updatePresenca(tenantSlug: string, sessaoId: string, vereadorId: string, presente: boolean, justificativa?: string): Promise<{
        id: string;
        vereador_id: string;
        justificativa: string | null;
        sessao_id: string;
        presente: boolean;
    }>;
    findAllVereadores(tenantSlug: string, apenasAtivos?: boolean): Promise<{
        id: string;
        nome: string;
        created_at: Date;
        email: string;
        ativo: boolean;
        nome_urna: string;
        partido: string;
        foto: string;
        telefone: string;
        gabinete: string;
    }[]>;
    findOneVereador(tenantSlug: string, id: string): Promise<{
        proposicoes: {
            id: string;
            status: import(".prisma/client").$Enums.StatusProposicao;
            created_at: Date;
            tipo: import(".prisma/client").$Enums.TipoProposicao;
            numero: string;
            ano: number;
            ementa: string;
        }[];
        presencas: ({
            sessao: {
                id: string;
                tipo: import(".prisma/client").$Enums.TipoSessao;
                numero: number;
                data_hora: Date;
            };
        } & {
            id: string;
            vereador_id: string;
            justificativa: string | null;
            sessao_id: string;
            presente: boolean;
        })[];
    } & {
        id: string;
        nome: string;
        created_at: Date;
        updated_at: Date;
        email: string | null;
        ativo: boolean;
        nome_urna: string | null;
        partido: string | null;
        foto: string | null;
        biografia: string | null;
        telefone: string | null;
        gabinete: string | null;
    }>;
}
