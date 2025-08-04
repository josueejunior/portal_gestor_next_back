import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  ParseBoolPipe,
  DefaultValuePipe,
  ParseIntPipe,
} from '@nestjs/common';
import { NoticiasService } from './noticias.service';
import { CreateNoticiaDto, UpdateNoticiaDto, NoticiaFilters } from './dto/noticia.dto';
import { AuthGuard } from '../auth/auth.guard';
import { TenantGuard } from '../tenant/tenant.guard';

@Controller('noticias')
@UseGuards(AuthGuard, TenantGuard)
export class NoticiasController {
  constructor(private readonly noticiasService: NoticiasService) {}

  @Get()
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('autor') autor?: string,
    @Query('publicada') publicada?: boolean,
    @Query('destaque') destaque?: boolean,
    @Query('tags') tags?: string,
    @Query('data_inicio') data_inicio?: string,
    @Query('data_fim') data_fim?: string,
  ) {
    const filters: NoticiaFilters = {
      page,
      limit,
      search,
      autor,
      publicada,
      destaque,
      tags,
      data_inicio,
      data_fim,
    };

    return this.noticiasService.findAll(filters);
  }

  @Get('stats')
  async getStats() {
    return this.noticiasService.getStats();
  }

  @Get('slug/:slug')
  async findBySlug(@Param('slug') slug: string) {
    return this.noticiasService.findBySlug(slug);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.noticiasService.findOne(id);
  }

  @Post()
  async create(@Body() createNoticiaDto: CreateNoticiaDto) {
    return this.noticiasService.create(createNoticiaDto);
  }

  @Post('generate-slug')
  async generateSlug(@Body('titulo') titulo: string) {
    const slug = await this.noticiasService.generateSlug(titulo);
    return { slug };
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateNoticiaDto: UpdateNoticiaDto) {
    return this.noticiasService.update(id, updateNoticiaDto);
  }

  @Patch(':id/toggle-published')
  async togglePublished(@Param('id') id: string) {
    return this.noticiasService.togglePublished(id);
  }

  @Patch(':id/toggle-destaque')
  async toggleDestaque(@Param('id') id: string) {
    return this.noticiasService.toggleDestaque(id);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.noticiasService.remove(id);
  }
}
