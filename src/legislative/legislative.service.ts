import { Injectable, NotFoundException, ForbiddenException, Logger } from '@nestjs/common';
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

@Injectable()
export class LegislativeService {
  private readonly logger = new Logger(LegislativeService.name);

  constructor(private tenantConnection: TenantConnectionService) {}

  // ================================
  // PROPOSIÇÕES
  // ================================

  async findAllProposicoes(tenantSlug: string, filters?: {
    tipo?: string;
    status?: string;
    vereador_id?: string;
    ano?: number;
  }) {
    const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);

    const where: any = {};
    
    if (filters?.tipo) where.tipo = filters.tipo;
    if (filters?.status) where.status = filters.status;
    if (filters?.vereador_id) where.vereador_id = filters.vereador_id;
    if (filters?.ano) where.ano = filters.ano;

    return tenantPrisma.proposicao.findMany({
      where,
      include: {
        vereador: {
          select: {
            id: true,
            nome: true,
            partido: true,
          },
        },
      },
      orderBy: [
        { ano: 'desc' },
        { numero: 'desc' },
      ],
    });
  }

  async findOneProposicao(tenantSlug: string, id: string) {
    const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);

    const proposicao = await tenantPrisma.proposicao.findUnique({
      where: { id },
      include: {
        vereador: {
          select: {
            id: true,
            nome: true,
            nome_urna: true,
            partido: true,
            foto: true,
          },
        },
      },
    });

    if (!proposicao) {
      throw new NotFoundException('Proposição não encontrada');
    }

    return proposicao;
  }

  async createProposicao(tenantSlug: string, createDto: CreateProposicaoDto, userId: string, userType: string) {
    const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);

    // Verifica se o vereador existe
    const vereador = await tenantPrisma.vereador.findUnique({
      where: { id: createDto.vereador_id },
    });

    if (!vereador) {
      throw new NotFoundException('Vereador não encontrado');
    }

    // Se for vereador, só pode criar proposições para si mesmo
    if (userType === 'VEREADOR') {
      const userVereador = await tenantPrisma.usuario.findUnique({
        where: { id: userId },
        include: { vereador: true },
      });

      if (!userVereador?.vereador || userVereador.vereador.id !== createDto.vereador_id) {
        throw new ForbiddenException('Vereador só pode criar proposições para si mesmo');
      }
    }

    return tenantPrisma.proposicao.create({
      data: createDto,
      include: {
        vereador: {
          select: {
            id: true,
            nome: true,
            partido: true,
          },
        },
      },
    });
  }

  async updateProposicao(tenantSlug: string, id: string, updateDto: UpdateProposicaoDto, userId: string, userType: string) {
    const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);

    const proposicao = await tenantPrisma.proposicao.findUnique({
      where: { id },
      include: { vereador: true },
    });

    if (!proposicao) {
      throw new NotFoundException('Proposição não encontrada');
    }

    // Vereador só pode editar suas próprias proposições
    if (userType === 'VEREADOR') {
      const userVereador = await tenantPrisma.usuario.findUnique({
        where: { id: userId },
        include: { vereador: true },
      });

      if (!userVereador?.vereador || userVereador.vereador.id !== proposicao.vereador_id) {
        throw new ForbiddenException('Vereador só pode editar suas próprias proposições');
      }
    }

    return tenantPrisma.proposicao.update({
      where: { id },
      data: updateDto,
      include: {
        vereador: {
          select: {
            id: true,
            nome: true,
            partido: true,
          },
        },
      },
    });
  }

  // ================================
  // SESSÕES LEGISLATIVAS
  // ================================

  async findAllSessoes(tenantSlug: string, filters?: {
    tipo?: string;
    status?: string;
    ano?: number;
    mes?: number;
  }) {
    const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);

    const where: any = {};
    
    if (filters?.tipo) where.tipo = filters.tipo;
    if (filters?.status) where.status = filters.status;
    
    if (filters?.ano) {
      const startDate = new Date(filters.ano, 0, 1);
      const endDate = new Date(filters.ano + 1, 0, 1);
      where.data_hora = {
        gte: startDate,
        lt: endDate,
      };
    }

    if (filters?.mes && filters?.ano) {
      const startDate = new Date(filters.ano, filters.mes - 1, 1);
      const endDate = new Date(filters.ano, filters.mes, 1);
      where.data_hora = {
        gte: startDate,
        lt: endDate,
      };
    }

    return tenantPrisma.sessaoLegislativa.findMany({
      where,
      include: {
        presencas: {
          include: {
            vereador: {
              select: {
                id: true,
                nome: true,
                partido: true,
              },
            },
          },
        },
      },
      orderBy: {
        data_hora: 'desc',
      },
    });
  }

  async findOneSessao(tenantSlug: string, id: string) {
    const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);

    const sessao = await tenantPrisma.sessaoLegislativa.findUnique({
      where: { id },
      include: {
        presencas: {
          include: {
            vereador: {
              select: {
                id: true,
                nome: true,
                nome_urna: true,
                partido: true,
                foto: true,
              },
            },
          },
        },
      },
    });

    if (!sessao) {
      throw new NotFoundException('Sessão não encontrada');
    }

    return sessao;
  }

  async createSessao(tenantSlug: string, createDto: CreateSessaoDto) {
    const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);

    // Cria a sessão
    const sessao = await tenantPrisma.sessaoLegislativa.create({
      data: createDto,
    });

    // Cria presenças para todos os vereadores ativos
    const vereadores = await tenantPrisma.vereador.findMany({
      where: { ativo: true },
      select: { id: true },
    });

    if (vereadores.length > 0) {
      await tenantPrisma.presencaVereador.createMany({
        data: vereadores.map(vereador => ({
          sessao_id: sessao.id,
          vereador_id: vereador.id,
          presente: false,
        })),
      });
    }

    return this.findOneSessao(tenantSlug, sessao.id);
  }

  async updatePresenca(tenantSlug: string, sessaoId: string, vereadorId: string, presente: boolean, justificativa?: string) {
    const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);

    return tenantPrisma.presencaVereador.upsert({
      where: {
        sessao_id_vereador_id: {
          sessao_id: sessaoId,
          vereador_id: vereadorId,
        },
      },
      update: {
        presente,
        justificativa,
      },
      create: {
        sessao_id: sessaoId,
        vereador_id: vereadorId,
        presente,
        justificativa,
      },
    });
  }

  // ================================
  // VEREADORES
  // ================================

  async findAllVereadores(tenantSlug: string, apenasAtivos: boolean = true) {
    const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);

    const where = apenasAtivos ? { ativo: true } : {};

    return tenantPrisma.vereador.findMany({
      where,
      select: {
        id: true,
        nome: true,
        nome_urna: true,
        partido: true,
        foto: true,
        email: true,
        telefone: true,
        gabinete: true,
        ativo: true,
        created_at: true,
      },
      orderBy: {
        nome: 'asc',
      },
    });
  }

  async findOneVereador(tenantSlug: string, id: string) {
    const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);

    const vereador = await tenantPrisma.vereador.findUnique({
      where: { id },
      include: {
        proposicoes: {
          select: {
            id: true,
            numero: true,
            ano: true,
            tipo: true,
            ementa: true,
            status: true,
            created_at: true,
          },
          orderBy: {
            created_at: 'desc',
          },
          take: 10,
        },
        presencas: {
          include: {
            sessao: {
              select: {
                id: true,
                numero: true,
                tipo: true,
                data_hora: true,
              },
            },
          },
          orderBy: {
            sessao: {
              data_hora: 'desc',
            },
          },
          take: 10,
        },
      },
    });

    if (!vereador) {
      throw new NotFoundException('Vereador não encontrado');
    }

    return vereador;
  }
}
