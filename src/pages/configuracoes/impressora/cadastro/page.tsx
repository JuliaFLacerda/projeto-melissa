import { useState, useEffect } from 'react';
import Sidebar from '../../../../components/feature/Sidebar';
import { useNavigate, useParams } from 'react-router-dom';

interface PrinterOption {
  id: string;
  name: string;
  driver: string;
}

export default function CadastroSetorImpressaoPage() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = !!id;

  const [formData, setFormData] = useState({
    name: '',
    outputType: '' as 'print' | 'panel' | '',
    printer: '',
    status: 'active' as 'active' | 'inactive'
  });

  const [errors, setErrors] = useState({
    name: '',
    outputType: '',
    printer: ''
  });

  // Mock de impressoras disponíveis
  const availablePrinters: PrinterOption[] = [
    { id: '1', name: 'Epson TM-T20', driver: 'Epson TM-T20 Driver v5.2' },
    { id: '2', name: 'Bematech MP-4200', driver: 'Bematech MP-4200 Driver v3.1' },
    { id: '3', name: 'Elgin i9', driver: 'Elgin i9 Driver v2.5' },
    { id: '4', name: 'Daruma DR-800', driver: 'Daruma DR-800 Driver v4.0' }
  ];

  useEffect(() => {
    if (isEditing) {
      // Simular carregamento de dados do setor
      setFormData({
        name: 'Cozinha',
        outputType: 'print',
        printer: '1',
        status: 'active'
      });
    }
  }, [isEditing]);

  const validateForm = () => {
    const newErrors = {
      name: '',
      outputType: '',
      printer: ''
    };

    if (!formData.name.trim()) {
      newErrors.name = 'Nome do setor é obrigatório';
    }

    if (!formData.outputType) {
      newErrors.outputType = 'Selecione o tipo de saída';
    }

    if (formData.outputType === 'print' && !formData.printer) {
      newErrors.printer = 'Selecione uma impressora';
    }

    setErrors(newErrors);
    return !Object.values(newErrors).some(error => error !== '');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      setShowSuccessModal(true);
      setTimeout(() => {
        navigate('/configuracoes/impressora');
      }, 1500);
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
                  onClick={() => navigate('/configuracoes/impressora')}
                  className="w-9 h-9 flex items-center justify-center text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                >
                  <i className="ri-arrow-left-line text-xl"></i>
                </button>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    {isEditing ? 'Editar Setor' : 'Novo Setor de Impressão'}
                  </h1>
                  <p className="text-sm text-gray-500 mt-1">
                    {isEditing ? 'Atualize as informações do setor' : 'Configure um novo setor de produção'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          <div className="max-w-3xl mx-auto">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Card Principal */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-6">Informações do Setor</h2>
                
                <div className="space-y-5">
                  {/* Nome do Setor */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nome do Setor <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Ex: Cozinha, Bar, Chapa, Pizzaria"
                      className={`w-full px-4 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                        errors.name
                          ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                          : 'border-gray-300 focus:ring-emerald-500 focus:border-emerald-500'
                      }`}
                    />
                    {errors.name && (
                      <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
                        <i className="ri-error-warning-line"></i>
                        {errors.name}
                      </p>
                    )}
                  </div>

                  {/* Tipo de Saída */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tipo de Saída do Pedido <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, outputType: 'print', printer: '' })}
                        className={`p-4 border-2 rounded-lg text-left transition-all cursor-pointer ${
                          formData.outputType === 'print'
                            ? 'border-emerald-500 bg-emerald-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                            formData.outputType === 'print' ? 'bg-emerald-100' : 'bg-gray-100'
                          }`}>
                            <i className={`ri-printer-line text-xl ${
                              formData.outputType === 'print' ? 'text-emerald-600' : 'text-gray-600'
                            }`}></i>
                          </div>
                          <div>
                            <p className={`text-sm font-semibold mb-1 ${
                              formData.outputType === 'print' ? 'text-emerald-900' : 'text-gray-900'
                            }`}>
                              Impressão
                            </p>
                            <p className="text-xs text-gray-600">
                              Pedidos serão impressos automaticamente
                            </p>
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, outputType: 'panel', printer: '' })}
                        className={`p-4 border-2 rounded-lg text-left transition-all cursor-pointer ${
                          formData.outputType === 'panel'
                            ? 'border-teal-500 bg-teal-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                            formData.outputType === 'panel' ? 'bg-teal-100' : 'bg-gray-100'
                          }`}>
                            <i className={`ri-dashboard-line text-xl ${
                              formData.outputType === 'panel' ? 'text-teal-600' : 'text-gray-600'
                            }`}></i>
                          </div>
                          <div>
                            <p className={`text-sm font-semibold mb-1 ${
                              formData.outputType === 'panel' ? 'text-teal-900' : 'text-gray-900'
                            }`}>
                              Painel de Pedidos
                            </p>
                            <p className="text-xs text-gray-600">
                              Pedidos aparecem apenas no painel
                            </p>
                          </div>
                        </div>
                      </button>
                    </div>
                    {errors.outputType && (
                      <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
                        <i className="ri-error-warning-line"></i>
                        {errors.outputType}
                      </p>
                    )}
                  </div>

                  {/* Configuração de Impressão */}
                  {formData.outputType === 'print' && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-5">
                      <div className="flex items-start gap-3 mb-4">
                        <i className="ri-printer-line text-emerald-600 text-xl flex-shrink-0 mt-0.5"></i>
                        <div>
                          <h3 className="text-sm font-semibold text-emerald-900 mb-1">Configuração de Impressão</h3>
                          <p className="text-xs text-emerald-700">
                            Selecione a impressora que será utilizada para este setor
                          </p>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Impressora <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={formData.printer}
                          onChange={(e) => setFormData({ ...formData, printer: e.target.value })}
                          className={`w-full px-4 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 transition-colors bg-white ${
                            errors.printer
                              ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                              : 'border-gray-300 focus:ring-emerald-500 focus:border-emerald-500'
                          }`}
                        >
                          <option value="">Selecione uma impressora</option>
                          {availablePrinters.map((printer) => (
                            <option key={printer.id} value={printer.id}>
                              {printer.name} - {printer.driver}
                            </option>
                          ))}
                        </select>
                        {errors.printer && (
                          <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
                            <i className="ri-error-warning-line"></i>
                            {errors.printer}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Info Painel */}
                  {formData.outputType === 'panel' && (
                    <div className="bg-teal-50 border border-teal-200 rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        <i className="ri-information-line text-teal-600 text-xl flex-shrink-0 mt-0.5"></i>
                        <div>
                          <h3 className="text-sm font-semibold text-teal-900 mb-1">Painel de Pedidos</h3>
                          <p className="text-xs text-teal-700">
                            Os pedidos deste setor não serão impressos. Eles aparecerão apenas no painel de pedidos, organizados por horário de envio.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Status */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Status
                    </label>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, status: 'active' })}
                        className={`flex-1 px-4 py-3 border-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                          formData.status === 'active'
                            ? 'border-green-500 bg-green-50 text-green-700'
                            : 'border-gray-200 text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        <i className="ri-check-line mr-2"></i>
                        Ativo
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, status: 'inactive' })}
                        className={`flex-1 px-4 py-3 border-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                          formData.status === 'inactive'
                            ? 'border-gray-500 bg-gray-50 text-gray-700'
                            : 'border-gray-200 text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        <i className="ri-close-line mr-2"></i>
                        Inativo
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/configuracoes/impressora')}
                  className="flex-1 px-4 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <i className="ri-save-line mr-2"></i>
                  {isEditing ? 'Salvar Alterações' : 'Criar Setor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-sm w-full p-6 text-center">
            <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-check-line text-green-600 text-3xl"></i>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">
              {isEditing ? 'Setor Atualizado!' : 'Setor Criado!'}
            </h3>
            <p className="text-sm text-gray-600">
              {isEditing ? 'As alterações foram salvas com sucesso.' : 'O setor foi criado com sucesso.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
