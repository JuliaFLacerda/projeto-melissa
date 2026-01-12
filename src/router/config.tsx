import { lazy } from 'react';
import { RouteObject, Navigate } from 'react-router-dom';
import { isAuthenticated } from '../utils/auth';

// Lazy load components - DEVE vir ANTES da definição das rotas
const LoginPage = lazy(() => import('../pages/login/page'));
const CadastroPage = lazy(() => import('../pages/cadastro/page'));
const RecuperarSenhaPage = lazy(() => import('../pages/recuperar-senha/page'));
const RedefinirSenhaPage = lazy(() => import('../pages/redefinir-senha/page'));
const ConfirmacaoEmailPage = lazy(() => import('../pages/confirmacao-email/page'));
const HomePage = lazy(() => import('../pages/home/page'));
const HomeDashboardPage = lazy(() => import('../pages/home-dashboard/page'));
const MesasPage = lazy(() => import('../pages/mesas/page'));
const MesaDetalhesPage = lazy(() => import('../pages/mesa-detalhes/page'));
const ProdutosPage = lazy(() => import('../pages/produtos/page'));
const CadastroProdutoPage = lazy(() => import('../pages/cadastro-produto/page'));
const CategoriasPage = lazy(() => import('../pages/categorias/page'));
const GruposComplementosPage = lazy(() => import('../pages/grupos-complementos/page'));
const CadastroGrupoComplementoPage = lazy(() => import('../pages/cadastro-grupo-complemento/page'));
const ComplementosPage = lazy(() => import('../pages/complementos/page'));
const CadastroComplementoPage = lazy(() => import('../pages/cadastro-complemento/page'));
const ServicosPage = lazy(() => import('../pages/servicos/page'));
const CadastroServicoPage = lazy(() => import('../pages/cadastro-servico/page'));
const VendaBalcaoPage = lazy(() => import('../pages/venda-balcao/page'));
const DeliveryPage = lazy(() => import('../pages/delivery/page'));
const NovoDeliveryPage = lazy(() => import('../pages/novo-pedido-delivery/page'));
const NotFoundPage = lazy(() => import('../pages/NotFound'));
const HistoricoVendasPage = lazy(() => import('../pages/historico-vendas/page'));
const CaixaPage = lazy(() => import('../pages/caixa/page'));
const ConfiguracoesPage = lazy(() => import('../pages/configuracoes/page'));
const ConfiguracaoImpressoraPage = lazy(() => import('../pages/configuracoes/impressora/page'));
const CadastroSetorImpressaoPage = lazy(() => import('../pages/configuracoes/impressora/cadastro/page'));
const ConfiguracaoDeliveryPage = lazy(() => import('../pages/configuracoes/delivery/page'));
const GestorPedidosPage = lazy(() => import('../pages/gestor-pedidos/page'));

// Helper function to handle authentication with error handling
const getRedirectRoute = (): JSX.Element => {
  try {
    return isAuthenticated() ? 
      <Navigate to="/home-dashboard" replace /> : 
      <Navigate to="/login" replace />;
  } catch (error) {
    console.error('Error checking authentication:', error);
    // Default to login if there's an error with auth check
    return <Navigate to="/login" replace />;
  }
};

const routes: RouteObject[] = [
  {
    path: '/',
    element: getRedirectRoute()
  },
  {
    path: '/login',
    element: <LoginPage />
  },
  {
    path: '/cadastro',
    element: <CadastroPage />
  },
  {
    path: '/recuperar-senha',
    element: <RecuperarSenhaPage />
  },
  {
    path: '/redefinir-senha',
    element: <RedefinirSenhaPage />
  },
  {
    path: '/confirmacao-email',
    element: <ConfirmacaoEmailPage />
  },
  {
    path: '/home',
    element: <HomePage />
  },
  {
    path: '/home-dashboard',
    element: <HomeDashboardPage />
  },
  {
    path: '/gestor-pedidos',
    element: <GestorPedidosPage />
  },
  {
    path: '/mesas',
    element: <MesasPage />
  },
  {
    path: '/mesas/:id',
    element: <MesaDetalhesPage />
  },
  {
    path: '/cadastros/produtos',
    element: <ProdutosPage />
  },
  {
    path: '/cadastros/produtos/novo',
    element: <CadastroProdutoPage />
  },
  {
    path: '/cadastros/produtos/:id',
    element: <CadastroProdutoPage />
  },
  {
    path: '/cadastros/categorias',
    element: <CategoriasPage />
  },
  {
    path: '/grupos-complementos',
    element: <GruposComplementosPage />
  },
  {
    path: '/grupos-complementos/novo',
    element: <CadastroGrupoComplementoPage />
  },
  {
    path: '/grupos-complementos/:id',
    element: <CadastroGrupoComplementoPage />
  },
  {
    path: '/cadastros/complementos',
    element: <ComplementosPage />
  },
  {
    path: '/cadastros/complementos/novo',
    element: <CadastroComplementoPage />
  },
  {
    path: '/cadastros/complementos/:id',
    element: <CadastroComplementoPage />
  },
  {
    path: '/cadastros/servicos',
    element: <ServicosPage />
  },
  {
    path: '/cadastros/servicos/novo',
    element: <CadastroServicoPage />
  },
  {
    path: '/cadastros/servicos/:id',
    element: <CadastroServicoPage />
  },
  {
    path: '/venda-balcao',
    element: <VendaBalcaoPage />
  },
  {
    path: '/caixa',
    element: <CaixaPage />
  },
  {
    path: '/delivery',
    element: <DeliveryPage />
  },
  {
    path: '/delivery/novo',
    element: <NovoDeliveryPage />
  },
  {
    path: '/historico-vendas',
    element: <HistoricoVendasPage />
  },
  {
    path: '/configuracoes',
    element: <ConfiguracoesPage />
  },
  {
    path: '/configuracoes/impressora',
    element: <ConfiguracaoImpressoraPage />
  },
  {
    path: '/configuracoes/impressora/novo',
    element: <CadastroSetorImpressaoPage />
  },
  {
    path: '/configuracoes/impressora/:id',
    element: <CadastroSetorImpressaoPage />
  },
  {
    path: '/configuracoes/delivery',
    element: <ConfiguracaoDeliveryPage />
  },
  {
    path: '*',
    element: <NotFoundPage />
  }
];

export default routes;
