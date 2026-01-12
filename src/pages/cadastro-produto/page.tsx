import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { products } from '../../mocks/products';
import { categories } from '../../mocks/categories';
import { complementGroups } from '../../mocks/complementGroups';
import { complementGroupsData } from '../../mocks/complementGroupsData';
import { complements } from '../../mocks/complements';
import { kitchenSectors } from '../../mocks/kitchenSectors';
import Sidebar from '../../components/feature/Sidebar';

interface ProductForm {
  name: string;
  category: string;
  price: string;
  cost: string;
  description: string;
  ingredients: string;
  image: string;
  unit: string;
  quantity: string;
  quantityUnit: string;
  complementGroups: string[];
  kitchenSector: string;
  status: string;
}

export default function CadastroProduto() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  const isEditing = !!id;

  const [formData, setFormData] = useState<ProductForm>({
    name: '',
    category: '',
    price: '',
    cost: '',
    description: '',
    ingredients: '',
    image: '',
    unit: 'Unidade',
    quantity: '',
    quantityUnit: '',
    complementGroups: [],
    kitchenSector: '',
    status: 'Ativo'
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showGroupModal, setShowGroupModal] = useState(false);

  useEffect(() => {
    if (isEditing) {
      const product = products.find(p => p.id === id);
      if (product) {
        setFormData({
          name: product.name,
          category: product.category,
          price: product.price.toString(),
          cost: product.cost.toString(),
          description: product.description,
          ingredients: product.ingredients,
          image: product.image,
          unit: product.unit,
          quantity: product.quantity?.toString() || '',
          quantityUnit: product.quantityUnit || '',
          complementGroups: product.complementGroups,
          kitchenSector: product.kitchenSector || '',
          status: product.status
        });
        setImagePreview(product.image);
      }
    }
  }, [id, isEditing]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleComplementGroupToggle = (groupId: string) => {
    setFormData(prev => ({
      ...prev,
      complementGroups: prev.complementGroups.includes(groupId)
        ? prev.complementGroups.filter(id => id !== groupId)
        : [...prev.complementGroups, groupId]
    }));
  };

  const handleRemoveGroup = (groupId: string) => {
    setFormData(prev => ({
      ...prev,
      complementGroups: prev.complementGroups.filter(id => id !== groupId)
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, image: 'A imagem deve ter no máximo 2MB' }));
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setFormData(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      if (file.size > 2 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, image: 'A imagem deve ter no máximo 2MB' }));
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setFormData(prev => ({ ...prev, image: reader.result as string }));
        setErrors(prev => ({ ...prev, image: '' }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImagePreview('');
    setFormData(prev => ({ ...prev, image: '' }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Nome do produto é obrigatório';
    } else if (formData.name.length > 100) {
      newErrors.name = 'Nome deve ter no máximo 100 caracteres';
    }

    if (!formData.category) {
      newErrors.category = 'Categoria é obrigatória';
    }

    if (formData.price && parseFloat(formData.price) < 0) {
      newErrors.price = 'Preço não pode ser negativo';
    }

    if (formData.cost && parseFloat(formData.cost) < 0) {
      newErrors.cost = 'Custo não pode ser negativo';
    }

    if (formData.description.length > 300) {
      newErrors.description = 'Descrição deve ter no máximo 300 caracteres';
    }

    if (formData.ingredients.length > 500) {
      newErrors.ingredients = 'Ingredientes devem ter no máximo 500 caracteres';
    }

    if (formData.quantity && parseFloat(formData.quantity) < 0) {
      newErrors.quantity = 'Quantidade não pode ser negativa';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        navigate('/');
      }, 2000);
    }
  };

  const handleCancel = () => {
    navigate('/');
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar isCollapsed={isSidebarCollapsed} onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)} />
      
      <main className={`flex-1 ${isSidebarCollapsed ? 'ml-20' : 'ml-72'} transition-all duration-300`}>
        {/* Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={handleCancel}
                className="w-9 h-9 flex items-center justify-center hover:bg-gray-100 rounded-lg transition-colors cursor-pointer flex-shrink-0"
              >
                <i className="ri-arrow-left-line text-xl text-gray-700"></i>
              </button>
              <img 
                src="https://public.readdy.ai/ai/img_res/f20690c1-6e17-46f7-8d08-fd96da61263a.png" 
                alt="Logo" 
                className="h-8 w-8 sm:h-10 sm:w-10 object-contain flex-shrink-0"
              />
              <h1 className="text-base sm:text-xl font-semibold text-gray-900 truncate">
                {isEditing ? 'Editar Produto' : 'Cadastrar Novo Produto'}
              </h1>
            </div>
          </div>
        </header>

        {/* Success Message */}
        {showSuccess && (
          <div className="fixed top-4 right-4 bg-emerald-600 text-white px-4 sm:px-6 py-3 sm:py-4 rounded-lg shadow-lg z-50 flex items-center gap-2 sm:gap-3 max-w-[calc(100vw-2rem)]">
            <i className="ri-check-line text-xl sm:text-2xl flex-shrink-0"></i>
            <span className="font-medium text-sm sm:text-base">Produto salvo com sucesso!</span>
          </div>
        )}

        {/* Form */}
        <div className="p-4 sm:p-6 lg:p-8">
          <form onSubmit={handleSubmit} className="space-y-6 max-w-5xl mx-auto">
            {/* Detalhes do Produto */}
            <section className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
                <i className="ri-file-list-3-line text-emerald-600"></i>
                Detalhes do Produto
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nome do Produto <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    maxLength={100}
                    placeholder="Ex: X-Burger Especial"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
                  />
                  {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                  <p className="text-xs text-gray-500 mt-1">{formData.name.length}/100 caracteres</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Categoria <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm cursor-pointer"
                  >
                    <option value="">Selecione uma categoria</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                  {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Unidade de Medida <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="unit"
                    value={formData.unit}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm cursor-pointer"
                  >
                    <option value="Unidade">Unidade</option>
                    <option value="Quilo">Quilo</option>
                    <option value="Litro">Litro</option>
                  </select>
                </div>
              </div>
            </section>

            {/* Preço e Custo */}
            <section className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
                <i className="ri-money-dollar-circle-line text-emerald-600"></i>
                Preço e Custo
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preço de Venda (R$)
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
                  />
                  {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Custo do Produto (R$)
                  </label>
                  <input
                    type="number"
                    name="cost"
                    value={formData.cost}
                    onChange={handleChange}
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
                  />
                  {errors.cost && <p className="text-red-500 text-xs mt-1">{errors.cost}</p>}
                </div>
              </div>
            </section>

            {/* Imagem e Descrição */}
            <section className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
                <i className="ri-image-line text-emerald-600"></i>
                Imagem e Descrição
              </h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Foto do Produto
                  </label>
                  
                  {/* Image Upload Area */}
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`relative w-full h-64 rounded-xl border-2 border-dashed transition-all ${
                      isDragging
                        ? 'border-emerald-500 bg-emerald-50'
                        : imagePreview
                        ? 'border-gray-200'
                        : 'border-gray-300 hover:border-emerald-400 hover:bg-gray-50'
                    }`}
                  >
                    {imagePreview ? (
                      <>
                        {/* Image Preview */}
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="w-full h-full object-contain rounded-xl"
                        />
                        
                        {/* Overlay with actions */}
                        <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center gap-3">
                          <label className="px-4 py-2 bg-white text-gray-900 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap">
                            <i className="ri-image-edit-line text-lg"></i>
                            <span className="text-sm font-medium">Alterar</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={handleImageUpload}
                              className="hidden"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={handleRemoveImage}
                            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2 whitespace-nowrap"
                          >
                            <i className="ri-delete-bin-line text-lg"></i>
                            <span className="text-sm font-medium">Remover</span>
                          </button>
                        </div>
                      </>
                    ) : (
                      <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer">
                        <div className="flex flex-col items-center">
                          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
                            <i className="ri-image-add-line text-3xl text-emerald-600"></i>
                          </div>
                          <p className="text-base font-medium text-gray-900 mb-1">
                            {isDragging ? 'Solte a imagem aqui' : 'Arraste a imagem para cá'}
                          </p>
                          <p className="text-sm text-gray-500 mb-4">
                            ou clique para selecionar
                          </p>
                          <div className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors whitespace-nowrap">
                            <span className="text-sm font-medium">Escolher Arquivo</span>
                          </div>
                        </div>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                  
                  <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                    <i className="ri-information-line"></i>
                    <span>Formatos aceitos: JPG, PNG, WEBP (máx. 2MB)</span>
                  </div>
                  {errors.image && (
                    <p className="text-red-500 text-xs mt-2 flex items-center gap-1">
                      <i className="ri-error-warning-line"></i>
                      {errors.image}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Descrição
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    maxLength={300}
                    rows={3}
                    placeholder="Descreva o produto para o cliente..."
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm resize-none"
                  />
                  {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                  <p className="text-xs text-gray-500 mt-1">{formData.description.length}/300 caracteres</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ingredientes
                  </label>
                  <textarea
                    name="ingredients"
                    value={formData.ingredients}
                    onChange={handleChange}
                    maxLength={500}
                    rows={3}
                    placeholder="Liste os ingredientes separados por vírgula..."
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm resize-none"
                  />
                  {errors.ingredients && <p className="text-red-500 text-xs mt-1">{errors.ingredients}</p>}
                  <p className="text-xs text-gray-500 mt-1">{formData.ingredients.length}/500 caracteres</p>
                </div>
              </div>
            </section>

            {/* Volume/Peso */}
            <section className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
                <i className="ri-scales-3-line text-emerald-600"></i>
                Volume / Peso do Produto
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quantidade Física
                  </label>
                  <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleChange}
                    step="0.01"
                    min="0"
                    placeholder="Ex: 350"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
                  />
                  {errors.quantity && <p className="text-red-500 text-xs mt-1">{errors.quantity}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Unidade de Volume/Peso
                  </label>
                  <select
                    name="quantityUnit"
                    value={formData.quantityUnit}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm cursor-pointer"
                  >
                    <option value="">Selecione</option>
                    <option value="g">Gramas (g)</option>
                    <option value="kg">Quilos (kg)</option>
                    <option value="ml">Mililitros (ml)</option>
                    <option value="L">Litros (L)</option>
                  </select>
                </div>
              </div>
            </section>

            {/* Complementos e Setor */}
            <section className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
                <i className="ri-add-circle-line text-emerald-600"></i>
                Complementos e Setor de Impressão
              </h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Grupos de Complementos
                  </label>
                  
                  {/* Grupos selecionados */}
                  {formData.complementGroups.length > 0 && (
                    <div className="mb-3 space-y-3">
                      {formData.complementGroups.map(groupId => {
                        const group = complementGroups.find(g => g.id === groupId);
                        const groupData = complementGroupsData.find(gd => gd.id === groupId);
                        
                        return (
                          <div
                            key={groupId}
                            className="border-2 border-emerald-200 bg-emerald-50 rounded-lg p-4"
                          >
                            {/* Header do Grupo */}
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className="font-semibold text-gray-900">{group?.name}</h4>
                                  <span className="px-2 py-0.5 bg-emerald-600 text-white text-xs font-medium rounded whitespace-nowrap">
                                    Selecionado
                                  </span>
                                </div>
                                <p className="text-sm text-gray-600">
                                  {groupData && groupData.minQuantity > 0 ? 'Obrigatório' : 'Opcional'} • 
                                  Mín: {groupData?.minQuantity} • Máx: {groupData?.maxQuantity}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRemoveGroup(groupId)}
                                className="w-8 h-8 flex items-center justify-center bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
                              >
                                <i className="ri-close-line text-lg"></i>
                              </button>
                            </div>

                            {/* Lista de Complementos */}
                            {groupData && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {groupData.complements.map(item => {
                                  const complement = complements.find(c => c.id === item.complementId);
                                  if (!complement) return null;

                                  return (
                                    <div
                                      key={item.complementId}
                                      className="flex items-center gap-2 p-2 bg-white rounded border border-gray-200"
                                    >
                                      {/* Imagem do complemento */}
                                      <div className="w-10 h-10 rounded overflow-hidden flex-shrink-0 bg-gray-100">
                                        <img
                                          src={complement.image}
                                          alt={complement.name}
                                          className="w-full h-full object-contain"
                                        />
                                      </div>

                                      {/* Info do complemento */}
                                      <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-gray-900 truncate">
                                          {complement.name}
                                        </p>
                                        <p className="text-xs text-emerald-600 font-semibold">
                                          {item.price > 0 ? `+ R$ ${item.price.toFixed(2)}` : 'Grátis'}
                                        </p>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Botão para adicionar grupos */}
                  <button
                    type="button"
                    onClick={() => setShowGroupModal(true)}
                    className="w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-emerald-500 hover:text-emerald-600 hover:bg-emerald-50 transition-all flex items-center justify-center gap-2 font-medium"
                  >
                    <i className="ri-add-line text-xl"></i>
                    Adicionar Grupos de Complementos
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Setor da Cozinha (Impressão)
                  </label>
                  <select
                    name="kitchenSector"
                    value={formData.kitchenSector}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm cursor-pointer"
                  >
                    <option value="">Não imprimir</option>
                    {kitchenSectors.map(sector => (
                      <option key={sector.id} value={sector.id}>{sector.name}</option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Se não selecionado, o produto não será impresso na cozinha
                  </p>
                </div>
              </div>
            </section>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={handleCancel}
                className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors whitespace-nowrap cursor-pointer"
              >
                {isEditing ? 'Salvar Alterações' : 'Cadastrar Produto'}
              </button>
            </div>
          </form>
        </div>

        {/* Modal de Seleção de Grupos */}
        {showGroupModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
              {/* Header do Modal */}
              <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900">
                  Selecionar Grupos de Complementos
                </h3>
                <button
                  type="button"
                  onClick={() => setShowGroupModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <i className="ri-close-line text-2xl"></i>
                </button>
              </div>

              {/* Conteúdo do Modal */}
              <div className="flex-1 overflow-y-auto p-6">
                <div className="space-y-4">
                  {complementGroupsData.map(groupData => {
                    const group = complementGroups.find(g => g.id === groupData.id);
                    const isSelected = formData.complementGroups.includes(groupData.id);
                    
                    return (
                      <div
                        key={groupData.id}
                        className={`border-2 rounded-lg p-4 transition-all cursor-pointer ${
                          isSelected
                            ? 'border-emerald-500 bg-emerald-50'
                            : 'border-gray-200 hover:border-emerald-300 hover:bg-gray-50'
                        }`}
                        onClick={() => {
                          if (isSelected) {
                            handleRemoveGroup(groupData.id);
                          } else {
                            setFormData(prev => ({
                              ...prev,
                              complementGroups: [...prev.complementGroups, groupData.id]
                            }));
                          }
                        }}
                      >
                        {/* Header do Grupo */}
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold text-gray-900">{group?.name}</h4>
                              {isSelected && (
                                <i className="ri-checkbox-circle-fill text-emerald-600 text-lg"></i>
                              )}
                            </div>
                            <p className="text-sm text-gray-600">
                              {groupData.minQuantity > 0 ? 'Obrigatório' : 'Opcional'} • 
                              Mín: {groupData.minQuantity} • Máx: {groupData.maxQuantity}
                            </p>
                          </div>
                        </div>

                        {/* Lista de Complementos */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {groupData.complements.map(item => {
                            const complement = complements.find(c => c.id === item.complementId);
                            if (!complement) return null;

                            return (
                              <div
                                key={item.complementId}
                                className="flex items-center gap-2 p-2 bg-white rounded border border-gray-200"
                              >
                                {/* Imagem do complemento */}
                                <div className="w-10 h-10 rounded overflow-hidden flex-shrink-0 bg-gray-100">
                                  <img
                                    src={complement.image}
                                    alt={complement.name}
                                    className="w-full h-full object-contain"
                                  />
                                </div>

                                {/* Info do complemento */}
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-gray-900 truncate">
                                    {complement.name}
                                  </p>
                                  <p className="text-xs text-emerald-600 font-semibold">
                                    {item.price > 0 ? `+ R$ ${item.price.toFixed(2)}` : 'Grátis'}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Footer do Modal */}
              <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between bg-gray-50">
                <p className="text-sm text-gray-600">
                  {formData.complementGroups.length} grupo(s) selecionado(s)
                </p>
                <button
                  type="button"
                  onClick={() => setShowGroupModal(false)}
                  className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
                >
                  Confirmar Seleção
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
