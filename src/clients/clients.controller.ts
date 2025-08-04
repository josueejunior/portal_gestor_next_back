import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ClientsService, CreateTenantDto, UpdateTenantDto } from './clients.service';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard, Roles, RequirePermission } from '../auth/roles.guard';

@Controller('clients')
@UseGuards(AuthGuard, RolesGuard)
@Roles('ADMIN_MASTER') // Apenas admin master pode gerenciar clientes
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  /**
   * Lista todos os clientes
   * GET /clients
   */
  @Get()
  async findAll() {
    return this.clientsService.findAll();
  }

  /**
   * Busca cliente por ID
   * GET /clients/:id
   */
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.clientsService.findOne(id);
  }

  /**
   * Cria novo cliente
   * POST /clients
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createClientDto: CreateTenantDto) {
    return this.clientsService.create(createClientDto);
  }

  /**
   * Atualiza cliente
   * PATCH /clients/:id
   */
  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateClientDto: UpdateTenantDto) {
    return this.clientsService.update(id, updateClientDto);
  }

  /**
   * Remove cliente
   * DELETE /clients/:id
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id') id: string) {
    return this.clientsService.remove(id);
  }

  /**
   * Obtém estatísticas do cliente
   * GET /clients/:slug/statistics
   */
  @Get(':slug/statistics')
  async getStatistics(@Param('slug') slug: string) {
    return this.clientsService.getStatistics(slug);
  }

  /**
   * Testa conexão com banco do cliente
   * GET /clients/:slug/test-connection
   */
  @Get(':slug/test-connection')
  async testConnection(@Param('slug') slug: string) {
    return this.clientsService.testConnection(slug);
  }
}
