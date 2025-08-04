import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { SetoresService } from './setores.service';
import { CreateSetorDto, UpdateSetorDto } from './dto/setor.dto';
import { AuthGuard } from '../auth/auth.guard';
import { TenantGuard } from '../tenant/tenant.guard';

@Controller('setores')
@UseGuards(AuthGuard, TenantGuard)
export class SetoresController {
  constructor(private readonly setoresService: SetoresService) {}

  @Get()
  async findAll(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('search') search?: string,
    @Query('ativo') ativo?: string,
  ) {
    const pageNumber = parseInt(page, 10);
    const limitNumber = parseInt(limit, 10);
    const isActive = ativo === 'true' ? true : ativo === 'false' ? false : undefined;

    return this.setoresService.findAll({
      page: pageNumber,
      limit: limitNumber,
      search,
      ativo: isActive,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.setoresService.findOne(id);
  }

  @Post()
  async create(@Body() createSetorDto: CreateSetorDto) {
    return this.setoresService.create(createSetorDto);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() updateSetorDto: UpdateSetorDto) {
    return this.setoresService.update(id, updateSetorDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.setoresService.remove(id);
  }

  @Put(':id/toggle-status')
  async toggleStatus(@Param('id') id: string) {
    return this.setoresService.toggleStatus(id);
  }
}
