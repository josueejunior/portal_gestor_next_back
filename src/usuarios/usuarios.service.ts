import { Injectable, NotFoundException, ConflictException, ForbiddenException, Logger, Inject, forwardRef } from '@nestjs/common';
import { TenantConnectionService } from '../tenant/tenant-connection.service';
import { AuthService } from '../auth/auth.service';
import { AutoProvisioningService } from '../auto-provisioning/auto-provisioning.service';

export interface CreateUsuarioDto {
  email: string;
  nome: string;
  password?: string; // se não fornecido, gera automaticamente
  tipo: 'ADMIN_CLIENTE' | 'SETOR' | 'VEREADOR' | 'CIDADAO';
  setor_id?: string; // obrigatório se tipo for SETOR
  vereador_id?: string; // obrigatório se tipo for VEREADOR
  ativo?: boolean;
}

export interface UpdateUsuarioDto {
  nome?: string;
  email?: string;
  tipo?: 'ADMIN_CLIENTE' | 'SETOR' | 'VEREADOR' | 'CIDADAO';
  setor_id?: string;
  vereador_id?: string;
  ativo?: boolean;
}

export interface UsuarioListResponse {
  usuarios: any[];
  total: number;
  page: number;
  totalPages: number;
}

@Injectable()
export class UsuariosService {
  private readonly logger = new Logger(UsuariosService.name);

  constructor(
    private readonly tenantConnectionService: TenantConnectionService,
    @Inject(forwardRef(() => AuthService))
    private readonly authService: AuthService,
    private readonly autoProvisioningService: AutoProvisioningService,
  ) {}

  // Método auxiliar para manter compatibilidade
  private get tenantConnection() {
    return this.tenantConnectionService;
  }

  /**
   * Lista usuários do tenant com paginação e filtros
   */
  async findAll(
    tenantSlug: string,
    page: number = 1,
    limit: number = 10,
    search?: string,
    tipo?: string,
    ativo?: boolean,
  ): Promise<UsuarioListResponse> {
    const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);

    const skip = (page - 1) * limit;
    const where: any = {};

    // Filtros
    if (search) {
      where.OR = [
        { nome: { contains: search } },
        { email: { contains: search } },
      ];
    }

    if (tipo) {
      where.tipo = tipo;
    }

    if (ativo !== undefined) {
      where.ativo = ativo;
    }

    // Busca usuários com contagem total
    const [usuarios, total] = await Promise.all([
      tenantPrisma.usuario.findMany({
        where,
        skip,
        take: limit,
        include: {
          setor: {
            select: {
              id: true,
              nome: true,
            },
          },
          vereador: {
            select: {
              id: true,
              nome: true,
              partido: true,
            },
          },
        },
        orderBy: {
          created_at: 'desc',
        },
      }),
      tenantPrisma.usuario.count({ where }),
    ]);

    // Remove senha do retorno
    const usuariosSafe = usuarios.map(user => {
      const { password, ...safeUser } = user;
      return safeUser;
    });

