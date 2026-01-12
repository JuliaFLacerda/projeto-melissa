import { useState } from 'react';
import Sidebar from '../../components/feature/Sidebar';
import { useNavigate } from 'react-router-dom';

interface ConfigCard {
  id: string;
  title: string;
  description: string;
  icon: string;
  route: string;
  color: string;
}

export default function ConfiguracoesPage() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const navigate = useNavigate();

  const configCards = [
    {
      id: 1,
      title: 'Configuração da Impressora',
      description: 'Configure impressoras, modelos de impressão e preferências de tickets',
      icon: 'ri-printer-line',
      color: 'emerald',
      route: '/configuracoes/impressora',
      stats: '3 impressoras'
    },
    {
      id: 'delivery',
      title: 'Configuração do Delivery',
      description: 'Defina taxas de entrega, áreas de cobertura e tempo de entrega',
      icon: 'ri-e-bike-2-line',
      route: '/configuracoes/delivery',
      color: 'blue'
    },
    {
      id: 'qrcode',
      title: 'Pedidos via QR Code',
      description: 'Configure pedidos por QR Code nas mesas e autoatendimento',
      icon: 'ri-qr-code-line',
      route: '/configuracoes/qrcode',
      color: 'purple'
    },
    {
      id: 'pagamento',
      title: 'Formas de Pagamento',
      description: 'Gerencie formas de pagamento, bandeiras e taxas',
      icon: 'ri-bank-card-line',
      route: '/configuracoes/pagamento',
      color: 'orange'
    },
    {
      id: 'notificacoes',
      title: 'Notificações',
      description: 'Configure alertas, notificações e avisos do sistema',
      icon: 'ri-notification-3-line',
      route: '/configuracoes/notificacoes',
      color: 'red'
    }
  ];

  const getColorClasses = (color: string) => {
    const colors: Record<string, { bg: string; icon: string; hover: string }> = {
      emerald: { bg: 'bg-emerald-50', icon: 'text-emerald-600', hover: 'hover:bg-emerald-100' },
      blue: { bg: 'bg-blue-50', icon: 'text-blue-600', hover: 'hover:bg-blue-100' },
      purple: { bg: 'bg-purple-50', icon: 'text-purple-600', hover: 'hover:bg-purple-100' },
      orange: { bg: 'bg-orange-50', icon: 'text-orange-600', hover: 'hover:bg-orange-100' },
      red: { bg: 'bg-red-50', icon: 'text-red-600', hover: 'hover:bg-red-100' },
      teal: { bg: 'bg-teal-50', icon: 'text-teal-600', hover: 'hover:bg-teal-100' },
      indigo: { bg: 'bg-indigo-50', icon: 'text-indigo-600', hover: 'hover:bg-indigo-100' },
      pink: { bg: 'bg-pink-50', icon: 'text-pink-600', hover: 'hover:bg-pink-100' },
      gray: { bg: 'bg-gray-50', icon: 'text-gray-600', hover: 'hover:bg-gray-100' }
    };
    return colors[color] || colors.emerald;
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar isCollapsed={isCollapsed} onToggle={() => setIsCollapsed(!isCollapsed)} />
      
      <main className={`flex-1 overflow-y-auto transition-all duration-300 ${isCollapsed ? 'ml-20' : 'ml-64'}`}>
        {/* Header */}
        <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="px-8 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
                <p className="text-sm text-gray-500 mt-1">Gerencie todas as configurações do sistema</p>
              </div>
              
              <div className="flex items-center gap-3">
                <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors whitespace-nowrap cursor-pointer">
                  <i className="ri-question-line mr-2"></i>
                  Ajuda
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          {/* Info Banner */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <i className="ri-information-line text-blue-600 text-xl flex-shrink-0 mt-0.5"></i>
              <div>
                <h3 className="text-sm font-semibold text-blue-900 mb-1">Central de Configurações</h3>
                <p className="text-sm text-blue-700">
                  Aqui você pode personalizar e configurar todos os aspectos do sistema de acordo com as necessidades do seu estabelecimento.
                </p>
              </div>
            </div>
          </div>

          {/* Config Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {configCards.map((card) => {
              const colors = getColorClasses(card.color);
              return (
                <button
                  key={card.id}
                  onClick={() => navigate(card.route)}
                  className={`bg-white border border-gray-200 rounded-lg p-6 text-left transition-all hover:shadow-lg hover:border-gray-300 cursor-pointer group`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`${colors.bg} ${colors.hover} w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors`}>
                      <i className={`${card.icon} ${colors.icon} text-2xl`}></i>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-semibold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors">
                        {card.title}
                      </h3>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        {card.description}
                      </p>
                    </div>
                    
                    <i className="ri-arrow-right-line text-gray-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all flex-shrink-0"></i>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quick Stats */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-gray-200 rounded-lg p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center">
                  <i className="ri-check-line text-emerald-600 text-xl"></i>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Configurações Ativas</p>
                  <p className="text-xl font-bold text-gray-900">4/5</p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center">
                  <i className="ri-alert-line text-orange-600 text-xl"></i>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Requer Atenção</p>
                  <p className="text-xl font-bold text-gray-900">1</p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                  <i className="ri-time-line text-blue-600 text-xl"></i>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Última Atualização</p>
                  <p className="text-xl font-bold text-gray-900">Hoje</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
