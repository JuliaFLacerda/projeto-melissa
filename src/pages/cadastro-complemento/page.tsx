import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Sidebar from '../../components/feature/Sidebar';
import { complements } from '../../mocks/complements';

type SaleUnit = 'Unidade' | 'Quilo' | 'Litro';
type VolumeUnit = 'g' | 'kg' | 'ml' | 'L';

interface ComplementForm {
  name: string;
  description: string;
  image: string;
  basePrice: string;
  unit: SaleUnit;
  volumeQuantity: string;
  volumeUnit: VolumeUnit;
  ingredients: string;
}

export default function CadastroComplementoPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isEditing = !!id;
  const existingComplement = isEditing ? complements.find(c => c.id === id) : null;

  const [formData, setFormData] = useState<ComplementForm>({
    name: '',
    description: '',
    image: '',
    basePrice: '0.00',
    unit: 'Unidade',
    volumeQuantity: '',
    volumeUnit: 'g',
    ingredients: ''
  });

  useEffect(() => {
    if (existingComplement) {
      setFormData({
        name: existingComplement.name,
        description: existingComplement.description || '',
        image: existingComplement.image || '',
        basePrice: existingComplement.basePrice.toFixed(2),
        unit: existingComplement.unit as SaleUnit,
        volumeQuantity: existingComplement.volumeQuantity?.toString() || '',
        volumeUnit: existingComplement.volumeUnit as VolumeUnit || 'g',
        ingredients: ''
      });
    }
  }, [existingComplement]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Nome é obrigatório';
    } else if (formData.name.length > 80) {
      newErrors.name = 'Nome deve ter no máximo 80 caracteres';
    }

    const price = parseFloat(formData.basePrice);
    if (isNaN(price) || price < 0) {
      newErrors.basePrice = 'Preço não pode ser negativo';
    }

    if (formData.volumeQuantity) {
      const volume = parseFloat(formData.volumeQuantity);
      if (isNaN(volume) || volume < 0) {
        newErrors.volumeQuantity = 'Quantidade não pode ser negativa';
      }
    }

    if (formData.ingredients.length > 400) {
      newErrors.ingredients = 'Ingredientes deve ter no máximo 400 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // Simular salvamento
    setShowSuccess(true);
    setTimeout(() => {
      navigate('/cadastros/complementos');
    }, 2000);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setErrors({ ...errors, image: 'Imagem deve ter no máximo 2MB' });
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result as string });
        setErrors({ ...errors, image: '' });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar isCollapsed={isCollapsed} onToggle={() => setIsCollapsed(!isCollapsed)} />
      
      <main className={`flex-1 ${isCollapsed ? 'ml-20' : 'ml-72'} transition-all duration-300`}>
        {/* Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/cadastros/complementos')}
                className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0 cursor-pointer"
              >
                <i className="ri-arrow-left-line text-xl"></i>
              </button>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <i className="ri-add-box-line text-xl text-emerald-600"></i>
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                    {isEditing ? 'Editar Complemento' : 'Cadastrar Complemento'}
                  </h1>
                  <p className="text-sm text-gray-500">
                    {isEditing ? 'Atualize as informações do complemento' : 'Preencha os dados do novo complemento'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Success Message */}
        {showSuccess && (
          <div className="mx-4 sm:mx-6 lg:mx-8 mt-6">
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 flex items-center gap-3">
              <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                <i className="ri-check-line text-emerald-600 text-lg"></i>
              </div>
              <div>
                <p className="font-medium text-emerald-900">
                  {isEditing ? 'Complemento atualizado com sucesso!' : 'Complemento cadastrado com sucesso!'}
                </p>
                <p className="text-sm text-emerald-700">Redirecionando...</p>
              </div>
            </div>
          </div>
        )}

        <div className="p-4 sm:p-6 lg:p-8">
          <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              {/* Image Upload */}
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Foto do Complemento</h2>
                <div className="flex items-start gap-6">
                  <div className="w-32 h-32 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                    {formData.image ? (
                      <img
                        src={formData.image}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <i className="ri-image-line text-gray-400 text-4xl"></i>
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <label className="block">
                      <span className="sr-only">Escolher foto</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageUpload}
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 file:cursor-pointer cursor-pointer"
                      />
                    </label>
                    <p className="text-sm text-gray-500 mt-2">JPG, PNG ou WEBP. Máximo 2MB.</p>
                    {errors.image && (
                      <p className="text-sm text-red-600 mt-1">{errors.image}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Basic Information */}
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Informações Básicas</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nome do Complemento <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      maxLength={80}
                      className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm ${
                        errors.name ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Ex: Queijo Cheddar"
                    />
                    <div className="flex items-center justify-between mt-1">
                      {errors.name ? (
                        <p className="text-sm text-red-600">{errors.name}</p>
                      ) : (
                        <p className="text-sm text-gray-500">Máximo 80 caracteres</p>
                      )}
                      <p className="text-sm text-gray-400">{formData.name.length}/80</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Descrição
                    </label>
                    <input
                      type="text"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
                      placeholder="Ex: Queijo cheddar cremoso"
                    />
                  </div>
                </div>
              </div>

              {/* Pricing and Unit */}
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Preço e Unidade</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Preço
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">R$</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={formData.basePrice}
                        onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
                        className={`w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm ${
                          errors.basePrice ? 'border-red-300' : 'border-gray-300'
                        }`}
                        placeholder="0.00"
                      />
                    </div>
                    {errors.basePrice && (
                      <p className="text-sm text-red-600 mt-1">{errors.basePrice}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Unidade de Venda <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.unit}
                      onChange={(e) => setFormData({ ...formData, unit: e.target.value as SaleUnit })}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm cursor-pointer"
                    >
                      <option value="Unidade">Unidade</option>
                      <option value="Quilo">Quilo</option>
                      <option value="Litro">Litro</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Volume Information */}
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Informações de Volume (Opcional)</h2>
                <p className="text-sm text-gray-500 mb-4">
                  O volume/peso é apenas informativo e não define como o complemento é vendido.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Quantidade Física
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.volumeQuantity}
                      onChange={(e) => setFormData({ ...formData, volumeQuantity: e.target.value })}
                      className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm ${
                        errors.volumeQuantity ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Ex: 50"
                    />
                    {errors.volumeQuantity && (
                      <p className="text-sm text-red-600 mt-1">{errors.volumeQuantity}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Unidade Física
                    </label>
                    <select
                      value={formData.volumeUnit}
                      onChange={(e) => setFormData({ ...formData, volumeUnit: e.target.value as VolumeUnit })}
                      disabled={!formData.volumeQuantity}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm cursor-pointer disabled:bg-gray-100 disabled:cursor-not-allowed"
                    >
                      <option value="g">Gramas (g)</option>
                      <option value="kg">Quilogramas (kg)</option>
                      <option value="ml">Mililitros (ml)</option>
                      <option value="L">Litros (L)</option>
                    </select>
                    {!formData.volumeQuantity && (
                      <p className="text-sm text-gray-500 mt-1">Preencha a quantidade primeiro</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Ingredients */}
              <div className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Ingredientes (Opcional)</h2>
                <textarea
                  value={formData.ingredients}
                  onChange={(e) => setFormData({ ...formData, ingredients: e.target.value })}
                  maxLength={400}
                  rows={4}
                  className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm resize-none ${
                    errors.ingredients ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Descreva os ingredientes do complemento..."
                />
                <div className="flex items-center justify-between mt-1">
                  {errors.ingredients ? (
                    <p className="text-sm text-red-600">{errors.ingredients}</p>
                  ) : (
                    <p className="text-sm text-gray-500">Máximo 400 caracteres</p>
                  )}
                  <p className="text-sm text-gray-400">{formData.ingredients.length}/400</p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={() => navigate('/cadastros/complementos')}
                className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                {isEditing ? 'Salvar Alterações' : 'Cadastrar Complemento'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
