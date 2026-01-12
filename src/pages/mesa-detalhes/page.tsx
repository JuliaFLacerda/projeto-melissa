import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { products } from '../../mocks/products';
import { categories } from '../../mocks/categories';
import { complementGroups } from '../../mocks/complementGroups';
import { complementGroupsData } from '../../mocks/complementGroupsData';
import { complements } from '../../mocks/complements';

interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productImage?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  complements: any[];
  timestamp: Date;
  sent?: boolean;
}

interface Payment {
  id: string;
  method: 'Dinheiro' | 'Crédito' | 'Débito' | 'PIX';
  amount: number;
  flag?: string;
  change?: number;
  timestamp: Date;
}

interface Table {
  id: string;
  number: number;
  status: 'Livre' | 'Aberta' | 'Em fechamento';
  orders: OrderItem[];
  payments: Payment[];
  commission: number;
  commissionEnabled: boolean;
  waiterName?: string;
}

interface SelectedComplement {
  complementId: string;
  quantity: number;
}

export default function MesaDetalhesPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  
  // Carregar mesa do localStorage ou criar nova
  const loadTableFromStorage = () => {
    const savedTables = localStorage.getItem('restaurant_tables');
    if (savedTables) {
      const tables = JSON.parse(savedTables);
      const savedTable = tables.find((t: any) => t.id === id);
      if (savedTable) {
        return {
          ...savedTable,
          orders: savedTable.orders.map((order: any) => ({
            ...order,
            timestamp: new Date(order.timestamp)
          })),
          payments: (savedTable.payments || []).map((payment: any) => ({
            ...payment,
            timestamp: new Date(payment.timestamp)
          }))
        };
      }
    }
    return {
      id: id || '1',
      number: parseInt(id || '1'),
      status: 'Livre',
      orders: [],
      payments: [],
      commission: 10,
      commissionEnabled: true,
      waiterName: '',
    };
  };

  const [table, setTable] = useState<Table>(loadTableFromStorage());
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showCommission, setShowCommission] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [productQuantity, setProductQuantity] = useState(1);
  const [selectedComplements, setSelectedComplements] = useState<Record<string, SelectedComplement[]>>({});
  const [discount, setDiscount] = useState(0);
  const [showChangeTable, setShowChangeTable] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [openMenuOrderId, setOpenMenuOrderId] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteOrderId, setDeleteOrderId] = useState<string | null>(null);
  const [deleteReason, setDeleteReason] = useState('');
  const [expandedOrders, setExpandedOrders] = useState<Record<string, boolean>>({});
  const [showSendSuccess, setShowSendSuccess] = useState(false);
  const [showEditCommission, setShowEditCommission] = useState(false);
  const [tempCommission, setTempCommission] = useState(10);
  const [showEditDiscount, setShowEditDiscount] = useState(false);
  const [tempDiscount, setTempDiscount] = useState(0);
  const [discountType, setDiscountType] = useState<'percentage' | 'value'>('percentage');
  const [tempDiscountValue, setTempDiscountValue] = useState(0);
  const [showDeletePayment, setShowDeletePayment] = useState(false);
  const [deletePaymentId, setDeletePaymentId] = useState<string | null>(null);
  
  // Estados para pagamento
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'Dinheiro' | 'Crédito' | 'Débito' | 'PIX'>('Dinheiro');
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentFlag, setPaymentFlag] = useState('');
  const [cashReceived, setCashReceived] = useState(0);
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false);

  // Salvar mesa no localStorage sempre que houver mudanças
  useEffect(() => {
    const savedTables = localStorage.getItem('restaurant_tables');
    let tables = savedTables ? JSON.parse(savedTables) : [];
    
    // Atualizar ou adicionar mesa
    const tableIndex = tables.findIndex((t: any) => t.id === table.id);
    if (tableIndex >= 0) {
      tables[tableIndex] = table;
    } else {
      tables.push(table);
    }
    
    localStorage.setItem('restaurant_tables', JSON.stringify(tables));
  }, [table]);

  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch && p.status === 'Ativo';
  });

  const sortedCategories = [...categories].sort((a, b) => {
    const orderMap: any = { '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8 };
    return (orderMap[a.id] || 999) - (orderMap[b.id] || 999);
  });

  const groupedOrders = table.orders.reduce((acc: any, order) => {
    const key = `${order.productId}-${JSON.stringify(order.complements)}`;
    if (!acc[key]) {
      acc[key] = { ...order, quantity: 0, totalPrice: 0 };
    }
    acc[key].quantity += order.quantity;
    acc[key].totalPrice += order.totalPrice;
    return acc;
  }, {});

  const subtotal = table.orders.reduce((sum, order) => sum + order.totalPrice, 0);
  const commissionValue = table.commissionEnabled ? (subtotal * table.commission) / 100 : 0;
  const discountValue = discountType === 'percentage' 
    ? (subtotal * discount) / 100 
    : tempDiscountValue;
  const totalBill = subtotal + commissionValue - discountValue;
  const totalPaid = table.payments.reduce((sum, p) => sum + p.amount, 0);
  const remainingBalance = totalBill - totalPaid;

  const calculateComplementsPrice = () => {
    return Object.entries(selectedComplements).reduce((sum, [groupId, items]) => {
      const group = complementGroupsData.find((g) => g.id === groupId);
      return (
        sum +
        items.reduce((itemSum, item) => {
          const groupComplement = group?.complements.find((gc) => gc.complementId === item.complementId);
          const complement = complements.find((c) => c.id === item.complementId);
          const price = groupComplement?.price || 0;
          let finalPrice = price;
          if (complement?.unit === 'Quilo' || complement?.unit === 'Litro') {
            finalPrice = price * item.quantity;
          }
          return itemSum + finalPrice;
        }, 0)
      );
    }, 0);
  };

  const calculateTotalPrice = () => {
    if (!selectedProduct) return 0;
    const complementsPrice = calculateComplementsPrice();
    return (selectedProduct.price + complementsPrice) * productQuantity;
  };

  const validateComplementGroups = () => {
    if (!selectedProduct) return true;
    const errors: Record<string, string> = {};
    const productGroups = complementGroupsData.filter((g) =>
      selectedProduct.complementGroups?.includes(g.id)
    );

    for (const group of productGroups) {
      const selected = selectedComplements[group.id] || [];
      const totalQuantity = selected.reduce((sum, i) => sum + i.quantity, 0);
      if (group.minQuantity > 0 && totalQuantity < group.minQuantity) {
        errors[group.id] = `Selecione pelo menos ${group.minQuantity} ${
          group.minQuantity === 1 ? 'item' : 'itens'
        }`;
      }
      if (totalQuantity > group.maxQuantity) {
        errors[group.id] = `Você pode selecionar no máximo ${group.maxQuantity} ${
          group.maxQuantity === 1 ? 'item' : 'itens'
        }`;
      }
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleEditProduct = (orderId: string) => {
    const order = table.orders.find(o => o.id === orderId);
    if (!order) return;

    const product = products.find(p => p.id === order.productId);
    if (!product) return;

    setSelectedProduct(product);
    setProductQuantity(order.quantity);
    setIsEditMode(true);
    setEditingOrderId(orderId);

    // Reconstruir complementos selecionados
    const reconstructedComplements: Record<string, SelectedComplement[]> = {};
    order.complements.forEach((comp: any) => {
      reconstructedComplements[comp.groupId] = comp.items.map((item: any) => ({
        complementId: item.complementId,
        quantity: item.quantity
      }));
    });
    setSelectedComplements(reconstructedComplements);
    setShowAddProduct(true);
  };

  const handleAddToOrder = () => {
    if (!selectedProduct) return;
    if (!validateComplementGroups()) return;

    const complementsPrice = calculateComplementsPrice();

    const newOrder: OrderItem = {
      id: isEditMode && editingOrderId ? editingOrderId : Date.now().toString(),
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      productImage: selectedProduct.image,
      quantity: productQuantity,
      unitPrice: selectedProduct.price + complementsPrice,
      totalPrice: (selectedProduct.price + complementsPrice) * productQuantity,
      complements: Object.entries(selectedComplements).map(([groupId, items]: any) => ({
        groupId,
        items: items.map((i: SelectedComplement) => ({
          complementId: i.complementId,
          quantity: i.quantity,
        })),
      })),
      timestamp: new Date(),
      sent: false,
    };

    if (isEditMode && editingOrderId) {
      // Atualizar pedido existente
      setTable({
        ...table,
        orders: table.orders.map(o => o.id === editingOrderId ? newOrder : o)
      });
    } else {
      // Adicionar novo pedido - Se é o primeiro pedido, definir o garçom
      const updatedTable = {
        ...table,
        status: 'Aberta' as const,
        orders: [...table.orders, newOrder],
      };
      
      // Se não tem garçom definido e é o primeiro pedido, definir garçom
      if (!table.waiterName && table.orders.length === 0) {
        // Aqui você pode pegar o garçom logado do sistema
        // Por enquanto, vou usar um nome fixo como exemplo
        updatedTable.waiterName = 'Garçom Atual'; // Substituir pelo garçom logado
      }
      
      setTable(updatedTable);
    }

    setShowAddProduct(false);
    setSelectedProduct(null);
    setProductQuantity(1);
    setSelectedComplements({});
    setValidationErrors({});
    setIsEditMode(false);
    setEditingOrderId(null);
  };

  const handleCheckout = () => {
    if (table.orders.length === 0) {
      alert('Não é possível fechar uma mesa sem produtos');
      return;
    }
    setTable({ ...table, status: 'Em fechamento' });
    setShowCheckout(true);
  };

  const handlePayment = () => {
    const totalPaid = table.payments.reduce((sum, p) => sum + p.amount, 0);
    if (totalPaid < totalBill) {
      alert('O valor pago é menor que o total da conta');
      return;
    }
    setTable({
      ...table,
      status: 'Livre',
      orders: [],
      commission: 10,
      commissionEnabled: false,
      waiterName: '',
    });
    setShowPayment(false);
    setShowCheckout(false);
    navigate('/mesas');
  };

  const handleReopenTable = () => {
    setTable({ ...table, status: 'Aberta' });
    setShowCheckout(false);
  };

  const handleUpdateComplementQuantity = (
    groupId: string,
    complementId: string,
    newQuantity: number,
  ) => {
    const group = complementGroupsData.find((g) => g.id === groupId);
    if (!group) return;

    const currentItems = selectedComplements[groupId] || [];
    const existingItem = currentItems.find((i) => i.complementId === complementId);

    if (newQuantity <= 0) {
      setSelectedComplements({
        ...selectedComplements,
        [groupId]: currentItems.filter((i) => i.complementId !== complementId),
      });
    } else {
      const otherTotal = currentItems
        .filter((i) => i.complementId !== complementId)
        .reduce((sum, i) => sum + i.quantity, 0);
      if (otherTotal + newQuantity > group.maxQuantity) return;

      if (existingItem) {
        setSelectedComplements({
          ...selectedComplements,
          [groupId]: currentItems.map((i) =>
            i.complementId === complementId ? { ...i, quantity: newQuantity } : i,
          ),
        });
      } else {
        setSelectedComplements({
          ...selectedComplements,
          [groupId]: [...currentItems, { complementId, quantity: newQuantity }],
        });
      }
    }

    if (validationErrors[groupId]) {
      const newErrors = { ...validationErrors };
      delete newErrors[groupId];
      setValidationErrors(newErrors);
    }
  };

  const getComplementQuantity = (groupId: string, complementId: string): number => {
    const items = selectedComplements[groupId] || [];
    const item = items.find((i) => i.complementId === complementId);
    return item?.quantity || 0;
  };

  const handleComplementChange = (groupId: string, complementId: string, qty: number) => {
    handleUpdateComplementQuantity(groupId, complementId, qty);
  };

  const handleDeleteProduct = (orderId: string) => {
    setDeleteOrderId(orderId);
    setShowDeleteModal(true);
    setOpenMenuOrderId(null);
  };

  const confirmDelete = () => {
    if (deleteOrderId) {
      setTable({
        ...table,
        orders: table.orders.filter(o => o.id !== deleteOrderId)
      });
      setShowDeleteModal(false);
      setDeleteOrderId(null);
      setDeleteReason('');
    }
  };

  const toggleOrderComplements = (orderId: string) => {
    setExpandedOrders(prev => ({
      ...prev,
      [orderId]: !prev[orderId]
    }));
  };

  const handleSendOrder = () => {
    // Marcar todos os pedidos não enviados como enviados
    setTable({
      ...table,
      status: 'Aberta',
      orders: table.orders.map(order => ({
        ...order,
        sent: true
      }))
    });
    
    // Mostrar mensagem de sucesso
    setShowSendSuccess(true);
    
    // Redirecionar para a tela de mesas após 1.5 segundos
    setTimeout(() => {
      navigate('/mesas');
    }, 1500);
  };

  const handleSaveCommission = () => {
    setTable({
      ...table,
      commission: tempCommission,
      commissionEnabled: tempCommission > 0
    });
    setShowEditCommission(false);
  };

  const handleSaveDiscount = () => {
    if (discountType === 'percentage') {
      setDiscount(tempDiscount);
      setTempDiscountValue(0);
    } else {
      setDiscount(0);
      setTempDiscountValue(tempDiscountValue);
    }
    setShowEditDiscount(false);
  };

  const handleOpenPaymentModal = () => {
    setPaymentAmount(remainingBalance > 0 ? remainingBalance : 0);
    setCashReceived(0);
    setPaymentFlag('');
    setShowPaymentModal(true);
  };

  const handleAddPayment = () => {
    if (paymentAmount <= 0) {
      alert('O valor do pagamento deve ser maior que zero');
      return;
    }

    if (paymentAmount > remainingBalance) {
      alert('O valor do pagamento não pode ser maior que o saldo devedor');
      return;
    }

    if (paymentMethod === 'Dinheiro' && cashReceived > 0 && cashReceived < paymentAmount) {
      alert('O valor recebido deve ser maior ou igual ao valor do pagamento');
      return;
    }

    if ((paymentMethod === 'Crédito' || paymentMethod === 'Débito') && !paymentFlag) {
      alert('Selecione a bandeira do cartão');
      return;
    }

    const newPayment: Payment = {
      id: Date.now().toString(),
      method: paymentMethod,
      amount: parseFloat(paymentAmount.toFixed(2)),
      flag: paymentFlag || undefined,
      change: paymentMethod === 'Dinheiro' && cashReceived > 0 ? parseFloat((cashReceived - paymentAmount).toFixed(2)) : undefined,
      timestamp: new Date()
    };

    const updatedTable = {
      ...table,
      payments: [...table.payments, newPayment]
    };

    setTable(updatedTable);
    setShowPaymentModal(false);
    setShowPaymentSuccess(true);

    setTimeout(() => {
      setShowPaymentSuccess(false);
    }, 2000);

    // Se pagou tudo, perguntar se quer fechar a mesa
    const newTotalPaid = totalPaid + paymentAmount;
    if (newTotalPaid >= totalBill) {
      setTimeout(() => {
        if (confirm('Pagamento completo! Deseja fechar a mesa?')) {
          handleCloseTable();
        }
      }, 2100);
    }
  };

  const handleCloseTable = () => {
    setTable({
      ...table,
      status: 'Livre',
      orders: [],
      payments: [],
      commission: 10,
      commissionEnabled: false,
      waiterName: '',
    });
    navigate('/mesas');
  };

  const handleDeletePayment = (paymentId: string) => {
    setDeletePaymentId(paymentId);
    setShowDeletePayment(true);
  };

  const confirmDeletePayment = () => {
    if (deletePaymentId) {
      setTable({
        ...table,
        payments: table.payments.filter(p => p.id !== deletePaymentId)
      });
      setShowDeletePayment(false);
      setDeletePaymentId(null);
    }
  };

  const hasUnsent = table.orders.some(order => !order.sent);

  const creditFlags = ['Visa', 'Mastercard', 'Elo', 'Amex'];
  const debitFlags = ['Visa', 'Mastercard', 'Elo'];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Notificação de Sucesso - Envio */}
      {showSendSuccess && (
        <div className="fixed top-4 right-4 z-50 animate-slide-in">
          <div className="bg-emerald-600 text-white px-6 py-4 rounded-lg shadow-2xl flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <i className="ri-check-line text-2xl"></i>
            </div>
            <div>
              <p className="font-bold text-lg">Pedido Enviado!</p>
              <p className="text-sm text-emerald-50">O pedido foi enviado para a cozinha</p>
            </div>
          </div>
        </div>
      )}

      {/* Notificação de Sucesso - Pagamento */}
      {showPaymentSuccess && (
        <div className="fixed top-4 right-4 z-50 animate-slide-in">
          <div className="bg-blue-600 text-white px-6 py-4 rounded-lg shadow-2xl flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <i className="ri-check-line text-2xl"></i>
            </div>
            <div>
              <p className="font-bold text-lg">Pagamento Registrado!</p>
              <p className="text-sm text-blue-50">O pagamento foi adicionado com sucesso</p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/mesas')}
                className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <i className="ri-arrow-left-line text-xl text-gray-700"></i>
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Mesa {table.number}</h1>
                <p className="text-sm text-gray-500 mt-1">
                  Status:{' '}
                  <span
                    className={`font-medium ${
                      table.status === 'Livre'
                        ? 'text-emerald-600'
                        : table.status === 'Aberta'
                        ? 'text-amber-600'
                        : 'text-blue-600'
                    }`}
                  >
                    {table.status}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {table.status === 'Aberta' && table.orders.length > 0 && (
                <>
                  <button
                    onClick={() => setShowChangeTable(true)}
                    className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium whitespace-nowrap cursor-pointer"
                  >
                    <i className="ri-arrow-left-right-line text-lg"></i>
                    <span>Trocar Mesa</span>
                  </button>
                  <button
                    onClick={handleCheckout}
                    className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
                  >
                    <i className="ri-file-list-3-line text-lg"></i>
                    <span>Fechar Conta</span>
                  </button>
                </>
              )}
              {table.status === 'Em fechamento' && (
                <button
                  onClick={handleReopenTable}
                  className="flex items-center gap-2 px-4 py-2.5 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
                >
                  <i className="ri-arrow-go-back-line text-lg"></i>
                  <span>Reabrir Mesa</span>
                </button>
              )}
              {table.status !== 'Livre' && (
                <button
                  onClick={() => {
                    setIsEditMode(false);
                    setEditingOrderId(null);
                    setShowAddProduct(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
                >
                  <i className="ri-add-line text-lg"></i>
                  <span>Adicionar Produto</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {table.orders.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-restaurant-2-line text-4xl text-gray-400"></i>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Mesa Vazia</h3>
            <p className="text-gray-500 mb-6">Adicione produtos para iniciar o atendimento</p>
            <button
              onClick={() => {
                setIsEditMode(false);
                setEditingOrderId(null);
                setShowAddProduct(true);
              }}
              className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
            >
              <i className="ri-add-line text-lg"></i>
              <span>Adicionar Produto</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Orders List */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                  <h2 className="text-lg font-bold text-gray-900">Pedidos</h2>
                </div>
                <div className="divide-y divide-gray-200">
                  {Object.values(groupedOrders).map((order: any) => (
                    <div key={order.id} className="p-6 hover:bg-gray-50 transition-colors">
                      <div className="flex gap-4">
                        {order.productImage && (
                          <div className="w-20 h-20 flex-shrink-0">
                            <img
                              src={order.productImage}
                              alt={order.productName}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <h3 className="font-semibold text-gray-900 mb-2 text-base">{order.productName}</h3>
                              <div className="flex items-center gap-2 text-sm">
                                <span className="text-gray-600">Quantidade:</span>
                                <span className="font-bold text-gray-900 text-lg">{order.quantity}</span>
                                <span className="text-gray-400">×</span>
                                <span className="text-gray-600">R$ {order.unitPrice.toFixed(2)}</span>
                              </div>
                            </div>
                            <div className="flex items-start gap-3">
                              <div className="text-right">
                                <p className="text-xs text-gray-500 mb-1">Valor Total</p>
                                <p className="font-bold text-gray-900 text-xl">
                                  R$ {order.totalPrice.toFixed(2)}
                                </p>
                              </div>
                              {/* Menu de Ações */}
                              <div className="relative">
                                <button
                                  onClick={() => setOpenMenuOrderId(openMenuOrderId === order.id ? null : order.id)}
                                  className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 text-gray-600 rounded-lg transition-colors cursor-pointer"
                                  title="Mais opções"
                                >
                                  <i className="ri-more-2-fill text-xl"></i>
                                </button>
                                
                                {/* Dropdown Menu */}
                                {openMenuOrderId === order.id && (
                                  <>
                                    <div 
                                      className="fixed inset-0 z-10" 
                                      onClick={() => setOpenMenuOrderId(null)}
                                    ></div>
                                    <div className="absolute right-0 top-10 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-20">
                                      <button
                                        onClick={() => {
                                          handleEditProduct(order.id);
                                          setOpenMenuOrderId(null);
                                        }}
                                        className="w-full px-4 py-2.5 text-left hover:bg-gray-50 transition-colors flex items-center gap-3 cursor-pointer"
                                      >
                                        <i className="ri-edit-line text-blue-600 text-lg"></i>
                                        <span className="text-gray-700 font-medium">Editar produto</span>
                                      </button>
                                      <button
                                        onClick={() => handleDeleteProduct(order.id)}
                                        className="w-full px-4 py-2.5 text-left hover:bg-gray-50 transition-colors flex items-center gap-3 cursor-pointer"
                                      >
                                        <i className="ri-delete-bin-line text-red-600 text-lg"></i>
                                        <span className="text-gray-700 font-medium">Excluir produto</span>
                                      </button>
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                          {order.complements.length > 0 && (
                            <div className="mt-3">
                              {/* Header clicável para expandir/recolher */}
                              <button
                                onClick={() => toggleOrderComplements(order.id)}
                                className="w-full p-3 bg-emerald-50 rounded-lg border border-emerald-100 hover:bg-emerald-100 transition-colors cursor-pointer"
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <i className="ri-add-circle-line text-emerald-700"></i>
                                    <span className="font-semibold text-emerald-900 text-sm">
                                      Complementos Adicionados
                                    </span>
                                    <span className="px-2 py-0.5 bg-emerald-200 text-emerald-800 text-xs font-bold rounded-full">
                                      {order.complements.reduce((total: number, comp: any) => 
                                        total + comp.items.length, 0
                                      )}
                                    </span>
                                  </div>
                                  <i className={`ri-arrow-${expandedOrders[order.id] ? 'up' : 'down'}-s-line text-emerald-700 text-xl transition-transform`}></i>
                                </div>
                              </button>

                              {/* Conteúdo expansível */}
                              {expandedOrders[order.id] && (
                                <div className="mt-2 p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                                  <div className="space-y-2">
                                    {order.complements.map((comp: any) => {
                                      const group = complementGroupsData.find((g) => g.id === comp.groupId);
                                      return (
                                        <div key={comp.groupId} className="text-sm">
                                          <p className="font-medium text-emerald-800 mb-1">
                                            {group?.name}:
                                          </p>
                                          <div className="pl-3 space-y-1">
                                            {comp.items.map((c: any) => {
                                              const complement = complements.find((cm) => cm.id === c.complementId);
                                              const groupComplement = group?.complements.find(
                                                (gc) => gc.complementId === c.complementId
                                              );
                                              const price = groupComplement?.price || 0;
                                              
                                              return (
                                                <div key={c.complementId} className="flex items-center justify-between">
                                                  <div className="flex items-center gap-2">
                                                    <i className="ri-checkbox-circle-fill text-emerald-600 text-xs"></i>
                                                    <span className="text-gray-700">
                                                      {complement?.name}
                                                      {c.quantity > 1 && (
                                                        <span className="text-gray-500 ml-1">
                                                          (x{c.quantity})
                                                        </span>
                                                      )}
                                                    </span>
                                                  </div>
                                                  <span className={`font-semibold text-xs ${
                                                    price > 0 ? 'text-emerald-700' : 'text-gray-500'
                                                  }`}>
                                                    {price > 0 ? (
                                                      <>
                                                        + R$ {(price * (c.quantity || 1)).toFixed(2)}
                                                      </>
                                                    ) : (
                                                      'R$ 0,00'
                                                    )}
                                                  </span>
                                                </div>
                                              );
                                            })}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Summary */}
            <div>
              <div className="bg-white rounded-xl border border-gray-200 p-6 sticky top-24">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Resumo</h2>
                <div className="space-y-3">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>R$ {subtotal.toFixed(2)}</span>
                  </div>
                  
                  {/* Taxa de Serviço com Edição */}
                  <div className="flex justify-between items-center text-gray-600">
                    <div className="flex items-center gap-2">
                      <span>Taxa de Serviço ({table.commission}%)</span>
                      <button
                        onClick={() => {
                          setTempCommission(table.commission);
                          setShowEditCommission(true);
                        }}
                        className="w-6 h-6 flex items-center justify-center hover:bg-gray-100 rounded transition-colors cursor-pointer"
                        title="Editar taxa de serviço"
                      >
                        <i className="ri-edit-line text-sm text-blue-600"></i>
                      </button>
                    </div>
                    <span>R$ {commissionValue.toFixed(2)}</span>
                  </div>

                  {/* Desconto com Edição */}
                  <div className="flex justify-between items-center text-emerald-600">
                    <div className="flex items-center gap-2">
                      <span>
                        Desconto {discountType === 'percentage' ? `(${discount}%)` : ''}
                      </span>
                      <button
                        onClick={() => {
                          setTempDiscount(discount);
                          setTempDiscountValue(tempDiscountValue);
                          setShowEditDiscount(true);
                        }}
                        className="w-6 h-6 flex items-center justify-center hover:bg-emerald-100 rounded transition-colors cursor-pointer"
                        title="Editar desconto"
                      >
                        <i className="ri-edit-line text-sm text-emerald-700"></i>
                      </button>
                    </div>
                    <span>- R$ {discountValue.toFixed(2)}</span>
                  </div>

                  <div className="pt-3 border-t border-gray-200">
                    <div className="flex justify-between text-lg font-bold text-gray-900">
                      <span>Total</span>
                      <span>R$ {totalBill.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Pagamentos Realizados */}
                  {table.payments.length > 0 && (
                    <div className="pt-3 border-t border-gray-200">
                      <h3 className="text-sm font-bold text-gray-900 mb-3">Pagamentos Realizados</h3>
                      <div className="space-y-2">
                        {table.payments.map((payment) => (
                          <div key={payment.id} className="flex items-center justify-between text-sm bg-blue-50 p-2 rounded-lg group">
                            <div className="flex items-center gap-2 flex-1">
                              <i className={`${
                                payment.method === 'Dinheiro' ? 'ri-money-dollar-circle-line' :
                                payment.method === 'PIX' ? 'ri-qr-code-line' :
                                'ri-bank-card-line'
                              } text-blue-600`}></i>
                              <div className="flex-1">
                                <p className="font-medium text-gray-900">
                                  {payment.method}
                                  {payment.flag && ` - ${payment.flag}`}
                                </p>
                                {payment.change && payment.change > 0 && (
                                  <p className="text-xs text-gray-600">
                                    Troco: R$ {payment.change.toFixed(2)}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-blue-700">
                                R$ {payment.amount.toFixed(2)}
                              </span>
                              <button
                                onClick={() => handleDeletePayment(payment.id)}
                                className="w-7 h-7 flex items-center justify-center hover:bg-red-100 text-red-600 rounded transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
                                title="Excluir pagamento"
                              >
                                <i className="ri-delete-bin-line text-base"></i>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      <div className="mt-3 pt-3 border-t border-blue-200">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Total Pago</span>
                          <span className="font-bold text-blue-700">R$ {totalPaid.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-base font-bold mt-2">
                          <span className={remainingBalance > 0 ? 'text-red-600' : 'text-emerald-600'}>
                            {remainingBalance > 0 ? 'Saldo Devedor' : 'Pago'}
                          </span>
                          <span className={remainingBalance > 0 ? 'text-red-600' : 'text-emerald-600'}>
                            R$ {Math.abs(remainingBalance).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Botão Adicionar Pagamento */}
                  {remainingBalance > 0.01 && table.status !== 'Livre' && (
                    <button
                      onClick={handleOpenPaymentModal}
                      className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-bold whitespace-nowrap cursor-pointer shadow-md hover:shadow-lg"
                    >
                      <i className="ri-money-dollar-circle-line text-lg"></i>
                      <span>Adicionar Pagamento</span>
                    </button>
                  )}

                  {/* Botão Fechar Mesa (quando pago) */}
                  {remainingBalance <= 0.01 && totalPaid > 0 && table.status !== 'Livre' && (
                    <button
                      onClick={handleCloseTable}
                      className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-bold whitespace-nowrap cursor-pointer shadow-md hover:shadow-lg"
                    >
                      <i className="ri-check-double-line text-lg"></i>
                      <span>Fechar Mesa</span>
                    </button>
                  )}

                  {/* Botão Enviar Pedido */}
                  {table.status === 'Aberta' && table.orders.length > 0 && hasUnsent && (
                    <button
                      onClick={handleSendOrder}
                      className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-bold whitespace-nowrap cursor-pointer shadow-md hover:shadow-lg"
                    >
                      <i className="ri-send-plane-fill text-lg"></i>
                      <span>Enviar Pedido</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal Adicionar Produto */}
      {showAddProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-gray-200 flex-shrink-0">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    {selectedProduct ? (isEditMode ? 'Editar Produto' : 'Adicionar Produto') : 'Selecione um Produto'}
                  </h3>
                  {selectedProduct && (
                    <p className="text-sm text-gray-500 mt-1">
                      Configure os complementos e quantidade
                    </p>
                  )}
                </div>
                <button
                  onClick={() => {
                    setShowAddProduct(false);
                    setSelectedProduct(null);
                    setProductQuantity(1);
                    setSelectedComplements({});
                    setValidationErrors({});
                    setIsEditMode(false);
                    setEditingOrderId(null);
                  }}
                  className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-200 transition-colors cursor-pointer flex-shrink-0"
                >
                  <i className="ri-arrow-left-line text-xl text-gray-600"></i>
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              {!selectedProduct ? (
                <div className="p-6">
                  {/* Search and Filters */}
                  <div className="mb-6">
                    <div className="relative mb-4">
                      <i className="ri-search-line absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg"></i>
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Buscar produtos..."
                        className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </div>

                    {/* Categories */}
                    <div className="flex gap-2 overflow-x-auto pb-2">
                      <button
                        onClick={() => setSelectedCategory('all')}
                        className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors cursor-pointer ${
                          selectedCategory === 'all'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        Todos
                      </button>
                      {sortedCategories.map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => setSelectedCategory(cat.id)}
                          className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors cursor-pointer ${
                            selectedCategory === cat.id
                              ? 'bg-emerald-600 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {cat.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Products Grid */}
                  {filteredProducts.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i className="ri-search-line text-4xl text-gray-400"></i>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Nenhum produto encontrado
                      </h3>
                      <p className="text-gray-500">
                        Tente buscar por outro termo ou categoria
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredProducts.map((product) => (
                        <button
                          key={product.id}
                          onClick={() => {
                            setSelectedProduct(product);
                            setProductQuantity(1);
                            setSelectedComplements({});
                            setValidationErrors({});
                          }}
                          className="bg-white border-2 border-gray-200 rounded-xl p-4 hover:border-emerald-500 hover:shadow-lg transition-all cursor-pointer text-left group"
                        >
                          {product.image && (
                            <div className="w-full h-40 mb-3 overflow-hidden rounded-lg">
                              <img
                                src={product.image}
                                alt={product.name}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                              />
                            </div>
                          )}
                          <h4 className="font-bold text-gray-900 mb-2 text-base">
                            {product.name}
                          </h4>
                          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                            {product.description}
                          </p>
                          <div className="flex items-center justify-between">
                            <span className="text-xl font-bold text-emerald-600">
                              R$ {product.price.toFixed(2)}
                            </span>
                            <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center group-hover:bg-emerald-600 transition-colors">
                              <i className="ri-add-line text-emerald-600 group-hover:text-white text-lg"></i>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-6">
                  {/* Product Info */}
                  <div className="bg-gray-50 rounded-xl p-4 mb-6 flex gap-4">
                    {selectedProduct.image && (
                      <div className="w-24 h-24 flex-shrink-0">
                        <img
                          src={selectedProduct.image}
                          alt={selectedProduct.name}
                          className="w-full h-full object-cover rounded-lg"
                        />
                      </div>
                    )}
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-900 text-lg mb-1">
                        {selectedProduct.name}
                      </h4>
                      <p className="text-sm text-gray-600 mb-2">
                        {selectedProduct.description}
                      </p>
                      <p className="text-xl font-bold text-emerald-600">
                        R$ {selectedProduct.price.toFixed(2)}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedProduct(null);
                        setProductQuantity(1);
                        setSelectedComplements({});
                        setValidationErrors({});
                      }}
                      className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-200 transition-colors cursor-pointer flex-shrink-0"
                    >
                      <i className="ri-arrow-left-line text-xl text-gray-600"></i>
                    </button>
                  </div>

                  {/* Quantity */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Quantidade
                    </label>
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => setProductQuantity(Math.max(1, productQuantity - 1))}
                        className="w-12 h-12 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <i className="ri-subtract-line text-xl"></i>
                      </button>
                      <input
                        type="number"
                        value={productQuantity}
                        onChange={(e) => setProductQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                        className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-center text-xl font-bold"
                        min="1"
                      />
                      <button
                        onClick={() => setProductQuantity(productQuantity + 1)}
                        className="w-12 h-12 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <i className="ri-add-line text-xl"></i>
                      </button>
                    </div>
                  </div>

                  {/* Complements */}
                  {selectedProduct.complementGroups && selectedProduct.complementGroups.length > 0 && (
                    <div className="space-y-6">
                      <h4 className="text-lg font-bold text-gray-900">Complementos</h4>
                      {complementGroupsData
                        .filter((g) => selectedProduct.complementGroups?.includes(g.id))
                        .map((group) => {
                          // Calcular total de itens selecionados neste grupo
                          const totalSelected = (selectedComplements[group.id] || []).reduce(
                            (sum, item) => sum + item.quantity,
                            0
                          );

                          return (
                            <div key={group.id} className="bg-gray-50 rounded-xl p-4">
                              <div className="flex items-start justify-between mb-4">
                                <div>
                                  <h5 className="font-bold text-gray-900 mb-1">{group.name}</h5>
                                  <p className="text-sm text-gray-600">
                                    {group.minQuantity > 0 && `Mínimo: ${group.minQuantity} • `}
                                    Máximo: {group.maxQuantity}
                                  </p>
                                </div>
                                {group.required && (
                                  <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-bold rounded">
                                    Obrigatório
                                  </span>
                                )}
                              </div>

                              {validationErrors[group.id] && (
                                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
                                  <i className="ri-error-warning-line text-red-600"></i>
                                  <span className="text-sm text-red-700 font-medium">
                                    {validationErrors[group.id]}
                                  </span>
                                </div>
                              )}

                              {/* Complement Options */}
                              <div className="space-y-3">
                                {group.complements.map((complementItem) => {
                                  const complement = complements.find(
                                    (c) => c.id === complementItem.complementId,
                                  );
                                  if (!complement || complement.status === 'inactive') return null;

                                  const selectedItem = selectedComplements[group.id]?.find(
                                    (i) => i.complementId === complement.id,
                                  );
                                  const quantity = selectedItem?.quantity || 0;
                                  const isSelected = quantity > 0;

                                  return (
                                    <div
                                      key={complement.id}
                                      className={`border-2 rounded-lg p-4 transition-all cursor-pointer ${
                                        isSelected
                                          ? 'border-emerald-500 bg-emerald-50'
                                          : 'border-gray-200 bg-white hover:border-emerald-300'
                                      }`}
                                      onClick={() => {
                                        if (!isSelected && totalSelected < group.maxQuantity) {
                                          handleComplementChange(group.id, complement.id, 1);
                                        }
                                      }}
                                    >
                                      <div className="flex items-start gap-4">
                                        {/* Image */}
                                        <div className="relative w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                                          <img
                                            src={complement.image}
                                            alt={complement.name}
                                            className="w-full h-full object-cover object-top"
                                          />
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                          <div className="flex items-start justify-between gap-3 mb-2">
                                            <div className="flex-1">
                                              <h5 className="text-sm font-bold text-gray-900 mb-1">
                                                {complement.name}
                                              </h5>
                                              {complement.description && (
                                                <p className="text-xs text-gray-600 line-clamp-2 mb-2">
                                                  {complement.description}
                                                </p>
                                              )}
                                            </div>

                                            {/* Price */}
                                            <div className="text-right flex-shrink-0">
                                              {complementItem.price > 0 ? (
                                                <span className="text-sm font-bold text-emerald-600">
                                                  + R$ {complementItem.price.toFixed(2)}
                                                </span>
                                              ) : (
                                                <span className="text-sm font-bold text-gray-600">
                                                  Grátis
                                                </span>
                                              )}
                                            </div>
                                          </div>

                                          {/* Quantity Controls */}
                                          {isSelected && (
                                            <div className="flex items-center gap-3 mt-3 pt-3 border-t border-gray-200">
                                              <span className="text-xs font-medium text-gray-700">
                                                Quantidade:
                                              </span>
                                              <div className="flex items-center gap-2">
                                                <button
                                                  type="button"
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    if (quantity > 0) {
                                                      handleComplementChange(
                                                        group.id,
                                                        complement.id,
                                                        quantity - 1,
                                                      );
                                                    }
                                                  }}
                                                  className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors cursor-pointer"
                                                >
                                                  <i className="ri-subtract-line"></i>
                                                </button>
                                                <span className="w-12 text-center font-bold text-gray-900">
                                                  {quantity}
                                                </span>
                                                <button
                                                  type="button"
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    if (totalSelected < group.maxQuantity) {
                                                      handleComplementChange(
                                                        group.id,
                                                        complement.id,
                                                        quantity + 1,
                                                      );
                                                    }
                                                  }}
                                                  disabled={totalSelected >= group.maxQuantity}
                                                  className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
                                                >
                                                  <i className="ri-add-line"></i>
                                                </button>
                                                {quantity > 1 && complementItem.price > 0 && (
                                                  <span className="text-xs text-gray-600 ml-auto">
                                                    Subtotal: R${' '}
                                                    {(complementItem.price * quantity).toFixed(2)}
                                                  </span>
                                                )}
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            {selectedProduct && (
              <div className="p-6 border-t border-gray-200 bg-gray-50 flex-shrink-0">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-gray-700 font-medium">Total:</span>
                  <span className="text-3xl font-bold text-emerald-600">
                    R$ {calculateTotalPrice().toFixed(2)}
                  </span>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setSelectedProduct(null);
                      setProductQuantity(1);
                      setSelectedComplements({});
                      setValidationErrors({});
                    }}
                    className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors font-medium whitespace-nowrap cursor-pointer"
                  >
                    Voltar
                  </button>
                  <button
                    onClick={handleAddToOrder}
                    className="flex-1 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-bold whitespace-nowrap cursor-pointer shadow-lg hover:shadow-xl"
                  >
                    <i className="ri-check-line text-lg mr-2"></i>
                    {isEditMode ? 'Salvar Alterações' : 'Adicionar ao Pedido'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Adicionar Pagamento */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 sticky top-0 bg-white rounded-t-xl">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900">Adicionar Pagamento</h3>
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <i className="ri-close-line text-xl text-gray-500"></i>
                </button>
              </div>
            </div>

            <div className="p-6">
              {/* Saldo Devedor */}
              <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4 mb-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-red-900">Saldo Devedor</span>
                  <span className="text-2xl font-bold text-red-700">
                    R$ {remainingBalance.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Forma de Pagamento */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Forma de Pagamento
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => {
                      setPaymentMethod('Dinheiro');
                      setPaymentFlag('');
                    }}
                    className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${
                      paymentMethod === 'Dinheiro'
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    <i className="ri-money-dollar-circle-line text-3xl text-blue-600 mb-2"></i>
                    <p className="font-medium text-gray-900">Dinheiro</p>
                  </button>
                  <button
                    onClick={() => {
                      setPaymentMethod('PIX');
                      setPaymentFlag('');
                    }}
                    className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${
                      paymentMethod === 'PIX'
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    <i className="ri-qr-code-line text-3xl text-blue-600 mb-2"></i>
                    <p className="font-medium text-gray-900">PIX</p>
                  </button>
                  <button
                    onClick={() => {
                      setPaymentMethod('Crédito');
                      setPaymentFlag('');
                    }}
                    className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${
                      paymentMethod === 'Crédito'
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    <i className="ri-bank-card-line text-3xl text-blue-600 mb-2"></i>
                    <p className="font-medium text-gray-900">Crédito</p>
                  </button>
                  <button
                    onClick={() => {
                      setPaymentMethod('Débito');
                      setPaymentFlag('');
                    }}
                    className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${
                      paymentMethod === 'Débito'
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    <i className="ri-bank-card-2-line text-3xl text-blue-600 mb-2"></i>
                    <p className="font-medium text-gray-900">Débito</p>
                  </button>
                </div>
              </div>

              {/* Bandeiras do Cartão */}
              {(paymentMethod === 'Crédito' || paymentMethod === 'Débito') && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Bandeira do Cartão
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {(paymentMethod === 'Crédito' ? creditFlags : debitFlags).map((flag) => (
                      <button
                        key={flag}
                        onClick={() => setPaymentFlag(flag)}
                        className={`px-3 py-2 rounded-lg font-medium text-sm transition-all cursor-pointer ${
                          paymentFlag === flag
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {flag}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Valor do Pagamento */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Valor do Pagamento (R$)
                </label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setPaymentAmount(parseFloat(Math.max(0, paymentAmount - 1).toFixed(2)))}
                    className="w-10 h-10 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors cursor-pointer"
                  >
                    <i className="ri-subtract-line text-lg"></i>
                  </button>
                  <div className="flex-1 relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
                      R$
                    </span>
                    <input
                      type="number"
                      value={paymentAmount.toFixed(2)}
                      onChange={(e) => {
                        const value = parseFloat(e.target.value) || 0;
                        setPaymentAmount(parseFloat(Math.max(0, Math.min(remainingBalance, value)).toFixed(2)));
                      }}
                      className="w-full pl-12 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center text-lg font-bold"
                      min="0"
                      max={remainingBalance}
                      step="0.01"
                    />
                  </div>
                  <button
                    onClick={() => setPaymentAmount(parseFloat(Math.min(remainingBalance, paymentAmount + 1).toFixed(2)))}
                    className="w-10 h-10 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors cursor-pointer"
                  >
                    <i className="ri-add-line text-lg"></i>
                  </button>
                </div>
                <button
                  onClick={() => setPaymentAmount(parseFloat(remainingBalance.toFixed(2)))}
                  className="w-full mt-2 px-4 py-2 bg-blue-50 border-2 border-blue-200 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors font-medium cursor-pointer"
                >
                  Pagar Valor Total
                </button>
              </div>

              {/* Dinheiro - Valor Recebido */}
              {paymentMethod === 'Dinheiro' && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Valor Recebido (R$) <span className="text-gray-500 text-xs">(opcional)</span>
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setCashReceived(parseFloat(Math.max(0, cashReceived - 1).toFixed(2)))}
                      className="w-10 h-10 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors cursor-pointer"
                    >
                      <i className="ri-subtract-line text-lg"></i>
                    </button>
                    <div className="flex-1 relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
                        R$
                      </span>
                      <input
                        type="number"
                        value={cashReceived > 0 ? cashReceived.toFixed(2) : ''}
                        onChange={(e) => setCashReceived(parseFloat(Math.max(0, parseFloat(e.target.value) || 0).toFixed(2)))}
                        className="w-full pl-12 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center text-lg font-bold"
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                      />
                    </div>
                    <button
                      onClick={() => setCashReceived(parseFloat((cashReceived + 1).toFixed(2)))}
                      className="w-10 h-10 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors cursor-pointer"
                    >
                      <i className="ri-add-line text-lg"></i>
                    </button>
                  </div>
                  
                  {/* Botões de Atalho */}
                  <div className="grid grid-cols-4 gap-2 mt-2">
                    {[20, 50, 100, 200].map((value) => (
                      <button
                        key={value}
                        onClick={() => setCashReceived(value)}
                        className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium text-sm cursor-pointer"
                      >
                        R$ {value}
                      </button>
                    ))}
                  </div>

                  <p className="text-sm text-gray-500 mt-2">
                    Deixe em branco se o cliente pagou o valor exato
                  </p>

                  {/* Troco */}
                  {cashReceived > 0 && cashReceived >= paymentAmount && paymentAmount > 0 && (
                    <div className="mt-4 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-emerald-900">Troco</span>
                        <span className="text-xl font-bold text-emerald-700">
                          R$ {(cashReceived - paymentAmount).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Botões */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium whitespace-nowrap cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleAddPayment}
                  className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
                >
                  Confirmar Pagamento
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Confirmação de Exclusão */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
            <div className="p-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-delete-bin-line text-3xl text-red-600"></i>
              </div>
              
              <h3 className="text-xl font-bold text-gray-900 text-center mb-2">
                Excluir Produto?
              </h3>
              <p className="text-gray-600 text-center mb-6">
                Tem certeza que deseja excluir este produto do pedido?
              </p>

              {/* Campo de Motivo (Opcional) */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Motivo da exclusão <span className="text-gray-400">(opcional)</span>
                </label>
                <textarea
                  value={deleteReason}
                  onChange={(e) => setDeleteReason(e.target.value)}
                  placeholder="Ex: Cliente mudou de ideia, pedido duplicado..."
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm resize-none"
                  rows={3}
                />
              </div>

              {/* Botões */}
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setDeleteOrderId(null);
                    setDeleteReason('');
                  }}
                  className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium whitespace-nowrap cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
                >
                  Sim, Excluir
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Confirmação de Exclusão de Pagamento */}
      {showDeletePayment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
            <div className="p-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-delete-bin-line text-3xl text-red-600"></i>
              </div>
              
              <h3 className="text-xl font-bold text-gray-900 text-center mb-2">
                Excluir Pagamento?
              </h3>
              <p className="text-gray-600 text-center mb-6">
                Tem certeza que deseja excluir este pagamento? Esta ação não pode ser desfeita.
              </p>

              {/* Botões */}
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowDeletePayment(false);
                    setDeletePaymentId(null);
                  }}
                  className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium whitespace-nowrap cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmDeletePayment}
                  className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
                >
                  Sim, Excluir
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Editar Taxa de Serviço */}
      {showEditCommission && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">Editar Taxa de Serviço</h3>
                <button
                  onClick={() => setShowEditCommission(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <i className="ri-close-line text-xl text-gray-500"></i>
                </button>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Percentual da Taxa (%)
                </label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setTempCommission(Math.max(0, tempCommission - 1))}
                    className="w-10 h-10 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors cursor-pointer"
                  >
                    <i className="ri-subtract-line text-lg"></i>
                  </button>
                  <input
                    type="number"
                    value={tempCommission}
                    onChange={(e) => setTempCommission(Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)))}
                    className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center text-lg font-bold"
                    min="0"
                    max="100"
                    step="0.5"
                  />
                  <button
                    onClick={() => setTempCommission(Math.min(100, tempCommission + 1))}
                    className="w-10 h-10 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors cursor-pointer"
                  >
                    <i className="ri-add-line text-lg"></i>
                  </button>
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  Valor: R$ {((subtotal * tempCommission) / 100).toFixed(2)}
                </p>
              </div>

              {/* Botões de Atalho */}
              <div className="grid grid-cols-4 gap-2 mb-6">
                <button
                  onClick={() => setTempCommission(0)}
                  className={`px-3 py-2 rounded-lg font-medium text-sm transition-colors cursor-pointer ${
                    tempCommission === 0
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  0%
                </button>
                <button
                  onClick={() => setTempCommission(5)}
                  className={`px-3 py-2 rounded-lg font-medium text-sm transition-colors cursor-pointer ${
                    tempCommission === 5
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  5%
                </button>
                <button
                  onClick={() => setTempCommission(10)}
                  className={`px-3 py-2 rounded-lg font-medium text-sm transition-colors cursor-pointer ${
                    tempCommission === 10
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  10%
                </button>
                <button
                  onClick={() => setTempCommission(15)}
                  className={`px-3 py-2 rounded-lg font-medium text-sm transition-colors cursor-pointer ${
                    tempCommission === 15
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  15%
                </button>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowEditCommission(false)}
                  className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium whitespace-nowrap cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveCommission}
                  className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
                >
                  Salvar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Editar Desconto */}
      {showEditDiscount && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">Aplicar Desconto</h3>
                <button
                  onClick={() => setShowEditDiscount(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <i className="ri-close-line text-xl text-gray-500"></i>
                </button>
              </div>

              {/* Tipo de Desconto */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Tipo de Desconto
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setDiscountType('percentage')}
                    className={`px-4 py-3 rounded-lg font-medium text-sm transition-all cursor-pointer ${
                      discountType === 'percentage'
                        ? 'bg-emerald-600 text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <i className="ri-percent-line text-lg mb-1"></i>
                    <div>Porcentagem</div>
                  </button>
                  <button
                    onClick={() => setDiscountType('value')}
                    className={`px-4 py-3 rounded-lg font-medium text-sm transition-all cursor-pointer ${
                      discountType === 'value'
                        ? 'bg-emerald-600 text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <i className="ri-money-dollar-circle-line text-lg mb-1"></i>
                    <div>Valor (R$)</div>
                  </button>
                </div>
              </div>

              {/* Desconto em Porcentagem */}
              {discountType === 'percentage' && (
                <>
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Percentual de Desconto (%)
                    </label>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setTempDiscount(Math.max(0, tempDiscount - 1))}
                        className="w-10 h-10 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <i className="ri-subtract-line text-lg"></i>
                      </button>
                      <input
                        type="number"
                        value={tempDiscount}
                        onChange={(e) => setTempDiscount(Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)))}
                        className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-center text-lg font-bold"
                        min="0"
                        max="100"
                        step="0.5"
                      />
                      <button
                        onClick={() => setTempDiscount(Math.min(100, tempDiscount + 1))}
                        className="w-10 h-10 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <i className="ri-add-line text-lg"></i>
                      </button>
                    </div>
                    <p className="text-sm text-gray-500 mt-2">
                      Valor do desconto: R$ {((subtotal * tempDiscount) / 100).toFixed(2)}
                    </p>
                  </div>

                  {/* Botões de Atalho */}
                  <div className="grid grid-cols-4 gap-2 mb-6">
                    <button
                      onClick={() => setTempDiscount(0)}
                      className={`px-3 py-2 rounded-lg font-medium text-sm transition-colors cursor-pointer ${
                        tempDiscount === 0
                          ? 'bg-emerald-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      0%
                    </button>
                    <button
                      onClick={() => setTempDiscount(5)}
                      className={`px-3 py-2 rounded-lg font-medium text-sm transition-colors cursor-pointer ${
                        tempDiscount === 5
                          ? 'bg-emerald-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      5%
                    </button>
                    <button
                      onClick={() => setTempDiscount(10)}
                      className={`px-3 py-2 rounded-lg font-medium text-sm transition-colors cursor-pointer ${
                        tempDiscount === 10
                          ? 'bg-emerald-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      10%
                    </button>
                    <button
                      onClick={() => setTempDiscount(15)}
                      className={`px-3 py-2 rounded-lg font-medium text-sm transition-colors cursor-pointer ${
                        tempDiscount === 15
                          ? 'bg-emerald-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      15%
                    </button>
                  </div>

                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 mb-6">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-emerald-900">Total com desconto:</span>
                      <span className="text-xl font-bold text-emerald-700">
                        R$ {(subtotal + commissionValue - (subtotal * tempDiscount) / 100).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </>
              )}

              {/* Desconto em Valor (R$) */}
              {discountType === 'value' && (
                <>
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Valor do Desconto (R$)
                    </label>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setTempDiscountValue(Math.max(0, tempDiscountValue - 1))}
                        className="w-10 h-10 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <i className="ri-subtract-line text-lg"></i>
                      </button>
                      <div className="flex-1 relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
                          R$
                        </span>
                        <input
                          type="number"
                          value={tempDiscountValue}
                          onChange={(e) => {
                            const value = parseFloat(e.target.value) || 0;
                            setTempDiscountValue(Math.max(0, Math.min(subtotal + commissionValue, value)));
                          }}
                          className="w-full pl-12 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-center text-lg font-bold"
                          min="0"
                          max={subtotal + commissionValue}
                          step="0.01"
                        />
                      </div>
                      <button
                        onClick={() => setTempDiscountValue(Math.min(subtotal + commissionValue, tempDiscountValue + 1))}
                        className="w-10 h-10 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <i className="ri-add-line text-lg"></i>
                      </button>
                    </div>
                    <p className="text-sm text-gray-500 mt-2">
                      Máximo: R$ {(subtotal + commissionValue).toFixed(2)}
                    </p>
                  </div>

                  {/* Botões de Atalho em Reais */}
                  <div className="grid grid-cols-4 gap-2 mb-6">
                    <button
                      onClick={() => setTempDiscountValue(0)}
                      className={`px-3 py-2 rounded-lg font-medium text-sm transition-colors cursor-pointer ${
                        tempDiscountValue === 0
                          ? 'bg-emerald-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      R$ 0
                    </button>
                    <button
                      onClick={() => setTempDiscountValue(Math.min(subtotal + commissionValue, 2))}
                      className={`px-3 py-2 rounded-lg font-medium text-sm transition-colors cursor-pointer ${
                        tempDiscountValue === 2
                          ? 'bg-emerald-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      R$ 2
                    </button>
                    <button
                      onClick={() => setTempDiscountValue(Math.min(subtotal + commissionValue, 5))}
                      className={`px-3 py-2 rounded-lg font-medium text-sm transition-colors cursor-pointer ${
                        tempDiscountValue === 5
                          ? 'bg-emerald-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      R$ 5
                    </button>
                    <button
                      onClick={() => setTempDiscountValue(Math.min(subtotal + commissionValue, 10))}
                      className={`px-3 py-2 rounded-lg font-medium text-sm transition-colors cursor-pointer ${
                        tempDiscountValue === 10
                          ? 'bg-emerald-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      R$ 10
                    </button>
                  </div>

                  {/* Botão para Arredondar */}
                  <button
                    onClick={() => {
                      const currentTotal = subtotal + commissionValue;
                      const roundedTotal = Math.floor(currentTotal);
                      const discountToRound = currentTotal - roundedTotal;
                      setTempDiscountValue(parseFloat(discountToRound.toFixed(2)));
                    }}
                    className="w-full mb-6 px-4 py-3 bg-blue-50 border-2 border-blue-200 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors font-medium cursor-pointer flex items-center justify-center gap-2"
                  >
                    <i className="ri-calculator-line text-lg"></i>
                    <span>Arredondar para R$ {Math.floor(subtotal + commissionValue)},00</span>
                  </button>

                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 mb-6">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-emerald-900">Total com desconto:</span>
                      <span className="text-xl font-bold text-emerald-700">
                        R$ {(subtotal + commissionValue - tempDiscountValue).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setShowEditDiscount(false)}
                  className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium whitespace-nowrap cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveDiscount}
                  className="flex-1 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
                >
                  Aplicar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
