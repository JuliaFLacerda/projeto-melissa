import { useState } from 'react';
import Sidebar from '../../../components/feature/Sidebar';
import { useNavigate } from 'react-router-dom';

interface HorarioAtendimento {
  dia: string;
  ativo: boolean;
  horaInicio: string;
  horaFim: string;
}

interface Bairro {
  id: string;
  nome: string;
  taxaEntrega: number;
  tempoEntrega: number;
}

export default function ConfiguracaoDeliveryPage() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const navigate = useNavigate();

  // Estados principais
  const [deliveryAtivo, setDeliveryAtivo] = useState(true);
  const [pedidoMinimo, setPedidoMinimo] = useState('20.00');
  const [pagamentoNaEntrega, setPagamentoNaEntrega] = useState(true);
  const [permitirRetirada, setPermitirRetirada] = useState(true);
  const [observacoes, setObservacoes] = useState('Pedidos sujeitos à disponibilidade de entregador');
  const [horarioEspecifico, setHorarioEspecifico] = useState(false);
  const [showCopySuccess, setShowCopySuccess] = useState(false);

  // Estados para bairros
  const [bairros, setBairros] = useState<Bairro[]>([
    { id: '1', nome: 'Centro', taxaEntrega: 5.00, tempoEntrega: 30 },
    { id: '2', nome: 'Bela Vista', taxaEntrega: 8.00, tempoEntrega: 40 },
    { id: '3', nome: 'Consolação', taxaEntrega: 6.00, tempoEntrega: 35 },
    { id: '4', nome: 'Jardins', taxaEntrega: 7.00, tempoEntrega: 35 },
    { id: '5', nome: 'Pinheiros', taxaEntrega: 9.00, tempoEntrega: 45 }
  ]);
  const [showBairroModal, setShowBairroModal] = useState(false);
  const [editingBairro, setEditingBairro] = useState<Bairro | null>(null);
  const [nomeBairro, setNomeBairro] = useState('');
  const [taxaBairro, setTaxaBairro] = useState('0.00');
  const [tempoBairro, setTempoBairro] = useState('30');

  // Formas de pagamento
  const [formasPagamento, setFormasPagamento] = useState([
    { id: '1', nome: 'Dinheiro', selecionado: true },
    { id: '2', nome: 'Cartão de Crédito', selecionado: true },
    { id: '3', nome: 'Cartão de Débito', selecionado: true },
    { id: '4', nome: 'Pix', selecionado: true },
    { id: '5', nome: 'Vale Refeição', selecionado: false }
  ]);

  // Horários de atendimento
  const [horarios, setHorarios] = useState<HorarioAtendimento[]>([
    { dia: 'Segunda-feira', ativo: true, horaInicio: '18:00', horaFim: '23:00' },
    { dia: 'Terça-feira', ativo: true, horaInicio: '18:00', horaFim: '23:00' },
    { dia: 'Quarta-feira', ativo: true, horaInicio: '18:00', horaFim: '23:00' },
    { dia: 'Quinta-feira', ativo: true, horaInicio: '18:00', horaFim: '23:00' },
    { dia: 'Sexta-feira', ativo: true, horaInicio: '18:00', horaFim: '23:30' },
    { dia: 'Sábado', ativo: true, horaInicio: '18:00', horaFim: '23:30' },
    { dia: 'Domingo', ativo: true, horaInicio: '18:00', horaFim: '22:30' }
  ]);

  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const deliveryLink = `https://delivery.seurestaurante.com.br/${Math.random().toString(36).substring(2, 10)}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(deliveryLink);
    setShowCopySuccess(true);
    setTimeout(() => {
      setShowCopySuccess(false);
    }, 2000);
  };

  const handleToggleFormaPagamento = (id: string) => {
    setFormasPagamento(formasPagamento.map(forma =>
      forma.id === id ? { ...forma, selecionado: !forma.selecionado } : forma
    ));
  };

  const handleToggleHorario = (index: number) => {
    const novosHorarios = [...horarios];
    novosHorarios[index].ativo = !novosHorarios[index].ativo;
    setHorarios(novosHorarios);
  };

  const handleHorarioChange = (index: number, field: 'horaInicio' | 'horaFim', value: string) => {
    const novosHorarios = [...horarios];
    novosHorarios[index][field] = value;
    setHorarios(novosHorarios);
  };

  const handleOpenBairroModal = (bairro?: Bairro) => {
    if (bairro) {
      setEditingBairro(bairro);
      setNomeBairro(bairro.nome);
      setTaxaBairro(bairro.taxaEntrega.toFixed(2));
      setTempoBairro(bairro.tempoEntrega.toString());
    } else {
      setEditingBairro(null);
      setNomeBairro('');
      setTaxaBairro('0.00');
      setTempoBairro('30');
    }
    setShowBairroModal(true);
  };

  const handleSaveBairro = () => {
    if (!nomeBairro.trim()) {
      alert('Digite o nome do bairro');
      return;
    }

    const taxa = parseFloat(taxaBairro) || 0;
    const tempo = parseInt(tempoBairro) || 30;

    if (editingBairro) {
      setBairros(bairros.map(b =>
        b.id === editingBairro.id
          ? { ...b, nome: nomeBairro, taxaEntrega: taxa, tempoEntrega: tempo }
          : b
      ));
    } else {
      const novoBairro: Bairro = {
        id: Date.now().toString(),
        nome: nomeBairro,
        taxaEntrega: taxa,
        tempoEntrega: tempo
      };
      setBairros([...bairros, novoBairro]);
    }

    setShowBairroModal(false);
    setNomeBairro('');
    setTaxaBairro('0.00');
    setTempoBairro('30');
    setEditingBairro(null);
  };

  const handleDeleteBairro = (id: string) => {
    if (confirm('Deseja remover este bairro?')) {
      setBairros(bairros.filter(b => b.id !== id));
    }
  };

  const handleSalvar = () => {
    setShowSuccessModal(true);
    setTimeout(() => {
      setShowSuccessModal(false);
    }, 2000);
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
                  <h1 className="text-2xl font-bold text-gray-900">Configuração de Delivery</h1>
                  <p className="text-sm text-gray-500 mt-1">Defina taxas, áreas de cobertura e regras de entrega</p>
                </div>
              </div>
              
              <button
                onClick={handleSalvar}
                className="px-5 py-2.5 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors whitespace-nowrap cursor-pointer"
              >
                <i className="ri-save-line mr-2"></i>
                Salvar Configurações
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 max-w-6xl">
          {/* Status do Delivery */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                  deliveryAtivo ? 'bg-emerald-50' : 'bg-gray-100'
                }`}>
                  <i className={`ri-e-bike-2-line text-2xl ${
                    deliveryAtivo ? 'text-emerald-600' : 'text-gray-400'
                  }`}></i>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-gray-900">Status do Delivery</h3>
                  <p className="text-sm text-gray-500">
                    {deliveryAtivo ? 'Delivery está ativo e disponível para pedidos' : 'Delivery está desativado'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setDeliveryAtivo(!deliveryAtivo)}
                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors cursor-pointer ${
                  deliveryAtivo ? 'bg-emerald-600' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                    deliveryAtivo ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Link do Delivery */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                <i className="ri-link text-blue-600 text-xl"></i>
              </div>
              <div>
                <h3 className="text-base font-semibold text-gray-900">Link do Delivery</h3>
                <p className="text-sm text-gray-500">Compartilhe este link com seus clientes para fazer pedidos</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 flex items-center gap-3">
                <i className="ri-global-line text-gray-400 text-lg"></i>
                <input
                  type="text"
                  value={deliveryLink}
                  readOnly
                  className="flex-1 bg-transparent text-sm text-gray-700 outline-none"
                />
              </div>
              <button
                onClick={handleCopyLink}
                className="px-5 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium whitespace-nowrap cursor-pointer flex items-center gap-2"
              >
                <i className={`${showCopySuccess ? 'ri-check-line' : 'ri-file-copy-line'} text-lg`}></i>
                <span>{showCopySuccess ? 'Copiado!' : 'Copiar Link'}</span>
              </button>
            </div>

            <div className="mt-4 flex items-start gap-2 bg-blue-50 border border-blue-100 rounded-lg p-3">
              <i className="ri-information-line text-blue-600 text-lg mt-0.5"></i>
              <p className="text-xs text-blue-900">
                Este é o link único do seu delivery. Compartilhe nas redes sociais, WhatsApp ou onde preferir para que seus clientes possam fazer pedidos diretamente.
              </p>
            </div>
          </div>

          {/* Área de Entrega - Bairros */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                  <i className="ri-map-pin-range-line text-blue-600 text-xl"></i>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-gray-900">Área de Entrega</h3>
                  <p className="text-sm text-gray-500">Configure bairros, taxas e tempo de entrega</p>
                </div>
              </div>
              <button
                onClick={() => handleOpenBairroModal()}
                className="px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap cursor-pointer"
              >
                <i className="ri-add-line mr-2"></i>
                Adicionar Bairro
              </button>
            </div>

            {bairros.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-lg">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="ri-map-pin-line text-3xl text-gray-400"></i>
                </div>
                <h4 className="text-base font-semibold text-gray-900 mb-2">Nenhum bairro cadastrado</h4>
                <p className="text-sm text-gray-500 mb-4">Adicione bairros para definir áreas de entrega</p>
                <button
                  onClick={() => handleOpenBairroModal()}
                  className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                >
                  Adicionar primeiro bairro
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {bairros.map((bairro) => (
                  <div
                    key={bairro.id}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                        <i className="ri-map-pin-2-fill text-blue-600 text-lg"></i>
                      </div>
                      <div className="flex-1">
                        <h4 className="text-sm font-semibold text-gray-900 mb-1">{bairro.nome}</h4>
                        <div className="flex items-center gap-4 text-xs text-gray-600">
                          <div className="flex items-center gap-1.5">
                            <i className="ri-money-dollar-circle-line text-emerald-600"></i>
                            <span>Taxa: R$ {bairro.taxaEntrega.toFixed(2)}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <i className="ri-time-line text-orange-600"></i>
                            <span>Tempo: {bairro.tempoEntrega} min</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenBairroModal(bairro)}
                        className="w-9 h-9 flex items-center justify-center text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <i className="ri-edit-line text-lg"></i>
                      </button>
                      <button
                        onClick={() => handleDeleteBairro(bairro.id)}
                        className="w-9 h-9 flex items-center justify-center text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <i className="ri-delete-bin-line text-lg"></i>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pedido Mínimo */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center">
                <i className="ri-shopping-bag-line text-orange-600 text-xl"></i>
              </div>
              <div>
                <h3 className="text-base font-semibold text-gray-900">Pedido Mínimo</h3>
                <p className="text-sm text-gray-500">Valor mínimo para aceitar pedidos</p>
              </div>
            </div>

            <div className="max-w-md">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Valor Mínimo do Pedido (R$)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-gray-500">R$</span>
                <input
                  type="number"
                  value={pedidoMinimo}
                  onChange={(e) => setPedidoMinimo(e.target.value)}
                  min="0"
                  step="1.00"
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="0.00"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1.5">Cliente só poderá finalizar se atingir este valor</p>
            </div>
          </div>

          {/* Formas de Pagamento */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center">
                <i className="ri-bank-card-line text-orange-600 text-xl"></i>
              </div>
              <div>
                <h3 className="text-base font-semibold text-gray-900">Formas de Pagamento</h3>
                <p className="text-sm text-gray-500">Selecione as formas de pagamento aceitas no delivery</p>
              </div>
            </div>

            <div className="space-y-3">
              {formasPagamento.map((forma) => (
                <div
                  key={forma.id}
                  onClick={() => handleToggleFormaPagamento(forma.id)}
                  className={`flex items-center justify-between p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    forma.selecionado
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      forma.selecionado ? 'bg-emerald-100' : 'bg-gray-100'
                    }`}>
                      <i className={`${
                        forma.nome === 'Dinheiro' ? 'ri-money-dollar-circle-line' :
                        forma.nome === 'Pix' ? 'ri-qr-code-line' :
                        'ri-bank-card-line'
                      } text-xl ${forma.selecionado ? 'text-emerald-600' : 'text-gray-400'}`}></i>
                    </div>
                    <span className={`font-medium ${forma.selecionado ? 'text-emerald-900' : 'text-gray-700'}`}>
                      {forma.nome}
                    </span>
                  </div>
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                    forma.selecionado
                      ? 'border-emerald-600 bg-emerald-600'
                      : 'border-gray-300 bg-white'
                  }`}>
                    {forma.selecionado && (
                      <i className="ri-check-line text-white text-sm"></i>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Horário de Atendimento */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
                <i className="ri-time-line text-purple-600 text-xl"></i>
              </div>
              <div>
                <h3 className="text-base font-semibold text-gray-900">Horário de Atendimento</h3>
                <p className="text-sm text-gray-500">Configure os horários de funcionamento do delivery</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg mb-5">
              <div className="flex items-center gap-3">
                <i className="ri-calendar-check-line text-gray-600 text-xl"></i>
                <div>
                  <p className="text-sm font-medium text-gray-900">Usar Horário Específico</p>
                  <p className="text-xs text-gray-500">Definir horários diferentes do restaurante</p>
                </div>
              </div>
              <button
                onClick={() => setHorarioEspecifico(!horarioEspecifico)}
                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors cursor-pointer ${
                  horarioEspecifico ? 'bg-emerald-600' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                    horarioEspecifico ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {horarioEspecifico && (
              <div className="space-y-3">
                {horarios.map((horario, index) => (
                  <div
                    key={index}
                    className={`p-4 border rounded-lg transition-colors ${
                      horario.ativo ? 'border-gray-200 bg-white' : 'border-gray-200 bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleToggleHorario(index)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                            horario.ativo ? 'bg-emerald-600' : 'bg-gray-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              horario.ativo ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                        <span className={`text-sm font-medium ${
                          horario.ativo ? 'text-gray-900' : 'text-gray-400'
                        }`}>
                          {horario.dia}
                        </span>
                      </div>
                    </div>

                    {horario.ativo && (
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1.5">
                            Abertura
                          </label>
                          <input
                            type="time"
                            value={horario.horaInicio}
                            onChange={(e) => handleHorarioChange(index, 'horaInicio', e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1.5">
                            Fechamento
                          </label>
                          <input
                            type="time"
                            value={horario.horaFim}
                            onChange={(e) => handleHorarioChange(index, 'horaFim', e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Configurações Gerais */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                <i className="ri-settings-3-line text-gray-600 text-xl"></i>
              </div>
              <div>
                <h3 className="text-base font-semibold text-gray-900">Configurações Gerais</h3>
                <p className="text-sm text-gray-500">Opções adicionais do delivery</p>
              </div>
            </div>

            <div className="space-y-5">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <i className="ri-store-2-line text-gray-600 text-xl"></i>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Permitir Retirada no Local</p>
                    <p className="text-xs text-gray-500">Cliente pode escolher retirar o pedido</p>
                  </div>
                </div>
                <button
                  onClick={() => setPermitirRetirada(!permitirRetirada)}
                  className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors cursor-pointer ${
                    permitirRetirada ? 'bg-emerald-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                      permitirRetirada ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Observações para o Cliente
                </label>
                <textarea
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  rows={3}
                  maxLength={500}
                  className="w-full px-4 py-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none"
                  placeholder="Ex: Pedidos sujeitos à disponibilidade de entregador"
                />
                <p className="text-xs text-gray-500 mt-1.5">
                  {observacoes.length}/500 caracteres
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Modal de Bairro */}
      {showBairroModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-gray-900">
                {editingBairro ? 'Editar Bairro' : 'Adicionar Bairro'}
              </h3>
              <button
                onClick={() => setShowBairroModal(false)}
                className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome do Bairro
                </label>
                <input
                  type="text"
                  value={nomeBairro}
                  onChange={(e) => setNomeBairro(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Ex: Centro"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Taxa de Entrega (R$)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-gray-500">R$</span>
                  <input
                    type="number"
                    value={taxaBairro}
                    onChange={(e) => setTaxaBairro(e.target.value)}
                    min="0"
                    step="0.50"
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tempo de Entrega (minutos)
                </label>
                <input
                  type="number"
                  value={tempoBairro}
                  onChange={(e) => setTempoBairro(e.target.value)}
                  min="0"
                  step="5"
                  className="w-full px-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="30"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowBairroModal(false)}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors whitespace-nowrap cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveBairro}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap cursor-pointer"
              >
                {editingBairro ? 'Salvar' : 'Adicionar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mb-4">
                <i className="ri-check-line text-emerald-600 text-3xl"></i>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Configurações Salvas!</h3>
              <p className="text-sm text-gray-600">
                As configurações de delivery foram atualizadas com sucesso.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
