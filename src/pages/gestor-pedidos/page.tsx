import { useState, useEffect } from 'react';
import { deliveryOrders } from '../../mocks/deliveryOrders';

type OrderStatus = 'preparing' | 'ready';
type ItemStatus = 'preparing' | 'ready';

interface OrderItem {
  id: number;
  name: string;
  quantity: number;
  image: string;
  status: ItemStatus;
  variation?: string; // Tamanho, versão, etc
  complements?: Array<{
    groupName: string;
    options: Array<{
      id: string;
      name: string;
      quantity: number;
      status: ItemStatus;
    }>;
  }>;
}

interface Order {
  id: number;
  number: string;
  type: 'mesa' | 'balcao' | 'delivery';
  tableNumber?: number;
  customerName: string;
  date: string;
  time: string;
  items: OrderItem[];
  sector: string;
  status: OrderStatus;
}

// Função para calcular tempo decorrido
const getElapsedTime = (orderDate: string, orderTime: string): string => {
  const [day, month, year] = orderDate.split('/');
  const [hours, minutes] = orderTime.split(':');
  const orderDateTime = new Date(
    parseInt(year),
    parseInt(month) - 1,
    parseInt(day),
    parseInt(hours),
    parseInt(minutes)
  );
  
  const now = new Date();
  const diffMs = now.getTime() - orderDateTime.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  
  if (diffMins < 60) {
    return `${diffMins}min`;
  } else {
    const hours = Math.floor(diffMins / 60);
    const mins = diffMins % 60;
    return `${hours}h ${mins}min`;
  }
};

// Configurações de zoom
const ZOOM_LEVELS = [
  { id: 1, name: 'Muito Pequeno', scale: 0.7, cardsVisible: 6 },
  { id: 2, name: 'Pequeno', scale: 0.85, cardsVisible: 5 },
  { id: 3, name: 'Médio', scale: 1, cardsVisible: 4 },
  { id: 4, name: 'Grande', scale: 1.15, cardsVisible: 3 },
  { id: 5, name: 'Muito Grande', scale: 1.3, cardsVisible: 2 }
];

