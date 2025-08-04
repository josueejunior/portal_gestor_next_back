import { Injectable, NotFoundException } from '@nestjs/common';
import { TenantConnectionService } from '../tenant/tenant-connection.service';
import { CreateNoticiaDto, UpdateNoticiaDto, NoticiaFilters } from './dto/noticia.dto';

@Injectable()
export class NoticiasService {
  constructor(private readonly tenantConnection: TenantConnectionService) {}

  async findAll(filters: NoticiaFilters) {
    const prisma = await this.tenantConnection.getTenantConnection('default'); // TODO: usar tenant real
    const { 
      page = 1, 
      limit = 10, 
      search, 
      autor, 
      publicada, 
      destaque, 
      tags, 
      data_inicio, 
      data_fim 
    } = filters;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { titulo: { contains: search, mode: 'insensitive' } },
        { resumo: { contains: search, mode: 'insensitive' } },
        { conteudo: { contains: search, mode: 'insensitive' } },
        { autor: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (autor) {
      where.autor = { contains: autor, mode: 'insensitive' };
    }

    if (publicada !== undefined) {
      where.publicada = publicada;
    }

    if (destaque !== undefined) {
      where.destaque = destaque;
    }

    if (tags) {
      where.tags = { contains: tags, mode: 'insensitive' };
    }

    if (data_inicio || data_fim) {
      where.data_publicacao = {};
      if (data_inicio) {
        where.data_publicacao.gte = new Date(data_inicio);
      }
      if (data_fim) {
        where.data_publicacao.lte = new Date(data_fim);
      }
    }

    const [noticias, total] = await Promise.all([
      prisma.noticia.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          created_at: 'desc',
        },
      }),
      prisma.noticia.count({ where }),
    ]);

    return {
      noticias,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const prisma = await this.tenantConnection.getTenantConnection('default');
    const noticia = await prisma.noticia.findUnique({
      where: { id },
    });

    if (!noticia) {
      throw new NotFoundException('Notícia não encontrada');
    }

    return noticia;
  }

  async findBySlug(slug: string) {
    const prisma = await this.tenantConnection.getTenantConnection('default');
    const noticia = await prisma.noticia.findUnique({
      where: { slug },
    });

    if (!noticia) {
      throw new NotFoundException('Notícia não encontrada');
    }

    // Incrementar visualizações se publicada
    if (noticia.publicada) {
      await prisma.noticia.update({
        where: { id: noticia.id },
        data: {
          visualizacoes: noticia.visualizacoes + 1,
        },
      });
    }

    return noticia;
  }

  async create(createNoticiaDto: CreateNoticiaDto) {
    const prisma = await this.tenantConnection.getTenantConnection('default');
    
    // Verificar se slug já existe
    const existingNoticia = await prisma.noticia.findUnique({
      where: { slug: createNoticiaDto.slug },
    });

    if (existingNoticia) {
      throw new Error('Já existe uma notícia com este slug');
    }

    const noticia = await prisma.noticia.create({
      data: {
        ...createNoticiaDto,
        data_publicacao: createNoticiaDto.data_publicacao 
          ? new Date(createNoticiaDto.data_publicacao) 
          : createNoticiaDto.publicada 
            ? new Date() 
            : null,
        created_at: new Date(),
        updated_at: new Date(),
      },
    });

    return noticia;
  }

  async update(id: string, updateNoticiaDto: UpdateNoticiaDto) {
    const existingNoticia = await this.findOne(id);
    const prisma = await this.tenantConnection.getTenantConnection('default');

    // Verificar se slug já existe (se foi alterado)
    if (updateNoticiaDto.slug && updateNoticiaDto.slug !== existingNoticia.slug) {
      const existingSlug = await prisma.noticia.findUnique({
        where: { slug: updateNoticiaDto.slug },
      });

      if (existingSlug) {
        throw new Error('Já existe uma notícia com este slug');
      }
    }

    const noticia = await prisma.noticia.update({
      where: { id },
      data: {
        ...updateNoticiaDto,
        data_publicacao: updateNoticiaDto.data_publicacao 
          ? new Date(updateNoticiaDto.data_publicacao) 
          : updateNoticiaDto.publicada && !existingNoticia.data_publicacao
            ? new Date()
            : existingNoticia.data_publicacao,
        updated_at: new Date(),
      },
    });

    return noticia;
  }

  async remove(id: string) {
    const existingNoticia = await this.findOne(id);
    const prisma = await this.tenantConnection.getTenantConnection('default');

    await prisma.noticia.delete({
      where: { id },
    });

    return { message: 'Notícia excluída com sucesso' };
  }

  async togglePublished(id: string) {
    const noticia = await this.findOne(id);
    const prisma = await this.tenantConnection.getTenantConnection('default');

    const updatedNoticia = await prisma.noticia.update({
      where: { id },
      data: {
        publicada: !noticia.publicada,
        data_publicacao: !noticia.publicada && !noticia.data_publicacao 
          ? new Date() 
          : noticia.data_publicacao,
        updated_at: new Date(),
      },
    });

    return updatedNoticia;
  }

  async toggleDestaque(id: string) {
    const noticia = await this.findOne(id);
    const prisma = await this.tenantConnection.getTenantConnection('default');

    const updatedNoticia = await prisma.noticia.update({
      where: { id },
      data: {
        destaque: !noticia.destaque,
        updated_at: new Date(),
      },
    });

    return updatedNoticia;
  }

  async generateSlug(titulo: string): Promise<string> {
    const baseSlug = titulo
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove acentos
      .replace(/[^a-z0-9\s]/g, '') // Remove caracteres especiais
      .replace(/\s+/g, '-') // Substitui espaços por hífens
      .replace(/-+/g, '-') // Remove hífens duplicados
      .replace(/^-|-$/g, ''); // Remove hífens do início e fim

    const prisma = await this.tenantConnection.getTenantConnection('default');
    let slug = baseSlug;
    let counter = 1;

    // Verificar se slug já existe
    while (await prisma.noticia.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    return slug;
  }

  async getStats() {
    const prisma = await this.tenantConnection.getTenantConnection('default');
    
    const [
      total,
      publicadas,
      rascunhos,
      destaques,
      totalVisualizacoes
    ] = await Promise.all([
      prisma.noticia.count(),
      prisma.noticia.count({ where: { publicada: true } }),
      prisma.noticia.count({ where: { publicada: false } }),
      prisma.noticia.count({ where: { destaque: true } }),
      prisma.noticia.aggregate({
        _sum: { visualizacoes: true }
      })
    ]);

    return {
      total,
      publicadas,
      rascunhos,
      destaques,
      totalVisualizacoes: totalVisualizacoes._sum.visualizacoes || 0
    };
  }
}