    return {
      usuarios: usuariosSafe,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Busca usuário por ID
   */
  async findOne(tenantSlug: string, id: string) {
    const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);

    const usuario = await tenantPrisma.usuario.findUnique({
      where: { id },
      include: {
        setor: {
          select: {
            id: true,
            nome: true,
            descricao: true,
          },
        },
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

    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado');
    }

    // Remove senha do retorno
    const { password, ...safeUser } = usuario;
    return safeUser;
  }

  /**
   * Cria novo usuário
   */
  async create(tenantSlug: string, createDto: CreateUsuarioDto, currentUserId: string, currentUserType: string) {
    const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);

    // Verifica se usuário atual tem permissão para criar usuários
    if (currentUserType !== 'ADMIN_CLIENTE') {
      throw new ForbiddenException('Apenas administradores podem criar usuários');
    }

    // Verifica se email já existe
    const existingUser = await tenantPrisma.usuario.findUnique({
      where: { email: createDto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email já está em uso');
    }

    // Validações específicas por tipo de usuário
    if (createDto.tipo === 'SETOR' && !createDto.setor_id) {
      throw new ConflictException('Setor é obrigatório para usuários do tipo SETOR');
    }

    if (createDto.tipo === 'VEREADOR' && !createDto.vereador_id) {
      throw new ConflictException('Vereador é obrigatório para usuários do tipo VEREADOR');
    }

    // Verifica se setor existe (se fornecido)
    if (createDto.setor_id) {
      const setor = await tenantPrisma.setor.findUnique({
        where: { id: createDto.setor_id },
      });

      if (!setor) {
        throw new NotFoundException('Setor não encontrado');
      }
    }

    // Verifica se vereador existe (se fornecido)
    if (createDto.vereador_id) {
      const vereador = await tenantPrisma.vereador.findUnique({
        where: { id: createDto.vereador_id },
      });

      if (!vereador) {
        throw new NotFoundException('Vereador não encontrado');
      }

      // Verifica se vereador já tem usuário associado
      const existingVereadorUser = await tenantPrisma.usuario.findFirst({
        where: { vereador_id: createDto.vereador_id },
      });

      if (existingVereadorUser) {
        throw new ConflictException('Este vereador já possui um usuário associado');
      }
    }

    // Gera senha se não fornecida
    const password = createDto.password || this.authService.generateRandomPassword();
    const hashedPassword = await this.authService.hashPassword(password);

    // Cria usuário
    const usuario = await tenantPrisma.usuario.create({
      data: {
        email: createDto.email,
        nome: createDto.nome,
        password: hashedPassword,
        tipo: createDto.tipo,
        setor_id: createDto.setor_id,
        vereador_id: createDto.vereador_id,
        ativo: createDto.ativo ?? true,
      },
      include: {
        setor: {
          select: {
            id: true,
            nome: true,
          },
        },
        vereador: {
          select: {
            id: true,
            nome: true,
            partido: true,
          },
        },
      },
    });

    this.logger.log(`Usuário criado no tenant ${tenantSlug}: ${createDto.email}`);

    // Configura permissões automaticamente baseado no tipo de usuário
    try {
      await this.autoProvisioningService.configurarPermissoesUsuario(
        tenantSlug,
        usuario.id,
        createDto.tipo
      );
      this.logger.log(`Permissões configuradas automaticamente para usuário ${usuario.id} no tenant ${tenantSlug}`);
    } catch (error) {
      this.logger.warn(`Erro ao configurar permissões para usuário ${usuario.id}: ${error.message}`);
      // Não falha a criação do usuário se as permissões falharem
    }

    // Remove senha do retorno
    const { password: _, ...safeUser } = usuario;

    return {
      user: safeUser,
      tempPassword: createDto.password ? undefined : password, // retorna senha temporária apenas se foi gerada
    };
  }

  /**
   * Atualiza usuário
   */
  async update(tenantSlug: string, id: string, updateDto: UpdateUsuarioDto, currentUserId: string, currentUserType: string) {
    const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);

    // Verifica se usuário existe
    const usuario = await tenantPrisma.usuario.findUnique({
      where: { id },
    });

    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado');
    }

    // Verifica permissões
    if (currentUserType !== 'ADMIN_CLIENTE' && currentUserId !== id) {
      throw new ForbiddenException('Você só pode editar seu próprio perfil');
    }

    // Se está alterando email, verifica se já existe
    if (updateDto.email && updateDto.email !== usuario.email) {
      const existingUser = await tenantPrisma.usuario.findUnique({
        where: { email: updateDto.email },
      });

      if (existingUser) {
        throw new ConflictException('Email já está em uso');
      }
    }

    // Validações específicas por tipo
    if (updateDto.tipo === 'SETOR' && !updateDto.setor_id) {
      throw new ConflictException('Setor é obrigatório para usuários do tipo SETOR');
    }

    if (updateDto.tipo === 'VEREADOR' && !updateDto.vereador_id) {
      throw new ConflictException('Vereador é obrigatório para usuários do tipo VEREADOR');
    }

    // Atualiza usuário
    const updatedUser = await tenantPrisma.usuario.update({
      where: { id },
      data: updateDto,
      include: {
        setor: {
          select: {
            id: true,
            nome: true,
          },
        },
        vereador: {
          select: {
            id: true,
            nome: true,
            partido: true,
          },
        },
      },
    });

    this.logger.log(`Usuário atualizado no tenant ${tenantSlug}: ${updateDto.email || usuario.email}`);

    // Se o tipo de usuário mudou, reconfigura permissões automaticamente
    if (updateDto.tipo && updateDto.tipo !== usuario.tipo) {
      try {
        await this.autoProvisioningService.configurarPermissoesUsuario(
          tenantSlug,
          id,
          updateDto.tipo
        );
        this.logger.log(`Permissões reconfiguradas para usuário ${id} no tenant ${tenantSlug} - novo tipo: ${updateDto.tipo}`);
      } catch (error) {
        this.logger.warn(`Erro ao reconfigurar permissões para usuário ${id}: ${error.message}`);
        // Não falha a atualização se as permissões falharem
      }
    }

    // Remove senha do retorno
    const { password, ...safeUser } = updatedUser;
    return safeUser;
  }

  /**
   * Remove usuário (soft delete)
   */
  async remove(tenantSlug: string, id: string, currentUserId: string, currentUserType: string) {
    const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);

    // Verifica se usuário atual tem permissão
    if (currentUserType !== 'ADMIN_CLIENTE') {
      throw new ForbiddenException('Apenas administradores podem remover usuários');
    }

    // Não pode remover a si mesmo
    if (currentUserId === id) {
      throw new ForbiddenException('Você não pode remover sua própria conta');
    }

    // Verifica se usuário existe
    const usuario = await tenantPrisma.usuario.findUnique({
      where: { id },
    });

    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado');
    }