const GestorPedidosPage = () => {
  const [selectedSector, setSelectedSector] = useState<string>('Todos');
  const [activeTab, setActiveTab] = useState<'preparing' | 'ready'>('preparing');
  const [orders, setOrders] = useState<Order[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [zoomLevel, setZoomLevel] = useState(3); // Médio por padrão

  // Atualizar tempo a cada minuto
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Adicionar pedidos de exemplo com complementos detalhados
    const additionalOrders: Order[] = [
      {
        id: 101,
        number: '#0101',
        type: 'mesa',
        tableNumber: 5,
        customerName: 'Garçom: Carlos',
        date: '15/01/2025',
        time: '12:15',
        items: [
          {
            id: 1,
            name: 'Picanha na Chapa',
            quantity: 1,
            image: 'https://readdy.ai/api/search-image?query=delicious%20grilled%20picanha%20steak%20on%20simple%20white%20background%20professional%20food%20photography%20high%20quality&width=200&height=200&seq=picanha-101&orientation=squarish',
            status: 'preparing' as ItemStatus,
            variation: 'Tamanho: Para 2 pessoas',
            complements: [
              {
                groupName: 'Ponto da Carne',
                options: [
                  { id: 'pc1', name: 'Mal Passada', quantity: 1, status: 'preparing' as ItemStatus }
                ]
              },
              {
                groupName: 'Acompanhamentos',
                options: [
                  { id: 'ac1', name: 'Arroz de Tropeiro', quantity: 1, status: 'preparing' as ItemStatus },
                  { id: 'ac2', name: 'Feijão Preto', quantity: 1, status: 'preparing' as ItemStatus },
                  { id: 'ac3', name: 'Batata Frita', quantity: 2, status: 'preparing' as ItemStatus },
                  { id: 'ac4', name: 'Vinagrete', quantity: 1, status: 'preparing' as ItemStatus }
                ]
              }
            ]
          }
        ],
        sector: 'Cozinha',
        status: 'preparing'
      },
      {
        id: 102,
        number: '#0102',
        type: 'balcao',
        customerName: 'Cliente Balcão',
        date: '15/01/2025',
        time: '12:20',
        items: [
          {
            id: 2,
            name: 'X-Burger Especial',
            quantity: 1,
            image: 'https://readdy.ai/api/search-image?query=delicious%20special%20cheeseburger%20on%20simple%20white%20background%20professional%20food%20photography%20high%20quality&width=200&height=200&seq=burger-102&orientation=squarish',
            status: 'preparing' as ItemStatus,
            complements: [
              {
                groupName: 'Adicionais',
                options: [
                  { id: 'ad1', name: 'Bacon', quantity: 2, status: 'preparing' as ItemStatus },
                  { id: 'ad2', name: 'Cheddar', quantity: 1, status: 'preparing' as ItemStatus },
                  { id: 'ad3', name: 'Ovo', quantity: 1, status: 'preparing' as ItemStatus }
                ]
              }
            ]
          },
          {
            id: 3,
            name: 'Batata Frita Grande',
            quantity: 1,
            image: 'https://readdy.ai/api/search-image?query=delicious%20large%20french%20fries%20on%20simple%20white%20background%20professional%20food%20photography%20high%20quality&width=200&height=200&seq=fries-102&orientation=squarish',
            status: 'preparing' as ItemStatus
          }
        ],
        sector: 'Lanchonete',
        status: 'preparing'
      },
      {
        id: 103,
        number: '#0103',
        type: 'mesa',
        tableNumber: 12,
        customerName: 'Garçom: Ana',
        date: '15/01/2025',
        time: '12:10',
        items: [
          {
            id: 4,
            name: 'Caipirinha de Limão',
            quantity: 2,
            image: 'https://readdy.ai/api/search-image?query=delicious%20caipirinha%20cocktail%20with%20lime%20on%20simple%20white%20background%20professional%20drink%20photography%20high%20quality&width=200&height=200&seq=caipirinha-103&orientation=squarish',
            status: 'ready' as ItemStatus
          }
        ],
        sector: 'Bar',
        status: 'ready'
      },
      {
        id: 104,
        number: '#0104',
        type: 'delivery',
        customerName: 'João Silva - Delivery',
        date: '15/01/2025',
        time: '12:25',
        items: [
          {
            id: 5,
            name: 'Pizza Calabresa',
            quantity: 1,
            image: 'https://readdy.ai/api/search-image?query=delicious%20calabresa%20pizza%20on%20simple%20white%20background%20professional%20food%20photography%20high%20quality&width=200&height=200&seq=pizza-104&orientation=squarish',
            status: 'preparing' as ItemStatus,
            variation: 'Tamanho: Grande',
            complements: [
              {
                groupName: 'Borda',
                options: [
                  { id: 'bd1', name: 'Borda Recheada com Catupiry', quantity: 1, status: 'preparing' as ItemStatus }
                ]
              },
              {
                groupName: 'Adicionais',
                options: [
                  { id: 'ad4', name: 'Azeitona Extra', quantity: 1, status: 'preparing' as ItemStatus },
                  { id: 'ad5', name: 'Orégano', quantity: 1, status: 'preparing' as ItemStatus }
                ]
              }
            ]
          },
          {
            id: 6,
            name: 'Refrigerante 2L',
            quantity: 1,
            image: 'https://readdy.ai/api/search-image?query=delicious%20soda%20bottle%20on%20simple%20white%20background%20professional%20product%20photography%20high%20quality&width=200&height=200&seq=soda-104&orientation=squarish',
            status: 'preparing' as ItemStatus,
            variation: 'Sabor: Coca-Cola'
          }
        ],
        sector: 'Cozinha',
        status: 'preparing'
      }
    ];

    setOrders(additionalOrders);
  }, []);

  const sectors = ['Todos', 'Cozinha', 'Lanchonete', 'Bar', 'Pizzaria', 'Confeitaria'];

  const filteredOrders = orders.filter(order => {
    const sectorMatch = selectedSector === 'Todos' || order.sector === selectedSector;
    const statusMatch = order.status === activeTab;
    return sectorMatch && statusMatch;
  });

  const preparingCount = orders.filter(o => o.status === 'preparing').length;
  const readyCount = orders.filter(o => o.status === 'ready').length;

  const handleMarkItemReady = (orderId: number, itemId: number) => {
    setOrders(orders.map(order => {
      if (order.id === orderId) {
        const updatedItems = order.items.map(item => {
          if (item.id === itemId) {
            // Marcar o item e todos os seus complementos como prontos
            const updatedComplements = item.complements?.map(group => ({
              ...group,
              options: group.options.map(opt => ({ ...opt, status: 'ready' as ItemStatus }))
            }));
            return { ...item, status: 'ready' as ItemStatus, complements: updatedComplements };
          }
          return item;
        });
        
        const allReady = updatedItems.every(item => {
          if (item.status !== 'ready') return false;
          if (item.complements) {
            return item.complements.every(group => 
              group.options.every(opt => opt.status === 'ready')
            );
          }
          return true;
        });
        
        return {
          ...order,
          items: updatedItems,
          status: allReady ? 'ready' as OrderStatus : 'preparing' as OrderStatus
        };
      }
      return order;
    }));
  };

  const handleCompleteOrder = (orderId: number) => {
    setOrders(orders.filter(order => order.id !== orderId));
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'mesa':
        return { icon: 'ri-restaurant-2-line', color: 'text-blue-600', bg: 'bg-blue-50' };
      case 'balcao':
        return { icon: 'ri-store-2-line', color: 'text-green-600', bg: 'bg-green-50' };
      case 'delivery':
        return { icon: 'ri-e-bike-2-line', color: 'text-orange-600', bg: 'bg-orange-50' };
      default:
        return { icon: 'ri-shopping-bag-line', color: 'text-gray-600', bg: 'bg-gray-50' };
    }
  };

  const currentZoom = ZOOM_LEVELS.find(z => z.id === zoomLevel) || ZOOM_LEVELS[2];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header com botão voltar e controle de zoom */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => window.REACT_APP_NAVIGATE('/home-dashboard')}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <i className="ri-arrow-left-line text-xl"></i>
              <span className="font-medium">Voltar</span>
            </button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">Gestor de Pedidos</h1>
              <p className="text-sm text-gray-600 mt-1">Painel de preparo e produção</p>
            </div>

            {/* Controle de Zoom */}
            <div className="flex items-center gap-3 bg-gray-100 px-4 py-2 rounded-lg">
              <i className="ri-zoom-in-line text-xl text-gray-600"></i>
              <div className="flex items-center gap-2">
                {ZOOM_LEVELS.map((level) => (
                  <button
                    key={level.id}
                    onClick={() => setZoomLevel(level.id)}
                    className={`w-10 h-10 rounded-lg font-bold transition-all cursor-pointer ${
                      zoomLevel === level.id
                        ? 'bg-teal-600 text-white shadow-md'
                        : 'bg-white text-gray-600 hover:bg-gray-200'
                    }`}
                    title={level.name}
                  >
                    {level.id}
                  </button>
                ))}
              </div>
              <span className="text-sm font-medium text-gray-700 ml-2">
                {currentZoom.name}
              </span>
            </div>
          </div>
        </div>

        {/* Filtros de Setor */}
        <div className="px-6 pb-4">
          <div className="flex gap-2 overflow-x-auto">
            {sectors.map(sector => (
              <button
                key={sector}
                onClick={() => setSelectedSector(sector)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  selectedSector === sector
                    ? 'bg-teal-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {sector}
              </button>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="px-6">
          <div className="flex gap-4 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('preparing')}
              className={`pb-3 px-2 font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'preparing'
                  ? 'text-teal-600 border-b-2 border-teal-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Em Preparo ({preparingCount})
            </button>
            <button
              onClick={() => setActiveTab('ready')}
              className={`pb-3 px-2 font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'ready'
                  ? 'text-teal-600 border-b-2 border-teal-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Prontos para Retirada ({readyCount})
            </button>
          </div>
        </div>
      </div>

      {/* Grid de Pedidos com Rolagem Horizontal */}
      <div className="p-6 overflow-x-auto">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-16">
            <i className="ri-file-list-3-line text-6xl text-gray-300 mb-4"></i>
            <p className="text-gray-500 text-lg">Nenhum pedido nesta categoria</p>
          </div>
        ) : (
          <div 
            className="flex gap-4"
            style={{
              transform: `scale(${currentZoom.scale})`,
              transformOrigin: 'top left',
              width: `${100 / currentZoom.scale}%`
            }}
          >
            {filteredOrders.map(order => {
              const typeInfo = getTypeIcon(order.type);
              const allItemsReady = order.items.every(item => {
                if (item.status !== 'ready') return false;
                if (item.complements) {
                  return item.complements.every(group => 
                    group.options.every(opt => opt.status === 'ready')
                  );
                }
                return true;
              });
              
              return (
                <div
                  key={order.id}
                  className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden hover:shadow-lg transition-shadow flex flex-col flex-shrink-0"
                  style={{ width: '400px' }}
                >
                  {/* Header do Card */}
                  <div className="bg-gradient-to-r from-teal-600 to-teal-700 text-white p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-2xl font-bold">{order.number}</span>
                      <div className={`${typeInfo.bg} ${typeInfo.color} px-3 py-1 rounded-full flex items-center gap-2`}>
                        <i className={`${typeInfo.icon} text-lg`}></i>
                        <span className="text-sm font-medium">
                          {order.type === 'mesa' ? `Mesa ${order.tableNumber}` : 
                           order.type === 'balcao' ? 'Balcão' : 'Delivery'}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm opacity-90">{order.customerName}</p>
                  </div>

                  {/* Informações de Tempo */}
                  <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-gray-600">
                        <i className="ri-time-line"></i>
                        <span>{order.time}</span>
                      </div>
                      <div className="flex items-center gap-2 font-semibold text-teal-600">
                        <i className="ri-timer-line"></i>
                        <span>{getElapsedTime(order.date, order.time)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Itens do Pedido */}
                  <div className="p-4 flex-grow">
                    <div className="space-y-4">
                      {order.items.map(item => (
                        <div key={item.id} className="border-2 border-gray-200 rounded-lg p-3 bg-gray-50">
                          {/* Produto Principal */}
                          <div className="flex gap-3 mb-3">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                            />
                            <div className="flex-1">
                              <div className="flex items-start justify-between gap-2 mb-1">
                                <h4 className="font-bold text-gray-900 text-base">{item.name}</h4>
                                <span className="bg-teal-600 text-white px-2.5 py-1 rounded-full text-sm font-bold flex-shrink-0">
                                  {item.quantity}x
                                </span>
                              </div>
                              
                              {/* Variação (Tamanho, Versão, etc) */}
                              {item.variation && (
                                <p className="text-sm text-gray-700 font-medium mb-2">
                                  {item.variation}
                                </p>
                              )}

                              {/* Botão Marcar Produto como Pronto */}
                              {activeTab === 'preparing' && item.status === 'preparing' && (
                                <button
                                  onClick={() => handleMarkItemReady(order.id, item.id)}
                                  className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md transition-colors text-xs font-semibold whitespace-nowrap cursor-pointer"
                                >
                                  <i className="ri-check-line"></i>
                                  Produto Pronto
                                </button>
                              )}

                              {item.status === 'ready' && (
                                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-100 text-emerald-700 rounded-md text-xs font-bold">
                                  <i className="ri-check-line"></i>
                                  Produto Pronto
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Lista de Complementos - Sempre Visível */}
                          {item.complements && item.complements.length > 0 && (
                            <div className="mt-3 pt-3 border-t border-gray-300">
                              <h5 className="text-xs font-bold text-gray-700 uppercase mb-2">
                                Complementos e Acompanhamentos:
                              </h5>
                              <div className="space-y-2">
                                {item.complements.map((group, groupIdx) => (
                                  <div key={groupIdx}>
                                    <p className="text-xs font-semibold text-gray-600 mb-1.5">
                                      {group.groupName}:
                                    </p>
                                    <div className="space-y-1.5 pl-2">
                                      {group.options.map((option) => (
                                        <div
                                          key={option.id}
                                          className="flex items-center justify-between gap-2 py-1.5 px-2 bg-white rounded border border-gray-200"
                                        >
                                          <div className="flex items-center gap-2 flex-1">
                                            <span className="text-sm font-medium text-gray-900">
                                              {option.quantity}x {option.name}
                                            </span>
                                          </div>
                                          
                                          {option.status === 'ready' && (
                                            <div className="flex items-center gap-1 px-2 py-1 bg-emerald-100 text-emerald-700 rounded text-xs font-bold flex-shrink-0">
                                              <i className="ri-check-line text-xs"></i>
                                              Pronto
                                            </div>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Ações - Sempre no final */}
                  <div className="p-4 bg-gray-50 border-t border-gray-200 mt-auto">
                    {activeTab === 'preparing' ? (
                      <button
                        disabled={!allItemsReady}
                        className={`w-full font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap ${
                          allItemsReady
                            ? 'bg-teal-600 hover:bg-teal-700 text-white cursor-pointer'
                            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        }`}
                      >
                        <i className="ri-notification-line text-xl"></i>
                        {allItemsReady ? 'Pedido Completo - Chamar Garçom' : 'Aguardando Preparo'}
                      </button>
                    ) : (
                      <button
                        onClick={() => handleCompleteOrder(order.id)}
                        className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                      >
                        <i className="ri-check-double-line text-xl"></i>
                        Concluir Pedido
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default GestorPedidosPage;
