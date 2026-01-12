export const tables = [
  { id: '1', number: 1, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '2', number: 2, status: 'Aberta', orders: [
    { id: '1', productId: '1', productName: 'X-Burger Clássico', quantity: 2, unitPrice: 25.00, totalPrice: 50.00, complements: [], timestamp: new Date() },
    { id: '2', productId: '2', productName: 'Coca-Cola 350ml', quantity: 2, unitPrice: 6.00, totalPrice: 12.00, complements: [], timestamp: new Date() }
  ], commission: 10, commissionEnabled: true, customerName: 'João Silva', waiterName: 'Carlos Mendes' },
  { id: '3', number: 3, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '4', number: 4, status: 'Aberta', orders: [
    { id: '3', productId: '3', productName: 'X-Bacon', quantity: 1, unitPrice: 28.00, totalPrice: 28.00, complements: [], timestamp: new Date() }
  ], commission: 10, commissionEnabled: true, customerName: 'Maria Santos', waiterName: 'Ana Paula' },
  { id: '5', number: 5, status: 'Em fechamento', orders: [
    { id: '4', productId: '1', productName: 'X-Burger Clássico', quantity: 3, unitPrice: 25.00, totalPrice: 75.00, complements: [], timestamp: new Date() },
    { id: '5', productId: '4', productName: 'Batata Frita', quantity: 2, unitPrice: 15.00, totalPrice: 30.00, complements: [], timestamp: new Date() }
  ], commission: 10, commissionEnabled: true, customerName: 'Pedro Oliveira', waiterName: 'Roberto Silva' },
  { id: '6', number: 6, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '7', number: 7, status: 'Aberta', orders: [
    { id: '6', productId: '2', productName: 'Coca-Cola 350ml', quantity: 4, unitPrice: 6.00, totalPrice: 24.00, complements: [], timestamp: new Date() }
  ], commission: 10, commissionEnabled: true, customerName: 'Ana Costa', waiterName: 'Carlos Mendes' },
  { id: '8', number: 8, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '9', number: 9, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '10', number: 10, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '11', number: 11, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '12', number: 12, status: 'Aberta', orders: [
    { id: '7', productId: '1', productName: 'X-Burger Clássico', quantity: 1, unitPrice: 25.00, totalPrice: 25.00, complements: [], timestamp: new Date() }
  ], commission: 10, commissionEnabled: true, customerName: 'Carlos Mendes', waiterName: 'Ana Paula' },
  { id: '13', number: 13, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '14', number: 14, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '15', number: 15, status: 'Em fechamento', orders: [
    { id: '8', productId: '3', productName: 'X-Bacon', quantity: 2, unitPrice: 28.00, totalPrice: 56.00, complements: [], timestamp: new Date() }
  ], commission: 10, commissionEnabled: true, customerName: 'Fernanda Lima', waiterName: 'Roberto Silva' },
  { id: '16', number: 16, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '17', number: 17, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '18', number: 18, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '19', number: 19, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '20', number: 20, status: 'Aberta', orders: [
    { id: '9', productId: '2', productName: 'Coca-Cola 350ml', quantity: 3, unitPrice: 6.00, totalPrice: 18.00, complements: [], timestamp: new Date() }
  ], commission: 10, commissionEnabled: true, customerName: 'Roberto Alves', waiterName: 'Carlos Mendes' },
  { id: '21', number: 21, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '22', number: 22, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '23', number: 23, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '24', number: 24, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '25', number: 25, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '26', number: 26, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '27', number: 27, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '28', number: 28, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '29', number: 29, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '30', number: 30, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '31', number: 31, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '32', number: 32, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '33', number: 33, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '34', number: 34, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '35', number: 35, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '36', number: 36, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '37', number: 37, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '38', number: 38, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '39', number: 39, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' },
  { id: '40', number: 40, status: 'Livre', orders: [], commission: 10, commissionEnabled: false, customerName: '', waiterName: '' }
];
