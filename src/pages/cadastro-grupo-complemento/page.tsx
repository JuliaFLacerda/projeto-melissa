import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { complementGroupsData } from '../../mocks/complementGroupsData';
import { complements } from '../../mocks/complements';
import Sidebar from '../../components/feature/Sidebar';

interface ComplementInGroup {
  complementId: string;
  price: number;
}

export default function CadastroGrupoComplemento() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  const isEditing = !!id;

  const [groupName, setGroupName] = useState('');
  const [minQuantity, setMinQuantity] = useState(0);
  const [maxQuantity, setMaxQuantity] = useState(1);
  const [selectedComplements, setSelectedComplements] = useState<ComplementInGroup[]>([]);
  const [showComplementModal, setShowComplementModal] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isEditing) {
      const group = complementGroupsData.find(g => g.id === id);
      if (group) {
        setGroupName(group.name);
        setMinQuantity(group.minQuantity);
        setMaxQuantity(group.maxQuantity);
        setSelectedComplements(group.complements);
      }
    }
  }, [id, isEditing]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!groupName.trim()) {
      newErrors.groupName = 'Nome do grupo é obrigatório';
    }

    if (minQuantity < 0) {
      newErrors.minQuantity = 'Quantidade mínima não pode ser negativa';
    }

    if (maxQuantity < minQuantity) {
      newErrors.maxQuantity = 'Quantidade máxima deve ser maior ou igual à mínima';
    }

    if (selectedComplements.length === 0) {
      newErrors.complements = 'Selecione ao menos um complemento';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      setShowSuccessMessage(true);
      setTimeout(() => {
        navigate('/grupos-complementos');
      }, 1500);
    }
  };

  const handleAddComplement = (complementId: string) => {
    const complement = complements.find(c => c.id === complementId);
    if (!complement) return;

    const exists = selectedComplements.find(c => c.complementId === complementId);
    if (exists) return;

    setSelectedComplements([
      ...selectedComplements,
      { complementId, price: complement.basePrice }
    ]);
  };

  const handleRemoveComplement = (complementId: string) => {
    setSelectedComplements(selectedComplements.filter(c => c.complementId !== complementId));
  };

  const handleUpdatePrice = (complementId: string, newPrice: number) => {
    setSelectedComplements(
      selectedComplements.map(c =>
        c.complementId === complementId ? { ...c, price: newPrice } : c
      )
    );
  };

  const getComplement = (complementId: string) => {
    return complements.find(c => c.id === complementId);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar isCollapsed={isSidebarCollapsed} onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)} />
      
      <main className={`flex-1 ${isSidebarCollapsed ? 'ml-20' : 'ml-72'} p-8 transition-all duration-300`}>
        {/* Header */}
        <header className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/grupos-complementos')}
                className="w-9 h-9 flex items-center justify-center hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
              >
                <i className="ri-arrow-left-line text-xl text-gray-700"></i>
              </button>
              <h1 className="text-xl font-semibold text-gray-900">
                {isEditing ? 'Editar Grupo de Complementos' : 'Novo Grupo de Complementos'}
              </h1>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Informações Básicas</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nome do Grupo <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    placeholder="Ex: Turbine seu lanche, Escolha o tamanho..."
                    className={`w-full px-4 py-2.5 border ${errors.groupName ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm`}
                  />
                  {errors.groupName && (
                    <p className="text-red-500 text-xs mt-1">{errors.groupName}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    Este nome será exibido no cardápio para o cliente
                  </p>
                </div>
              </div>
            </div>

            {/* Quantity Rules */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Regras de Quantidade</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quantidade Mínima <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={minQuantity}
                    onChange={(e) => setMinQuantity(Number(e.target.value))}
                    className={`w-full px-4 py-2.5 border ${errors.minQuantity ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm`}
                  />
                  {errors.minQuantity && (
                    <p className="text-red-500 text-xs mt-1">{errors.minQuantity}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    0 = opcional, ≥1 = obrigatório
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quantidade Máxima <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={minQuantity}
                    value={maxQuantity}
                    onChange={(e) => setMaxQuantity(Number(e.target.value))}
                    className={`w-full px-4 py-2.5 border ${errors.maxQuantity ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm`}
                  />
                  {errors.maxQuantity && (
                    <p className="text-red-500 text-xs mt-1">{errors.maxQuantity}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    Limite de escolhas permitidas
                  </p>
                </div>
              </div>

              {/* Validation Info */}
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-start gap-2">
                  <i className="ri-information-line text-blue-600 text-lg mt-0.5"></i>
                  <div className="text-sm text-blue-800">
                    <p className="font-medium mb-1">Comportamento:</p>
                    {minQuantity === 0 && maxQuantity === 1 && (
                      <p>Cliente pode escolher 0 ou 1 complemento (opcional)</p>
                    )}
                    {minQuantity === 0 && maxQuantity > 1 && (
                      <p>Cliente pode escolher até {maxQuantity} complementos (opcional)</p>
                    )}
                    {minQuantity === 1 && maxQuantity === 1 && (
                      <p>Cliente deve escolher exatamente 1 complemento (obrigatório)</p>
                    )}
                    {minQuantity === maxQuantity && minQuantity > 1 && (
                      <p>Cliente deve escolher exatamente {minQuantity} complementos (obrigatório)</p>
                    )}
                    {minQuantity > 0 && maxQuantity > minQuantity && (
                      <p>Cliente deve escolher entre {minQuantity} e {maxQuantity} complementos (obrigatório)</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Complements */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  Complementos <span className="text-red-500">*</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setShowComplementModal(true)}
                  className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors whitespace-nowrap cursor-pointer text-sm"
                >
                  <i className="ri-add-line"></i>
                  Adicionar Complemento
                </button>
              </div>

              {errors.complements && (
                <p className="text-red-500 text-sm mb-4">{errors.complements}</p>
              )}

              {selectedComplements.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-lg">
                  <i className="ri-add-circle-line text-5xl text-gray-300 mb-3"></i>
                  <p className="text-gray-500">Nenhum complemento adicionado</p>
                  <p className="text-sm text-gray-400 mt-1">Clique no botão acima para adicionar</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedComplements.map((item) => {
                    const complement = getComplement(item.complementId);
                    if (!complement) return null;

                    return (
                      <div
                        key={item.complementId}
                        className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg"
                      >
                        <div className="relative w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                          <img
                            src={complement.image}
                            alt={complement.name}
                            className="w-full h-full object-cover object-top"
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-sm font-semibold text-gray-900">{complement.name}</h3>
                            {complement.status === 'inactive' && (
                              <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-medium rounded whitespace-nowrap">
                                Inativo
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 mb-2">{complement.description}</p>
                          <div className="flex items-center gap-3 text-xs text-gray-600">
                            <span className="flex items-center gap-1">
                              <i className="ri-price-tag-3-line"></i>
                              Base: R$ {complement.basePrice.toFixed(2)}
                            </span>
                            <span className="flex items-center gap-1">
                              <i className="ri-scales-line"></i>
                              {complement.unit}
                            </span>
                            {complement.volumeQuantity && (
                              <span className="flex items-center gap-1">
                                <i className="ri-dashboard-line"></i>
                                {complement.volumeQuantity}{complement.volumeUnit}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div>
                            <label className="block text-xs text-gray-600 mb-1">Preço no Grupo</label>
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm font-medium">R$</span>
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={item.price}
                                onChange={(e) => handleUpdatePrice(item.complementId, Number(e.target.value))}
                                className="w-32 pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
                                placeholder="0.00"
                              />
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveComplement(item.complementId)}
                            className="w-9 h-9 flex items-center justify-center bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors cursor-pointer"
                          >
                            <i className="ri-delete-bin-line"></i>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="mt-4 p-4 bg-amber-50 rounded-lg">
                <div className="flex items-start gap-2">
                  <i className="ri-lightbulb-line text-amber-600 text-lg mt-0.5"></i>
                  <div className="text-sm text-amber-800">
                    <p className="font-medium mb-1">Importante:</p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>O preço pode ser alterado apenas neste grupo</li>
                      <li>Complementos inativos não aparecem no cardápio</li>
                      <li>As informações (nome, descrição, foto) vêm do complemento pai</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate('/grupos-complementos')}
                className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors whitespace-nowrap cursor-pointer"
              >
                {isEditing ? 'Salvar Alterações' : 'Criar Grupo'}
              </button>
            </div>
          </form>

          {/* Success Message */}
          {showSuccessMessage && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-sm mx-4 animate-fade-in">
                <div className="w-12 h-12 flex items-center justify-center bg-emerald-100 rounded-full mx-auto mb-4">
                  <i className="ri-check-line text-2xl text-emerald-600"></i>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 text-center mb-2">
                  {isEditing ? 'Grupo atualizado!' : 'Grupo criado!'}
                </h3>
                <p className="text-sm text-gray-600 text-center">
                  As alterações foram salvas com sucesso
                </p>
              </div>
            </div>
          )}

          {/* Complement Selection Modal */}
          {showComplementModal && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg max-w-4xl w-full max-h-[85vh] overflow-hidden flex flex-col">
                <div className="p-6 border-b border-gray-200 flex-shrink-0">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900">Selecionar Complementos</h3>
                    <button
                      onClick={() => setShowComplementModal(false)}
                      className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                    >
                      <i className="ri-close-line text-xl text-gray-500"></i>
                    </button>
                  </div>
                </div>

                <div className="p-6 overflow-y-auto flex-1">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {complements.map((complement) => {
                      const isSelected = selectedComplements.some(c => c.complementId === complement.id);
                      
                      return (
                        <div
                          key={complement.id}
                          onClick={() => !isSelected && handleAddComplement(complement.id)}
                          className={`p-4 border-2 rounded-lg transition-all ${
                            isSelected
                              ? 'border-emerald-500 bg-emerald-50 cursor-not-allowed'
                              : 'border-gray-200 hover:border-emerald-300 cursor-pointer'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="relative w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                              <img
                                src={complement.image}
                                alt={complement.name}
                                className="w-full h-full object-cover object-top"
                              />
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="text-sm font-semibold text-gray-900">{complement.name}</h4>
                                {complement.status === 'inactive' && (
                                  <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-medium rounded whitespace-nowrap">
                                    Inativo
                                  </span>
                                )}
                                {isSelected && (
                                  <i className="ri-check-line text-emerald-600"></i>
                                )}
                              </div>
                              <p className="text-xs text-gray-500 mb-2 line-clamp-2">{complement.description}</p>
                              <div className="flex items-center gap-2 text-xs text-gray-600">
                                <span className="font-medium text-emerald-600">
                                  R$ {complement.basePrice.toFixed(2)}
                                </span>
                                <span>•</span>
                                <span>{complement.unit}</span>
                                {complement.volumeQuantity && (
                                  <>
                                    <span>•</span>
                                    <span>{complement.volumeQuantity}{complement.volumeUnit}</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="p-6 border-t border-gray-200 flex-shrink-0">
                  <button
                    onClick={() => setShowComplementModal(false)}
                    className="w-full py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Concluir Seleção
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </main>
    </div>
  );
}
