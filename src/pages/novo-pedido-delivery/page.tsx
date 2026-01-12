import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/feature/Sidebar';
import { products } from '../../mocks/products';
import { categories } from '../../mocks/categories';
import { complementGroupsData } from '../../mocks/complementGroupsData';
import { complements } from '../../mocks/complements';

interface SelectedComplement {
  complementId: string;
  quantity: number;
}

interface CartItem {
  id: string;
  productId: string;
  productName: string;
  productImage?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  complements: any[];
}

interface CustomerData {
  name: string;
  phone: string;
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
}

interface PaymentMethod {
  id: string;
  type: 'Dinheiro' | 'PIX' | 'Crédito' | 'Débito';
  amount: number;
  cardBrand?: string;
  changeFor?: number;
}

// Taxas de entrega por bairro
const deliveryFees: Record<string, number> = {
  'Centro': 5.00,
  'Bela Vista': 8.00,
  'Consolação': 6.00,
  'Jardins': 7.00,
  'Pinheiros': 9.00,
  'Vila Madalena': 10.00,
  'Moema': 12.00,
  'Itaim Bibi': 11.00,
  'Perdizes': 8.00,
  'Higienópolis': 6.00
};

type OrderStatus = 'Pendente' | 'Aceito' | 'Em preparo' | 'Em rota de entrega' | 'Concluído' | 'Cancelado';

