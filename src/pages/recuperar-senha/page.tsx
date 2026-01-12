import { useState } from 'react';
import { users } from '../../mocks/users';
import { validateEmail, validateCPFOrCNPJ, formatCPFCNPJ } from '../../utils/validation';

export default function RecuperarSenha() {
  const [formData, setFormData] = useState({
    cpfCnpj: '',
    email: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    let formattedValue = value;
    if (name === 'cpfCnpj') {
      formattedValue = formatCPFCNPJ(value);
    }
    
    setFormData(prev => ({ ...prev, [name]: formattedValue }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.cpfCnpj.trim()) {
      newErrors.cpfCnpj = 'CPF ou CNPJ é obrigatório';
    } else if (!validateCPFOrCNPJ(formData.cpfCnpj)) {
      newErrors.cpfCnpj = 'CPF ou CNPJ inválido';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'E-mail é obrigatório';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'E-mail inválido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;

    setIsLoading(true);

    setTimeout(() => {
      const user = users.find(
        u => u.email === formData.email && u.cpfCnpj === formData.cpfCnpj
      );

      if (!user) {
        setErrors({ general: 'CPF/CNPJ e e-mail não correspondem a nenhuma conta' });
        setIsLoading(false);
        return;
      }

      setShowSuccess(true);
      setIsLoading(false);
    }, 1000);
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8 text-center">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-mail-send-line text-3xl text-emerald-600"></i>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">E-mail Enviado!</h2>
            <p className="text-gray-600 mb-6">
              Enviamos um link de recuperação para o seu e-mail. Verifique sua caixa de entrada e siga as instruções para redefinir sua senha.
            </p>
            <p className="text-sm text-gray-500 mb-6">
              O link expira em 24 horas.
            </p>
            <button
              onClick={() => window.REACT_APP_NAVIGATE('/login')}
              className="w-full bg-emerald-600 text-white py-3 rounded-lg hover:bg-emerald-700 transition-colors font-medium whitespace-nowrap cursor-pointer"
            >
              Voltar para o Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <img 
              src="https://public.readdy.ai/ai/img_res/f20690c1-6e17-46f7-8d08-fd96da61263a.png" 
              alt="Logo" 
              className="h-16 w-16 object-contain"
            />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Recuperar Senha</h1>
          <p className="text-gray-600">Informe seus dados para redefinir sua senha</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {errors.general && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                <i className="ri-error-warning-line text-lg"></i>
                <span>{errors.general}</span>
              </div>
            )}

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
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
              />
              {errors.cpfCnpj && (
                <p className="text-red-500 text-xs mt-1">{errors.cpfCnpj}</p>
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
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
              />
              {errors.email && (
                <p className="text-red-500 text-xs mt-1">{errors.email}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-emerald-600 text-white py-3 rounded-lg hover:bg-emerald-700 transition-colors font-medium whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <i className="ri-loader-4-line animate-spin"></i>
                  Enviando...
                </>
              ) : (
                'Enviar Link de Recuperação'
              )}
            </button>

            <div className="text-center text-sm text-gray-600">
              Lembrou sua senha?{' '}
              <button
                type="button"
                onClick={() => window.REACT_APP_NAVIGATE('/login')}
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
