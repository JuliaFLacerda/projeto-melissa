import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/feature/Sidebar';
import { getCurrentUser } from '../../utils/auth';

interface CaixaRecord {
  id: string;
  dataAbertura: Date;
  dataFechamento?: Date;
  usuarioAbertura: string;
  usuarioFechamento?: string;
  status: 'Aberto' | 'Fechado';
  valorTotal?: number;
  resumo?: {
    totalMesas: number;
    totalBalcao: number;
    totalDelivery: number;
    formasPagamento: {
      dinheiro: number;
      pix: number;
      debito: number;
      credito: number;
    };
    bandeiras: {
      visa: { debito: number; credito: number };
      mastercard: { debito: number; credito: number };
      elo: { debito: number; credito: number };
      amex: { debito: number; credito: number };
    };
    taxaServico: number;
    taxaEntrega: number;
    descontos: number;
  };
}

// Dados fake para visualização
const mockCaixas: CaixaRecord[] = [
  {
    id: '1735689600000',
    dataAbertura: new Date('2025-01-01T08:00:00'),
    dataFechamento: new Date('2025-01-01T23:30:00'),
    usuarioAbertura: 'João Silva',
    usuarioFechamento: 'João Silva',
    status: 'Fechado',
    valorTotal: 3450.50,
    resumo: {
      totalMesas: 2150.00,
      totalBalcao: 850.50,
      totalDelivery: 450.00,
      formasPagamento: {
        dinheiro: 850.00,
        pix: 1200.50,
        debito: 650.00,
        credito: 750.00
      },
      bandeiras: {
        visa: { debito: 350.00, credito: 450.00 },
        mastercard: { debito: 200.00, credito: 200.00 },
        elo: { debito: 100.00, credito: 100.00 },
        amex: { debito: 0, credito: 0 }
      },
      taxaServico: 215.00,
      taxaEntrega: 45.00,
      descontos: 120.00
    }
  },
  {
    id: '1735776000000',
    dataAbertura: new Date('2025-01-02T08:00:00'),
    dataFechamento: new Date('2025-01-02T22:45:00'),
    usuarioAbertura: 'Maria Santos',
    usuarioFechamento: 'Maria Santos',
    status: 'Fechado',
    valorTotal: 2890.75,
    resumo: {
      totalMesas: 1650.00,
      totalBalcao: 740.75,
      totalDelivery: 500.00,
      formasPagamento: {
        dinheiro: 650.00,
        pix: 1100.75,
        debito: 540.00,
        credito: 600.00
      },
      bandeiras: {
        visa: { debito: 300.00, credito: 350.00 },
        mastercard: { debito: 150.00, credito: 150.00 },
        elo: { debito: 90.00, credito: 100.00 },
        amex: { debito: 0, credito: 0 }
      },
      taxaServico: 165.00,
      taxaEntrega: 50.00,
      descontos: 85.00
    }
  },
  {
    id: '1735862400000',
    dataAbertura: new Date('2025-01-03T08:00:00'),
    dataFechamento: new Date('2025-01-03T23:15:00'),
    usuarioAbertura: 'Carlos Mendes',
    usuarioFechamento: 'Carlos Mendes',
    status: 'Fechado',
    valorTotal: 4125.30,
    resumo: {
      totalMesas: 2850.00,
      totalBalcao: 925.30,
      totalDelivery: 350.00,
      formasPagamento: {
        dinheiro: 950.00,
        pix: 1450.30,
        debito: 825.00,
        credito: 900.00
      },
      bandeiras: {
        visa: { debito: 450.00, credito: 500.00 },
        mastercard: { debito: 250.00, credito: 250.00 },
        elo: { debito: 125.00, credito: 150.00 },
        amex: { debito: 0, credito: 0 }
      },
      taxaServico: 285.00,
      taxaEntrega: 35.00,
      descontos: 150.00
    }
  },
  {
    id: '1735948800000',
    dataAbertura: new Date('2025-01-04T08:00:00'),
    status: 'Aberto',
    usuarioAbertura: 'Ana Paula',
    valorTotal: 1250.00,
    resumo: {
      totalMesas: 850.00,
      totalBalcao: 250.00,
      totalDelivery: 150.00,
      formasPagamento: {
        dinheiro: 300.00,
        pix: 550.00,
        debito: 200.00,
        credito: 200.00
      },
      bandeiras: {
        visa: { debito: 100.00, credito: 100.00 },
        mastercard: { debito: 50.00, credito: 50.00 },
        elo: { debito: 50.00, credito: 50.00 },
        amex: { debito: 0, credito: 0 }
      },
      taxaServico: 85.00,
      taxaEntrega: 15.00,
      descontos: 30.00
    }
  }
];

