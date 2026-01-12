import { useState } from 'react';
import Sidebar from '../../../components/feature/Sidebar';
import { useNavigate } from 'react-router-dom';

interface PrintSector {
  id: string;
  name: string;
  outputType: 'print' | 'panel';
  printer?: string;
  status: 'active' | 'inactive';
}

export default function ConfiguracaoImpressoraPage() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [sectorToDelete, setSectorToDelete] = useState<PrintSector | null>(null);
  const navigate = useNavigate();

  const [sectors, setSectors] = useState<PrintSector[]>([
    {
      id: '1',
      name: 'Cozinha',
      outputType: 'print',
      printer: 'Epson TM-T20',
      status: 'active'
    },
    {
      id: '2',
      name: 'Bar',
      outputType: 'print',
      printer: 'Bematech MP-4200',
      status: 'active'
    },
    {
      id: '3',
      name: 'Chapa',
      outputType: 'panel',
      status: 'active'
    },
    {
      id: '4',
      name: 'Pizzaria',
      outputType: 'print',
      printer: 'Epson TM-T20',
      status: 'inactive'
    }
  ]);

  const handleToggleStatus = (id: string) => {
    setSectors(sectors.map(sector => 
      sector.id === id 
        ? { ...sector, status: sector.status === 'active' ? 'inactive' : 'active' }
        : sector
    ));
  };

  const handleDeleteClick = (sector: PrintSector) => {
    setSectorToDelete(sector);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = () => {
    if (sectorToDelete) {
      setSectors(sectors.filter(s => s.id !== sectorToDelete.id));
      setShowDeleteModal(false);
      setSectorToDelete(null);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar isCollapsed={isCollapsed} onToggle={() => setIsCollapsed(!isCollapsed)} />
      
      <main className={`flex-1 overflow-y-auto transition-all duration-300 ${isCollapsed ? 'ml-20' : 'ml-64'}`}>
        {/* Header */}
        <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="px-8 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => navigate('/configuracoes')}
                  className="w-9 h-9 flex items-center justify-center text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                >
                  <i className="ri-arrow-left-line text-xl"></i>
                </button>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Configuração de Impressão</h1>
                  <p className="text-sm text-gray-500 mt-1">Gerencie setores de produção e impressoras</p>
                </div>
              </div>
              
              <button
                onClick={() => navigate('/configuracoes/impressora/novo')}
                className="px-5 py-2.5 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors whitespace-nowrap cursor-pointer"
              >
                <i className="ri-add-line mr-2"></i>
                Novo Setor
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          {/* Info Banner */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <i className="ri-information-line text-emerald-600 text-xl flex-shrink-0 mt-0.5"></i>
              <div>
                <h3 className="text-sm font-semibold text-emerald-900 mb-1">Como funciona?</h3>
                <p className="text-sm text-emerald-700">
                  Configure setores de produção e defina se os pedidos serão impressos automaticamente ou exibidos apenas no painel de pedidos. Cada setor pode ter sua própria impressora.
                </p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <div className="bg-white border border-gray-200 rounded-lg p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center">
                  <i className="ri-printer-line text-emerald-600 text-xl"></i>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total de Setores</p>
                  <p className="text-xl font-bold text-gray-900">{sectors.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                  <i className="ri-check-line text-blue-600 text-xl"></i>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Setores Ativos</p>
                  <p className="text-xl font-bold text-gray-900">
                    {sectors.filter(s => s.status === 'active').length}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center">
                  <i className="ri-printer-fill text-orange-600 text-xl"></i>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Com Impressão</p>
                  <p className="text-xl font-bold text-gray-900">
                    {sectors.filter(s => s.outputType === 'print').length}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-teal-50 rounded-lg flex items-center justify-center">
                  <i className="ri-dashboard-line text-teal-600 text-xl"></i>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Apenas Painel</p>
                  <p className="text-xl font-bold text-gray-900">
                    {sectors.filter(s => s.outputType === 'panel').length}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Sectors List */}
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Setor
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Tipo de Saída
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Impressora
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
                  {sectors.map((sector) => (
                    <tr key={sector.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                            sector.outputType === 'print' ? 'bg-emerald-50' : 'bg-teal-50'
                          }`}>
                            <i className={`${
                              sector.outputType === 'print' ? 'ri-printer-line text-emerald-600' : 'ri-dashboard-line text-teal-600'
                            } text-xl`}></i>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{sector.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                          sector.outputType === 'print'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-teal-50 text-teal-700'
                        }`}>
                          <i className={`${
                            sector.outputType === 'print' ? 'ri-printer-line' : 'ri-dashboard-line'
                          } mr-1.5`}></i>
                          {sector.outputType === 'print' ? 'Impressão' : 'Painel de Pedidos'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {sector.printer ? (
                          <div className="flex items-center gap-2">
                            <i className="ri-printer-fill text-gray-400 text-sm"></i>
                            <span className="text-sm text-gray-700">{sector.printer}</span>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400 italic">Não imprime</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleToggleStatus(sector.id)}
                          className="cursor-pointer"
                        >
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                            sector.status === 'active'
                              ? 'bg-green-50 text-green-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                              sector.status === 'active' ? 'bg-green-500' : 'bg-gray-400'
                            }`}></span>
                            {sector.status === 'active' ? 'Ativo' : 'Inativo'}
                          </span>
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => navigate(`/configuracoes/impressora/${sector.id}`)}
                            className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                            title="Editar"
                          >
                            <i className="ri-edit-line text-lg"></i>
                          </button>
                          <button
                            onClick={() => handleDeleteClick(sector)}
                            className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Excluir"
                          >
                            <i className="ri-delete-bin-line text-lg"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && sectorToDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-red-50 rounded-lg flex items-center justify-center">
                <i className="ri-alert-line text-red-600 text-2xl"></i>
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">Excluir Setor</h3>
                <p className="text-sm text-gray-500">Esta ação não pode ser desfeita</p>
              </div>
            </div>
            
            <p className="text-sm text-gray-700 mb-6">
              Tem certeza que deseja excluir o setor <strong>{sectorToDelete.name}</strong>?
            </p>
            
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmDelete}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
