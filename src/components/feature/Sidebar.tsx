import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getCurrentUser, logout } from '../../utils/auth';

interface MenuItem {
  id: string;
  label: string;
  icon: string;
  route?: string;
  action?: () => void;
  badge?: string;
  children?: MenuItem[];
}

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ isCollapsed, onToggle }: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = getCurrentUser();
  const [expandedSections, setExpandedSections] = useState<string[]>(['operacao', 'cadastros']);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev =>
      prev.includes(sectionId)
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const menuSections = [
    {
      id: 'main',
      title: '',
      items: [
        {
          id: 'home',
          label: 'Início',
          icon: 'ri-home-5-line',
          route: '/home-dashboard',
        }
      ]
    },
    {
      id: 'operacao',
      title: 'Operação',
      items: [
        { id: 'mesas', label: 'Mesas', icon: 'ri-restaurant-2-line', route: '/mesas' },
        { id: 'venda-balcao', label: 'Venda de Balcão', icon: 'ri-shopping-bag-3-line', route: '/venda-balcao' },
        { id: 'delivery', label: 'Delivery', icon: 'ri-e-bike-2-line', route: '/delivery' }
      ]
    },
    {
      id: 'cadastros',
      title: 'Cadastros',
      items: [
        { id: 'produtos', label: 'Produtos', icon: 'ri-restaurant-line', route: '/cadastros/produtos' },
        { id: 'categorias', label: 'Categorias', icon: 'ri-folder-line', route: '/cadastros/categorias' },
        { id: 'complementos', label: 'Complementos', icon: 'ri-add-box-line', route: '/cadastros/complementos' },
        { id: 'grupos-complementos', label: 'Grupos de Complementos', icon: 'ri-list-check-2', route: '/grupos-complementos' },
        { id: 'servicos', label: 'Serviços', icon: 'ri-service-line', route: '/cadastros/servicos' }
      ]
    },
    {
      id: 'financeiro',
      title: 'Financeiro',
      items: [
        {
          id: 'caixa',
          label: 'Caixa',
          icon: 'ri-cash-line',
          route: '/caixa'
        },
        {
          id: 'historico-vendas',
          label: 'Histórico de Vendas',
          icon: 'ri-file-list-3-line',
          route: '/historico-vendas'
        }
      ]
    },
    {
      id: 'usuario',
      title: 'Usuário',
      items: [
        { id: 'perfil', label: 'Perfil do Usuário', icon: 'ri-user-line', route: '/perfil' },
        { id: 'usuarios-permissoes', label: 'Usuários e Permissões', icon: 'ri-shield-user-line', route: '/usuarios-permissoes' },
        { id: 'configuracoes', label: 'Configurações', icon: 'ri-settings-3-line', route: '/configuracoes' }
      ]
    },
    {
      id: 'sessao',
      title: '',
      items: [
        { id: 'sair', label: 'Sair', icon: 'ri-logout-box-line', action: handleLogout }
      ]
    }
  ];

  const isActive = (route?: string) => {
    if (!route) return false;
    return location.pathname === route;
  };

  return (
    <aside className={`${isCollapsed ? 'w-20' : 'w-64'} bg-white border-r border-gray-200 h-screen flex flex-col fixed left-0 top-0 overflow-y-auto transition-all duration-300 scrollbar-hide`}
      style={{
        scrollbarWidth: 'none',
        msOverflowStyle: 'none'
      }}
    >
      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>

      {/* Toggle Button */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-6 w-6 h-6 bg-white border border-gray-200 rounded-full flex items-center justify-center hover:bg-gray-50 transition-colors z-10 cursor-pointer"
        title={isCollapsed ? 'Expandir menu' : 'Recolher menu'}
      >
        <i className={`${isCollapsed ? 'ri-arrow-right-s-line' : 'ri-arrow-left-s-line'} text-gray-600`}></i>
      </button>

      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className={`flex items-center gap-3 mb-4 ${isCollapsed ? 'justify-center' : ''}`}>
          <img 
            src="https://public.readdy.ai/ai/img_res/f20690c1-6e17-46f7-8d08-fd96da61263a.png" 
            alt="Logo" 
            className="h-10 w-10 object-contain flex-shrink-0"
          />
          {!isCollapsed && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Sistema</h2>
              <p className="text-xs text-gray-500">Gestão Completa</p>
            </div>
          )}
        </div>
        
        {currentUser && !isCollapsed && (
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-sm font-medium text-gray-900 truncate">{currentUser.restaurantName}</p>
            <p className="text-xs text-gray-500 truncate">{currentUser.email}</p>
          </div>
        )}
      </div>

      {/* Menu */}
      <nav className="flex-1 p-4">
        {menuSections.map((section) => (
          <div key={section.id} className="mb-6">
            {section.title && !isCollapsed && (
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-3">
                {section.title}
              </h3>
            )}
            
            <ul className="space-y-1">
              {section.items.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => item.route ? navigate(item.route) : item.action?.()}
                    className={`w-full flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                      isActive(item.route)
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                    title={isCollapsed ? item.label : ''}
                  >
                    <div className={`flex items-center ${isCollapsed ? '' : 'gap-3'} whitespace-nowrap`}>
                      <i className={`${item.icon} text-lg flex-shrink-0`}></i>
                      {!isCollapsed && <span className="whitespace-nowrap">{item.label}</span>}
                    </div>
                    
                    {item.badge && !isCollapsed && (
                      <span className="px-2 py-0.5 text-xs font-medium bg-emerald-100 text-emerald-700 rounded-full whitespace-nowrap flex-shrink-0">
                        {item.badge}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer */}
      {!isCollapsed && (
        <div className="p-4 border-t border-gray-200">
          <div className="text-xs text-gray-500 text-center">
            <p>Versão 1.0.0</p>
          </div>
        </div>
      )}
    </aside>
  );
}
