import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { products as initialProducts } from '../../mocks/products';
import { categories } from '../../mocks/categories';
import Sidebar from '../../components/feature/Sidebar';

export default function Produtos() {
  const navigate = useNavigate();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [products, setProducts] = useState(() => {
    // Carregar produtos do localStorage ou usar dados iniciais
    const savedProducts = localStorage.getItem('products_data');
    return savedProducts ? JSON.parse(savedProducts) : initialProducts;
  });

  // Salvar produtos no localStorage sempre que houver mudança
  useEffect(() => {
    localStorage.setItem('products_data', JSON.stringify(products));
  }, [products]);

  // Agrupar produtos por categoria e ordenar
  const groupedProducts = useMemo(() => {
    // Filtrar produtos por busca, categoria e status
    const filteredProducts = products.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = !selectedCategory || product.category === selectedCategory;
      const matchesStatus = selectedStatus === 'all' || 
                           (selectedStatus === 'active' && product.status === 'Ativo') ||
                           (selectedStatus === 'inactive' && product.status === 'Inativo');
      
      return matchesSearch && matchesCategory && matchesStatus;
    });

    // Agrupar por categoria
    const grouped = filteredProducts.reduce((acc, product) => {
      const categoryId = product.category;
      if (!acc[categoryId]) {
        acc[categoryId] = [];
      }
      acc[categoryId].push(product);
      return acc;
    }, {} as Record<string, typeof products>);

    // Ordenar categorias alfabeticamente
    const sortedCategories = Object.keys(grouped).sort((a, b) => {
      const catA = categories.find(c => c.id === a)?.name || '';
      const catB = categories.find(c => c.id === b)?.name || '';
      return catA.localeCompare(catB);
    });

    // Ordenar produtos dentro de cada categoria
    sortedCategories.forEach(categoryId => {
      grouped[categoryId].sort((a, b) => a.name.localeCompare(b.name));
    });

    return { grouped, sortedCategories };
  }, [searchTerm, selectedCategory, selectedStatus, products]);

  const handleToggleStatus = (productId: string) => {
    setProducts(prevProducts => 
      prevProducts.map(product => {
        if (product.id === productId) {
          const newStatus = product.status === 'Ativo' ? 'Inativo' : 'Ativo';
          return { ...product, status: newStatus };
        }
        return product;
      })
    );
  };

  const handleEdit = (productId: string) => {
    navigate(`/cadastros/produtos/${productId}`);
  };

  const handleNewProduct = () => {
    navigate('/cadastros/produtos/novo');
  };

  const getCategoryName = (categoryId: string) => {
    return categories.find(c => c.id === categoryId)?.name || 'Sem categoria';
  };

  const hasProducts = products.length > 0;
  const hasFilteredProducts = groupedProducts.sortedCategories.length > 0;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar isCollapsed={isSidebarCollapsed} onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)} />
      
      <main className={`flex-1 ${isSidebarCollapsed ? 'ml-20' : 'ml-64'} p-8 transition-all duration-300`}>
        {/* Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="px-8 py-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Produtos</h1>
                <p className="text-sm text-gray-600 mt-1">
                  Gerencie o cardápio do seu restaurante
                </p>
              </div>
              <button
                onClick={handleNewProduct}
                className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors whitespace-nowrap cursor-pointer"
              >
                <i className="ri-add-line text-lg"></i>
                <span className="font-medium">Cadastrar Produto</span>
              </button>
            </div>

            {/* Filtros e Pesquisa */}
            {hasProducts && (
              <div className="space-y-4">
                {/* Barra de Pesquisa */}
                <div className="relative">
                  <i className="ri-search-line absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg"></i>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Pesquisar produto por nome..."
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
                  />
                </div>

                {/* Filtros */}
                <div className="flex items-center gap-3">
                  {/* Filtro por Categoria */}
                  <div className="flex-1">
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm cursor-pointer"
                    >
                      <option value="">Todas as categorias</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Filtro por Status */}
                  <div className="flex-1">
                    <select
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm cursor-pointer"
                    >
                      <option value="all">Todos os status</option>
                      <option value="active">Apenas ativos</option>
                      <option value="inactive">Apenas inativos</option>
                    </select>
                  </div>

                  {/* Botão Limpar Filtros */}
                  {(searchTerm || selectedCategory || selectedStatus !== 'all') && (
                    <button
                      onClick={() => {
                        setSearchTerm('');
                        setSelectedCategory('');
                        setSelectedStatus('all');
                      }}
                      className="px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors whitespace-nowrap cursor-pointer flex items-center gap-2"
                    >
                      <i className="ri-close-line text-lg"></i>
                      <span className="text-sm font-medium">Limpar</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Conteúdo */}
        <main className="p-8">
          {!hasProducts ? (
            // Estado vazio - Nenhum produto cadastrado
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                <i className="ri-restaurant-line text-5xl text-gray-400"></i>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Nenhum produto cadastrado
              </h2>
              <p className="text-gray-600 mb-6 text-center max-w-md">
                Comece criando seu primeiro produto para montar o cardápio do seu restaurante
              </p>
              <button
                onClick={handleNewProduct}
                className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors whitespace-nowrap cursor-pointer"
              >
                <i className="ri-add-line text-lg"></i>
                <span className="font-medium">Cadastrar Primeiro Produto</span>
              </button>
            </div>
          ) : !hasFilteredProducts ? (
            // Nenhum resultado na busca/filtros
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                <i className="ri-search-line text-5xl text-gray-400"></i>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Nenhum produto encontrado
              </h2>
              <p className="text-gray-600 mb-6">
                Tente ajustar os filtros ou buscar com outros termos
              </p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('');
                  setSelectedStatus('all');
                }}
                className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                Limpar filtros
              </button>
            </div>
          ) : (
            // Lista de produtos agrupados por categoria
            <div className="space-y-8">
              {groupedProducts.sortedCategories.map(categoryId => (
                <section key={categoryId}>
                  {/* Título da Categoria */}
                  <div className="flex items-center gap-3 mb-4">
                    <h2 className="text-lg font-semibold text-gray-900">
                      {getCategoryName(categoryId)}
                    </h2>
                    <span className="text-sm text-gray-500">
                      ({groupedProducts.grouped[categoryId].length} {groupedProducts.grouped[categoryId].length === 1 ? 'produto' : 'produtos'})
                    </span>
                  </div>

                  {/* Grid de Produtos */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {groupedProducts.grouped[categoryId].map(product => (
                      <div
                        key={product.id}
                        className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
                      >
                        {/* Imagem do Produto */}
                        <div className="relative w-full h-48 bg-gray-100">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-cover object-top"
                          />
                          {/* Badge de Status */}
                          <div className="absolute top-3 right-3">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-medium ${
                                product.status === 'Ativo'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-gray-100 text-gray-600'
                              }`}
                            >
                              {product.status}
                            </span>
                          </div>
                        </div>

                        {/* Informações do Produto */}
                        <div className="p-4">
                          <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1">
                            {product.name}
                          </h3>
                          
                          <p className="text-sm text-gray-600 mb-3 line-clamp-2 min-h-[2.5rem]">
                            {product.description || 'Sem descrição'}
                          </p>

                          <div className="flex items-center justify-between mb-4">
                            <span className="text-lg font-bold text-emerald-600">
                              R$ {product.price.toFixed(2)}
                            </span>
                            <span className="text-xs text-gray-500">
                              {product.unit}
                            </span>
                          </div>

                          {/* Ações */}
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleEdit(product.id)}
                              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <i className="ri-edit-line text-base"></i>
                              <span className="text-sm font-medium">Editar</span>
                            </button>
                            <button
                              onClick={() => handleToggleStatus(product.id)}
                              className={`w-10 h-10 flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                                product.status === 'Ativo'
                                  ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                              }`}
                              title={product.status === 'Ativo' ? 'Desativar' : 'Ativar'}
                            >
                              <i className={`${product.status === 'Ativo' ? 'ri-toggle-line' : 'ri-toggle-fill'} text-xl`}></i>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </main>
      </main>
    </div>
  );
}
