import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { users } from '../../mocks/users';
import { validateCPF, validateCNPJ, formatCPF, formatCNPJ, formatPhone } from '../../utils/validation';

export default function Cadastro() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    restaurantName: '',
    email: '',
    cpfCnpj: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    let formattedValue = value;

    if (name === 'cpfCnpj') {
      const numbers = value.replace(/\D/g, '');
      if (numbers.length <= 11) {
        formattedValue = formatCPF(numbers);
      } else {
        formattedValue = formatCNPJ(numbers);
      }
    } else if (name === 'phone') {
      formattedValue = formatPhone(value);
    }

    setFormData(prev => ({ ...prev, [name]: formattedValue }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.restaurantName.trim()) {
      newErrors.restaurantName = 'Nome do restaurante é obrigatório';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'E-mail é obrigatório';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'E-mail inválido';
    } else if (users.some(u => u.email === formData.email)) {
      newErrors.email = 'E-mail já cadastrado';
    }

    const cpfCnpjNumbers = formData.cpfCnpj.replace(/\D/g, '');
    if (!cpfCnpjNumbers) {
      newErrors.cpfCnpj = 'CPF ou CNPJ é obrigatório';
    } else if (cpfCnpjNumbers.length === 11) {
      if (!validateCPF(cpfCnpjNumbers)) {
        newErrors.cpfCnpj = 'CPF inválido';
      } else if (users.some(u => u.cpfCnpj.replace(/\D/g, '') === cpfCnpjNumbers)) {
        newErrors.cpfCnpj = 'CPF já cadastrado';
      }
    } else if (cpfCnpjNumbers.length === 14) {
      if (!validateCNPJ(cpfCnpjNumbers)) {
        newErrors.cpfCnpj = 'CNPJ inválido';
      } else if (users.some(u => u.cpfCnpj.replace(/\D/g, '') === cpfCnpjNumbers)) {
        newErrors.cpfCnpj = 'CNPJ já cadastrado';
      }
    } else {
      newErrors.cpfCnpj = 'CPF ou CNPJ inválido';
    }

    const phoneNumbers = formData.phone.replace(/\D/g, '');
    if (!phoneNumbers) {
      newErrors.phone = 'Telefone é obrigatório';
    } else if (phoneNumbers.length < 10) {
      newErrors.phone = 'Telefone inválido';
    }

    if (!formData.password) {
      newErrors.password = 'Senha é obrigatória';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Senha deve ter no mínimo 8 caracteres';
    } else if (!/[a-zA-Z]/.test(formData.password)) {
      newErrors.password = 'Senha deve conter pelo menos uma letra';
    } else if (!/\d/.test(formData.password)) {
      newErrors.password = 'Senha deve conter pelo menos um número';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'As senhas não coincidem';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const formDataToSubmit = new URLSearchParams();
      formDataToSubmit.append('restaurantName', formData.restaurantName);
      formDataToSubmit.append('email', formData.email);
      formDataToSubmit.append('cpfCnpj', formData.cpfCnpj);
      formDataToSubmit.append('phone', formData.phone);
      formDataToSubmit.append('password', formData.password);

      const response = await fetch('https://readdy.ai/api/form/d5ermuj10k7tbp4q4520', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formDataToSubmit.toString(),
      });

      if (response.ok) {
        setShowSuccess(true);
        setTimeout(() => {
          navigate('/confirmacao-email');
        }, 2000);
      } else {
        setErrors({ submit: 'Erro ao enviar formulário. Tente novamente.' });
      }
    } catch (error) {
      setErrors({ submit: 'Erro ao enviar formulário. Verifique sua conexão.' });
    } finally {
      setIsLoading(false);
    }
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg border border-gray-200 p-8 text-center">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="ri-check-line text-3xl text-emerald-600"></i>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Cadastro realizado!</h2>
          <p className="text-gray-600">Redirecionando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <img 
              src="https://public.readdy.ai/ai/img_res/f20690c1-6e17-46f7-8d08-fd96da61263a.png" 
              alt="Logo" 
              className="h-16 w-16 object-contain"
            />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Cadastro Administrativo</h1>
          <p className="text-gray-600">Crie sua conta para gerenciar seu restaurante</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
          <form onSubmit={handleSubmit} className="space-y-5" data-readdy-form>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome do Restaurante <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="restaurantName"
                value={formData.restaurantName}
                onChange={handleChange}
                placeholder="Nome comercial do seu restaurante"
                className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm ${
                  errors.restaurantName ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.restaurantName && (
                <p className="mt-1 text-sm text-red-600">{errors.restaurantName}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                E-mail <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="seu@email.com"
                className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm ${
                  errors.email ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                CPF ou CNPJ <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="cpfCnpj"
                value={formData.cpfCnpj}
                onChange={handleChange}
                placeholder="000.000.000-00 ou 00.000.000/0000-00"
                maxLength={18}
                className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm ${
                  errors.cpfCnpj ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.cpfCnpj && (
                <p className="mt-1 text-sm text-red-600">{errors.cpfCnpj}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Telefone (WhatsApp) <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="(00) 00000-0000"
                maxLength={15}
                className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm ${
                  errors.phone ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.phone && (
                <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Senha <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Mínimo 8 caracteres, letras e números"
                  className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm pr-10 ${
                    errors.password ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 cursor-pointer"
                >
                  <i className={`${showPassword ? 'ri-eye-off-line' : 'ri-eye-line'} text-lg`}></i>
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirmar Senha <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Digite a senha novamente"
                  className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm pr-10 ${
                    errors.confirmPassword ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 cursor-pointer"
                >
                  <i className={`${showConfirmPassword ? 'ri-eye-off-line' : 'ri-eye-line'} text-lg`}></i>
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>
              )}
            </div>

            {errors.submit && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-600">{errors.submit}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-emerald-600 text-white py-3 rounded-lg hover:bg-emerald-700 transition-colors font-medium whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <i className="ri-loader-4-line animate-spin"></i>
                  Criando conta...
                </>
              ) : (
                'Criar Conta'
              )}
            </button>

            <div className="text-center text-sm text-gray-600">
              Já tem uma conta?{' '}
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="text-emerald-600 hover:text-emerald-700 font-medium cursor-pointer"
              >
                Fazer login
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