export default function CaixaPage() {
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [caixas, setCaixas] = useState<CaixaRecord[]>([]);
  const [showAbrirCaixa, setShowAbrirCaixa] = useState(false);
  const [showDetalhes, setShowDetalhes] = useState(false);
  const [caixaSelecionado, setCaixaSelecionado] = useState<CaixaRecord | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const currentUser = getCurrentUser();

  // Carregar caixas do localStorage ou usar dados fake
  useEffect(() => {
    const savedCaixas = localStorage.getItem('restaurant_caixas');
    if (savedCaixas) {
      const parsed = JSON.parse(savedCaixas);
      setCaixas(parsed.map((c: any) => ({
        ...c,
        dataAbertura: new Date(c.dataAbertura),
        dataFechamento: c.dataFechamento ? new Date(c.dataFechamento) : undefined
      })));
    } else {
      // Se não houver dados salvos, usar dados fake
      setCaixas(mockCaixas);
      localStorage.setItem('restaurant_caixas', JSON.stringify(mockCaixas));
    }
  }, []);

  // Salvar caixas no localStorage
  const saveCaixas = (newCaixas: CaixaRecord[]) => {
    localStorage.setItem('restaurant_caixas', JSON.stringify(newCaixas));
    setCaixas(newCaixas);
  };

  // Verificar se existe caixa aberto
  const caixaAberto = caixas.find(c => c.status === 'Aberto');

  // Verificar se pode abrir caixa
  const podeAbrirCaixa = () => {
    // Verificar se já existe caixa aberto
    if (caixaAberto) {
      setErrorMessage('Já existe um caixa aberto. Feche o caixa atual antes de abrir um novo.');
      return false;
    }

    // Verificar mesas abertas
    const savedTables = localStorage.getItem('restaurant_tables');
    if (savedTables) {
      const tables = JSON.parse(savedTables);
      const mesasAbertas = tables.filter((t: any) => t.status === 'Aberta' || t.status === 'Em fechamento');
      if (mesasAbertas.length > 0) {
        setErrorMessage(`Existem ${mesasAbertas.length} mesa(s) com pedidos em aberto. Finalize todos os pedidos antes de abrir um novo caixa.`);
        return false;
      }
    }

    // Verificar pedidos de delivery pendentes
    const savedDelivery = localStorage.getItem('restaurant_delivery_orders');
    if (savedDelivery) {
      const deliveryOrders = JSON.parse(savedDelivery);
      const deliveryPendentes = deliveryOrders.filter((d: any) => 
        d.status !== 'Concluído' && d.status !== 'Cancelado'
      );
      if (deliveryPendentes.length > 0) {
        setErrorMessage(`Existem ${deliveryPendentes.length} pedido(s) de delivery pendentes. Finalize ou cancele todos antes de abrir um novo caixa.`);
        return false;
      }
    }

    return true;
  };

  // Abrir caixa
  const handleAbrirCaixa = () => {
    if (!podeAbrirCaixa()) {
      return;
    }

    const novoCaixa: CaixaRecord = {
      id: Date.now().toString(),
      dataAbertura: new Date(),
      usuarioAbertura: currentUser?.restaurantName || 'Usuário',
      status: 'Aberto'
    };

    saveCaixas([novoCaixa, ...caixas]);
    setShowAbrirCaixa(false);
    setErrorMessage('');
  };

  // Calcular resumo do caixa
  const calcularResumoCaixa = (caixa: CaixaRecord) => {
    const resumo = {
      totalMesas: 0,
      totalBalcao: 0,
      totalDelivery: 0,
      formasPagamento: {
        dinheiro: 0,
        pix: 0,
        debito: 0,
        credito: 0
      },
      bandeiras: {
        visa: { debito: 0, credito: 0 },
        mastercard: { debito: 0, credito: 0 },
        elo: { debito: 0, credito: 0 },
        amex: { debito: 0, credito: 0 }
      },
      taxaServico: 0,
      taxaEntrega: 0,
      descontos: 0
    };

    // Processar mesas
    const savedTables = localStorage.getItem('restaurant_tables');
    if (savedTables) {
      const tables = JSON.parse(savedTables);
      tables.forEach((table: any) => {
        if (table.payments && table.payments.length > 0) {
          const tableTotal = table.payments.reduce((sum: number, p: any) => sum + p.amount, 0);
          resumo.totalMesas += tableTotal;

          // Processar pagamentos
          table.payments.forEach((payment: any) => {
            const method = payment.method.toLowerCase();
            if (method === 'dinheiro') resumo.formasPagamento.dinheiro += payment.amount;
            else if (method === 'pix') resumo.formasPagamento.pix += payment.amount;
            else if (method === 'débito') {
              resumo.formasPagamento.debito += payment.amount;
              const flag = payment.flag?.toLowerCase() || '';
              if (flag === 'visa') resumo.bandeiras.visa.debito += payment.amount;
              else if (flag === 'mastercard') resumo.bandeiras.mastercard.debito += payment.amount;
              else if (flag === 'elo') resumo.bandeiras.elo.debito += payment.amount;
            }
            else if (method === 'crédito') {
              resumo.formasPagamento.credito += payment.amount;
              const flag = payment.flag?.toLowerCase() || '';
              if (flag === 'visa') resumo.bandeiras.visa.credito += payment.amount;
              else if (flag === 'mastercard') resumo.bandeiras.mastercard.credito += payment.amount;
              else if (flag === 'elo') resumo.bandeiras.elo.credito += payment.amount;
              else if (flag === 'amex') resumo.bandeiras.amex.credito += payment.amount;
            }
          });

          // Taxa de serviço
          if (table.commissionEnabled && table.orders) {
            const subtotal = table.orders.reduce((sum: any, order: any) => sum + order.totalPrice, 0);
            resumo.taxaServico += (subtotal * table.commission) / 100;
          }
        }
      });
    }

    // Processar delivery
    const savedDelivery = localStorage.getItem('restaurant_delivery_orders');
    if (savedDelivery) {
      const deliveryOrders = JSON.parse(savedDelivery);
      deliveryOrders.forEach((order: any) => {
        if (order.status === 'Concluído' && order.payment) {
          resumo.totalDelivery += order.totalValue;
          
          // Forma de pagamento
          const method = order.payment.method.toLowerCase();
          if (method === 'dinheiro') resumo.formasPagamento.dinheiro += order.totalValue;
          else if (method === 'pix') resumo.formasPagamento.pix += order.totalValue;
          else if (method === 'débito') resumo.formasPagamento.debito += order.totalValue;
          else if (method === 'crédito') resumo.formasPagamento.credito += order.totalValue;

          // Taxa de entrega
          if (order.deliveryFee) {
            resumo.taxaEntrega += order.deliveryFee;
          }
        }
      });
    }

    return resumo;
  };

  // Fechar caixa - REMOVIDA A VALIDAÇÃO PARA PERMITIR FECHAMENTO
  const handleFecharCaixa = () => {
    if (!caixaAberto) {
      return;
    }

    const resumo = calcularResumoCaixa(caixaAberto);
    const valorTotal = resumo.totalMesas + resumo.totalBalcao + resumo.totalDelivery;

    const caixaFechado: CaixaRecord = {
      ...caixaAberto,
      status: 'Fechado',
      dataFechamento: new Date(),
      usuarioFechamento: currentUser?.restaurantName || 'Usuário',
      valorTotal,
      resumo
    };

    const updatedCaixas = caixas.map(c => c.id === caixaAberto.id ? caixaFechado : c);
    saveCaixas(updatedCaixas);
    setErrorMessage('');
  };

  // Visualizar detalhes
  const handleVerDetalhes = (caixa: CaixaRecord) => {
    // Se o caixa está fechado, usar o resumo salvo
    // Se está aberto, calcular em tempo real
    if (caixa.status === 'Aberto') {
      const resumo = calcularResumoCaixa(caixa);
      const valorTotal = resumo.totalMesas + resumo.totalBalcao + resumo.totalDelivery;
      setCaixaSelecionado({
        ...caixa,
        valorTotal,
        resumo
      });
    } else {
      setCaixaSelecionado(caixa);
    }
    setShowDetalhes(true);
  };

  const formatDuration = (start: Date, end?: Date) => {
    const endDate = end || new Date();
    const diff = endDate.getTime() - start.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}min`;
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
                <h1 className="text-2xl font-bold text-gray-900">Caixa</h1>
                <p className="text-sm text-gray-500 mt-1">Gerencie a abertura e fechamento do caixa</p>
              </div>
              <div className="flex items-center gap-3">
                {caixaAberto ? (
                  <>
                    <div className="px-4 py-2 bg-emerald-50 border border-emerald-200 rounded-lg">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                        <span className="text-sm font-medium text-emerald-700">Caixa Aberto</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleVerDetalhes(caixaAberto)}
                      className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
                    >
                      <i className="ri-eye-line text-lg"></i>
                      <span>Ver Detalhes</span>
                    </button>
                    <button
                      onClick={handleFecharCaixa}
                      className="flex items-center gap-2 px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
                    >
                      <i className="ri-lock-line text-lg"></i>
                      <span>Fechar Caixa</span>
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => {
                      setErrorMessage('');
                      if (podeAbrirCaixa()) {
                        setShowAbrirCaixa(true);
                      }
                    }}
                    className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
                  >
                    <i className="ri-lock-unlock-line text-lg"></i>
                    <span>Abrir Caixa</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Error Message */}
          {errorMessage && (
            <div className="mb-6 bg-red-50 border-2 border-red-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <i className="ri-error-warning-line text-2xl text-red-600 flex-shrink-0"></i>
                <div>
                  <p className="font-medium text-red-900 mb-1">Atenção!</p>
                  <p className="text-sm text-red-700">{errorMessage}</p>
                </div>
              </div>
            </div>
          )}

          {caixas.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-cash-line text-4xl text-gray-400"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhum caixa registrado</h3>
              <p className="text-gray-500 mb-6">Abra o primeiro caixa para começar a registrar as vendas</p>
              <button
                onClick={() => {
                  setErrorMessage('');
                  if (podeAbrirCaixa()) {
                    setShowAbrirCaixa(true);
                  }
                }}
                className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
              >
                <i className="ri-lock-unlock-line text-lg"></i>
                <span>Abrir Caixa</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {caixas.map((caixa) => (
                <div
                  key={caixa.id}
                  className="bg-white rounded-xl border-2 border-gray-200 hover:border-emerald-500 hover:shadow-md transition-all"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between">
                      {/* Info Principal */}
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-4">
                          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                            caixa.status === 'Aberto' 
                              ? 'bg-emerald-100' 
                              : 'bg-gray-100'
                          }`}>
                            <i className={`ri-cash-line text-2xl ${
                              caixa.status === 'Aberto' 
                                ? 'text-emerald-600' 
                                : 'text-gray-600'
                            }`}></i>
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="text-lg font-bold text-gray-900">
                                Caixa #{caixa.id.slice(-6)}
                              </h3>
                              <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                                caixa.status === 'Aberto'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-gray-100 text-gray-700'
                              }`}>
                                {caixa.status}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600">
                              Aberto por {caixa.usuarioAbertura}
                            </p>
                          </div>
                        </div>

                        {/* Datas */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                            <i className="ri-calendar-line text-xl text-gray-600"></i>
                            <div>
                              <p className="text-xs text-gray-500">Abertura</p>
                              <p className="text-sm font-medium text-gray-900">
                                {caixa.dataAbertura.toLocaleDateString('pt-BR')} às{' '}
                                {caixa.dataAbertura.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </div>

                          {caixa.dataFechamento && (
                            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                              <i className="ri-calendar-check-line text-xl text-gray-600"></i>
                              <div>
                                <p className="text-xs text-gray-500">Fechamento</p>
                                <p className="text-sm font-medium text-gray-900">
                                  {caixa.dataFechamento.toLocaleDateString('pt-BR')} às{' '}
                                  {caixa.dataFechamento.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Duração */}
                        <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                          <i className="ri-time-line"></i>
                          <span>Duração: {formatDuration(caixa.dataAbertura, caixa.dataFechamento)}</span>
                        </div>

                        {/* Valor Total */}
                        {caixa.valorTotal !== undefined && (
                          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-emerald-900">Valor Total Apurado</span>
                              <span className="text-2xl font-bold text-emerald-700">
                                R$ {caixa.valorTotal.toFixed(2)}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Ações */}
                      <div className="ml-6">
                        <button
                          onClick={() => handleVerDetalhes(caixa)}
                          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
                        >
                          <i className="ri-eye-line text-lg"></i>
                          <span>Ver Detalhes</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal Abrir Caixa */}
      {showAbrirCaixa && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
            <div className="p-6">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-lock-unlock-line text-3xl text-emerald-600"></i>
              </div>
              
              <h3 className="text-xl font-bold text-gray-900 text-center mb-2">
                Abrir Novo Caixa
              </h3>
              <p className="text-gray-600 text-center mb-6">
                Confirme a abertura do caixa para começar a registrar as vendas
              </p>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <div className="flex items-start gap-3">
                  <i className="ri-information-line text-xl text-blue-600"></i>
                  <div className="text-sm text-blue-900">
                    <p className="font-medium mb-1">Informações do Caixa</p>
                    <p className="text-blue-700">
                      Usuário: {currentUser?.restaurantName || 'Usuário'}<br />
                      Data: {new Date().toLocaleDateString('pt-BR')}<br />
                      Hora: {new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowAbrirCaixa(false)}
                  className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium whitespace-nowrap cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleAbrirCaixa}
                  className="flex-1 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
                >
                  Confirmar Abertura
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Detalhes do Caixa */}
      {showDetalhes && caixaSelecionado && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full my-8 max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="p-4 sm:p-5 border-b border-gray-200 sticky top-0 bg-white rounded-t-xl z-10 flex-shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center ${
                    caixaSelecionado.status === 'Aberto' 
                      ? 'bg-emerald-100' 
                      : 'bg-gray-100'
                  }`}>
                    <i className={`ri-cash-line text-xl sm:text-2xl ${
                      caixaSelecionado.status === 'Aberto' 
                        ? 'text-emerald-600' 
                        : 'text-gray-600'
                    }`}></i>
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-gray-900">
                      Caixa #{caixaSelecionado.id.slice(-6)}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-500">
                      {caixaSelecionado.status === 'Aberto' ? 'Caixa em operação' : 'Caixa fechado'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowDetalhes(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors cursor-pointer flex-shrink-0"
                >
                  <i className="ri-close-line text-xl text-gray-500"></i>
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-4 sm:p-5 space-y-4 sm:space-y-5 overflow-y-auto flex-1">
              {/* Informações Gerais */}
              <div>
                <h4 className="text-base sm:text-lg font-bold text-gray-900 mb-3">Informações Gerais</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500 mb-1">Abertura</p>
                    <p className="text-sm font-medium text-gray-900">
                      {caixaSelecionado.dataAbertura.toLocaleDateString('pt-BR')} às{' '}
                      {caixaSelecionado.dataAbertura.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">Por: {caixaSelecionado.usuarioAbertura}</p>
                  </div>

                  {caixaSelecionado.dataFechamento && (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">Fechamento</p>
                      <p className="text-sm font-medium text-gray-900">
                        {caixaSelecionado.dataFechamento.toLocaleDateString('pt-BR')} às{' '}
                        {caixaSelecionado.dataFechamento.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      <p className="text-xs text-gray-600 mt-1">Por: {caixaSelecionado.usuarioFechamento}</p>
                    </div>
                  )}

                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="text-xs text-blue-700 mb-1">Duração</p>
                    <p className="text-base sm:text-lg font-bold text-blue-900">
                      {formatDuration(caixaSelecionado.dataAbertura, caixaSelecionado.dataFechamento)}
                    </p>
                  </div>

                  <div className="p-3 bg-emerald-50 rounded-lg">
                    <p className="text-xs text-emerald-700 mb-1">Valor Total</p>
                    <p className="text-base sm:text-lg font-bold text-emerald-900">
                      R$ {(caixaSelecionado.valorTotal || 0).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Resumo por Módulo */}
              {caixaSelecionado.resumo && (
                <>
                  <div>
                    <h4 className="text-base sm:text-lg font-bold text-gray-900 mb-3">Vendas por Módulo</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <i className="ri-restaurant-2-line text-xl text-amber-600"></i>
                          <p className="text-sm font-medium text-amber-900">Mesas</p>
                        </div>
                        <p className="text-lg font-bold text-amber-700">
                          R$ {caixaSelecionado.resumo.totalMesas.toFixed(2)}
                        </p>
                      </div>

                      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <i className="ri-shopping-bag-line text-xl text-blue-600"></i>
                          <p className="text-sm font-medium text-blue-900">Balcão</p>
                        </div>
                        <p className="text-lg font-bold text-blue-700">
                          R$ {caixaSelecionado.resumo.totalBalcao.toFixed(2)}
                        </p>
                      </div>

                      <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <i className="ri-e-bike-2-line text-xl text-purple-600"></i>
                          <p className="text-sm font-medium text-purple-900">Delivery</p>
                        </div>
                        <p className="text-lg font-bold text-purple-700">
                          R$ {caixaSelecionado.resumo.totalDelivery.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Formas de Pagamento */}
                  <div>
                    <h4 className="text-base sm:text-lg font-bold text-gray-900 mb-3">Formas de Pagamento</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <i className="ri-money-dollar-circle-line text-lg text-gray-600"></i>
                          <p className="text-xs font-medium text-gray-900">Dinheiro</p>
                        </div>
                        <p className="text-base font-bold text-gray-700">
                          R$ {caixaSelecionado.resumo.formasPagamento.dinheiro.toFixed(2)}
                        </p>
                      </div>

                      <div className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <i className="ri-qr-code-line text-lg text-gray-600"></i>
                          <p className="text-xs font-medium text-gray-900">PIX</p>
                        </div>
                        <p className="text-base font-bold text-gray-700">
                          R$ {caixaSelecionado.resumo.formasPagamento.pix.toFixed(2)}
                        </p>
                      </div>

                      <div className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <i className="ri-bank-card-2-line text-lg text-gray-600"></i>
                          <p className="text-xs font-medium text-gray-900">Débito</p>
                        </div>
                        <p className="text-base font-bold text-gray-700">
                          R$ {caixaSelecionado.resumo.formasPagamento.debito.toFixed(2)}
                        </p>
                      </div>

                      <div className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <i className="ri-bank-card-line text-lg text-gray-600"></i>
                          <p className="text-xs font-medium text-gray-900">Crédito</p>
                        </div>
                        <p className="text-base font-bold text-gray-700">
                          R$ {caixaSelecionado.resumo.formasPagamento.credito.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Bandeiras de Cartão */}
                  <div>
                    <h4 className="text-base sm:text-lg font-bold text-gray-900 mb-3">Detalhamento por Bandeira</h4>
                    <div className="space-y-2">
                      {Object.entries(caixaSelecionado.resumo.bandeiras).map(([bandeira, valores]) => {
                        const total = valores.debito + valores.credito;
                        if (total === 0) return null;
                        
                        return (
                          <div key={bandeira} className="p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <p className="font-bold text-gray-900 capitalize text-sm">{bandeira}</p>
                              <p className="text-base font-bold text-gray-900">
                                R$ {total.toFixed(2)}
                              </p>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-gray-600">Débito:</span>
                                <span className="font-medium text-gray-900">
                                  R$ {valores.debito.toFixed(2)}
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-gray-600">Crédito:</span>
                                <span className="font-medium text-gray-900">
                                  R$ {valores.credito.toFixed(2)}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Taxas e Descontos */}
                  <div>
                    <h4 className="text-base sm:text-lg font-bold text-gray-900 mb-3">Taxas e Descontos</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                        <p className="text-xs font-medium text-emerald-900 mb-1">Taxa de Serviço</p>
                        <p className="text-lg font-bold text-emerald-700">
                          R$ {caixaSelecionado.resumo.taxaServico.toFixed(2)}
                        </p>
                      </div>

                      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-xs font-medium text-blue-900 mb-1">Taxa de Entrega</p>
                        <p className="text-lg font-bold text-blue-700">
                          R$ {caixaSelecionado.resumo.taxaEntrega.toFixed(2)}
                        </p>
                      </div>

                      <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-xs font-medium text-red-900 mb-1">Descontos</p>
                        <p className="text-lg font-bold text-red-700">
                          R$ {caixaSelecionado.resumo.descontos.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 sm:p-5 border-t border-gray-200 bg-gray-50 rounded-b-xl flex-shrink-0">
              <button
                onClick={() => setShowDetalhes(false)}
                className="w-full px-4 py-2.5 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition-colors font-medium whitespace-nowrap cursor-pointer"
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
