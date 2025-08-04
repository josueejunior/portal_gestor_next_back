-- CreateTable
CREATE TABLE `modulos` (
    `id` VARCHAR(191) NOT NULL,
    `nome` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `descricao` VARCHAR(191) NULL,
    `icone` VARCHAR(191) NULL,
    `cor` VARCHAR(191) NULL,
    `ordem` INTEGER NOT NULL DEFAULT 0,
    `ativo` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `modulos_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sub_modulos` (
    `id` VARCHAR(191) NOT NULL,
    `modulo_id` VARCHAR(191) NOT NULL,
    `nome` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `descricao` VARCHAR(191) NULL,
    `rota` VARCHAR(191) NULL,
    `icone` VARCHAR(191) NULL,
    `ordem` INTEGER NOT NULL DEFAULT 0,
    `ativo` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `sub_modulos_modulo_id_slug_key`(`modulo_id`, `slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `permissoes_usuario` (
    `id` VARCHAR(191) NOT NULL,
    `usuario_id` VARCHAR(191) NOT NULL,
    `modulo_id` VARCHAR(191) NULL,
    `sub_modulo_id` VARCHAR(191) NULL,
    `pode_ler` BOOLEAN NOT NULL DEFAULT true,
    `pode_criar` BOOLEAN NOT NULL DEFAULT false,
    `pode_editar` BOOLEAN NOT NULL DEFAULT false,
    `pode_excluir` BOOLEAN NOT NULL DEFAULT false,
    `ativo` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `permissoes_usuario_usuario_id_modulo_id_key`(`usuario_id`, `modulo_id`),
    UNIQUE INDEX `permissoes_usuario_usuario_id_sub_modulo_id_key`(`usuario_id`, `sub_modulo_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `sub_modulos` ADD CONSTRAINT `sub_modulos_modulo_id_fkey` FOREIGN KEY (`modulo_id`) REFERENCES `modulos`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `permissoes_usuario` ADD CONSTRAINT `permissoes_usuario_usuario_id_fkey` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `permissoes_usuario` ADD CONSTRAINT `permissoes_usuario_modulo_id_fkey` FOREIGN KEY (`modulo_id`) REFERENCES `modulos`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `permissoes_usuario` ADD CONSTRAINT `permissoes_usuario_sub_modulo_id_fkey` FOREIGN KEY (`sub_modulo_id`) REFERENCES `sub_modulos`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
