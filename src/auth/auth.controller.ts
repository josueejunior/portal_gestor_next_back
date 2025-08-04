import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards, Get, Request } from '@nestjs/common';
import { IsEmail, IsString, IsNotEmpty } from 'class-validator';
import { AuthService, LoginResponse } from './auth.service';
import { AuthGuard } from './auth.guard';
import { Roles } from './roles.guard';

class LoginTenantDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;

  @IsString()
  @IsNotEmpty()
  tenant: string; // slug do tenant
}

class LoginMasterDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  /**
   * Login para usuários de tenant (câmaras)
   * POST /auth/login
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async loginTenant(@Body() loginDto: LoginTenantDto): Promise<LoginResponse> {
    return this.authService.loginTenant(
      loginDto.email,
      loginDto.password,
      loginDto.tenant,
    );
  }

  /**
   * Login para admin central (master)
   * POST /auth/login-master
   */
  @Post('login-master')
  @HttpCode(HttpStatus.OK)
  async loginMaster(@Body() loginDto: LoginMasterDto): Promise<LoginResponse> {
    return this.authService.loginMaster(
      loginDto.email,
      loginDto.password,
    );
  }

  /**
   * Retorna dados do usuário logado
   * GET /auth/me
   */
  @Get('me')
  @UseGuards(AuthGuard)
  async getProfile(@Request() req) {
    const user = req.user;
    
    return {
      id: user.sub,
      email: user.email,
      nome: user.nome,
      tipo: user.tipo,
      tenant: user.tenant,
      isMaster: user.isMaster || false,
    };
  }

  /**
   * Verifica se token é válido
   * GET /auth/validate
   */
  @Get('validate')
  @UseGuards(AuthGuard)
  async validateToken(@Request() req) {
    return {
      valid: true,
      user: {
        id: req.user.sub,
        email: req.user.email,
        nome: req.user.nome,
        tipo: req.user.tipo,
        tenant: req.user.tenant,
      },
    };
  }

  /**
   * Endpoint apenas para admin master
   * GET /auth/master-only
   */
  @Get('master-only')
  @UseGuards(AuthGuard)
  @Roles('ADMIN_MASTER')
  async masterOnly(@Request() req) {
    return {
      message: 'Acesso autorizado para admin master',
      user: req.user.email,
    };
  }
}
