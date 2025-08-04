-- Criar usuário para o Portal Gestor
CREATE USER IF NOT EXISTS 'portal_gestor'@'localhost' IDENTIFIED BY 'portal_123';

-- Criar banco de dados principal
CREATE DATABASE IF NOT EXISTS portal_gestor_main;

-- Criar banco de dados para o tenant de exemplo
CREATE DATABASE IF NOT EXISTS portal_gestor_camara_exemplo;

-- Dar privilégios para o usuário
GRANT ALL PRIVILEGES ON portal_gestor_main.* TO 'portal_gestor'@'localhost';
GRANT ALL PRIVILEGES ON portal_gestor_camara_exemplo.* TO 'portal_gestor'@'localhost';

-- Dar privilégios para criar novos bancos (para novos tenants)
GRANT CREATE ON *.* TO 'portal_gestor'@'localhost';
GRANT ALL PRIVILEGES ON `portal_gestor_%`.* TO 'portal_gestor'@'localhost';

-- Aplicar as mudanças
FLUSH PRIVILEGES;

-- Mostrar os bancos criados
SHOW DATABASES;
