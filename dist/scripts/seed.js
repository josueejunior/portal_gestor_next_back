"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("../src/app.module");
const tenant_connection_service_1 = require("../src/tenant/tenant-connection.service");
const auth_service_1 = require("../src/auth/auth.service");
async function seed() {
    console.log('🌱 Iniciando seed do Portal Gestor...');
    const app = await core_1.NestFactory.createApplicationContext(app_module_1.AppModule);
    const tenantConnection = app.get(tenant_connection_service_1.TenantConnectionService);
    const authService = app.get(auth_service_1.AuthService);
    const masterPrisma = tenantConnection.getMasterConnection();
    try {
        console.log('👤 Criando admin master...');
        const adminMasterExists = await masterPrisma.adminMaster.findUnique({
            where: { email: 'admin@portalgestor.com' },
        });
        if (!adminMasterExists) {
            const hashedPassword = await authService.hashPassword('admin123');
            await masterPrisma.adminMaster.create({
                data: {
                    email: 'admin@portalgestor.com',
                    nome: 'Administrador Master',
                    password: hashedPassword,
                    ativo: true,
                },
            });
            console.log('✅ Admin master criado: admin@portalgestor.com / admin123');
        }
        else {
            console.log('ℹ️  Admin master já existe');
        }
        console.log('🏛️  Criando tenant de exemplo...');
        const tenantExists = await masterPrisma.tenant.findUnique({
            where: { slug: 'camara-exemplo' },
        });
        if (!tenantExists) {
            const tenantResult = await tenantConnection.createTenant({
                nome: 'Câmara Municipal de Exemplo',
                slug: 'camara-exemplo',
                dominio: 'camara-exemplo.localhost',
                plano: 'basico',
                adminEmail: 'admin@camaraexemplo.com',
                adminNome: 'Administrador da Câmara',
                adminPassword: 'camara123',
            });
            console.log('✅ Tenant criado: camara-exemplo');
            console.log('👤 Admin do tenant: admin@camaraexemplo.com / camara123');
            console.log('📝 Adicionando dados de exemplo...');
            const tenantPrisma = await tenantConnection.getTenantConnection('camara-exemplo');
            const vereadores = await tenantPrisma.vereador.createMany({
                data: [
                    {
                        nome: 'João Silva',
                        nome_urna: 'João da Silva',
                        partido: 'PDT',
                        email: 'joao@camaraexemplo.com',
                        telefone: '(11) 99999-0001',
                        gabinete: 'Gabinete 1',
                        ativo: true,
                    },
                    {
                        nome: 'Maria Santos',
                        nome_urna: 'Maria Santos',
                        partido: 'PSDB',
                        email: 'maria@camaraexemplo.com',
                        telefone: '(11) 99999-0002',
                        gabinete: 'Gabinete 2',
                        ativo: true,
                    },
                    {
                        nome: 'Carlos Oliveira',
                        nome_urna: 'Carlos Oliveira',
                        partido: 'PT',
                        email: 'carlos@camaraexemplo.com',
                        telefone: '(11) 99999-0003',
                        gabinete: 'Gabinete 3',
                        ativo: true,
                    },
                ],
            });
            console.log('✅ Vereadores criados');
            const setores = await tenantPrisma.setor.createMany({
                data: [
                    {
                        nome: 'Recursos Humanos',
                        descricao: 'Setor responsável pela gestão de pessoas',
                        permissoes: ['usuarios:read,create,update', 'noticias:read,create,update'],
                        ativo: true,
                    },
                    {
                        nome: 'Compras e Licitações',
                        descricao: 'Setor responsável por compras e licitações',
                        permissoes: ['licitacoes:*', 'documentos:read,create,update'],
                        ativo: true,
                    },
                    {
                        nome: 'Tecnologia da Informação',
                        descricao: 'Setor de TI',
                        permissoes: ['configuracoes:*', 'usuarios:read,update'],
                        ativo: true,
                    },
                ],
            });
            console.log('✅ Setores criados');
            const hashedPassword = await authService.hashPassword('usuario123');
            const usuarios = await tenantPrisma.usuario.createMany({
                data: [
                    {
                        email: 'rh@camaraexemplo.com',
                        nome: 'Maria RH',
                        password: hashedPassword,
                        tipo: 'SETOR',
                        setor_id: (await tenantPrisma.setor.findFirst({ where: { nome: 'Recursos Humanos' } }))?.id,
                        ativo: true,
                    },
                    {
                        email: 'compras@camaraexemplo.com',
                        nome: 'João Compras',
                        password: hashedPassword,
                        tipo: 'SETOR',
                        setor_id: (await tenantPrisma.setor.findFirst({ where: { nome: 'Compras e Licitações' } }))?.id,
                        ativo: true,
                    },
                    {
                        email: 'vereador1@camaraexemplo.com',
                        nome: 'João Silva (Vereador)',
                        password: hashedPassword,
                        tipo: 'VEREADOR',
                        vereador_id: (await tenantPrisma.vereador.findFirst({ where: { nome: 'João Silva' } }))?.id,
                        ativo: true,
                    },
                ],
            });
            console.log('✅ Usuários criados');
            console.log('🧩 Criando módulos e permissões...');
            const modulos = await tenantPrisma.modulo.createMany({
                data: [
                    {
                        nome: 'Dashboard',
                        slug: 'dashboard',
                        descricao: 'Painel principal do sistema',
                        icone: 'LayoutDashboard',
                        cor: '#3B82F6',
                        ordem: 1,
                        ativo: true,
                    },
                    {
                        nome: 'Usuários',
                        slug: 'usuarios',
                        descricao: 'Gerenciamento de usuários do sistema',
                        icone: 'Users',
                        cor: '#10B981',
                        ordem: 2,
                        ativo: true,
                    },
                    {
                        nome: 'Legislativo',
                        slug: 'legislativo',
                        descricao: 'Sistema legislativo: sessões, proposições',
                        icone: 'Gavel',
                        cor: '#8B5CF6',
                        ordem: 3,
                        ativo: true,
                    },
                    {
                        nome: 'Transparência',
                        slug: 'transparencia',
                        descricao: 'Portal de transparência pública',
                        icone: 'Eye',
                        cor: '#F59E0B',
                        ordem: 4,
                        ativo: true,
                    },
                    {
                        nome: 'Documentos',
                        slug: 'documentos',
                        descricao: 'Gestão de documentos e arquivos',
                        icone: 'FileText',
                        cor: '#EF4444',
                        ordem: 5,
                        ativo: true,
                    },
                    {
                        nome: 'Relatórios',
                        slug: 'relatorios',
                        descricao: 'Relatórios e estatísticas',
                        icone: 'BarChart3',
                        cor: '#6366F1',
                        ordem: 6,
                        ativo: true,
                    },
                ],
            });
            const moduloUsuarios = await tenantPrisma.modulo.findFirst({ where: { slug: 'usuarios' } });
            const moduloLegislativo = await tenantPrisma.modulo.findFirst({ where: { slug: 'legislativo' } });
            const moduloDocumentos = await tenantPrisma.modulo.findFirst({ where: { slug: 'documentos' } });
            const submodulos = await tenantPrisma.subModulo.createMany({
                data: [
                    {
                        modulo_id: moduloUsuarios.id,
                        nome: 'Listar Usuários',
                        slug: 'usuarios.listar',
                        rota: '/usuarios',
                        icone: 'List',
                        ordem: 1,
                    },
                    {
                        modulo_id: moduloUsuarios.id,
                        nome: 'Criar Usuário',
                        slug: 'usuarios.criar',
                        rota: '/usuarios/novo',
                        icone: 'UserPlus',
                        ordem: 2,
                    },
                    {
                        modulo_id: moduloLegislativo.id,
                        nome: 'Sessões',
                        slug: 'legislativo.sessoes',
                        rota: '/sessoes',
                        icone: 'Calendar',
                        ordem: 1,
                    },
                    {
                        modulo_id: moduloLegislativo.id,
                        nome: 'Proposições',
                        slug: 'legislativo.proposicoes',
                        rota: '/proposicoes',
                        icone: 'FileText',
                        ordem: 2,
                    },
                    {
                        modulo_id: moduloLegislativo.id,
                        nome: 'Vereadores',
                        slug: 'legislativo.vereadores',
                        rota: '/vereadores',
                        icone: 'Users',
                        ordem: 3,
                    },
                    {
                        modulo_id: moduloDocumentos.id,
                        nome: 'Meus Documentos',
                        slug: 'documentos.meus',
                        rota: '/documentos',
                        icone: 'Folder',
                        ordem: 1,
                    },
                    {
                        modulo_id: moduloDocumentos.id,
                        nome: 'Upload',
                        slug: 'documentos.upload',
                        rota: '/documentos/upload',
                        icone: 'Upload',
                        ordem: 2,
                    },
                ],
            });
            const usuarioRH = await tenantPrisma.usuario.findFirst({ where: { email: 'rh@camaraexemplo.com' } });
            const usuarioCompras = await tenantPrisma.usuario.findFirst({ where: { email: 'compras@camaraexemplo.com' } });
            const usuarioVereador = await tenantPrisma.usuario.findFirst({ where: { email: 'vereador1@camaraexemplo.com' } });
            if (usuarioRH) {
                await tenantPrisma.permissaoUsuario.createMany({
                    data: [
                        {
                            usuario_id: usuarioRH.id,
                            modulo_id: (await tenantPrisma.modulo.findFirst({ where: { slug: 'dashboard' } })).id,
                            pode_ler: true,
                        },
                        {
                            usuario_id: usuarioRH.id,
                            modulo_id: moduloUsuarios.id,
                            pode_ler: true,
                            pode_criar: true,
                            pode_editar: true,
                        },
                        {
                            usuario_id: usuarioRH.id,
                            modulo_id: moduloDocumentos.id,
                            pode_ler: true,
                            pode_criar: true,
                        },
                    ],
                });
            }
            if (usuarioCompras) {
                await tenantPrisma.permissaoUsuario.createMany({
                    data: [
                        {
                            usuario_id: usuarioCompras.id,
                            modulo_id: (await tenantPrisma.modulo.findFirst({ where: { slug: 'dashboard' } })).id,
                            pode_ler: true,
                        },
                        {
                            usuario_id: usuarioCompras.id,
                            modulo_id: moduloDocumentos.id,
                            pode_ler: true,
                            pode_criar: true,
                            pode_editar: true,
                            pode_excluir: true,
                        },
                    ],
                });
            }
            if (usuarioVereador) {
                await tenantPrisma.permissaoUsuario.createMany({
                    data: [
                        {
                            usuario_id: usuarioVereador.id,
                            modulo_id: (await tenantPrisma.modulo.findFirst({ where: { slug: 'dashboard' } })).id,
                            pode_ler: true,
                        },
                        {
                            usuario_id: usuarioVereador.id,
                            modulo_id: moduloLegislativo.id,
                            pode_ler: true,
                            pode_criar: true,
                            pode_editar: true,
                        },
                        {
                            usuario_id: usuarioVereador.id,
                            modulo_id: (await tenantPrisma.modulo.findFirst({ where: { slug: 'transparencia' } })).id,
                            pode_ler: true,
                        },
                    ],
                });
            }
            console.log('✅ Módulos e permissões criados');
            const noticias = await tenantPrisma.noticia.createMany({
                data: [
                    {
                        titulo: 'Câmara Municipal inicia novo período legislativo',
                        resumo: 'Vereadores se reúnem para discutir pautas importantes para a cidade',
                        conteudo: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
                        slug: 'camara-inicia-novo-periodo',
                        destaque: true,
                        publicada: true,
                        autor: 'Assessoria de Comunicação',
                        data_publicacao: new Date(),
                    },
                    {
                        titulo: 'Nova lei de transparência é aprovada',
                        resumo: 'Projeto garante maior acesso às informações públicas',
                        conteudo: 'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
                        slug: 'lei-transparencia-aprovada',
                        destaque: false,
                        publicada: true,
                        autor: 'Mesa Diretora',
                        data_publicacao: new Date(Date.now() - 86400000),
                    },
                ],
            });
            console.log('✅ Notícias criadas');
            const configs = await tenantPrisma.configuracaoSistema.createMany({
                data: [
                    {
                        chave: 'nome_camara',
                        valor: 'Câmara Municipal de Exemplo',
                        tipo: 'string',
                        descricao: 'Nome oficial da câmara municipal',
                    },
                    {
                        chave: 'endereco',
                        valor: 'Rua das Flores, 123 - Centro',
                        tipo: 'string',
                        descricao: 'Endereço da câmara municipal',
                    },
                    {
                        chave: 'telefone',
                        valor: '(11) 3333-4444',
                        tipo: 'string',
                        descricao: 'Telefone para contato',
                    },
                    {
                        chave: 'email_contato',
                        valor: 'contato@camaraexemplo.com',
                        tipo: 'string',
                        descricao: 'Email principal para contato',
                    },
                ],
            });
            console.log('✅ Configurações criadas');
        }
        else {
            console.log('ℹ️  Tenant de exemplo já existe');
        }
        console.log('\n🎉 Seed concluído com sucesso!');
        console.log('\n📋 Credenciais criadas:');
        console.log('🔐 Admin Master: admin@portalgestor.com / admin123');
        console.log('🏛️  Admin Tenant: admin@camaraexemplo.com / camara123');
        console.log('\n🌐 Para testar:');
        console.log('1. Inicie o servidor: npm run start:dev');
        console.log('2. Teste login master: POST /api/auth/login-master');
        console.log('3. Teste login tenant: POST /api/auth/login (com tenant: "camara-exemplo")');
        console.log('4. Acesse endpoints: GET /api/legislative/vereadores (com header X-Tenant-Slug: camara-exemplo)');
    }
    catch (error) {
        console.error('❌ Erro durante o seed:', error);
    }
    finally {
        await tenantConnection.closeAllConnections();
        await app.close();
    }
}
seed();
//# sourceMappingURL=seed.js.map