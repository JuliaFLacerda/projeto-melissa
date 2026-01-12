import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/feature/Sidebar';
import { deliveryOrders } from '../../mocks/deliveryOrders';

type OrderStatus = 'Pendente' | 'Aceito' | 'Em preparo' | 'Em rota de entrega' | 'Concluído' | 'Cancelado';

export default function DeliveryPage() {
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const statusOrder: OrderStatus[] = [
    'Pendente',
    'Aceito',
    'Em preparo',
    'Em rota de entrega',
    'Concluído',
    'Cancelado'
  ];

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case 'Pendente':
        return 'bg-amber-500 text-white';
      case 'Aceito':
        return 'bg-blue-500 text-white';
      case 'Em preparo':
        return 'bg-purple-500 text-white';
      case 'Em rota de entrega':
        return 'bg-indigo-500 text-white';
      case 'Concluído':
        return 'bg-emerald-500 text-white';
      case 'Cancelado':
        return 'bg-red-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case 'Pendente':
        return 'ri-time-line';
      case 'Aceito':
        return 'ri-check-line';
      case 'Em preparo':
        return 'ri-restaurant-line';
      case 'Em rota de entrega':
        return 'ri-e-bike-2-line';
      case 'Concluído':
        return 'ri-check-double-line';
      case 'Cancelado':
        return 'ri-close-circle-line';
      default:
        return 'ri-question-line';
    }
  };

  const filteredOrders = deliveryOrders.filter(order => {
    const matchesStatus = selectedStatus === 'all' || order.status === selectedStatus;
    const matchesSearch = 
      order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.phone.includes(searchTerm);
    return matchesStatus && matchesSearch;
  });

  const sortedOrders = [...filteredOrders].sort((a, b) => {
    const statusIndexA = statusOrder.indexOf(a.status);
    const statusIndexB = statusOrder.indexOf(b.status);
    return statusIndexA - statusIndexB;
  });

  const statusCounts = {
    all: deliveryOrders.length,
    Pendente: deliveryOrders.filter(o => o.status === 'Pendente').length,
    Aceito: deliveryOrders.filter(o => o.status === 'Aceito').length,
    'Em preparo': deliveryOrders.filter(o => o.status === 'Em preparo').length,
    'Em rota de entrega': deliveryOrders.filter(o => o.status === 'Em rota de entrega').length,
    Concluído: deliveryOrders.filter(o => o.status === 'Concluído').length,
    Cancelado: deliveryOrders.filter(o => o.status === 'Cancelado').length
  };

  const handleOrderClick = (orderId: string) => {
    navigate(`/delivery/${orderId}`);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar isCollapsed={isCollapsed} onToggle={() => setIsCollapsed(!isCollapsed)} />
      
      <div className={`flex-1 ${isCollapsed ? 'ml-20' : 'ml-64'} transition-all duration-300`}>
        {/* Header */}
        <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Delivery</h1>
                <p className="text-sm text-gray-500 mt-1">Gerencie os pedidos de entrega</p>
              </div>
              <button
                onClick={() => navigate('/delivery/novo')}
                className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
              >
                <i className="ri-add-line text-lg"></i>
                <span>Novo Pedido</span>
              </button>
            </div>

            {/* Filters */}
            <div className="mt-4 flex flex-wrap gap-3">
              <div className="flex-1 min-w-64">
                <div className="relative">
                  <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
                  <input
                    type="text"
                    placeholder="Buscar por cliente ou telefone..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                  />
                </div>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-2">
                <button
                  onClick={() => setSelectedStatus('all')}
                  className={`px-4 py-2.5 rounded-lg font-medium text-sm whitespace-nowrap cursor-pointer transition-colors ${
                    selectedStatus === 'all'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Todos ({statusCounts.all})
                </button>
                {statusOrder.map((status) => (
                  <button
                    key={status}
                    onClick={() => setSelectedStatus(status)}
                    className={`px-4 py-2.5 rounded-lg font-medium text-sm whitespace-nowrap cursor-pointer transition-colors ${
                      selectedStatus === status
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {status} ({statusCounts[status]})
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {sortedOrders.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-e-bike-2-line text-4xl text-gray-400"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhum pedido encontrado</h3>
              <p className="text-gray-500">Tente ajustar os filtros de busca</p>
            </div>
          ) : (
            <div className="space-y-4">
              {sortedOrders.map((order) => {
                const statusColor = getStatusColor(order.status);
                const statusIcon = getStatusIcon(order.status);
                const totalItems = order.items.reduce((sum, item) => sum + item.quantity, 0);

                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-xl border-2 border-gray-200 hover:border-emerald-500 hover:shadow-lg transition-all"
                  >
                    <div className="p-6">
                      <div className="flex items-start gap-4">
                        {/* Status Badge */}
                        <div className={`w-16 h-16 rounded-lg flex items-center justify-center flex-shrink-0 ${statusColor}`}>
                          <i className={`${statusIcon} text-2xl`}></i>
                        </div>

                        {/* Order Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4 mb-3">
                            <div className="flex-1">
                              <h3 className="text-lg font-bold text-gray-900 mb-1">
                                {order.customerName}
                              </h3>
                              <div className="flex items-center gap-4 text-sm text-gray-600">
                                <div className="flex items-center gap-1">
                                  <i className="ri-phone-line"></i>
                                  <span>{order.phone}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <i className="ri-shopping-bag-line"></i>
                                  <span>{totalItems} {totalItems === 1 ? 'item' : 'itens'}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <i className="ri-time-line"></i>
                                  <span>{order.orderTime}</span>
                                </div>
                              </div>
                            </div>

                            {/* Status Badge */}
                            <span className={`px-3 py-1.5 rounded-lg text-sm font-bold whitespace-nowrap ${statusColor}`}>
                              {order.status}
                            </span>
                          </div>

                          {/* Address */}
                          <div className="bg-gray-50 rounded-lg p-3 mb-3">
                            <div className="flex items-start gap-2">
                              <i className="ri-map-pin-line text-gray-600 mt-0.5"></i>
                              <div className="flex-1">
                                <p className="text-sm text-gray-900 font-medium">{order.address}</p>
                                {order.addressComplement && (
                                  <p className="text-xs text-gray-600 mt-1">{order.addressComplement}</p>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Footer */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div>
                                <p className="text-xs text-gray-500 mb-1">Valor Total</p>
                                <p className="text-xl font-bold text-emerald-600">
                                  R$ {order.total.toFixed(2)}
                                </p>
                              </div>
                              {order.deliveryFee > 0 && (
                                <div>
                                  <p className="text-xs text-gray-500 mb-1">Taxa de Entrega</p>
                                  <p className="text-sm font-semibold text-gray-700">
                                    R$ {order.deliveryFee.toFixed(2)}
                                  </p>
                                </div>
                              )}
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleOrderClick(order.id)}
                                className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
                              >
                                <i className="ri-eye-line"></i>
                                <span>Ver Detalhes</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
