import { useState } from 'react';
import { complementGroupsData } from '../../mocks/complementGroupsData';
import { complements } from '../../mocks/complements';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/feature/Sidebar';

export default function GruposComplementos() {
  const navigate = useNavigate();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredGroups = complementGroupsData.filter(group =>
    group.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddGroup = () => {
    window.REACT_APP_NAVIGATE('/grupos-complementos/novo');
  };

  const handleEditGroup = (id: string) => {
    window.REACT_APP_NAVIGATE(`/grupos-complementos/${id}`);
  };

  const getComplementsCount = (group: typeof complementGroupsData[0]) => {
    return group.complements.filter(c => {
      const complement = complements.find(comp => comp.id === c.complementId);
      return complement?.status === 'active';
    }).length;
  };

  const getGroupComplements = (groupId: string) => {
    const group = complementGroupsData.find(g => g.id === groupId);
    return group?.complements || [];
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar isCollapsed={isSidebarCollapsed} onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)} />
      
      <main className={`flex-1 ${isSidebarCollapsed ? 'ml-20' : 'ml-72'} transition-all duration-300`}>
        {/* Header */}
        <header className="bg-white border-b border-gray-200">
          <div className="px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-semibold text-gray-900">Grupos de Complementos</h1>
              <button
                onClick={handleAddGroup}
                className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-lg hover:bg-emerald-700 transition-colors whitespace-nowrap cursor-pointer"
              >
                <i className="ri-add-line text-lg"></i>
                Novo Grupo
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="px-4 sm:px-6 lg:px-8 py-8">
          {/* Search */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Buscar Grupo
            </label>
            <div className="relative">
              <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg"></i>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Digite o nome do grupo..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
              />
            </div>
          </div>

          {/* Groups List */}
          <div className="space-y-4">
            {filteredGroups.map(group => {
              const activeComplementsCount = getComplementsCount(group);
              const isOptional = group.minQuantity === 0;
              
              return (
                <div
                  key={group.id}
                  className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
                >
                  {/* Header do Card - Clicável */}
                  <div 
                    className="p-6 cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => handleEditGroup(group.id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <h3 className="text-lg font-semibold text-gray-900">{group.name}</h3>
                          {isOptional ? (
                            <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full whitespace-nowrap">
                              Opcional
                            </span>
                          ) : (
                            <span className="px-3 py-1 bg-orange-100 text-orange-700 text-xs font-medium rounded-full whitespace-nowrap">
                              Obrigatório
                            </span>
                          )}
                        </div>

                        {/* Informações do Grupo */}
                        <div className="flex items-center gap-6 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <i className="ri-restaurant-line text-emerald-600"></i>
                            <span className="font-medium">Complementos Ativos</span>
                            <span className="font-semibold text-gray-900">{activeComplementsCount}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">Mínimo</span>
                            <span className="font-semibold text-gray-900">{group.minQuantity}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">Máximo</span>
                            <span className="font-semibold text-gray-900">{group.maxQuantity}</span>
                          </div>
                        </div>
                      </div>

                      {/* Botão de Editar */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditGroup(group.id);
                        }}
                        className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <i className="ri-edit-line text-base"></i>
                        <span className="text-sm font-medium">Editar</span>
                      </button>
                    </div>
                  </div>

                  {/* Lista de Complementos - Não clicável */}
                  {activeComplementsCount > 0 && (
                    <div className="border-t border-gray-200 bg-gray-50 px-6 py-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                        {getGroupComplements(group.id).map(item => {
                          const complement = complements.find(c => c.id === item.complementId);
                          if (!complement || complement.status !== 'active') return null;

                          return (
                            <div
                              key={item.complementId}
                              className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200"
                            >
                              {/* Imagem do complemento */}
                              <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                                <img
                                  src={complement.image}
                                  alt={complement.name}
                                  className="w-full h-full object-cover object-top"
                                />
                              </div>

                              {/* Info do complemento */}
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-gray-900 truncate">
                                  {complement.name}
                                </p>
                                <p className="text-xs text-emerald-600 font-bold">
                                  {item.price > 0 ? `R$ ${item.price.toFixed(2)}` : 'Grátis'}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {filteredGroups.length === 0 && (
            <div className="text-center py-16">
              <i className="ri-folder-open-line text-6xl text-gray-300 mb-4"></i>
              <p className="text-gray-500 text-lg">Nenhum grupo encontrado</p>
            </div>
          )}
        </main>
      </main>
    </div>
  );
}
