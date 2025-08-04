# Portal Gestor - Backend API

Sistema multi-tenant para gestão de portais de câmaras municipais, desenvolvido com NestJS e arquitetura de bancos de dados isolados por cliente.

## 🏗️ Arquitetura

### Conceito Multi-Tenant
- **Banco Central (Master)**: Gerencia apenas a lista de clientes/tenants
- **Bancos Isolados**: Cada cliente possui seu próprio banco de dados
- **Conexão Dinâmica**: Sistema detecta o tenant e conecta automaticamente no banco correto

### Hierarquia de Usuários
1. **Admin Master**: Gerencia todos os clientes (banco central)
2. **Admin Cliente**: Administra uma câmara específica
3. **Usuários de Setor**: RH, Compras, TI, etc. (permissões limitadas)
4. **Vereadores**: Podem criar proposições e acompanhar sessões
5. **Cidadãos**: Acesso público ao portal de transparência

## 🚀 Tecnologias Utilizadas

- **Backend**: NestJS + TypeScript
- **Banco de Dados**: MySQL + Prisma ORM
- **Autenticação**: JWT com roles múltiplas
- **Validação**: class-validator + class-transformer
- **Criptografia**: bcrypt para senhas

## 📦 Instalação

```bash
# Clone o repositório
git clone <repo-url>
cd portal_gestor_node/apps/backend

# Instale as dependências
npm install

# Configure o ambiente
cp .env.example .env
# Edite o .env com suas configurações de banco

# Gere o cliente Prisma
npx prisma generate

# Execute as migrations (quando disponíveis)
npx prisma migrate dev
```

## ⚙️ Configuração

### Variáveis de Ambiente (.env)

```bash
# Banco Central (Master)
DATABASE_URL="mysql://usuario:senha@localhost:3306/portal_gestor_master"

# Configuração para bancos dos clientes
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=sua_senha
TENANT_DB_PREFIX=tenant_

# JWT
JWT_SECRET=sua_chave_jwt_secreta
JWT_EXPIRES_IN=24h

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:3002
BASE_DOMAIN=localhost:3000
```

## 🛠️ Execução

```bash
# Desenvolvimento
npm run start:dev

# Produção
npm run build
npm run start:prod
```

A API estará disponível em: `http://localhost:3001/api`

## 📡 Detecção de Tenant

O sistema detecta o tenant através de múltiplas estratégias:

1. **Subdomínio**: `camara-x.portalgestor.com`
2. **Header HTTP**: `X-Tenant-Slug: camara-x`
3. **Query Parameter**: `/api/noticias?tenant=camara-x`
4. **Path Parameter**: `/api/tenant/camara-x/noticias`

## 🔐 Autenticação

### Login de Admin Master
```bash
POST /api/auth/login-master
{
  "email": "admin@portalgestor.com",
  "password": "senha123"
}
```

### Login de Usuário de Tenant
```bash
POST /api/auth/login
{
  "email": "admin@camarax.com",
  "password": "senha123",
  "tenant": "camara-x"
}
```

### Uso do Token
```bash
Authorization: Bearer seu_jwt_token_aqui
X-Tenant-Slug: camara-x (opcional)
```

## 📋 Endpoints Principais

### Admin Master (Gerenciamento de Clientes)
```bash
# Listar clientes
GET /api/clients

# Criar cliente
POST /api/clients
{
  "nome": "Câmara Municipal de Exemplo",
  "slug": "camara-exemplo",
  "adminEmail": "admin@camaraexemplo.com",
  "adminNome": "Administrador",
  "plano": "basico"
}

# Estatísticas do cliente
GET /api/clients/camara-exemplo/statistics
```

### Sistema Legislativo (Por Tenant)
```bash
# Headers necessários:
# Authorization: Bearer <token>
# X-Tenant-Slug: camara-exemplo

# Listar proposições
GET /api/legislative/proposicoes

# Criar proposição (vereador)
POST /api/legislative/proposicoes
{
  "numero": "001",
  "ano": 2025,
  "tipo": "PROJETO_LEI",
  "ementa": "Institui o programa...",
  "vereador_id": "vereador_id_aqui"
}

# Listar sessões
GET /api/legislative/sessoes

# Listar vereadores
GET /api/legislative/vereadores
```

## 👥 Permissões por Tipo de Usuário

### ADMIN_MASTER
- Gerenciamento completo de clientes
- Criação de novos tenants
- Acesso a estatísticas globais

### ADMIN_CLIENTE
- Gestão completa do tenant
- Criação de usuários (setores e vereadores)
- Configurações do portal

### SETOR
- Criação e edição de notícias
- Gerenciamento de licitações
- Atendimento ao cidadão

### VEREADOR
- Criação de proposições próprias
- Visualização de sessões e pautas
- Acesso a documentos

### CIDADAO
- Acesso público ao portal
- Criação de atendimentos
- Visualização de transparência

## 🔄 Fluxo de Criação de Tenant

1. Admin master acessa `/api/clients` 
2. Cria novo cliente com dados básicos
3. Sistema automaticamente:
   - Cria banco de dados exclusivo
   - Executa migrations padrão
   - Cria usuário administrador inicial
   - Configura conexão isolada

## 📊 Módulos Disponíveis

- **Tenant**: Detecção e conexão multi-tenant
- **Auth**: Autenticação JWT com roles
- **Clients**: Gerenciamento de clientes (admin master)
- **Legislative**: Sistema legislativo (proposições, sessões, vereadores)
- **News**: Portal de notícias (em desenvolvimento)
- **Documents**: Gestão de documentos (em desenvolvimento)
- **Citizens**: Atendimento ao cidadão (em desenvolvimento)

## 🛡️ Segurança

- **Isolamento por Banco**: Cada cliente tem banco próprio
- **JWT com Roles**: Controle granular de permissões
- **Validação de Entrada**: class-validator em todos os endpoints
- **CORS Configurável**: Origins específicas por ambiente
- **Hash de Senhas**: bcrypt com salt de 12 rounds

## 🔧 Scripts Úteis

```bash
# Gerar migration
npx prisma migrate dev --name nome_da_migration

# Reset do banco
npx prisma migrate reset

# Visualizar banco
npx prisma studio

# Verificar schema
npx prisma validate
```

## 📈 Próximos Passos

1. **Frontend Next.js**: Portal público e admin
2. **Sistema de Notícias**: CRUD completo
3. **Gestão de Documentos**: Upload e categorização
4. **Atendimento ao Cidadão**: Tickets e protocolo
5. **Dashboard Analytics**: Métricas e relatórios
6. **API para Mobile**: Aplicativo para vereadores

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature
3. Commit suas alterações
4. Push para a branch
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT.
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
