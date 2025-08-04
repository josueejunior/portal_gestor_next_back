-- CreateTable
CREATE TABLE `tenants` (
    `id` VARCHAR(191) NOT NULL,
    `nome` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `dominio` VARCHAR(191) NULL,
    `status` ENUM('ATIVO', 'INATIVO', 'SUSPENSO', 'MANUTENCAO') NOT NULL DEFAULT 'ATIVO',
    `database_name` VARCHAR(191) NOT NULL,
    `database_host` VARCHAR(191) NOT NULL DEFAULT 'localhost',
    `database_port` INTEGER NOT NULL DEFAULT 3306,
    `database_user` VARCHAR(191) NOT NULL,
    `database_password` VARCHAR(191) NOT NULL,
    `config_json` JSON NULL,
    `plano` VARCHAR(191) NOT NULL DEFAULT 'basico',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `tenants_slug_key`(`slug`),
    UNIQUE INDEX `tenants_database_name_key`(`database_name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `admin_masters` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `nome` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `ativo` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `admin_masters_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `usuarios` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `nome` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `tipo` ENUM('ADMIN_CLIENTE', 'SETOR', 'VEREADOR', 'CIDADAO') NOT NULL,
    `ativo` BOOLEAN NOT NULL DEFAULT true,
    `setor_id` VARCHAR(191) NULL,
    `vereador_id` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `last_login` DATETIME(3) NULL,

    UNIQUE INDEX `usuarios_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `setores` (
    `id` VARCHAR(191) NOT NULL,
    `nome` VARCHAR(191) NOT NULL,
    `descricao` VARCHAR(191) NULL,
    `ativo` BOOLEAN NOT NULL DEFAULT true,
    `permissoes` JSON NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `vereadores` (
    `id` VARCHAR(191) NOT NULL,
    `nome` VARCHAR(191) NOT NULL,
    `nome_urna` VARCHAR(191) NULL,
    `partido` VARCHAR(191) NULL,
    `foto` VARCHAR(191) NULL,
    `biografia` TEXT NULL,
    `ativo` BOOLEAN NOT NULL DEFAULT true,
    `email` VARCHAR(191) NULL,
    `telefone` VARCHAR(191) NULL,
    `gabinete` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `proposicoes` (
    `id` VARCHAR(191) NOT NULL,
    `numero` VARCHAR(191) NOT NULL,
    `ano` INTEGER NOT NULL,
    `tipo` ENUM('PROJETO_LEI', 'INDICACAO', 'REQUERIMENTO', 'MOCAO', 'DECRETO_LEGISLATIVO') NOT NULL,
    `ementa` TEXT NOT NULL,
    `justificativa` TEXT NULL,
    `status` ENUM('TRAMITANDO', 'APROVADO', 'REJEITADO', 'RETIRADO', 'ARQUIVADO') NOT NULL DEFAULT 'TRAMITANDO',
    `vereador_id` VARCHAR(191) NOT NULL,
    `data_criacao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `data_votacao` DATETIME(3) NULL,
    `resultado` ENUM('APROVADO', 'REJEITADO', 'EMPATADO') NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sessoes_legislativas` (
    `id` VARCHAR(191) NOT NULL,
    `numero` INTEGER NOT NULL,
    `tipo` ENUM('ORDINARIA', 'EXTRAORDINARIA', 'SOLENE', 'PUBLICA') NOT NULL,
    `data_hora` DATETIME(3) NOT NULL,
    `local` VARCHAR(191) NOT NULL DEFAULT 'Plenário da Câmara',
    `status` ENUM('AGENDADA', 'EM_ANDAMENTO', 'FINALIZADA', 'CANCELADA', 'ADIADA') NOT NULL DEFAULT 'AGENDADA',
    `pauta` TEXT NULL,
    `ata` TEXT NULL,
    `video_url` VARCHAR(191) NULL,
    `audio_url` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `presencas_vereadores` (
    `id` VARCHAR(191) NOT NULL,
    `sessao_id` VARCHAR(191) NOT NULL,
    `vereador_id` VARCHAR(191) NOT NULL,
    `presente` BOOLEAN NOT NULL DEFAULT false,
    `justificativa` VARCHAR(191) NULL,

    UNIQUE INDEX `presencas_vereadores_sessao_id_vereador_id_key`(`sessao_id`, `vereador_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `noticias` (
    `id` VARCHAR(191) NOT NULL,
    `titulo` VARCHAR(191) NOT NULL,
    `resumo` TEXT NULL,
    `conteudo` TEXT NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `destaque` BOOLEAN NOT NULL DEFAULT false,
    `publicada` BOOLEAN NOT NULL DEFAULT false,
    `imagem` VARCHAR(191) NULL,
    `galeria` JSON NULL,
    `autor` VARCHAR(191) NOT NULL,
    `tags` VARCHAR(191) NULL,
    `visualizacoes` INTEGER NOT NULL DEFAULT 0,
    `data_publicacao` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `noticias_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `licitacoes` (
    `id` VARCHAR(191) NOT NULL,
    `numero` VARCHAR(191) NOT NULL,
    `ano` INTEGER NOT NULL,
    `modalidade` ENUM('CONVITE', 'TOMADA_PRECOS', 'CONCORRENCIA', 'PREGAO', 'DISPENSA', 'INEXIGIBILIDADE') NOT NULL,
    `objeto` TEXT NOT NULL,
    `valor_estimado` DECIMAL(15, 2) NULL,
    `status` ENUM('PUBLICADO', 'EM_ANDAMENTO', 'FINALIZADO', 'CANCELADO', 'DESERTO', 'FRACASSADO') NOT NULL,
    `data_abertura` DATETIME(3) NULL,
    `data_entrega` DATETIME(3) NULL,
    `edital_url` VARCHAR(191) NULL,
    `resultado_url` VARCHAR(191) NULL,
    `empresa_vencedora` VARCHAR(191) NULL,
    `valor_vencedor` DECIMAL(15, 2) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `documentos` (
    `id` VARCHAR(191) NOT NULL,
    `titulo` VARCHAR(191) NOT NULL,
    `descricao` TEXT NULL,
    `categoria` ENUM('LEI', 'DECRETO', 'PORTARIA', 'RESOLUCAO', 'ATA', 'REGIMENTO', 'ORGANOGRAMA', 'OUTROS') NOT NULL,
    `arquivo_url` VARCHAR(191) NOT NULL,
    `publico` BOOLEAN NOT NULL DEFAULT true,
    `tamanho` BIGINT NULL,
    `tipo_arquivo` VARCHAR(191) NULL,
    `autor` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `atendimentos_cidadao` (
    `id` VARCHAR(191) NOT NULL,
    `protocolo` VARCHAR(191) NOT NULL,
    `nome_cidadao` VARCHAR(191) NOT NULL,
    `email_cidadao` VARCHAR(191) NOT NULL,
    `telefone` VARCHAR(191) NULL,
    `assunto` VARCHAR(191) NOT NULL,
    `mensagem` TEXT NOT NULL,
    `categoria` ENUM('INFORMACAO', 'RECLAMACAO', 'SUGESTAO', 'DENUNCIA', 'SOLICITACAO', 'ELOGIO') NOT NULL,
    `status` ENUM('ABERTO', 'EM_ANDAMENTO', 'RESPONDIDO', 'FECHADO') NOT NULL DEFAULT 'ABERTO',
    `resposta` TEXT NULL,
    `respondido_por` VARCHAR(191) NULL,
    `data_resposta` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `atendimentos_cidadao_protocolo_key`(`protocolo`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `configuracoes_sistema` (
    `id` VARCHAR(191) NOT NULL,
    `chave` VARCHAR(191) NOT NULL,
    `valor` TEXT NOT NULL,
    `tipo` VARCHAR(191) NOT NULL DEFAULT 'string',
    `descricao` VARCHAR(191) NULL,
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `configuracoes_sistema_chave_key`(`chave`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `usuarios` ADD CONSTRAINT `usuarios_setor_id_fkey` FOREIGN KEY (`setor_id`) REFERENCES `setores`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `usuarios` ADD CONSTRAINT `usuarios_vereador_id_fkey` FOREIGN KEY (`vereador_id`) REFERENCES `vereadores`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `proposicoes` ADD CONSTRAINT `proposicoes_vereador_id_fkey` FOREIGN KEY (`vereador_id`) REFERENCES `vereadores`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `presencas_vereadores` ADD CONSTRAINT `presencas_vereadores_sessao_id_fkey` FOREIGN KEY (`sessao_id`) REFERENCES `sessoes_legislativas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `presencas_vereadores` ADD CONSTRAINT `presencas_vereadores_vereador_id_fkey` FOREIGN KEY (`vereador_id`) REFERENCES `vereadores`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
