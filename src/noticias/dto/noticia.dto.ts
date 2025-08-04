import { IsString, IsBoolean, IsOptional, IsDateString, IsArray } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateNoticiaDto {
  @IsString()
  titulo: string;

  @IsOptional()
  @IsString()
  resumo?: string;

  @IsString()
  conteudo: string;

  @IsString()
  slug: string;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  destaque?: boolean = false;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  publicada?: boolean = false;

  @IsOptional()
  @IsString()
  imagem?: string;

  @IsOptional()
  galeria?: any[];

  @IsString()
  autor: string;

  @IsOptional()
  @IsString()
  tags?: string;

  @IsOptional()
  @IsDateString()
  data_publicacao?: string;
}

export class UpdateNoticiaDto {
  @IsOptional()
  @IsString()
  titulo?: string;

  @IsOptional()
  @IsString()
  resumo?: string;

  @IsOptional()
  @IsString()
  conteudo?: string;

  @IsOptional()
  @IsString()
  slug?: string;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  destaque?: boolean;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  publicada?: boolean;

  @IsOptional()
  @IsString()
  imagem?: string;

  @IsOptional()
  galeria?: any[];

  @IsOptional()
  @IsString()
  autor?: string;

  @IsOptional()
  @IsString()
  tags?: string;

  @IsOptional()
  @IsDateString()
  data_publicacao?: string;
}

export interface NoticiaFilters {
  page?: number;
  limit?: number;
  search?: string;
  autor?: string;
  publicada?: boolean;
  destaque?: boolean;
  tags?: string;
  data_inicio?: string;
  data_fim?: string;
}
