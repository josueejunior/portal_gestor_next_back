import { LegislativeService, CreateProposicaoDto, UpdateProposicaoDto, CreateSessaoDto } from './legislative.service';
export declare class LegislativeController {
    private readonly legislativeService;
    constructor(legislativeService: LegislativeService);
    findAllProposicoes(req: any, tipo?: string, status?: string, vereador_id?: string, ano?: string): Promise<({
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
    findOneProposicao(req: any, id: string): Promise<{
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
    createProposicao(req: any, createDto: CreateProposicaoDto): Promise<{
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
    updateProposicao(req: any, id: string, updateDto: UpdateProposicaoDto): Promise<{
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
    findAllSessoes(req: any, tipo?: string, status?: string, ano?: string, mes?: string): Promise<({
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
    findOneSessao(req: any, id: string): Promise<{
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
    createSessao(req: any, createDto: CreateSessaoDto): Promise<{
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
    updatePresenca(req: any, sessaoId: string, vereadorId: string, body: {
        presente: boolean;
        justificativa?: string;
    }): Promise<{
        id: string;
        vereador_id: string;
        justificativa: string | null;
        sessao_id: string;
        presente: boolean;
    }>;
    findAllVereadores(req: any, ativos?: string): Promise<{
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
    findOneVereador(req: any, id: string): Promise<{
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
