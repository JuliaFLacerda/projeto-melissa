import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/feature/Sidebar';
import { complements } from '../../mocks/complements';

export default function ComplementosPage() {
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [complementsList, setComplementsList] = useState(complements);

  const filteredComplements = complementsList.filter(complement =>
    complement.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleStatus = (id: string) => {
    setComplementsList(prev =>
      prev.map(complement =>
        complement.id === id
          ? { ...complement, status: complement.status === 'active' ? 'inactive' : 'active' }
          : complement
      )
    );
  };

  const handleEdit = (id: string) => {
    navigate(`/cadastros/complementos/editar/${id}`);
  };

  const handleNewComplement = () => {
    navigate('/cadastros/complementos/novo');
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar isCollapsed={isCollapsed} onToggle={() => setIsCollapsed(!isCollapsed)} />
      
      <main className={`flex-1 ${isCollapsed ? 'ml-20' : 'ml-72'} transition-all duration-300`}>
        {/* Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <i className="ri-add-box-line text-xl text-emerald-600"></i>
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Complementos</h1>
                  <p className="text-sm text-gray-500">Gerencie os complementos dos seus produtos</p>
                </div>
              </div>
              
              <button
                onClick={handleNewComplement}
                className="px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <i className="ri-add-line text-lg"></i>
                <span className="hidden sm:inline">Cadastrar Complemento</span>
                <span className="sm:hidden">Novo</span>
              </button>
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-8">
          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative max-w-md">
              <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg"></i>
              <input
                type="text"
                placeholder="Buscar complemento..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
              />
            </div>
          </div>

          {/* Empty State */}
          {filteredComplements.length === 0 && searchTerm === '' && (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-add-box-line text-4xl text-gray-400"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhum complemento cadastrado</h3>
              <p className="text-gray-500 mb-6 max-w-md mx-auto">
                Comece cadastrando seu primeiro complemento para adicionar opções extras aos seus produtos
              </p>
              <button
                onClick={handleNewComplement}
                className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <i className="ri-add-line text-lg"></i>
                Cadastrar Primeiro Complemento
              </button>
            </div>
          )}

          {/* No Results */}
          {filteredComplements.length === 0 && searchTerm !== '' && (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-search-line text-4xl text-gray-400"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhum resultado encontrado</h3>
              <p className="text-gray-500">Tente buscar com outros termos</p>
            </div>
          )}

          {/* Complements List */}
          {filteredComplements.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Complemento
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Preço
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Unidade
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Volume
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredComplements.map((complement) => (
                      <tr key={complement.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                              {complement.image ? (
                                <img
                                  src={complement.image}
                                  alt={complement.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <i className="ri-image-line text-gray-400 text-xl"></i>
                                </div>
                              )}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{complement.name}</p>
                              {complement.description && (
                                <p className="text-sm text-gray-500 truncate max-w-xs">{complement.description}</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-gray-900 font-medium">
                            R$ {complement.basePrice.toFixed(2)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-gray-700">{complement.unit}</span>
                        </td>
                        <td className="px-6 py-4">
                          {complement.volumeQuantity && complement.volumeUnit ? (
                            <span className="text-gray-700">
                              {complement.volumeQuantity} {complement.volumeUnit}
                            </span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => toggleStatus(complement.id)}
                            className="cursor-pointer"
                          >
                            {complement.status === 'active' ? (
                              <span className="px-3 py-1 text-xs font-medium bg-emerald-100 text-emerald-700 rounded-full whitespace-nowrap">
                                Ativo
                              </span>
                            ) : (
                              <span className="px-3 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded-full whitespace-nowrap">
                                Inativo
                              </span>
                            )}
                          </button>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleEdit(complement.id)}
                              className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                              title="Editar"
                            >
                              <i className="ri-edit-line text-lg"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