    // Desativa ao invés de deletar
    await tenantPrisma.usuario.update({
      where: { id },
      data: { ativo: false },
    });

    this.logger.log(`Usuário desativado no tenant ${tenantSlug}: ${usuario.email}`);

    return { message: 'Usuário removido com sucesso' };
  }

  /**
   * Redefine senha do usuário
   */
  async resetPassword(tenantSlug: string, id: string, currentUserId: string, currentUserType: string) {
    const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);

    // Verifica permissões
    if (currentUserType !== 'ADMIN_CLIENTE' && currentUserId !== id) {
      throw new ForbiddenException('Você só pode redefinir sua própria senha');
    }

    // Verifica se usuário existe
    const usuario = await tenantPrisma.usuario.findUnique({
      where: { id },
    });

    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado');
    }

    // Gera nova senha
    const newPassword = this.authService.generateRandomPassword();
    const hashedPassword = await this.authService.hashPassword(newPassword);

    // Atualiza senha
    await tenantPrisma.usuario.update({
      where: { id },
      data: { password: hashedPassword },
    });

    this.logger.log(`Senha redefinida para usuário no tenant ${tenantSlug}: ${usuario.email}`);

    return {
      message: 'Senha redefinida com sucesso',
      tempPassword: newPassword,
    };
  }

  /**
   * Lista setores disponíveis
   */
  async getSetores(tenantSlug: string) {
    const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);

    return tenantPrisma.setor.findMany({
      where: { ativo: true },
      select: {
        id: true,
        nome: true,
        descricao: true,
      },
      orderBy: {
        nome: 'asc',
      },
    });
  }

  /**
   * Lista vereadores disponíveis
   */
  async getVereadores(tenantSlug: string) {
    const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);

    return tenantPrisma.vereador.findMany({
      where: { ativo: true },
      select: {
        id: true,
        nome: true,
        nome_urna: true,
        partido: true,
      },
      orderBy: {
        nome: 'asc',
      },
    });
  }
}
