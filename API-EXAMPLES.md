# Portal Gestor - Exemplos de API

## 🚀 Como testar a API

1. **Inicie o servidor:**
```bash
npm run start:dev
```

2. **Execute o seed (dados de exemplo):**
```bash
npm run seed
```

3. **API estará disponível em:** `http://localhost:3001/api`

---

## 🔐 Autenticação

### Login Admin Master
```bash
POST http://localhost:3001/api/auth/login-master
Content-Type: application/json

{
  "email": "admin@portalgestor.com",
  "password": "admin123"
}
```

**Resposta:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "clx...",
    "email": "admin@portalgestor.com",
    "nome": "Administrador Master",
    "tipo": "ADMIN_MASTER"
  }
}
```

### Login Usuario Tenant
```bash
POST http://localhost:3001/api/auth/login
Content-Type: application/json

{
  "email": "admin@camaraexemplo.com",
  "password": "camara123",
  "tenant": "camara-exemplo"
}
```

---

## 🏛️ Gerenciamento de Clientes (Admin Master)

### Listar Clientes
```bash
GET http://localhost:3001/api/clients
Authorization: Bearer {token_admin_master}
```

### Criar Novo Cliente
```bash
POST http://localhost:3001/api/clients
Authorization: Bearer {token_admin_master}
Content-Type: application/json

{
  "nome": "Câmara Municipal de Nova Cidade",
  "slug": "camara-nova-cidade",
  "adminEmail": "admin@camaranovacidade.com",
  "adminNome": "João Administrador",
  "plano": "premium"
}
```

### Estatísticas do Cliente
```bash
GET http://localhost:3001/api/clients/camara-exemplo/statistics
Authorization: Bearer {token_admin_master}
```

### Testar Conexão do Cliente
```bash
GET http://localhost:3001/api/clients/camara-exemplo/test-connection
Authorization: Bearer {token_admin_master}
```

---

## 📋 Sistema Legislativo (Tenant)

> **Importante**: Todas as requisições abaixo precisam do header de tenant:

### Headers Obrigatórios
```
Authorization: Bearer {token_tenant}
X-Tenant-Slug: camara-exemplo
```

### Listar Vereadores
```bash
GET http://localhost:3001/api/legislative/vereadores
Authorization: Bearer {token_tenant}
X-Tenant-Slug: camara-exemplo
```

### Buscar Vereador por ID
```bash
GET http://localhost:3001/api/legislative/vereadores/{id}
Authorization: Bearer {token_tenant}
X-Tenant-Slug: camara-exemplo
```

### Listar Proposições
```bash
GET http://localhost:3001/api/legislative/proposicoes
Authorization: Bearer {token_tenant}
X-Tenant-Slug: camara-exemplo
```

### Filtrar Proposições
```bash
GET http://localhost:3001/api/legislative/proposicoes?tipo=PROJETO_LEI&ano=2025
Authorization: Bearer {token_tenant}
X-Tenant-Slug: camara-exemplo
```

### Criar Proposição (Vereador ou Admin)
```bash
POST http://localhost:3001/api/legislative/proposicoes
Authorization: Bearer {token_tenant}
X-Tenant-Slug: camara-exemplo
Content-Type: application/json

{
  "numero": "001",
  "ano": 2025,
  "tipo": "PROJETO_LEI",
  "ementa": "Institui o programa de coleta seletiva no município",
  "justificativa": "É necessário implementar práticas sustentáveis...",
  "vereador_id": "{id_do_vereador}"
}
```

### Atualizar Proposição
```bash
PATCH http://localhost:3001/api/legislative/proposicoes/{id}
Authorization: Bearer {token_tenant}
X-Tenant-Slug: camara-exemplo
Content-Type: application/json

{
  "status": "APROVADO",
  "data_votacao": "2025-08-15T14:30:00Z",
  "resultado": "APROVADO"
}
```

### Listar Sessões Legislativas
```bash
GET http://localhost:3001/api/legislative/sessoes
Authorization: Bearer {token_tenant}
X-Tenant-Slug: camara-exemplo
```

### Filtrar Sessões por Período
```bash
GET http://localhost:3001/api/legislative/sessoes?ano=2025&mes=8
Authorization: Bearer {token_tenant}
X-Tenant-Slug: camara-exemplo
```

### Criar Sessão Legislativa
```bash
POST http://localhost:3001/api/legislative/sessoes
Authorization: Bearer {token_tenant}
X-Tenant-Slug: camara-exemplo
Content-Type: application/json

{
  "numero": 15,
  "tipo": "ORDINARIA",
  "data_hora": "2025-08-20T14:00:00Z",
  "local": "Plenário da Câmara",
  "pauta": "1. Discussão do Projeto de Lei 001/2025..."
}
```

### Atualizar Presença em Sessão
```bash
PATCH http://localhost:3001/api/legislative/sessoes/{sessaoId}/presencas/{vereadorId}
Authorization: Bearer {token_tenant}
X-Tenant-Slug: camara-exemplo
Content-Type: application/json

{
  "presente": true,
  "justificativa": null
}
```

---

## 👤 Perfil do Usuário

### Dados do Usuário Logado
```bash
GET http://localhost:3001/api/auth/me
Authorization: Bearer {token}
```

### Validar Token
```bash
GET http://localhost:3001/api/auth/validate
Authorization: Bearer {token}
```

---

## 🔍 Formas de Detecção de Tenant

### 1. Por Subdomínio (Recomendado)
```
Host: camara-exemplo.localhost:3000
```

### 2. Por Header HTTP
```
X-Tenant-Slug: camara-exemplo
```

### 3. Por Query Parameter
```
GET http://localhost:3001/api/legislative/vereadores?tenant=camara-exemplo
```

### 4. Por Path Parameter
```
GET http://localhost:3001/api/tenant/camara-exemplo/legislative/vereadores
```

---

## 🛠️ Scripts Úteis

```bash
# Gerar cliente Prisma
npm run prisma:generate

# Executar migrations
npm run prisma:migrate

# Reset do banco (cuidado!)
npm run prisma:reset

# Interface visual do banco
npm run prisma:studio

# Seed com dados de exemplo
npm run seed

# Compilar projeto
npm run build

# Modo desenvolvimento
npm run start:dev
```

---

## 🧪 Testes com curl

### Login Master
```bash
curl -X POST http://localhost:3001/api/auth/login-master \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@portalgestor.com","password":"admin123"}'
```

### Listar Vereadores (Tenant)
```bash
curl -X GET http://localhost:3001/api/legislative/vereadores \
  -H "Authorization: Bearer SEU_TOKEN" \
  -H "X-Tenant-Slug: camara-exemplo"
```

---

## 📊 Estrutura de Resposta de Erro

```json
{
  "statusCode": 401,
  "message": "Token inválido",
  "error": "Unauthorized"
}
```

## 📊 Tipos de Enum Disponíveis

### TipoUsuario
- `ADMIN_CLIENTE`
- `SETOR`
- `VEREADOR`
- `CIDADAO`

### TipoProposicao
- `PROJETO_LEI`
- `INDICACAO`
- `REQUERIMENTO`
- `MOCAO`
- `DECRETO_LEGISLATIVO`

### StatusProposicao
- `TRAMITANDO`
- `APROVADO`
- `REJEITADO`
- `RETIRADO`
- `ARQUIVADO`

### TipoSessao
- `ORDINARIA`
- `EXTRAORDINARIA`
- `SOLENE`
- `PUBLICA`
