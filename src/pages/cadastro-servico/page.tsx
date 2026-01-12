import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { services as mockServices } from '../../mocks/services';
import { kitchenSectors } from '../../mocks/kitchenSectors';

export default function CadastroServicoPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = !!id;

  const [formData, setFormData] = useState({
    name: '',
    image: '',
    printSector: '',
    status: 'active' as 'active' | 'inactive'
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [imagePreview, setImagePreview] = useState<string>('');

  useEffect(() => {
    if (isEditing) {
      const service = mockServices.find(s => s.id === id);
      if (service) {
        setFormData({
          name: service.name,
          image: service.image || '',
          printSector: service.printSector || '',
          status: service.status as 'active' | 'inactive'
        });
        if (service.image) {
          setImagePreview(service.image);
        }
      }
    }
  }, [id, isEditing]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Nome é obrigatório';
    } else if (formData.name.length > 60) {
      newErrors.name = 'Nome deve ter no máximo 60 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    console.log('Salvando serviço:', formData);
    navigate('/cadastros/servicos');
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
        const result = reader.result as string;
        setImagePreview(result);
        setFormData({ ...formData, image: result });
        setErrors({ ...errors, image: '' });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImagePreview('');
    setFormData({ ...formData, image: '' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-8 py-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/cadastros/servicos')}
              className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <i className="ri-arrow-left-line text-xl text-gray-600"></i>
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {isEditing ? 'Editar Serviço' : 'Novo Serviço'}
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                {isEditing ? 'Atualize as informações do serviço' : 'Cadastre um novo serviço para solicitação via QR Code'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="px-8 py-6">
        <form onSubmit={handleSubmit} className="max-w-5xl mx-auto">
          <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-6">
            {/* Nome */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome do Serviço <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: Garfo, Guardanapo, Sal..."
                maxLength={60}
                className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                  errors.name ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              <div className="flex items-center justify-between mt-1">
                {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
                <p className="text-xs text-gray-500 ml-auto">{formData.name.length}/60 caracteres</p>
              </div>
            </div>

            {/* Foto */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Foto do Serviço
              </label>
              
              {imagePreview ? (
                <div className="relative w-48 h-48 rounded-lg border-2 border-gray-200 overflow-hidden">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors cursor-pointer"
                  >
                    <i className="ri-close-line"></i>
                  </button>
                </div>
              ) : (
                <label className="w-48 h-48 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg hover:border-emerald-500 transition-colors cursor-pointer">
                  <i className="ri-image-add-line text-4xl text-gray-400 mb-2"></i>
                  <span className="text-sm text-gray-500">Clique para adicionar</span>
                  <span className="text-xs text-gray-400 mt-1">JPG, PNG ou WEBP (máx. 2MB)</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              )}
              
              {errors.image && <p className="text-sm text-red-500 mt-2">{errors.image}</p>}
              <p className="text-xs text-gray-500 mt-2">A foto é opcional e serve apenas para facilitar a identificação visual</p>
            </div>

            {/* Setor de Impressão */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Setor de Impressão
              </label>
              <select
                value={formData.printSector}
                onChange={(e) => setFormData({ ...formData, printSector: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              >
                <option value="">Sem impressão</option>
                {kitchenSectors.map((sector) => (
                  <option key={sector.id} value={sector.name}>
                    {sector.name}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-2">
                Se definido, a solicitação será impressa automaticamente no setor escolhido
              </p>
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    value="active"
                    checked={formData.status === 'active'}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as 'active' | 'inactive' })}
                    className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                  />
                  <span className="text-sm text-gray-700">Ativo</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    value="inactive"
                    checked={formData.status === 'inactive'}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as 'active' | 'inactive' })}
                    className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                  />
                  <span className="text-sm text-gray-700">Inativo</span>
                </label>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Serviços inativos não aparecem no QR Code para os clientes
              </p>
            </div>

            {/* Info Box */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex gap-3">
                <i className="ri-information-line text-blue-600 text-xl flex-shrink-0"></i>
                <div className="text-sm text-blue-900">
                  <p className="font-medium mb-1">Sobre os Serviços</p>
                  <ul className="space-y-1 text-blue-800">
                    <li>• Serviços não possuem preço e não entram na conta</li>
                    <li>• São solicitados pelos clientes via QR Code da mesa</li>
                    <li>• A unidade é sempre "Unidade" e o cliente escolhe a quantidade</li>
                    <li>• Não possuem categoria nem controle de estoque</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-4 mt-6">
            <button
              type="button"
              onClick={() => navigate('/cadastros/servicos')}
              className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium whitespace-nowrap cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
            >
              {isEditing ? 'Salvar Alterações' : 'Cadastrar Serviço'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
