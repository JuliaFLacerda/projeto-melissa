import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/feature/Sidebar';

type OrderOrigin = 'Mesa' | 'Balcão' | 'Delivery';
type OrderStatus = 'Aberto' | 'Em andamento' | 'Concluído' | 'Cancelado';

interface OrderItem {
  id: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

interface Payment {
  method: string;
  amount: number;
}

interface Order {
  id: string;
  origin: OrderOrigin;
  tableNumber?: number;
  customerName?: string;
  status: OrderStatus;
  items: OrderItem[];
  payments: Payment[];
  subtotal: number;
  serviceFee?: number;
  deliveryFee?: number;
  discount?: number;
  total: number;
  timestamp: string;
  cancelReason?: string;
}

export default function HistoricoVendasPage() {
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [originFilter, setOriginFilter] = useState<OrderOrigin | 'all'>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [showFiltersModal, setShowFiltersModal] = useState(false);

  // Carregar pedidos de todas as fontes
  const allOrders = useMemo(() => {
    const orders: Order[] = [];

    // Pedidos de Mesa
    const savedTables = localStorage.getItem('restaurant_tables');
    if (savedTables) {
      const tables = JSON.parse(savedTables);
      tables.forEach((table: any) => {
        if (table.orders && table.orders.length > 0) {
          const tableOrder: Order = {
            id: `mesa-${table.id}-${Date.now()}`,
            origin: 'Mesa',
            tableNumber: table.number,
            customerName: table.customerName || 'Cliente não identificado',
            status: table.status === 'Livre' ? 'Concluído' : table.status === 'Em fechamento' ? 'Em andamento' : 'Aberto',
            items: table.orders.map((order: any) => ({
              id: order.id,
              productName: order.productName,
              quantity: order.quantity,
              unitPrice: order.unitPrice,
              totalPrice: order.totalPrice
            })),
            payments: table.payments || [],
            subtotal: table.orders.reduce((sum: number, order: any) => sum + order.totalPrice, 0),
            serviceFee: table.commissionEnabled ? (table.orders.reduce((sum: number, order: any) => sum + order.totalPrice, 0) * table.commission) / 100 : 0,
            total: table.orders.reduce((sum: number, order: any) => sum + order.totalPrice, 0) + (table.commissionEnabled ? (table.orders.reduce((sum: number, order: any) => sum + order.totalPrice, 0) * table.commission) / 100 : 0),
            timestamp: new Date().toISOString()
          };
          orders.push(tableOrder);
        }
      });
    }

    // Pedidos de Balcão
    const savedBalcaoOrders = localStorage.getItem('balcao_orders');
    if (savedBalcaoOrders) {
      const balcaoOrders = JSON.parse(savedBalcaoOrders);
      balcaoOrders.forEach((order: any) => {
        orders.push({
          id: order.id,
          origin: 'Balcão',
          customerName: 'Cliente Balcão',
          status: order.status === 'Pago' ? 'Concluído' : 'Aberto',
          items: order.items.map((item: any) => ({
            id: item.id,
            productName: item.productName,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.totalPrice
          })),
          payments: order.payments || [],
          subtotal: order.subtotal,
          discount: order.discount,
          total: order.total,
          timestamp: order.timestamp
        });
      });
    }

    // Pedidos de Delivery (mock)
    const savedDeliveryOrders = localStorage.getItem('delivery_orders');
    if (savedDeliveryOrders) {
      const deliveryOrders = JSON.parse(savedDeliveryOrders);
      deliveryOrders.forEach((order: any) => {
        const statusMap: Record<string, OrderStatus> = {
          'Pendente': 'Aberto',
          'Aceito': 'Em andamento',
          'Em preparo': 'Em andamento',
          'Em rota de entrega': 'Em andamento',
          'Concluído': 'Concluído',
          'Cancelado': 'Cancelado'
        };

        orders.push({
          id: order.id,
          origin: 'Delivery',
          customerName: order.customerName,
          status: statusMap[order.status] || 'Aberto',
          items: order.items.map((item: any) => ({
            id: item.id,
            productName: item.productName,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.totalPrice
          })),
          payments: order.payments || [],
          subtotal: order.subtotal || order.total - (order.deliveryFee || 0),
          deliveryFee: order.deliveryFee,
          total: order.total,
          timestamp: order.timestamp || new Date().toISOString(),
          cancelReason: order.cancelReason
        });
      });
    }

    // Ordenar por data (mais recentes primeiro)
    return orders.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, []);

  const filteredOrders = useMemo(() => {
    return allOrders.filter(order => {
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
      const matchesOrigin = originFilter === 'all' || order.origin === originFilter;
      const matchesSearch = 
        order.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (order.tableNumber && order.tableNumber.toString().includes(searchTerm));
      return matchesStatus && matchesOrigin && matchesSearch;
    });
  }, [allOrders, statusFilter, originFilter, searchTerm]);

  const statusCounts = useMemo(() => ({
    all: allOrders.length,
    'Aberto': allOrders.filter(o => o.status === 'Aberto').length,
    'Em andamento': allOrders.filter(o => o.status === 'Em andamento').length,
    'Concluído': allOrders.filter(o => o.status === 'Concluído').length,
    'Cancelado': allOrders.filter(o => o.status === 'Cancelado').length
  }), [allOrders]);

  const originCounts = useMemo(() => ({
    all: allOrders.length,
    'Mesa': allOrders.filter(o => o.origin === 'Mesa').length,
    'Balcão': allOrders.filter(o => o.origin === 'Balcão').length,
    'Delivery': allOrders.filter(o => o.origin === 'Delivery').length
  }), [allOrders]);

  const getActiveFiltersCount = () => {
    let count = 0;
    if (statusFilter !== 'all') count++;
    if (originFilter !== 'all') count++;
    return count;
  };

  const clearAllFilters = () => {
    setStatusFilter('all');
    setOriginFilter('all');
  };

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case 'Aberto':
        return 'bg-amber-500 text-white';
      case 'Em andamento':
        return 'bg-blue-500 text-white';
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
      case 'Aberto':
        return 'ri-time-line';
      case 'Em andamento':
        return 'ri-loader-4-line';
      case 'Concluído':
        return 'ri-check-double-line';
      case 'Cancelado':
        return 'ri-close-circle-line';
      default:
        return 'ri-question-line';
    }
  };

