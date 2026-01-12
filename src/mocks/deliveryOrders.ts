
export interface DeliveryOrderItem {
  id: string;
  productId: string;
  productName: string;
  productImage?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  complements: any[];
}

export interface DeliveryOrder {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  addressComplement?: string;
  status: 'Pendente' | 'Aceito' | 'Em preparo' | 'Em rota de entrega' | 'Concluído' | 'Cancelado';
  items: DeliveryOrderItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  paymentMethod: string;
  orderTime: string;
  estimatedTime?: string;
  deliveryPerson?: string;
  notes?: string;
}

export const deliveryOrders: DeliveryOrder[] = [
  {
    id: '1',
    customerName: 'Maria Silva',
    phone: '(11) 98765-4321',
    address: 'Rua das Flores, 123 - Centro',
    addressComplement: 'Apto 45, Bloco B',
    status: 'Pendente',
    items: [
      {
        id: '1',
        productId: '1',
        productName: 'Pizza Margherita',
        productImage: 'https://readdy.ai/api/search-image?query=delicious%20margherita%20pizza%20with%20fresh%20mozzarella%20cheese%20basil%20leaves%20and%20tomato%20sauce%20on%20simple%20white%20background%20professional%20food%20photography%20top%20view%20appetizing%20presentation&width=400&height=400&seq=pizza-margherita-001&orientation=squarish',
        quantity: 2,
        unitPrice: 45.00,
        totalPrice: 90.00,
        complements: []
      },
      {
        id: '2',
        productId: '5',
        productName: 'Refrigerante 2L',
        productImage: 'https://readdy.ai/api/search-image?query=cold%20soda%20bottle%20two%20liters%20with%20condensation%20drops%20on%20simple%20white%20background%20refreshing%20beverage%20professional%20product%20photography&width=400&height=400&seq=refrigerante-2l-001&orientation=squarish',
        quantity: 1,
        unitPrice: 8.00,
        totalPrice: 8.00,
        complements: []
      }
    ],
    subtotal: 98.00,
    deliveryFee: 5.00,
    discount: 0,
    total: 103.00,
    paymentMethod: 'PIX',
    orderTime: '19:30',
    notes: 'Sem cebola na pizza'
  },
  {
    id: '2',
    customerName: 'João Santos',
    phone: '(11) 97654-3210',
    address: 'Av. Paulista, 1000 - Bela Vista',
    status: 'Aceito',
    items: [
      {
        id: '1',
        productId: '2',
        productName: 'Hambúrguer Artesanal',
        productImage: 'https://readdy.ai/api/search-image?query=gourmet%20artisan%20burger%20with%20fresh%20ingredients%20lettuce%20tomato%20cheese%20on%20simple%20white%20background%20professional%20food%20photography%20appetizing%20presentation&width=400&height=400&seq=hamburguer-artesanal-001&orientation=squarish',
        quantity: 3,
        unitPrice: 32.00,
        totalPrice: 96.00,
        complements: []
      }
    ],
    subtotal: 96.00,
    deliveryFee: 8.00,
    discount: 0,
    total: 104.00,
    paymentMethod: 'Cartão de Crédito',
    orderTime: '19:45',
    estimatedTime: '20:30'
  },
  {
    id: '3',
    customerName: 'Ana Costa',
    phone: '(11) 96543-2109',
    address: 'Rua Augusta, 500 - Consolação',
    addressComplement: 'Casa 2',
    status: 'Em preparo',
    items: [
      {
        id: '1',
        productId: '3',
        productName: 'Sushi Combo',
        productImage: 'https://readdy.ai/api/search-image?query=fresh%20sushi%20combo%20platter%20with%20nigiri%20sashimi%20and%20rolls%20on%20simple%20white%20background%20professional%20japanese%20food%20photography%20elegant%20presentation&width=400&height=400&seq=sushi-combo-001&orientation=squarish',
        quantity: 1,
        unitPrice: 85.00,
        totalPrice: 85.00,
        complements: []
      }
    ],
    subtotal: 85.00,
    deliveryFee: 6.00,
    discount: 8.50,
    total: 82.50,
    paymentMethod: 'Dinheiro',
    orderTime: '20:00',
    estimatedTime: '20:45'
  },
  {
    id: '4',
    customerName: 'Carlos Oliveira',
    phone: '(11) 95432-1098',
    address: 'Rua Haddock Lobo, 200 - Jardins',
    status: 'Em rota de entrega',
    items: [
      {
        id: '1',
        productId: '4',
        productName: 'Salada Caesar',
        productImage: 'https://readdy.ai/api/search-image?query=fresh%20caesar%20salad%20with%20crispy%20lettuce%20parmesan%20cheese%20croutons%20and%20dressing%20on%20simple%20white%20background%20professional%20food%20photography%20healthy%20meal&width=400&height=400&seq=salada-caesar-001&orientation=squarish',
        quantity: 2,
        unitPrice: 28.00,
        totalPrice: 56.00,
        complements: []
      },
      {
        id: '2',
        productId: '6',
        productName: 'Suco Natural',
        productImage: 'https://readdy.ai/api/search-image?query=fresh%20natural%20juice%20in%20glass%20with%20fruit%20garnish%20on%20simple%20white%20background%20refreshing%20healthy%20beverage%20professional%20photography&width=400&height=400&seq=suco-natural-001&orientation=squarish',
        quantity: 2,
        unitPrice: 12.00,
        totalPrice: 24.00,
        complements: []
      }
    ],
    subtotal: 80.00,
    deliveryFee: 7.00,
    discount: 0,
    total: 87.00,
    paymentMethod: 'PIX',
    orderTime: '20:15',
    estimatedTime: '20:50',
    deliveryPerson: 'Pedro Motoboy'
  },
  {
    id: '5',
    customerName: 'Fernanda Lima',
    phone: '(11) 94321-0987',
    address: 'Rua Oscar Freire, 800 - Jardins',
    status: 'Concluído',
    items: [
      {
        id: '1',
        productId: '1',
        productName: 'Pizza Margherita',
        productImage: 'https://readdy.ai/api/search-image?query=delicious%20margherita%20pizza%20with%20fresh%20mozzarella%20cheese%20basil%20leaves%20and%20tomato%20sauce%20on%20simple%20white%20background%20professional%20food%20photography%20top%20view%20appetizing%20presentation&width=400&height=400&seq=pizza-margherita-002&orientation=squarish',
        quantity: 1,
        unitPrice: 45.00,
        totalPrice: 45.00,
        complements: []
      }
    ],
    subtotal: 45.00,
    deliveryFee: 5.00,
    discount: 0,
    total: 50.00,
    paymentMethod: 'Cartão de Débito',
    orderTime: '18:30',
    deliveryPerson: 'Lucas Motoboy'
  },
  {
    id: '6',
    customerName: 'Roberto Alves',
    phone: '(11) 93210-9876',
    address: 'Rua da Consolação, 1500 - Consolação',
    status: 'Cancelado',
    items: [
      {
        id: '1',
        productId: '2',
        productName: 'Hambúrguer Artesanal',
        productImage: 'https://readdy.ai/api/search-image?query=gourmet%20artisan%20burger%20with%20fresh%20ingredients%20lettuce%20tomato%20cheese%20on%20simple%20white%20background%20professional%20food%20photography%20appetizing%20presentation&width=400&height=400&seq=hamburguer-artesanal-002&orientation=squarish',
        quantity: 2,
        unitPrice: 32.00,
        totalPrice: 64.00,
        complements: []
      }
    ],
    subtotal: 64.00,
    deliveryFee: 6.00,
    discount: 0,
    total: 70.00,
    paymentMethod: 'Dinheiro',
    orderTime: '19:00',
    notes: 'Cliente cancelou - não tinha troco'
  },
  {
    id: '7',
    customerName: 'Juliana Mendes',
    phone: '(11) 92109-8765',
    address: 'Rua Bela Cintra, 300 - Consolação',
    addressComplement: 'Apto 101',
    status: 'Pendente',
    items: [
      {
        id: '1',
        productId: '3',
        productName: 'Sushi Combo',
        productImage: 'https://readdy.ai/api/search-image?query=fresh%20sushi%20combo%20platter%20with%20nigiri%20sashimi%20and%20rolls%20on%20simple%20white%20background%20professional%20japanese%20food%20photography%20elegant%20presentation&width=400&height=400&seq=sushi-combo-002&orientation=squarish',
        quantity: 2,
        unitPrice: 85.00,
        totalPrice: 170.00,
        complements: []
      },
      {
        id: '2',
        productId: '5',
        productName: 'Refrigerante 2L',
        productImage: 'https://readdy.ai/api/search-image?query=cold%20soda%20bottle%20two%20liters%20with%20condensation%20drops%20on%20simple%20white%20background%20refreshing%20beverage%20professional%20product%20photography&width=400&height=400&seq=refrigerante-2l-002&orientation=squarish',
        quantity: 1,
        unitPrice: 8.00,
        totalPrice: 8.00,
        complements: []
      }
    ],
    subtotal: 178.00,
    deliveryFee: 7.00,
    discount: 0,
    total: 185.00,
    paymentMethod: 'PIX',
    orderTime: '20:30'
  },
  {
    id: '8',
    customerName: 'Ricardo Ferreira',
    phone: '(11) 91098-7654',
    address: 'Av. Rebouças, 2000 - Pinheiros',
    status: 'Em preparo',
    items: [
      {
        id: '1',
        productId: '4',
        productName: 'Salada Caesar',
        productImage: 'https://readdy.ai/api/search-image?query=fresh%20caesar%20salad%20with%20crispy%20lettuce%20parmesan%20cheese%20croutons%20and%20dressing%20on%20simple%20white%20background%20professional%20food%20photography%20healthy%20meal&width=400&height=400&seq=salada-caesar-002&orientation=squarish',
        quantity: 1,
        unitPrice: 28.00,
        totalPrice: 28.00,
        complements: []
      },
      {
        id: '2',
        productId: '1',
        productName: 'Pizza Margherita',
        productImage: 'https://readdy.ai/api/search-image?query=delicious%20margherita%20pizza%20with%20fresh%20mozzarella%20cheese%20basil%20leaves%20and%20tomato%20sauce%20on%20simple%20white%20background%20professional%20food%20photography%20top%20view%20appetizing%20presentation&width=400&height=400&seq=pizza-margherita-003&orientation=squarish',
        quantity: 1,
        unitPrice: 45.00,
        totalPrice: 45.00,
        complements: []
      }
    ],
    subtotal: 73.00,
    deliveryFee: 9.00,
    discount: 0,
    total: 82.00,
    paymentMethod: 'Cartão de Crédito',
    orderTime: '20:45',
    estimatedTime: '21:30'
  }
];
