export default function ConfirmacaoEmail() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8 text-center">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <i className="ri-mail-check-line text-4xl text-emerald-600"></i>
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-3">Confirme seu E-mail</h1>
          
          <p className="text-gray-600 mb-6">
            Enviamos um link de confirmação para o seu e-mail. Por favor, verifique sua caixa de entrada e clique no link para ativar sua conta.
          </p>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <i className="ri-information-line text-blue-600 text-xl mt-0.5"></i>
              <div className="text-left">
                <p className="text-sm text-blue-900 font-medium mb-1">Não recebeu o e-mail?</p>
                <p className="text-xs text-blue-700">
                  Verifique sua pasta de spam ou lixo eletrônico. O e-mail pode levar alguns minutos para chegar.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={() => window.REACT_APP_NAVIGATE('/login')}
            className="w-full bg-emerald-600 text-white py-3 rounded-lg hover:bg-emerald-700 transition-colors font-medium whitespace-nowrap cursor-pointer mb-3"
          >
            Ir para o Login
          </button>

          <button
            onClick={() => {
              alert('Link de confirmação reenviado! Verifique seu e-mail.');
            }}
            className="w-full border border-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-50 transition-colors font-medium whitespace-nowrap cursor-pointer"
          >
            Reenviar E-mail de Confirmação
          </button>
        </div>
      </div>
    </div>
  );
}