  const getOriginIcon = (origin: OrderOrigin) => {
    switch (origin) {
      case 'Mesa':
        return 'ri-restaurant-2-line';
      case 'Balcão':
        return 'ri-shopping-bag-3-line';
      case 'Delivery':
        return 'ri-e-bike-2-line';
      default:
        return 'ri-question-line';
    }
  };

  const getOriginColor = (origin: OrderOrigin) => {
    switch (origin) {
      case 'Mesa':
        return 'bg-purple-100 text-purple-700';
      case 'Balcão':
        return 'bg-blue-100 text-blue-700';
      case 'Delivery':
        return 'bg-orange-100 text-orange-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleOrderClick = (order: Order) => {
    setSelectedOrder(order);
    setShowOrderDetails(true);
  };

  const getPaymentMethods = (payments: Payment[]) => {
    if (!payments || payments.length === 0) return '-';
    if (payments.length === 1) return payments[0].method;
    return 'Pagamento Misto';
  };

  const handlePrintOrder = () => {
    window.print();
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar isCollapsed={isCollapsed} onToggle={() => setIsCollapsed(!isCollapsed)} />
      
      <div className={`flex-1 ${isCollapsed ? 'ml-20' : 'ml-64'} transition-all duration-300`}>
        {/* Header */}
        <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Histórico de Vendas</h1>
                <p className="text-sm text-gray-500 mt-1">
                  {filteredOrders.length} {filteredOrders.length === 1 ? 'pedido encontrado' : 'pedidos encontrados'}
                </p>
              </div>
            </div>

            {/* Search and Filter Button */}
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
                <input
                  type="text"
                  placeholder="Buscar por cliente, mesa ou ID do pedido..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                />
              </div>

              <button
                onClick={() => setShowFiltersModal(true)}
                className="relative flex items-center gap-2 px-4 py-2.5 bg-white border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 hover:border-emerald-500 transition-all font-medium whitespace-nowrap cursor-pointer"
              >
                <i className="ri-filter-3-line text-lg"></i>
                <span>Filtros</span>
                {getActiveFiltersCount() > 0 && (
                  <span className="absolute -top-2 -right-2 w-6 h-6 bg-emerald-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {getActiveFiltersCount()}
                  </span>
                )}
              </button>
            </div>

            {/* Active Filters Tags */}
            {getActiveFiltersCount() > 0 && (
              <div className="mt-3 flex items-center gap-2 flex-wrap">
                <span className="text-xs font-medium text-gray-500">Filtros ativos:</span>
                
                {statusFilter !== 'all' && (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg text-sm">
                    <span className="font-medium">Status: {statusFilter}</span>
                    <button
                      onClick={() => setStatusFilter('all')}
                      className="w-4 h-4 flex items-center justify-center hover:bg-emerald-200 rounded cursor-pointer transition-colors"
                    >
                      <i className="ri-close-line text-xs"></i>
                    </button>
                  </div>
                )}

                {originFilter !== 'all' && (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg text-sm">
                    <span className="font-medium">Origem: {originFilter}</span>
                    <button
                      onClick={() => setOriginFilter('all')}
                      className="w-4 h-4 flex items-center justify-center hover:bg-emerald-200 rounded cursor-pointer transition-colors"
                    >
                      <i className="ri-close-line text-xs"></i>
                    </button>
                  </div>
                )}

                <button
                  onClick={clearAllFilters}
                  className="text-xs text-gray-600 hover:text-emerald-600 font-medium underline cursor-pointer"
                >
                  Limpar todos
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {filteredOrders.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-file-list-3-line text-4xl text-gray-400"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhum pedido encontrado</h3>
              <p className="text-gray-500">Tente ajustar os filtros de busca</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => {
                const totalItems = order.items.reduce((sum, item) => sum + item.quantity, 0);
                const statusColor = getStatusColor(order.status);
                const statusIcon = getStatusIcon(order.status);
                const originIcon = getOriginIcon(order.origin);
                const originColor = getOriginColor(order.origin);

                return (
                  <div
                    key={order.id}
                    onClick={() => handleOrderClick(order)}
                    className="bg-white rounded-xl border-2 border-gray-200 hover:border-emerald-500 hover:shadow-lg transition-all cursor-pointer"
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
                              <div className="flex items-center gap-2 mb-2">
                                <span className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 ${originColor}`}>
                                  <i className={`${originIcon}`}></i>
                                  {order.origin}
                                  {order.origin === 'Mesa' && order.tableNumber && ` ${order.tableNumber}`}
                                </span>
                                <span className={`px-3 py-1 rounded-lg text-xs font-bold ${statusColor}`}>
                                  {order.status}
                                </span>
                              </div>
                              <h3 className="text-lg font-bold text-gray-900 mb-1">
                                {order.customerName}
                              </h3>
                              <div className="flex items-center gap-4 text-sm text-gray-600">
                                <div className="flex items-center gap-1">
                                  <i className="ri-calendar-line"></i>
                                  <span>{formatDate(order.timestamp)}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <i className="ri-time-line"></i>
                                  <span>{formatTime(order.timestamp)}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <i className="ri-shopping-bag-line"></i>
                                  <span>{totalItems} {totalItems === 1 ? 'item' : 'itens'}</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Financial Info */}
                          <div className="bg-gray-50 rounded-lg p-4">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                              <div>
                                <p className="text-xs text-gray-500 mb-1">Subtotal</p>
                                <p className="text-sm font-bold text-gray-900">
                                  R$ {order.subtotal.toFixed(2)}
                                </p>
                              </div>

                              {order.serviceFee && order.serviceFee > 0 && (
                                <div>
                                  <p className="text-xs text-gray-500 mb-1">Taxa de Serviço</p>
                                  <p className="text-sm font-bold text-gray-700">
                                    R$ {order.serviceFee.toFixed(2)}
                                  </p>
                                </div>
                              )}

                              {order.deliveryFee && order.deliveryFee > 0 && (
                                <div>
                                  <p className="text-xs text-gray-500 mb-1">Taxa de Entrega</p>
                                  <p className="text-sm font-bold text-gray-700">
                                    R$ {order.deliveryFee.toFixed(2)}
                                  </p>
                                </div>
                              )}

                              {order.discount && order.discount > 0 && (
                                <div>
                                  <p className="text-xs text-gray-500 mb-1">Desconto</p>
                                  <p className="text-sm font-bold text-emerald-600">
                                    - R$ {order.discount.toFixed(2)}
                                  </p>
                                </div>
                              )}

                              <div>
                                <p className="text-xs text-gray-500 mb-1">Total</p>
                                <p className="text-lg font-bold text-emerald-600">
                                  R$ {order.total.toFixed(2)}
                                </p>
                              </div>

                              {order.status === 'Concluído' && (
                                <div>
                                  <p className="text-xs text-gray-500 mb-1">Pagamento</p>
                                  <p className="text-sm font-bold text-blue-600">
                                    {getPaymentMethods(order.payments)}
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>

                          {order.cancelReason && (
                            <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                              <p className="text-xs font-medium text-red-900 mb-1">Motivo do Cancelamento:</p>
                              <p className="text-sm text-red-700">{order.cancelReason}</p>
                            </div>
                          )}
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

      {/* Filters Modal */}
      {showFiltersModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-6 border-b border-gray-200 flex-shrink-0">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Filtros</h3>
                  <p className="text-sm text-gray-500 mt-1">Personalize a visualização dos pedidos</p>
                </div>
                <button
                  onClick={() => setShowFiltersModal(false)}
                  className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <i className="ri-close-line text-xl text-gray-600"></i>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {/* Status Filter */}
              <div className="mb-6">
                <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <i className="ri-checkbox-circle-line text-emerald-600"></i>
                  Status do Pedido
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setStatusFilter('all')}
                    className={`px-4 py-3 rounded-lg font-medium text-sm text-left transition-all cursor-pointer ${
                      statusFilter === 'all'
                        ? 'bg-emerald-600 text-white shadow-lg'
                        : 'bg-gray-50 border border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>Todos</span>
                      <span className={`text-xs font-bold ${statusFilter === 'all' ? 'text-white' : 'text-gray-500'}`}>
                        ({statusCounts.all})
                      </span>
                    </div>
                  </button>
                  <button
                    onClick={() => setStatusFilter('Aberto')}
                    className={`px-4 py-3 rounded-lg font-medium text-sm text-left transition-all cursor-pointer ${
                      statusFilter === 'Aberto'
                        ? 'bg-emerald-600 text-white shadow-lg'
                        : 'bg-gray-50 border border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>Abertos</span>
                      <span className={`text-xs font-bold ${statusFilter === 'Aberto' ? 'text-white' : 'text-gray-500'}`}>
                        ({statusCounts['Aberto']})
                      </span>
                    </div>
                  </button>
                  <button
                    onClick={() => setStatusFilter('Em andamento')}
                    className={`px-4 py-3 rounded-lg font-medium text-sm text-left transition-all cursor-pointer ${
                      statusFilter === 'Em andamento'
                        ? 'bg-emerald-600 text-white shadow-lg'
                        : 'bg-gray-50 border border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>Em Andamento</span>
                      <span className={`text-xs font-bold ${statusFilter === 'Em andamento' ? 'text-white' : 'text-gray-500'}`}>
                        ({statusCounts['Em andamento']})
                      </span>
                    </div>
                  </button>
                  <button
                    onClick={() => setStatusFilter('Concluído')}
                    className={`px-4 py-3 rounded-lg font-medium text-sm text-left transition-all cursor-pointer ${
                      statusFilter === 'Concluído'
                        ? 'bg-emerald-600 text-white shadow-lg'
                        : 'bg-gray-50 border border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>Concluídos</span>
                      <span className={`text-xs font-bold ${statusFilter === 'Concluído' ? 'text-white' : 'text-gray-500'}`}>
                        ({statusCounts['Concluído']})
                      </span>
                    </div>
                  </button>
                  <button
                    onClick={() => setStatusFilter('Cancelado')}
                    className={`px-4 py-3 rounded-lg font-medium text-sm text-left transition-all cursor-pointer ${
                      statusFilter === 'Cancelado'
                        ? 'bg-emerald-600 text-white shadow-lg'
                        : 'bg-gray-50 border border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>Cancelados</span>
                      <span className={`text-xs font-bold ${statusFilter === 'Cancelado' ? 'text-white' : 'text-gray-500'}`}>
                        ({statusCounts['Cancelado']})
                      </span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Origin Filter */}
              <div>
                <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <i className="ri-store-3-line text-emerald-600"></i>
                  Origem do Pedido
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setOriginFilter('all')}
                    className={`px-4 py-3 rounded-lg font-medium text-sm text-left transition-all cursor-pointer ${
                      originFilter === 'all'
                        ? 'bg-emerald-600 text-white shadow-lg'
                        : 'bg-gray-50 border border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>Todas</span>
                      <span className={`text-xs font-bold ${originFilter === 'all' ? 'text-white' : 'text-gray-500'}`}>
                        ({originCounts.all})
                      </span>
                    </div>
                  </button>
                  <button
                    onClick={() => setOriginFilter('Mesa')}
                    className={`px-4 py-3 rounded-lg font-medium text-sm text-left transition-all cursor-pointer ${
                      originFilter === 'Mesa'
                        ? 'bg-emerald-600 text-white shadow-lg'
                        : 'bg-gray-50 border border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>Mesa</span>
                      <span className={`text-xs font-bold ${originFilter === 'Mesa' ? 'text-white' : 'text-gray-500'}`}>
                        ({originCounts['Mesa']})
                      </span>
                    </div>
                  </button>
                  <button
                    onClick={() => setOriginFilter('Balcão')}
                    className={`px-4 py-3 rounded-lg font-medium text-sm text-left transition-all cursor-pointer ${
                      originFilter === 'Balcão'
                        ? 'bg-emerald-600 text-white shadow-lg'
                        : 'bg-gray-50 border border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>Balcão</span>
                      <span className={`text-xs font-bold ${originFilter === 'Balcão' ? 'text-white' : 'text-gray-500'}`}>
                        ({originCounts['Balcão']})
                      </span>
                    </div>
                  </button>
                  <button
                    onClick={() => setOriginFilter('Delivery')}
                    className={`px-4 py-3 rounded-lg font-medium text-sm text-left transition-all cursor-pointer ${
                      originFilter === 'Delivery'
                        ? 'bg-emerald-600 text-white shadow-lg'
                        : 'bg-gray-50 border border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>Delivery</span>
                      <span className={`text-xs font-bold ${originFilter === 'Delivery' ? 'text-white' : 'text-gray-500'}`}>
                        ({originCounts['Delivery']})
                      </span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Future filters placeholder */}
              <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                <p className="text-xs text-gray-500 text-center">
                  <i className="ri-information-line mr-1"></i>
                  Mais filtros serão adicionados em breve (forma de pagamento, período, etc.)
                </p>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex-shrink-0 flex gap-3">
              <button
                onClick={clearAllFilters}
                className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium whitespace-nowrap cursor-pointer"
              >
                Limpar Filtros
              </button>
              <button
                onClick={() => setShowFiltersModal(false)}
                className="flex-1 px-4 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
              >
                Aplicar Filtros
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Order Details */}
      {showOrderDetails && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-6 border-b border-gray-200 flex-shrink-0">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 ${getOriginColor(selectedOrder.origin)}`}>
                      <i className={`${getOriginIcon(selectedOrder.origin)}`}></i>
                      {selectedOrder.origin}
                      {selectedOrder.origin === 'Mesa' && selectedOrder.tableNumber && ` ${selectedOrder.tableNumber}`}
                    </span>
                    <span className={`px-3 py-1 rounded-lg text-xs font-bold ${getStatusColor(selectedOrder.status)}`}>
                      {selectedOrder.status}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">{selectedOrder.customerName}</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {formatDate(selectedOrder.timestamp)} às {formatTime(selectedOrder.timestamp)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {/* Botão Imprimir - Aparece para todos os pedidos, mas especialmente útil para concluídos */}
                  {selectedOrder.status === 'Concluído' && (
                    <button
                      onClick={handlePrintOrder}
                      className="w-10 h-10 flex items-center justify-center rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors cursor-pointer"
                      title="Imprimir pedido"
                    >
                      <i className="ri-printer-line text-xl"></i>
                    </button>
                  )}
                  <button
                    onClick={() => setShowOrderDetails(false)}
                    className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                  >
                    <i className="ri-close-line text-xl text-gray-600"></i>
                  </button>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {/* Items */}
              <div className="mb-6">
                <h4 className="text-lg font-bold text-gray-900 mb-4">Itens do Pedido</h4>
                <div className="space-y-3">
                  {selectedOrder.items.map((item) => (
                    <div key={item.id} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h5 className="font-bold text-gray-900 mb-1">{item.productName}</h5>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <span>Quantidade: {item.quantity}</span>
                            <span className="text-gray-400">×</span>
                            <span>R$ {item.unitPrice.toFixed(2)}</span>
                          </div>
                        </div>
                        <p className="font-bold text-gray-900 text-lg">
                          R$ {item.totalPrice.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Financial Summary */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h4 className="text-lg font-bold text-gray-900 mb-4">Resumo Financeiro</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>R$ {selectedOrder.subtotal.toFixed(2)}</span>
                  </div>

                  {selectedOrder.serviceFee && selectedOrder.serviceFee > 0 && (
                    <div className="flex justify-between text-gray-600">
                      <span>Taxa de Serviço</span>
                      <span>R$ {selectedOrder.serviceFee.toFixed(2)}</span>
                    </div>
                  )}

                  {selectedOrder.deliveryFee && selectedOrder.deliveryFee > 0 && (
                    <div className="flex justify-between text-gray-600">
                      <span>Taxa de Entrega</span>
                      <span>R$ {selectedOrder.deliveryFee.toFixed(2)}</span>
                    </div>
                  )}

                  {selectedOrder.discount && selectedOrder.discount > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <span>Desconto</span>
                      <span>- R$ {selectedOrder.discount.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="pt-2 border-t border-gray-200">
                    <div className="flex justify-between text-lg font-bold text-gray-900">
                      <span>Total</span>
                      <span className="text-emerald-600">R$ {selectedOrder.total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payments */}
              {selectedOrder.payments && selectedOrder.payments.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-lg font-bold text-gray-900 mb-4">Pagamentos</h4>
                  <div className="space-y-2">
                    {selectedOrder.payments.map((payment, index) => (
                      <div key={index} className="bg-blue-50 rounded-lg p-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <i className={`${
                            payment.method === 'Dinheiro' ? 'ri-money-dollar-circle-line' :
                            payment.method === 'PIX' ? 'ri-qr-code-line' :
                            'ri-bank-card-line'
                          } text-blue-600`}></i>
                          <span className="font-medium text-gray-900">{payment.method}</span>
                        </div>
                        <span className="font-bold text-blue-700">R$ {payment.amount.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedOrder.cancelReason && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm font-medium text-red-900 mb-1">Motivo do Cancelamento:</p>
                  <p className="text-sm text-red-700">{selectedOrder.cancelReason}</p>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-gray-200 flex-shrink-0">
              <button
                onClick={() => setShowOrderDetails(false)}
                className="w-full px-4 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition-colors font-medium whitespace-nowrap cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
