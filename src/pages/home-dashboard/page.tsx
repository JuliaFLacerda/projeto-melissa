import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/feature/Sidebar';
import { isAuthenticated } from '../../utils/auth';

export default function HomeDashboard() {
  const navigate = useNavigate();
  const [todaySales, setTodaySales] = useState(2847.50);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  
  // Estados para o gráfico de vendas
  const [selectedPeriod, setSelectedPeriod] = useState<'custom' | 'today' | '7days' | '14days' | '21days' | '30days' | 'month'>('month');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [hoveredPoint, setHoveredPoint] = useState<{ date: string; value: number } | null>(null);
  const [mousePosition, setMousePosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/login');
    }
  }, [navigate]);

  // Inicializar datas padrão (mês atual)
  useEffect(() => {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    setStartDate(firstDay.toISOString().split('T')[0]);
    setEndDate(lastDay.toISOString().split('T')[0]);
  }, []);

  // Função para gerar dados de vendas (mock)
  const generateSalesData = (start: string, end: string) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const data: { date: string; value: number }[] = [];
    
    const currentDate = new Date(startDate);
    while (currentDate <= endDate) {
      // Gerar valor aleatório entre 500 e 3500
      const value = Math.floor(Math.random() * 3000) + 500;
      data.push({
        date: currentDate.toISOString().split('T')[0],
        value
      });
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return data;
  };

  // Dados do gráfico baseados no período selecionado
  const salesChartData = useMemo(() => {
    if (!startDate || !endDate) return [];
    return generateSalesData(startDate, endDate);
  }, [startDate, endDate]);

  // Calcular total do período
  const totalPeriodSales = useMemo(() => {
    return salesChartData.reduce((sum, item) => sum + item.value, 0);
  }, [salesChartData]);

  // Calcular valor máximo para escala do gráfico
  const maxValue = useMemo(() => {
    if (salesChartData.length === 0) return 0;
    return Math.max(...salesChartData.map(d => d.value));
  }, [salesChartData]);

  // Função para aplicar filtros rápidos
  const applyQuickFilter = (period: typeof selectedPeriod) => {
    setSelectedPeriod(period);
    const now = new Date();
    
    switch (period) {
      case 'today':
        setStartDate(now.toISOString().split('T')[0]);
        setEndDate(now.toISOString().split('T')[0]);
        break;
      case '7days':
        const sevenDaysAgo = new Date(now);
        sevenDaysAgo.setDate(now.getDate() - 6);
        setStartDate(sevenDaysAgo.toISOString().split('T')[0]);
        setEndDate(now.toISOString().split('T')[0]);
        break;
      case '14days':
        const fourteenDaysAgo = new Date(now);
        fourteenDaysAgo.setDate(now.getDate() - 13);
        setStartDate(fourteenDaysAgo.toISOString().split('T')[0]);
        setEndDate(now.toISOString().split('T')[0]);
        break;
      case '21days':
        const twentyOneDaysAgo = new Date(now);
        twentyOneDaysAgo.setDate(now.getDate() - 20);
        setStartDate(twentyOneDaysAgo.toISOString().split('T')[0]);
        setEndDate(now.toISOString().split('T')[0]);
        break;
      case '30days':
        const thirtyDaysAgo = new Date(now);
        thirtyDaysAgo.setDate(now.getDate() - 29);
        setStartDate(thirtyDaysAgo.toISOString().split('T')[0]);
        setEndDate(now.toISOString().split('T')[0]);
        break;
      case 'month':
        const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        setStartDate(firstDay.toISOString().split('T')[0]);
        setEndDate(lastDay.toISOString().split('T')[0]);
        break;
    }
  };

  // Validar intervalo personalizado (máximo 365 dias)
  const handleCustomDateChange = (start: string, end: string) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays > 365) {
      alert('O período máximo permitido é de 365 dias');
      return;
    }
    
    setSelectedPeriod('custom');
    setStartDate(start);
    setEndDate(end);
  };

  // Formatar data para exibição
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  };

  // Formatar data completa para tooltip
  const formatFullDate = (dateStr: string) => {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  };

  const salesData = [
    { hour: '08h', value: 120 },
    { hour: '09h', value: 280 },
    { hour: '10h', value: 350 },
    { hour: '11h', value: 520 },
    { hour: '12h', value: 680 },
    { hour: '13h', value: 450 },
    { hour: '14h', value: 320 },
    { hour: '15h', value: 180 },
    { hour: '16h', value: 150 }
  ];

  const maxValueBar = Math.max(...salesData.map(d => d.value));

  const stats = [
    { label: 'Mesas Ocupadas', value: '8', icon: 'ri-restaurant-2-line', color: 'bg-blue-500' },
    { label: 'Pedidos Hoje', value: '42', icon: 'ri-file-list-3-line', color: 'bg-purple-500' },
    { label: 'Ticket Médio', value: 'R$ 67,80', icon: 'ri-money-dollar-circle-line', color: 'bg-amber-500' },
    { label: 'Caixa', value: 'Aberto', icon: 'ri-safe-line', color: 'bg-emerald-500' }
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar isCollapsed={isSidebarCollapsed} onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)} />
      
      <main className={`flex-1 ${isSidebarCollapsed ? 'ml-20' : 'ml-72'} p-8 transition-all duration-300`}>
        {/* Header */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Bem-vindo de volta!</h1>
            <p className="text-gray-600">Aqui está um resumo das suas vendas de hoje</p>
          </div>
          <button
            onClick={() => navigate('/gestor-pedidos')}
            className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
          >
            <i className="ri-dashboard-line text-lg"></i>
            <span>Gestor de Pedidos</span>
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                  <i className={`${stat.icon} text-2xl text-white`}></i>
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Gráfico de Evolução de Vendas */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 mb-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">Evolução de Vendas</h2>
              <p className="text-sm text-gray-600">Total consolidado de todas as vendas</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600 mb-1">Total do Período</p>
              <p className="text-3xl font-bold text-emerald-600">R$ {totalPeriodSales.toFixed(2)}</p>
            </div>
          </div>

          {/* Filtros de Período */}
          <div className="mb-6 space-y-4">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => applyQuickFilter('today')}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all cursor-pointer whitespace-nowrap ${
                  selectedPeriod === 'today'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Hoje
              </button>
              <button
                onClick={() => applyQuickFilter('7days')}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all cursor-pointer whitespace-nowrap ${
                  selectedPeriod === '7days'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Últimos 7 dias
              </button>
              <button
                onClick={() => applyQuickFilter('14days')}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all cursor-pointer whitespace-nowrap ${
                  selectedPeriod === '14days'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Últimos 14 dias
              </button>
              <button
                onClick={() => applyQuickFilter('21days')}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all cursor-pointer whitespace-nowrap ${
                  selectedPeriod === '21days'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Últimos 21 dias
              </button>
              <button
                onClick={() => applyQuickFilter('30days')}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all cursor-pointer whitespace-nowrap ${
                  selectedPeriod === '30days'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Últimos 30 dias
              </button>
              <button
                onClick={() => applyQuickFilter('month')}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all cursor-pointer whitespace-nowrap ${
                  selectedPeriod === 'month'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Mês Atual
              </button>
            </div>

            {/* Filtro Personalizado */}
            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-gray-700 whitespace-nowrap">Período Personalizado:</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => handleCustomDateChange(e.target.value, endDate)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
                <span className="text-gray-500">até</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => handleCustomDateChange(startDate, e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>
              <p className="text-xs text-gray-500">Máximo: 365 dias</p>
            </div>
          </div>

          {/* Gráfico de Linha */}
          <div className="relative h-80">
            {salesChartData.length > 0 ? (
              <svg width="100%" height="100%" className="overflow-visible">
                <defs>
                  <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
                  </linearGradient>
                </defs>

                {/* Linhas de grade horizontais */}
                {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
                  <g key={i}>
                    <line
                      x1="0"
                      y1={`${ratio * 100}%`}
                      x2="100%"
                      y2={`${ratio * 100}%`}
                      stroke="#e5e7eb"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                    />
                    <text
                      x="0"
                      y={`${ratio * 100}%`}
                      dy="-5"
                      fontSize="12"
                      fill="#6b7280"
                    >
                      R$ {((1 - ratio) * maxValue).toFixed(0)}
                    </text>
                  </g>
                ))}

                {/* Área preenchida sob a linha */}
                <path
                  d={`
                    M 0,100%
                    ${salesChartData.map((point, index) => {
                      const x = (index / (salesChartData.length - 1)) * 100;
                      const y = 100 - (point.value / maxValue) * 100;
                      return `L ${x}%,${y}%`;
                    }).join(' ')}
                    L 100%,100%
                    Z
                  `}
                  fill="url(#lineGradient)"
                />

                {/* Linha principal conectando todos os pontos */}
                <path
                  d={salesChartData.map((point, index) => {
                    const x = (index / (salesChartData.length - 1)) * 100;
                    const y = 100 - (point.value / maxValue) * 100;
                    return `${index === 0 ? 'M' : 'L'} ${x}%,${y}%`;
                  }).join(' ')}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Pontos interativos */}
                {salesChartData.map((point, index) => {
                  const x = (index / (salesChartData.length - 1)) * 100;
                  const y = 100 - (point.value / maxValue) * 100;
                  
                  return (
                    <g key={index}>
                      {/* Círculo externo (borda branca) */}
                      <circle
                        cx={`${x}%`}
                        cy={`${y}%`}
                        r="6"
                        fill="white"
                        stroke="#10b981"
                        strokeWidth="2.5"
                        className="cursor-pointer transition-all"
                        onMouseEnter={(e) => {
                          setHoveredPoint(point);
                          const rect = e.currentTarget.getBoundingClientRect();
                          setMousePosition({ x: rect.left, y: rect.top });
                        }}
                        onMouseLeave={() => setHoveredPoint(null)}
                      />
                      {/* Círculo interno (ponto central) */}
                      <circle
                        cx={`${x}%`}
                        cy={`${y}%`}
                        r="3"
                        fill="#10b981"
                        className="pointer-events-none"
                      />
                    </g>
                  );
                })}
              </svg>
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-500">Selecione um período para visualizar as vendas</p>
              </div>
            )}

            {/* Tooltip */}
            {hoveredPoint && (
              <div
                className="fixed z-50 bg-gray-900 text-white px-4 py-3 rounded-lg shadow-xl pointer-events-none"
                style={{
                  left: mousePosition.x,
                  top: mousePosition.y - 80,
                  transform: 'translateX(-50%)'
                }}
              >
                <p className="text-xs font-medium mb-1">{formatFullDate(hoveredPoint.date)}</p>
                <p className="text-lg font-bold">R$ {hoveredPoint.value.toFixed(2)}</p>
              </div>
            )}
          </div>

          {/* Eixo X - Datas */}
          <div className="flex justify-between mt-4 px-2">
            {salesChartData.length > 0 && (
              <>
                <span className="text-xs text-gray-600">{formatDate(salesChartData[0].date)}</span>
                {salesChartData.length > 2 && (
                  <span className="text-xs text-gray-600">
                    {formatDate(salesChartData[Math.floor(salesChartData.length / 2)].date)}
                  </span>
                )}
                <span className="text-xs text-gray-600">
                  {formatDate(salesChartData[salesChartData.length - 1].date)}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Sales Chart */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">Vendas do Dia</h2>
              <p className="text-sm text-gray-600">Total de mesas finalizadas</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600 mb-1">Total Vendido</p>
              <p className="text-3xl font-bold text-emerald-600">R$ {todaySales.toFixed(2)}</p>
            </div>
          </div>

          {/* Simple Bar Chart */}
          <div className="flex items-end justify-between gap-4 h-64">
            {salesData.map((data, index) => (
              <div key={index} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full bg-gray-100 rounded-t-lg relative" style={{ height: '100%' }}>
                  <div 
                    className="w-full bg-gradient-to-t from-emerald-500 to-emerald-400 rounded-t-lg absolute bottom-0 transition-all hover:from-emerald-600 hover:to-emerald-500 cursor-pointer"
                    style={{ height: `${(data.value / maxValueBar) * 100}%` }}
                  >
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 hover:opacity-100 transition-opacity whitespace-nowrap">
                      R$ {data.value}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-medium text-gray-600">{data.hour}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button
            onClick={() => navigate('/mesas')}
            className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all cursor-pointer text-left group"
          >
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-200 transition-colors">
              <i className="ri-restaurant-2-line text-2xl text-blue-600"></i>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Gerenciar Mesas</h3>
            <p className="text-sm text-gray-600">Visualize e gerencie todas as mesas do salão</p>
          </button>

          <button
            onClick={() => navigate('/venda-balcao')}
            className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all cursor-pointer text-left group"
          >
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-purple-200 transition-colors">
              <i className="ri-shopping-bag-3-line text-2xl text-purple-600"></i>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Venda de Balcão</h3>
            <p className="text-sm text-gray-600">Realize vendas rápidas sem vínculo com mesa</p>
          </button>

          <button
            onClick={() => navigate('/cadastros/produtos')}
            className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all cursor-pointer text-left group"
          >
            <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-amber-200 transition-colors">
              <i className="ri-restaurant-line text-2xl text-amber-600"></i>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Gerenciar Produtos</h3>
            <p className="text-sm text-gray-600">Cadastre e edite produtos do cardápio</p>
          </button>
        </div>
      </main>
    </div>
  );
}
