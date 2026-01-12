import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { tables } from '../../mocks/tables';
import Sidebar from '../../components/feature/Sidebar';

export default function MesasPage() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Livre' | 'Aberta' | 'Em fechamento'>('all');
  const [waiterFilter, setWaiterFilter] = useState<string>('all');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [newTableCount, setNewTableCount] = useState(tables.length);
  const [configError, setConfigError] = useState('');

  // Obter lista única de garçons
  const uniqueWaiters = Array.from(new Set(tables.filter(t => t.waiterName).map(t => t.waiterName)));

  const filteredTables = tables.filter(table => {
    const matchesSearch = table.number.toString().includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || table.status === statusFilter;
    const matchesWaiter = waiterFilter === 'all' || table.waiterName === waiterFilter;
    return matchesSearch && matchesStatus && matchesWaiter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Livre':
        return 'bg-emerald-500 text-white';
      case 'Aberta':
        return 'bg-amber-500 text-white';
      case 'Em fechamento':
        return 'bg-blue-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const statusCounts = {
    all: tables.length,
    Livre: tables.filter(t => t.status === 'Livre').length,
    Aberta: tables.filter(t => t.status === 'Aberta').length,
    'Em fechamento': tables.filter(t => t.status === 'Em fechamento').length
  };

  const calculateTableTotal = (table: any) => {
    const subtotal = table.orders?.reduce((sum: number, order: any) => sum + order.totalPrice, 0) || 0;
    const commissionValue = table.commissionEnabled ? (subtotal * table.commission) / 100 : 0;
    return subtotal + commissionValue;
  };

  const handleTableClick = (tableId: string) => {
    navigate(`/mesas/${tableId}`);
  };

  const handleOpenConfig = () => {
    setNewTableCount(tables.length);
    setConfigError('');
    setShowConfigModal(true);
  };

  const handleSaveConfig = () => {
    const currentCount = tables.length;
    
    // Se está diminuindo a quantidade
    if (newTableCount < currentCount) {
      // Verificar se há mesas ocupadas ou em fechamento
      const hasOccupiedTables = tables.some(t => t.status === 'Aberta' || t.status === 'Em fechamento');
      
      if (hasOccupiedTables) {
        setConfigError('Não é possível reduzir o número de mesas. Todas as mesas devem estar livres para diminuir a quantidade.');
        return;
      }
      
      // Remover mesas do final
      const tablesToKeep = tables.slice(0, newTableCount);
      // Atualizar localStorage
      localStorage.setItem('restaurant_tables', JSON.stringify(tablesToKeep));
      
      // Recarregar a página para atualizar a lista
      window.location.reload();
    } 
    // Se está aumentando a quantidade
    else if (newTableCount > currentCount) {
      const savedTables = localStorage.getItem('restaurant_tables');
      let currentTables = savedTables ? JSON.parse(savedTables) : tables;
      
      // Adicionar novas mesas
      const newTables = [];
      for (let i = currentCount + 1; i <= newTableCount; i++) {
        newTables.push({
          id: i.toString(),
          number: i,
          status: 'Livre',
          orders: [],
          payments: [],
          commission: 10,
          commissionEnabled: false,
          customerName: ''
        });
      }
      
      const updatedTables = [...currentTables, ...newTables];
      localStorage.setItem('restaurant_tables', JSON.stringify(updatedTables));
      
      // Recarregar a página para atualizar a lista
      window.location.reload();
    } else {
      // Nenhuma mudança
      setShowConfigModal(false);
    }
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
                <h1 className="text-2xl font-bold text-gray-900">Mesas</h1>
                <p className="text-sm text-gray-500 mt-1">Gerencie as mesas do restaurante</p>
              </div>
              <button
                onClick={handleOpenConfig}
                className="flex items-center gap-2 px-4 py-2.5 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition-colors font-medium whitespace-nowrap cursor-pointer"
              >
                <i className="ri-settings-3-line text-lg"></i>
                <span>Configurar Mesas</span>
              </button>
            </div>

            {/* Filters */}
            <div className="mt-4 flex flex-wrap gap-3">
              <div className="flex-1 min-w-64">
                <div className="relative">
                  <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
                  <input
                    type="text"
                    placeholder="Buscar mesa..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                  />
                </div>
              </div>

              {/* Filtro de Garçom */}
              {uniqueWaiters.length > 0 && (
                <div className="min-w-48">
                  <div className="relative">
                    <i className="ri-user-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
                    <select
                      value={waiterFilter}
                      onChange={(e) => setWaiterFilter(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm appearance-none bg-white cursor-pointer"
                    >
                      <option value="all">Todos os Garçons</option>
                      {uniqueWaiters.map((waiter) => (
                        <option key={waiter} value={waiter}>
                          {waiter}
                        </option>
                      ))}
                    </select>
                    <i className="ri-arrow-down-s-line absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"></i>
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  onClick={() => setStatusFilter('all')}
                  className={`px-4 py-2.5 rounded-lg font-medium text-sm whitespace-nowrap cursor-pointer transition-colors ${
                    statusFilter === 'all'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Todas ({statusCounts.all})
                </button>
                <button
                  onClick={() => setStatusFilter('Livre')}
                  className={`px-4 py-2.5 rounded-lg font-medium text-sm whitespace-nowrap cursor-pointer transition-colors ${
                    statusFilter === 'Livre'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Livres ({statusCounts.Livre})
                </button>
                <button
                  onClick={() => setStatusFilter('Aberta')}
                  className={`px-4 py-2.5 rounded-lg font-medium text-sm whitespace-nowrap cursor-pointer transition-colors ${
                    statusFilter === 'Aberta'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Abertas ({statusCounts.Aberta})
                </button>
                <button
                  onClick={() => setStatusFilter('Em fechamento')}
                  className={`px-4 py-2.5 rounded-lg font-medium text-sm whitespace-nowrap cursor-pointer transition-colors ${
                    statusFilter === 'Em fechamento'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Em Fechamento ({statusCounts['Em fechamento']})
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {filteredTables.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-restaurant-2-line text-4xl text-gray-400"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhuma mesa encontrada</h3>
              <p className="text-gray-500">Tente ajustar os filtros de busca</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
              {filteredTables.map(table => {
                const statusColor = getStatusColor(table.status);
                const totalValue = calculateTableTotal(table);
                const hasCustomer = table.customerName && table.orders.length > 0;
                
                return (
                  <button
                    key={table.id}
                    onClick={() => handleTableClick(table.id)}
                    className="bg-white rounded-lg border-2 border-gray-200 hover:border-emerald-500 hover:shadow-md transition-all cursor-pointer text-left w-full h-[110px] flex items-center gap-3 px-4"
                  >
                    {/* Ícone com cor do status */}
                    <div className={`w-16 h-16 rounded-lg flex items-center justify-center flex-shrink-0 ${statusColor}`}>
                      <i className="ri-restaurant-2-line text-2xl text-white"></i>
                    </div>

                    {/* Informações */}
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-900 text-base mb-0.5">Mesa {table.number}</p>
                      {hasCustomer ? (
                        <>
                          <p className="text-xs text-gray-600 truncate mb-0.5">{table.customerName}</p>
                          {table.waiterName && (
                            <p className="text-xs text-gray-500 truncate flex items-center gap-1">
                              <i className="ri-user-line text-xs"></i>
                              {table.waiterName}
                            </p>
                          )}
                        </>
                      ) : (
                        <p className="text-xs text-gray-400 mb-1">Mesa disponível</p>
                      )}
                      <p className="text-sm font-bold text-emerald-600 mt-1">
                        R$ {totalValue.toFixed(2)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Modal Configurar Mesas */}
      {showConfigModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                    <i className="ri-settings-3-line text-2xl text-gray-700"></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">Configurar Mesas</h3>
                    <p className="text-sm text-gray-500">Ajuste a quantidade de mesas do restaurante</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowConfigModal(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <i className="ri-close-line text-xl text-gray-500"></i>
                </button>
              </div>
            </div>

            <div className="p-6">
              {/* Info Atual */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <div className="flex items-center gap-3">
                  <i className="ri-information-line text-2xl text-blue-600"></i>
                  <div>
                    <p className="text-sm font-medium text-blue-900">Quantidade Atual</p>
                    <p className="text-2xl font-bold text-blue-700">{tables.length} mesas</p>
                  </div>
                </div>
              </div>

              {/* Contador de Mesas */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Nova Quantidade de Mesas
                </label>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setNewTableCount(Math.max(1, newTableCount - 1))}
                    className="w-12 h-12 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors cursor-pointer"
                  >
                    <i className="ri-subtract-line text-xl"></i>
                  </button>
                  <input
                    type="number"
                    value={newTableCount}
                    onChange={(e) => setNewTableCount(Math.max(1, parseInt(e.target.value) || 1))}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-center text-2xl font-bold"
                    min="1"
                  />
                  <button
                    onClick={() => setNewTableCount(newTableCount + 1)}
                    className="w-12 h-12 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors cursor-pointer"
                  >
                    <i className="ri-add-line text-xl"></i>
                  </button>
                </div>

                {/* Botões de Atalho */}
                <div className="grid grid-cols-5 gap-2 mt-3">
                  {[10, 20, 30, 40, 50].map((count) => (
                    <button
                      key={count}
                      onClick={() => setNewTableCount(count)}
                      className={`px-3 py-2 rounded-lg font-medium text-sm transition-colors cursor-pointer ${
                        newTableCount === count
                          ? 'bg-emerald-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>

              {/* Preview da Mudança */}
              {newTableCount !== tables.length && (
                <div className={`rounded-lg p-4 mb-6 ${
                  newTableCount > tables.length 
                    ? 'bg-emerald-50 border border-emerald-200' 
                    : 'bg-amber-50 border border-amber-200'
                }`}>
                  <div className="flex items-start gap-3">
                    <i className={`text-2xl ${
                      newTableCount > tables.length 
                        ? 'ri-add-circle-line text-emerald-600' 
                        : 'ri-subtract-circle-line text-amber-600'
                    }`}></i>
                    <div className="flex-1">
                      <p className={`font-medium mb-1 ${
                        newTableCount > tables.length 
                          ? 'text-emerald-900' 
                          : 'text-amber-900'
                      }`}>
                        {newTableCount > tables.length 
                          ? `Adicionar ${newTableCount - tables.length} mesa(s)` 
                          : `Remover ${tables.length - newTableCount} mesa(s)`
                        }
                      </p>
                      <p className={`text-sm ${
                        newTableCount > tables.length 
                          ? 'text-emerald-700' 
                          : 'text-amber-700'
                      }`}>
                        {newTableCount > tables.length 
                          ? `Novas mesas: ${tables.length + 1} até ${newTableCount}` 
                          : `Mesas ${newTableCount + 1} até ${tables.length} serão removidas`
                        }
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Aviso para Redução */}
              {newTableCount < tables.length && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                  <div className="flex items-start gap-3">
                    <i className="ri-error-warning-line text-2xl text-red-600 flex-shrink-0"></i>
                    <div>
                      <p className="font-medium text-red-900 mb-1">Atenção!</p>
                      <p className="text-sm text-red-700">
                        Para reduzir o número de mesas, todas as mesas devem estar com status "Livre". 
                        Nenhuma mesa pode estar aberta ou em fechamento.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Erro */}
              {configError && (
                <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4 mb-6">
                  <div className="flex items-start gap-3">
                    <i className="ri-close-circle-line text-2xl text-red-600 flex-shrink-0"></i>
                    <div>
                      <p className="font-medium text-red-900 mb-1">Erro</p>
                      <p className="text-sm text-red-700">{configError}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Botões */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfigModal(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium whitespace-nowrap cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveConfig}
                  disabled={newTableCount === tables.length}
                  className={`flex-1 px-4 py-3 rounded-lg transition-colors font-medium whitespace-nowrap cursor-pointer ${
                    newTableCount === tables.length
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700'
                  }`}
                >
                  Salvar Alterações
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
