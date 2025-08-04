import { IsString, IsBoolean, IsOptional, IsEmail, Length } from 'class-validator';

export class CreateSetorDto {
  @IsString()
  @Length(2, 100)
  nome: string;

  @IsString()
  @Length(10, 500)
  descricao: string;

  @IsOptional()
  @IsString()
  @Length(2, 100)
  responsavel?: string;

  @IsOptional()
  @IsString()
  telefone?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsBoolean()
  ativo?: boolean = true;
}

export class UpdateSetorDto {
  @IsOptional()
  @IsString()
  @Length(2, 100)
  nome?: string;

  @IsOptional()
  @IsString()
  @Length(10, 500)
  descricao?: string;

  @IsOptional()
  @IsString()
  @Length(2, 100)
  responsavel?: string;

  @IsOptional()
  @IsString()
  telefone?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsBoolean()
  ativo?: boolean;
}

export interface SetorFilters {
  page?: number;
  limit?: number;
  search?: string;
  ativo?: boolean;
}
