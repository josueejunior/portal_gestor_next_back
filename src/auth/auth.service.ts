import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { TenantConnectionService } from '../tenant/tenant-connection.service';
import * as bcrypt from 'bcrypt';

export interface JwtPayload {
  sub: string; // user ID
  email: string;
  nome: string;
  tipo: string; // ADMIN_CLIENTE, SETOR, VEREADOR, CIDADAO
  tenant?: {
    id: string;
    slug: string;
    nome: string;
  };
  isMaster?: boolean; // para admin central
  iat?: number;
  exp?: number;
}

export interface LoginResponse {
  access_token: string;
  user: {
    id: string;
    email: string;
    nome: string;
    tipo: string;
    tenant?: {
      id: string;
      slug: string;
      nome: string;
    };
  };
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
    private tenantConnection: TenantConnectionService,
  ) {}

  /**
   * Login para usuários de tenant (câmaras)
   */
  async loginTenant(
    email: string,
    password: string,
    tenantSlug: string,
  ): Promise<LoginResponse> {
    try {
      // Conecta ao banco do tenant
      const tenantPrisma = await this.tenantConnection.getTenantConnection(tenantSlug);
      
      // Busca usuário no banco do tenant
      const user = await tenantPrisma.usuario.findUnique({
        where: { email, ativo: true },
        include: {
          setor: true,
          vereador: true,
        },
      });

      if (!user) {
        throw new UnauthorizedException('Credenciais inválidas');
      }

      // Verifica senha
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        throw new UnauthorizedException('Credenciais inválidas');
      }

      // Busca dados do tenant
      const masterPrisma = this.tenantConnection.getMasterConnection();
      const tenant = await masterPrisma.tenant.findUnique({
        where: { slug: tenantSlug },
        select: { id: true, slug: true, nome: true },
      });

      if (!tenant) {
        throw new UnauthorizedException('Tenant não encontrado');
      }

      // Atualiza último login
      await tenantPrisma.usuario.update({
        where: { id: user.id },
        data: { last_login: new Date() },
      });

      // Cria payload do JWT
      const payload: JwtPayload = {
        sub: user.id,
        email: user.email,
        nome: user.nome,
        tipo: user.tipo,
        tenant: {
          id: tenant.id,
          slug: tenant.slug,
          nome: tenant.nome,
        },
      };

      // Gera token
      const access_token = this.jwtService.sign(payload);

      this.logger.log(`Login realizado: ${email} no tenant ${tenantSlug}`);

      return {
        access_token,
        user: {
          id: user.id,
          email: user.email,
          nome: user.nome,
          tipo: user.tipo,
          tenant: payload.tenant,
        },
      };

    } catch (error) {
      this.logger.error(`Erro no login tenant:`, error);
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Erro interno no login');
    }
  }

  /**
   * Login para admin central (master)
   */
  async loginMaster(email: string, password: string): Promise<LoginResponse> {
    try {
      const masterPrisma = this.tenantConnection.getMasterConnection();
      
      // Busca admin master
      const admin = await masterPrisma.adminMaster.findUnique({
        where: { email, ativo: true },
      });

      if (!admin) {
        throw new UnauthorizedException('Credenciais inválidas');
      }

      // Verifica senha
      const isPasswordValid = await bcrypt.compare(password, admin.password);
      if (!isPasswordValid) {
        throw new UnauthorizedException('Credenciais inválidas');
      }

      // Cria payload do JWT
      const payload: JwtPayload = {
        sub: admin.id,
        email: admin.email,
        nome: admin.nome,
        tipo: 'ADMIN_MASTER',
        isMaster: true,
      };

      // Gera token
      const access_token = this.jwtService.sign(payload);

      this.logger.log(`Login master realizado: ${email}`);

      return {
        access_token,
        user: {
          id: admin.id,
          email: admin.email,
          nome: admin.nome,
          tipo: 'ADMIN_MASTER',
        },
      };

    } catch (error) {
      this.logger.error(`Erro no login master:`, error);
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Erro interno no login');
    }
  }

  /**
   * Valida token JWT
   */
  async validateToken(token: string): Promise<JwtPayload | null> {
    try {
      const payload = this.jwtService.verify<JwtPayload>(token);
      return payload;
    } catch (error) {
      this.logger.warn('Token inválido ou expirado');
      return null;
    }
  }

  /**
   * Verifica se usuário tem permissão para uma ação
   */
  hasPermission(userType: string, action: string, resource: string): boolean {
    const permissions = {
      ADMIN_MASTER: ['*'], // Admin master tem acesso total
      ADMIN_CLIENTE: [
        'usuarios:*',
        'noticias:*',
        'licitacoes:*',
        'documentos:*',
        'vereadores:*',
        'sessoes:*',
        'proposicoes:read',
        'atendimentos:*',
        'configuracoes:*',
      ],
      SETOR: [
        'noticias:read,create,update',
        'licitacoes:read,create,update',
        'documentos:read,create,update',
        'atendimentos:read,update',
      ],
      VEREADOR: [
        'proposicoes:*',
        'sessoes:read',
        'noticias:read',
        'documentos:read',
      ],
      CIDADAO: [
        'noticias:read',
        'documentos:read',
        'sessoes:read',
        'proposicoes:read',
        'atendimentos:create,read',
      ],
    };

    const userPermissions = permissions[userType] || [];
    
    // Admin master tem acesso total
    if (userPermissions.includes('*')) {
      return true;
    }

    // Verifica permissões específicas
    const resourceActions = userPermissions.find(p => p.startsWith(`${resource}:`));
    if (!resourceActions) {
      return false;
    }

    const actions = resourceActions.split(':')[1];
    return actions === '*' || actions.split(',').includes(action);
  }

  /**
   * Hash de senha
   */
  async hashPassword(password: string): Promise<string> {
    const saltRounds = 12;
    return bcrypt.hash(password, saltRounds);
  }

  /**
   * Gera senha aleatória
   */
  generateRandomPassword(length: number = 12): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&*';
    let password = '';
    for (let i = 0; i < length; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }
}