export default function NovoDeliveryPage() {
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingItem, setEditingItem] = useState<CartItem | null>(null);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [customerData, setCustomerData] = useState<CustomerData>({
    name: '',
    phone: '',
    cep: '',
    street: '',
    number: '',
    complement: '',
    neighborhood: ''
  });
  const [payments, setPayments] = useState<PaymentMethod[]>([]);
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [showDiscountModal, setShowDiscountModal] = useState(false);
  const [discountType, setDiscountType] = useState<'percentage' | 'value'>('percentage');
  const [discountValue, setDiscountValue] = useState(0);
  const [orderStatus, setOrderStatus] = useState<OrderStatus>('Pendente');
  const [showStatusModal, setShowStatusModal] = useState(false);
  
  // Estados para o modal de produto
  const [productQuantity, setProductQuantity] = useState(1);
  const [selectedComplements, setSelectedComplements] = useState<Record<string, SelectedComplement[]>>({});
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // Filtrar produtos ativos
  const activeProducts = products.filter(p => p.status === 'Ativo');
  
  // Filtrar categorias ativas
  const activeCategories = categories.filter(cat => 
    activeProducts.some(p => p.category === cat.id)
  );

  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch && p.status === 'Ativo';
  });

  const subtotal = cart.reduce((sum, item) => sum + item.totalPrice, 0);
  const total = subtotal + deliveryFee - discount;
  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
  const remainingBalance = total - totalPaid;

  useEffect(() => {
    if (customerData.neighborhood) {
      const fee = deliveryFees[customerData.neighborhood] || 0;
      setDeliveryFee(fee);
    }
  }, [customerData.neighborhood]);

  const handleProductClick = (product: any) => {
    setSelectedProduct(product);
    setEditingItem(null);
    setProductQuantity(1);
    setSelectedComplements({});
    setValidationErrors({});
    setShowProductModal(true);
  };

  const calculateComplementsPrice = (): number => {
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

  const calculateTotalPrice = (): number => {
    if (!selectedProduct) return 0;
    const complementsPrice = calculateComplementsPrice();
    return (selectedProduct.price + complementsPrice) * productQuantity;
  };

  const validateComplementGroups = (): boolean => {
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

  const handleAddToCart = () => {
    if (!selectedProduct) return;
    if (!validateComplementGroups()) return;

    const complementsPrice = calculateComplementsPrice();
    const unitPrice = selectedProduct.price + complementsPrice;
    const totalPrice = unitPrice * productQuantity;

    const complementsArray = Object.entries(selectedComplements).map(([groupId, items]) => ({
      groupId,
      items: items.map((i: SelectedComplement) => ({
        complementId: i.complementId,
        quantity: i.quantity,
      })),
    }));

    if (editingItem) {
      setCart(cart.map(item =>
        item.id === editingItem.id
          ? {
              ...item,
              quantity: productQuantity,
              unitPrice,
              totalPrice,
              complements: complementsArray
            }
          : item
      ));
    } else {
      const newItem: CartItem = {
        id: Date.now().toString(),
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        productImage: selectedProduct.image,
        quantity: productQuantity,
        unitPrice,
        totalPrice,
        complements: complementsArray
      };
      setCart([...cart, newItem]);
    }

    setShowProductModal(false);
    setSelectedProduct(null);
    setProductQuantity(1);
    setSelectedComplements({});
    setValidationErrors({});
    setEditingItem(null);
  };

  const handleEditItem = (item: CartItem) => {
    const product = activeProducts.find(p => p.id === item.productId);
    if (product) {
      setSelectedProduct(product);
      setProductQuantity(item.quantity);
      setEditingItem(item);

      const reconstructedComplements: Record<string, SelectedComplement[]> = {};
      item.complements.forEach((comp: any) => {
        reconstructedComplements[comp.groupId] = comp.items.map((compItem: any) => ({
          complementId: compItem.complementId,
          quantity: compItem.quantity
        }));
      });
      setSelectedComplements(reconstructedComplements);
      setShowProductModal(true);
    }
  };

  const handleRemoveItem = (itemId: string) => {
    if (confirm('Deseja remover este item do pedido?')) {
      setCart(cart.filter(item => item.id !== itemId));
    }
  };

  const handleSaveCustomer = () => {
    if (!customerData.name || !customerData.phone || !customerData.street || 
        !customerData.number || !customerData.neighborhood) {
      alert('Por favor, preencha todos os campos obrigatórios');
      return;
    }
    setShowCustomerModal(false);
  };

  const handleApplyDiscount = () => {
    let calculatedDiscount = 0;
    
    if (discountType === 'percentage') {
      calculatedDiscount = (subtotal * discountValue) / 100;
    } else {
      calculatedDiscount = discountValue;
    }

    if (calculatedDiscount > subtotal) {
      alert('O desconto não pode ser maior que o subtotal');
      return;
    }

    setDiscount(calculatedDiscount);
    setShowDiscountModal(false);
  };

  const handleAddPayment = (payment: PaymentMethod) => {
    setPayments([...payments, payment]);
  };

  const handleRemovePayment = (paymentId: string) => {
    if (confirm('Deseja remover este pagamento?')) {
      setPayments(payments.filter(p => p.id !== paymentId));
    }
  };

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case 'Pendente':
        return 'bg-amber-500 text-white';
      case 'Aceito':
        return 'bg-blue-500 text-white';
      case 'Em preparo':
        return 'bg-purple-500 text-white';
      case 'Em rota de entrega':
        return 'bg-indigo-500 text-white';
      case 'Concluído':
        return 'bg-emerald-500 text-white';
      case 'Cancelado':
        return 'bg-red-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case 'Pendente':
        return 'ri-time-line';
      case 'Aceito':
        return 'ri-check-line';
      case 'Em preparo':
        return 'ri-restaurant-line';
      case 'Em rota de entrega':
        return 'ri-e-bike-2-line';
      case 'Concluído':
        return 'ri-check-double-line';
      case 'Cancelado':
        return 'ri-close-circle-line';
      default:
        return 'ri-question-line';
    }
  };

  const handleFinishOrder = () => {
    if (cart.length === 0) {
      alert('Adicione produtos ao pedido');
      return;
    }

    if (!customerData.name || !customerData.phone) {
      alert('Cadastre os dados do cliente antes de finalizar');
      setShowCustomerModal(true);
      return;
    }

    if (remainingBalance > 0) {
      alert('O pedido ainda possui saldo devedor. Complete o pagamento antes de finalizar.');
      setShowPaymentModal(true);
      return;
    }

    // Salvar pedido
    const order = {
      id: Date.now().toString(),
      customerName: customerData.name,
      phone: customerData.phone,
      address: `${customerData.street}, ${customerData.number} - ${customerData.neighborhood}`,
      addressComplement: customerData.complement,
      status: orderStatus,
      items: cart,
      subtotal,
      deliveryFee,
      discount,
      total,
      paymentMethod: payments.map(p => p.type).join(', '),
      orderTime: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      createdAt: new Date().toISOString()
    };

    // Salvar no localStorage (preparado para enviar ao backend)
    const existingOrders = JSON.parse(localStorage.getItem('deliveryOrders') || '[]');
    localStorage.setItem('deliveryOrders', JSON.stringify([...existingOrders, order]));

    alert('Pedido criado com sucesso!');
    navigate('/delivery');
  };

  const isCustomerDataComplete = customerData.name && customerData.phone && 
                                  customerData.street && customerData.number && 
                                  customerData.neighborhood;

  const sortedCategories = [...categories].sort((a, b) => {
    const orderMap: any = { '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8 };
    return (orderMap[a.id] || 999) - (orderMap[b.id] || 999);
  });

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar isCollapsed={isCollapsed} onToggle={() => setIsCollapsed(!isCollapsed)} />
      
      <div className={`flex-1 ${isCollapsed ? 'ml-20' : 'ml-64'} transition-all duration-300`}>
        {/* Header */}
        <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Novo Pedido de Delivery</h1>
                <p className="text-sm text-gray-500 mt-1">Selecione os produtos e cadastre o cliente</p>
              </div>
              <button
                onClick={() => navigate('/delivery')}
                className="flex items-center gap-2 px-4 py-2.5 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium whitespace-nowrap cursor-pointer"
              >
                <i className="ri-arrow-left-line"></i>
                <span>Voltar</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex gap-6 p-6">
          {/* Cardápio */}
          <div className="flex-1">
            {/* Busca e Filtros */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
              <div className="flex gap-3">
                <div className="flex-1">
                  <div className="relative">
                    <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
                    <input
                      type="text"
                      placeholder="Buscar produtos..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap cursor-pointer transition-colors ${
                    !selectedCategory
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Todas
                </button>
                {activeCategories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap cursor-pointer transition-colors ${
                      selectedCategory === category.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Grid de Produtos */}
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  onClick={() => handleProductClick(product)}
                  className="bg-white rounded-xl border-2 border-gray-200 hover:border-emerald-500 hover:shadow-lg transition-all cursor-pointer"
                >
                  {product.image && (
                    <div className="w-full h-40 overflow-hidden rounded-t-xl">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                  )}
                  <div className="p-4">
                    <h3 className="font-bold text-gray-900 mb-1 line-clamp-2">{product.name}</h3>
                    <p className="text-xl font-bold text-emerald-600">
                      R$ {product.price.toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="ri-search-line text-4xl text-gray-400"></i>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhum produto encontrado</h3>
                <p className="text-gray-500">Tente ajustar os filtros de busca</p>
              </div>
            )}
          </div>

          {/* Resumo do Pedido */}
          <div className="w-96 flex-shrink-0">
            <div className="bg-white rounded-xl border border-gray-200 sticky top-24">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900">Resumo do Pedido</h2>
              </div>

              {/* Status do Pedido */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-gray-900">Status do Pedido</h3>
                  <button
                    onClick={() => setShowStatusModal(true)}
                    className="text-emerald-600 hover:text-emerald-700 cursor-pointer"
                  >
                    <i className="ri-edit-line text-lg"></i>
                  </button>
                </div>
                <div 
                  onClick={() => setShowStatusModal(true)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer hover:opacity-80 transition-opacity ${getStatusColor(orderStatus)}`}
                >
                  <i className={`${getStatusIcon(orderStatus)} text-2xl`}></i>
                  <span className="font-bold text-lg">{orderStatus}</span>
                </div>
              </div>

              {/* Dados do Cliente */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-gray-900">Dados do Cliente</h3>
                  <button
                    onClick={() => setShowCustomerModal(true)}
                    className="text-emerald-600 hover:text-emerald-700 cursor-pointer"
                  >
                    <i className="ri-edit-line text-lg"></i>
                  </button>
                </div>
                {isCustomerDataComplete ? (
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <i className="ri-user-line text-gray-400"></i>
                      <span className="text-gray-700">{customerData.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <i className="ri-phone-line text-gray-400"></i>
                      <span className="text-gray-700">{customerData.phone}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <i className="ri-map-pin-line text-gray-400 mt-0.5"></i>
                      <span className="text-gray-700">
                        {customerData.street}, {customerData.number}
                        {customerData.complement && ` - ${customerData.complement}`}
                        <br />
                        {customerData.neighborhood}
                      </span>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowCustomerModal(true)}
                    className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-emerald-500 hover:text-emerald-600 transition-colors cursor-pointer"
                  >
                    <i className="ri-add-line text-xl"></i>
                    <p className="text-sm font-medium mt-1">Cadastrar Cliente</p>
                  </button>
                )}
              </div>

              {/* Itens do Carrinho */}
              <div className="p-6 border-b border-gray-200 max-h-64 overflow-y-auto">
                <h3 className="font-bold text-gray-900 mb-3">Itens ({cart.length})</h3>
                {cart.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-4">Nenhum item adicionado</p>
                ) : (
                  <div className="space-y-3">
                    {cart.map((item) => (
                      <div key={item.id} className="pb-3 border-b border-gray-100 last:border-0">
                        <div className="flex gap-3">
                          {item.productImage && (
                            <div className="w-16 h-16 flex-shrink-0 overflow-hidden rounded-lg">
                              <img
                                src={item.productImage}
                                alt={item.productName}
                                className="w-full h-full object-cover object-top"
                              />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-gray-900 text-sm mb-1">{item.productName}</h4>
                            <p className="text-xs text-gray-600 mb-2">
                              {item.quantity}x R$ {item.unitPrice.toFixed(2)}
                            </p>
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleEditItem(item)}
                                className="text-xs text-blue-600 hover:text-blue-700 font-medium cursor-pointer"
                              >
                                Editar
                              </button>
                              <button
                                onClick={() => handleRemoveItem(item.id)}
                                className="text-xs text-red-600 hover:text-red-700 font-medium cursor-pointer"
                              >
                                Remover
                              </button>
                            </div>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="font-bold text-gray-900 text-sm">
                              R$ {item.totalPrice.toFixed(2)}
                            </p>
                          </div>
                        </div>

                        {/* Complementos Selecionados */}
                        {item.complements && item.complements.length > 0 && (
                          <div className="mt-3 ml-20">
                            <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                              <div className="flex items-center gap-2 mb-2">
                                <i className="ri-add-circle-line text-emerald-700 text-sm"></i>
                                <span className="font-semibold text-emerald-900 text-xs">
                                  Complementos Adicionados
                                </span>
                                <span className="px-2 py-0.5 bg-emerald-200 text-emerald-800 text-xs font-bold rounded-full">
                                  {item.complements.reduce((total: number, comp: any) => 
                                    total + comp.items.length, 0)
                                  }
                                </span>
                              </div>
                              <div className="space-y-2">
                                {item.complements.map((comp: any) => {
                                  const group = complementGroupsData.find((g) => g.id === comp.groupId);
                                  return (
                                    <div key={comp.groupId} className="text-xs">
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
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Totais */}
              <div className="p-6 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold text-gray-900">R$ {subtotal.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Taxa de Entrega</span>
                  <span className="font-semibold text-gray-900">
                    {deliveryFee === 0 ? 'Grátis' : `R$ ${deliveryFee.toFixed(2)}`}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-600">Desconto</span>
                    <button
                      onClick={() => setShowDiscountModal(true)}
                      className="text-emerald-600 hover:text-emerald-700 cursor-pointer"
                    >
                      <i className="ri-edit-line"></i>
                    </button>
                  </div>
                  <span className="font-semibold text-red-600">
                    {discount > 0 ? `- R$ ${discount.toFixed(2)}` : 'R$ 0,00'}
                  </span>
                </div>

                <div className="pt-3 border-t-2 border-gray-200">
                  <div className="flex justify-between">
                    <span className="text-lg font-bold text-gray-900">Total</span>
                    <span className="text-2xl font-bold text-emerald-600">
                      R$ {total.toFixed(2)}
                    </span>
                  </div>
                </div>

                {payments.length > 0 && (
                  <>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Total Pago</span>
                      <span className="font-semibold text-emerald-600">R$ {totalPaid.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Saldo Devedor</span>
                      <span className={`font-bold ${remainingBalance > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                        R$ {remainingBalance.toFixed(2)}
                      </span>
                    </div>
                  </>
                )}

                <button
                  onClick={() => setShowPaymentModal(true)}
                  className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
                >
                  <i className="ri-money-dollar-circle-line mr-2"></i>
                  Adicionar Pagamento
                </button>

                <button
                  onClick={handleFinishOrder}
                  disabled={cart.length === 0 || !isCustomerDataComplete || remainingBalance > 0}
                  className="w-full py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium whitespace-nowrap cursor-pointer disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  <i className="ri-check-line mr-2"></i>
                  Finalizar Pedido
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Status */}
      {showStatusModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Alterar Status</h2>
              <button
                onClick={() => setShowStatusModal(false)}
                className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <div className="p-6 space-y-3">
              {(['Pendente', 'Aceito', 'Em preparo', 'Em rota de entrega', 'Concluído', 'Cancelado'] as OrderStatus[]).map((status) => (
                <button
                  key={status}
                  onClick={() => {
                    setOrderStatus(status);
                    setShowStatusModal(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all cursor-pointer ${
                    orderStatus === status
                      ? getStatusColor(status)
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <i className={`${getStatusIcon(status)} text-2xl`}></i>
                  <span className="font-bold text-lg">{status}</span>
                  {orderStatus === status && (
                    <i className="ri-check-line text-xl ml-auto"></i>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal de Produto */}
      {showProductModal && selectedProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-6 border-b border-gray-200 flex-shrink-0">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    {editingItem ? 'Editar Produto' : 'Adicionar Produto'}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Configure os complementos e quantidade
                  </p>
                </div>
                <button
                  onClick={() => {
                    setShowProductModal(false);
                    setSelectedProduct(null);
                    setProductQuantity(1);
                    setSelectedComplements({});
                    setValidationErrors({});
                    setEditingItem(null);
                  }}
                  className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-200 transition-colors cursor-pointer flex-shrink-0"
                >
                  <i className="ri-close-line text-xl text-gray-600"></i>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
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
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Quantidade
                </label>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setProductQuantity(Math.max(1, productQuantity - 1))}
                    className="w-12 h-12 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors cursor-pointer"
                  >
                    <i className="ri-subtract-line"></i>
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
                    <i className="ri-add-line"></i>
                  </button>
                </div>
              </div>

              {selectedProduct.complementGroups && selectedProduct.complementGroups.length > 0 && (
                <div className="space-y-6">
                  <h4 className="text-lg font-bold text-gray-900">Complementos</h4>
                  {complementGroupsData
                    .filter((g) => selectedProduct.complementGroups?.includes(g.id))
                    .map((group) => {
                      const totalSelected = (selectedComplements[group.id] || []).reduce(
                        (sum, i) => sum + i.quantity,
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
                                      handleUpdateComplementQuantity(group.id, complement.id, 1);
                                    }
                                  }}
                                >
                                  <div className="flex items-start gap-4">
                                    <div className="relative w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                                      <img
                                        src={complement.image}
                                        alt={complement.name}
                                        className="w-full h-full object-cover object-top"
                                      />
                                    </div>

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

                                      {isSelected && (
                                        <div className="flex items-center gap-3 mt-3 pt-3 border-t border-gray-200">
                                          <span className="text-xs font-medium text-gray-700">
                                            Quantidade:
                                          </span>
                                          <div className="flex items-center gap-2">
                                            <button
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                if (quantity > 0) {
                                                  handleUpdateComplementQuantity(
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
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                if (totalSelected < group.maxQuantity) {
                                                  handleUpdateComplementQuantity(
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
                    setShowProductModal(false);
                    setSelectedProduct(null);
                    setProductQuantity(1);
                    setSelectedComplements({});
                    setValidationErrors({});
                    setEditingItem(null);
                  }}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors font-medium whitespace-nowrap cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleAddToCart}
                  className="flex-1 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-bold whitespace-nowrap cursor-pointer shadow-lg hover:shadow-xl"
                >
                  <i className="ri-check-line text-lg mr-2"></i>
                  {editingItem ? 'Salvar Alterações' : 'Adicionar ao Carrinho'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Cliente */}
      {showCustomerModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-gray-900">Dados do Cliente</h2>
              <button
                onClick={() => setShowCustomerModal(false)}
                className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nome Completo *
                  </label>
                  <input
                    type="text"
                    value={customerData.name}
                    onChange={(e) => setCustomerData({ ...customerData, name: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="Digite o nome"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Telefone *
                  </label>
                  <input
                    type="tel"
                    value={customerData.phone}
                    onChange={(e) => setCustomerData({ ...customerData, phone: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="(00) 00000-0000"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    CEP
                  </label>
                  <input
                    type="text"
                    value={customerData.cep}
                    onChange={(e) => setCustomerData({ ...customerData, cep: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="00000-000"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rua *
                  </label>
                  <input
                    type="text"
                    value={customerData.street}
                    onChange={(e) => setCustomerData({ ...customerData, street: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="Nome da rua"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Número *
                  </label>
                  <input
                    type="text"
                    value={customerData.number}
                    onChange={(e) => setCustomerData({ ...customerData, number: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="123"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Complemento
                  </label>
                  <input
                    type="text"
                    value={customerData.complement}
                    onChange={(e) => setCustomerData({ ...customerData, complement: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="Apto, Bloco, etc."
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bairro *
                </label>
                <select
                  value={customerData.neighborhood}
                  onChange={(e) => setCustomerData({ ...customerData, neighborhood: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="">Selecione o bairro</option>
                  {Object.keys(deliveryFees).map((neighborhood) => (
                    <option key={neighborhood} value={neighborhood}>
                      {neighborhood} - {deliveryFees[neighborhood] === 0 ? 'Entrega Grátis' : `R$ ${deliveryFees[neighborhood].toFixed(2)}`}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex gap-3">
              <button
                onClick={() => setShowCustomerModal(false)}
                className="flex-1 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium whitespace-nowrap cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveCustomer}
                className="flex-1 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Desconto */}
      {showDiscountModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Aplicar Desconto</h2>
              <button
                onClick={() => setShowDiscountModal(false)}
                className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex gap-2">
                <button
                  onClick={() => setDiscountType('percentage')}
                  className={`flex-1 py-3 rounded-lg font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    discountType === 'percentage'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Porcentagem (%)
                </button>
                <button
                  onClick={() => setDiscountType('value')}
                  className={`flex-1 py-3 rounded-lg font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    discountType === 'value'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Valor (R$)
                </button>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {discountType === 'percentage' ? 'Porcentagem' : 'Valor'}
                </label>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setDiscountValue(Math.max(0, discountValue - (discountType === 'percentage' ? 1 : 1)))}
                    className="w-10 h-10 flex items-center justify-center bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 cursor-pointer"
                  >
                    <i className="ri-subtract-line"></i>
                  </button>
                  <input
                    type="number"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-center text-lg font-bold"
                  />
                  <button
                    onClick={() => setDiscountValue(discountValue + (discountType === 'percentage' ? 1 : 1))}
                    className="w-10 h-10 flex items-center justify-center bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 cursor-pointer"
                  >
                    <i className="ri-add-line"></i>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {discountType === 'percentage' ? (
                  <>
                    {[0, 5, 10, 15].map((value) => (
                      <button
                        key={value}
                        onClick={() => setDiscountValue(value)}
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 cursor-pointer text-sm font-medium whitespace-nowrap"
                      >
                        {value}%
                      </button>
                    ))}
                  </>
                ) : (
                  <>
                    {[0, 2, 5, 10].map((value) => (
                      <button
                        key={value}
                        onClick={() => setDiscountValue(value)}
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 cursor-pointer text-sm font-medium whitespace-nowrap"
                      >
                        R$ {value}
                      </button>
                    ))}
                  </>
                )}
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold text-gray-900">R$ {subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Desconto</span>
                  <span className="font-semibold text-red-600">
                    - R$ {(discountType === 'percentage' ? (subtotal * discountValue) / 100 : discountValue).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex gap-3">
              <button
                onClick={() => {
                  setDiscountValue(0);
                  setDiscount(0);
                  setShowDiscountModal(false);
                }}
                className="flex-1 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium whitespace-nowrap cursor-pointer"
              >
                Remover
              </button>
              <button
                onClick={handleApplyDiscount}
                className="flex-1 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
              >
                Aplicar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Pagamento */}
      {showPaymentModal && (
        <PaymentModal
          total={remainingBalance}
          onClose={() => setShowPaymentModal(false)}
          onAddPayment={handleAddPayment}
          payments={payments}
          onRemovePayment={handleRemovePayment}
        />
      )}
    </div>
  );
}

// Componente de Modal de Pagamento
function PaymentModal({
  total,
  onClose,
  onAddPayment,
  payments,
  onRemovePayment
}: {
  total: number;
  onClose: () => void;
  onAddPayment: (payment: PaymentMethod) => void;
  payments: PaymentMethod[];
  onRemovePayment: (id: string) => void;
}) {
  const [paymentType, setPaymentType] = useState<'Dinheiro' | 'PIX' | 'Crédito' | 'Débito'>('PIX');
  const [amount, setAmount] = useState(total);
  const [cardBrand, setCardBrand] = useState('');
  const [changeFor, setChangeFor] = useState(0);

  const handleAdd = () => {
    if (amount <= 0) {
      alert('Valor deve ser maior que zero');
      return;
    }

    if (amount > total) {
      alert('Valor não pode ser maior que o saldo devedor');
      return;
    }

    if ((paymentType === 'Crédito' || paymentType === 'Débito') && !cardBrand) {
      alert('Selecione a bandeira do cartão');
      return;
    }

    const payment: PaymentMethod = {
      id: Date.now().toString(),
      type: paymentType,
      amount,
      cardBrand: (paymentType === 'Crédito' || paymentType === 'Débito') ? cardBrand : undefined,
      changeFor: paymentType === 'Dinheiro' ? changeFor : undefined
    };

    onAddPayment(payment);
    setAmount(total - amount);
  };

  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
          <h2 className="text-xl font-bold text-gray-900">Adicionar Pagamento</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 cursor-pointer"
          >
            <i className="ri-close-line text-2xl"></i>
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Resumo */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Saldo Devedor</span>
              <span className="font-bold text-red-600">R$ {total.toFixed(2)}</span>
            </div>
            {totalPaid > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Total Pago</span>
                <span className="font-semibold text-emerald-600">R$ {totalPaid.toFixed(2)}</span>
              </div>
            )}
          </div>

          {/* Forma de Pagamento */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Forma de Pagamento
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['PIX', 'Dinheiro', 'Crédito', 'Débito'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setPaymentType(type)}
                  className={`py-3 rounded-lg font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    paymentType === type
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Bandeira do Cartão */}
          {(paymentType === 'Crédito' || paymentType === 'Débito') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bandeira
              </label>
              <select
                value={cardBrand}
                onChange={(e) => setCardBrand(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="">Selecione a bandeira</option>
                <option value="Visa">Visa</option>
                <option value="Mastercard">Mastercard</option>
                <option value="Elo">Elo</option>
                <option value="American Express">American Express</option>
              </select>
            </div>
          )}

          {/* Valor */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Valor
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">R$</span>
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-lg font-bold"
              />
            </div>
            <button
              onClick={() => setAmount(total)}
              className="mt-2 text-sm text-emerald-600 hover:text-emerald-700 cursor-pointer font-medium"
            >
              Pagar Valor Total
            </button>
          </div>

          {/* Troco */}
          {paymentType === 'Dinheiro' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Troco para (opcional)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">R$</span>
                <input
                  type="number"
                  step="0.01"
                  value={changeFor}
                  onChange={(e) => setChangeFor(parseFloat(e.target.value) || 0)}
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>
              {changeFor > amount && (
                <p className="mt-2 text-sm text-emerald-600">
                  Troco: R$ {(changeFor - amount).toFixed(2)}
                </p>
              )}
            </div>
          )}

          {/* Pagamentos Adicionados */}
          {payments.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Pagamentos Adicionados</h3>
              <div className="space-y-2">
                {payments.map((payment) => (
                  <div key={payment.id} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                    <div>
                      <p className="font-medium text-gray-900">{payment.type}</p>
                      {payment.cardBrand && (
                        <p className="text-xs text-gray-500">{payment.cardBrand}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-emerald-600">R$ {payment.amount.toFixed(2)}</span>
                      <button
                        onClick={() => onRemovePayment(payment.id)}
                        className="w-8 h-8 flex items-center justify-center text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                      >
                        <i className="ri-delete-bin-line"></i>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-gray-200 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium whitespace-nowrap cursor-pointer"
          >
            Fechar
          </button>
          <button
            onClick={handleAdd}
            className="flex-1 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
          >
            Adicionar
          </button>
        </div>
      </div>
    </div>
  );
}
