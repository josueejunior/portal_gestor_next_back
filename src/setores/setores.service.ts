import { Injectable, NotFoundException } from '@nestjs/common';
import { TenantConnectionService } from '../tenant/tenant-connection.service';
import { CreateSetorDto, UpdateSetorDto, SetorFilters } from './dto/setor.dto';

@Injectable()
export class SetoresService {
  constructor(private tenantConnection: TenantConnectionService) {}

  async findAll(filters: SetorFilters) {
    const prisma = await this.tenantConnection.getTenantConnection('default'); // TODO: usar tenant real
    const { page = 1, limit = 10, search, ativo } = filters;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { nome: { contains: search, mode: 'insensitive' } },
        { descricao: { contains: search, mode: 'insensitive' } },
        { responsavel: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (ativo !== undefined) {
      where.ativo = ativo;
    }

    const [setores, total] = await Promise.all([
      prisma.setor.findMany({
        where,
        skip,
        take: limit,
        include: {
          _count: {
            select: {
              usuarios: true,
            },
          },
        },
        orderBy: {
          created_at: 'desc',
        },
      }),
      prisma.setor.count({ where }),
    ]);

    return {
      setores,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const prisma = await this.tenantConnection.getTenantConnection('default');
    const setor = await prisma.setor.findUnique({
      where: { id },
      include: {
        usuarios: {
          select: {
            id: true,
            nome: true,
            email: true,
            ativo: true,
          },
        },
        _count: {
          select: {
            usuarios: true,
          },
        },
      },
    });

    if (!setor) {
      throw new NotFoundException('Setor não encontrado');
    }

    return setor;
  }

  async create(createSetorDto: CreateSetorDto) {
    const prisma = await this.tenantConnection.getTenantConnection('default');
    const setor = await prisma.setor.create({
      data: {
        ...createSetorDto,
        created_at: new Date(),
        updated_at: new Date(),
      },
      include: {
        _count: {
          select: {
            usuarios: true,
          },
        },
      },
    });

    return setor;
  }

  async update(id: string, updateSetorDto: UpdateSetorDto) {
    const existingSetor = await this.findOne(id);
    const prisma = await this.tenantConnection.getTenantConnection('default');

    const setor = await prisma.setor.update({
      where: { id },
      data: {
        ...updateSetorDto,
        updated_at: new Date(),
      },
      include: {
        _count: {
          select: {
            usuarios: true,
          },
        },
      },
    });

    return setor;
  }

  async remove(id: string) {
    const existingSetor = await this.findOne(id);
    const prisma = await this.tenantConnection.getTenantConnection('default');

    // Verificar se há usuários vinculados
    const usuariosCount = await prisma.usuario.count({
      where: { setor_id: id },
    });

    if (usuariosCount > 0) {
      throw new Error('Não é possível excluir um setor com usuários vinculados');
    }

    await prisma.setor.delete({
      where: { id },
    });

    return { message: 'Setor excluído com sucesso' };
  }

  async toggleStatus(id: string) {
    const setor = await this.findOne(id);
    const prisma = await this.tenantConnection.getTenantConnection('default');

    const updatedSetor = await prisma.setor.update({
      where: { id },
      data: {
        ativo: !setor.ativo,
        updated_at: new Date(),
      },
      include: {
        _count: {
          select: {
            usuarios: true,
          },
        },
      },
    });

    return updatedSetor;
  }
}
