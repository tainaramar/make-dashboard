import { useState } from 'react';
import Dashboard from './components/Dashboard';

type ValidationState = {
  [key: string]: {
    isValid: boolean;
    error: string;
    touched: boolean;
  };
};

type Contato = {
  id: number;
  nome: string;
  email: string;
  telefone: string;
  empresa: string;
  assunto: string;
  mensagem: string;
  data: string;
  status: string;
};

export default function App() {
  console.log("cheguei")
  const [tipoAcesso, setTipoAcesso] = useState<'selecao' | 'usuario' | 'admin'>('selecao');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [tipoUsuario, setTipoUsuario] = useState<'admin' | 'usuario'>('usuario');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    subject: '',
    message: ''
  });
  const [loginAdmin, setLoginAdmin] = useState({
    email: '',
    senha: ''
  });
  const [contatos, setContatos] = useState<Contato[]>([
    {
      id: 1,
      nome: 'Carlos Eduardo Silva',
      email: 'carlos.silva@empresa.com',
      telefone: '(11) 98765-4321',
      empresa: 'Tech Solutions',
      assunto: 'Interesse em plano Enterprise',
      mensagem: 'Gostaria de saber mais sobre o plano Enterprise para minha empresa com 50 colaboradores.',
      data: '10/04/2026',
      status: 'Novo'
    },
    {
      id: 2,
      nome: 'Fernanda Oliveira',
      email: 'fernanda.oliveira@gmail.com',
      telefone: '(21) 99876-5432',
      empresa: 'StartUp Inc',
      assunto: 'Dúvidas sobre migração',
      mensagem: 'Estamos migrando de outro sistema e precisamos de suporte técnico durante o processo.',
      data: '12/04/2026',
      status: 'Em andamento'
    },
    {
      id: 3,
      nome: 'Roberto Almeida',
      email: 'roberto.almeida@tech.com',
      telefone: '(11) 97654-3210',
      empresa: 'InnovaCorp',
      assunto: 'Integração com API',
      mensagem: 'Preciso de informações sobre a documentação da API para integração com nosso sistema.',
      data: '14/04/2026',
      status: 'Respondido'
    },
  ]);

  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [validation, setValidation] = useState<ValidationState>({
    name: { isValid: false, error: '', touched: false },
    email: { isValid: false, error: '', touched: false },
    phone: { isValid: false, error: '', touched: false },
    company: { isValid: true, error: '', touched: false },
    subject: { isValid: false, error: '', touched: false },
    message: { isValid: false, error: '', touched: false },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Marca todos os campos como touched
    const newValidation: ValidationState = {};
    Object.keys(formData).forEach((key) => {
      const validationResult = validateField(key, formData[key as keyof typeof formData]);
      newValidation[key] = {
        ...validationResult,
        touched: true
      };
    });
    setValidation(newValidation);

    // Verifica se todos os campos obrigatórios são válidos
    const isFormValid =
      newValidation.name.isValid &&
      newValidation.email.isValid &&
      newValidation.phone.isValid &&
      newValidation.subject.isValid &&
      newValidation.message.isValid;

    if (isFormValid) {
      // Adicionar o novo contato ao array
      const novoContato: Contato = {
        id: contatos.length > 0 ? Math.max(...contatos.map(c => c.id)) + 1 : 1,
        nome: formData.name,
        email: formData.email,
        telefone: formData.phone,
        empresa: formData.company,
        assunto: formData.subject,
        mensagem: formData.message,
        data: new Date().toLocaleDateString('pt-BR'),
        status: 'Novo'
      };
      setContatos([novoContato, ...contatos]);

      setSubmitted(true);
      setTipoUsuario('usuario');
      setTimeout(() => {
        setIsLoggedIn(true);
      }, 2000);
    }
  };

  const handleLoginAdmin = (e: React.FormEvent) => {
    e.preventDefault();

    // Validação simples - aceita qualquer email/senha para demonstração
    if (loginAdmin.email && loginAdmin.senha) {
      setSubmitted(true);
      setTipoUsuario('admin');
      setTimeout(() => {
        setIsLoggedIn(true);
      }, 2000);
    }
  };

  const applyPhoneMask = (value: string) => {
    // Remove tudo que não é número
    const numbers = value.replace(/\D/g, '');

    // Aplica a máscara (00) 00000-0000
    if (numbers.length <= 2) {
      return numbers;
    } else if (numbers.length <= 7) {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    } else if (numbers.length <= 11) {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7)}`;
    }
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
  };

  const applyCPFMask = (value: string) => {
    // Remove tudo que não é número
    const numbers = value.replace(/\D/g, '');

    // Aplica a máscara 000.000.000-00
    if (numbers.length <= 3) {
      return numbers;
    } else if (numbers.length <= 6) {
      return `${numbers.slice(0, 3)}.${numbers.slice(3)}`;
    } else if (numbers.length <= 9) {
      return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6)}`;
    }
    return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6, 9)}-${numbers.slice(9, 11)}`;
  };

  const capitalizeName = (value: string) => {
    return value
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const validateField = (fieldName: string, value: string): { isValid: boolean; error: string } => {
    switch (fieldName) {
      case 'name':
        if (value.trim().length === 0) {
          return { isValid: false, error: 'Nome é obrigatório' };
        }
        if (value.trim().split(' ').length < 2) {
          return { isValid: false, error: 'Digite o nome completo' };
        }
        return { isValid: true, error: '' };

      case 'email':
        if (value.trim().length === 0) {
          return { isValid: false, error: 'Email é obrigatório' };
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
          return { isValid: false, error: 'Email inválido' };
        }
        return { isValid: true, error: '' };

      case 'phone':
        if (value.trim().length === 0) {
          return { isValid: false, error: 'Telefone é obrigatório' };
        }
        const numbers = value.replace(/\D/g, '');
        if (numbers.length < 10) {
          return { isValid: false, error: 'Telefone incompleto' };
        }
        return { isValid: true, error: '' };

      case 'subject':
        if (value.trim().length === 0) {
          return { isValid: false, error: 'Assunto é obrigatório' };
        }
        if (value.trim().length < 3) {
          return { isValid: false, error: 'Assunto muito curto' };
        }
        return { isValid: true, error: '' };

      case 'message':
        if (value.trim().length === 0) {
          return { isValid: false, error: 'Mensagem é obrigatória' };
        }
        if (value.trim().length < 10) {
          return { isValid: false, error: 'Mensagem muito curta (mín. 10 caracteres)' };
        }
        return { isValid: true, error: '' };

      case 'company':
        return { isValid: true, error: '' };

      default:
        return { isValid: false, error: '' };
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    let maskedValue = value;

    // Aplica máscaras específicas
    if (name === 'phone') {
      maskedValue = applyPhoneMask(value);
    } else if (name === 'name' || name === 'company') {
      maskedValue = capitalizeName(value);
    } else if (name === 'email') {
      maskedValue = value.toLowerCase();
    }

    setFormData(prev => ({
      ...prev,
      [name]: maskedValue
    }));

    // Valida o campo em tempo real
    const validationResult = validateField(name, maskedValue);
    setValidation(prev => ({
      ...prev,
      [name]: {
        ...validationResult,
        touched: prev[name].touched
      }
    }));
  };

  const handleBlur = (fieldName: string) => {
    setFocusedField(null);
    setValidation(prev => ({
      ...prev,
      [fieldName]: {
        ...prev[fieldName],
        touched: true
      }
    }));
  };

  if (isLoggedIn) {
    return <Dashboard
      userName={loginAdmin.email || formData.name}
      tipoUsuario={tipoUsuario}
      onLogout={() => {
        setIsLoggedIn(false);
        setTipoAcesso('selecao');
        setSubmitted(false);
        setLoginAdmin({ email: '', senha: '' });
        setTipoUsuario('usuario');
      }}
      contatos={contatos}
    />;
  }

  // Tela de seleção inicial
  if (tipoAcesso === 'selecao') {
    return (
      <div className="size-full overflow-auto bg-[#faf8f5]" style={{ fontFamily: "'Outfit', sans-serif" }}>
        {/* Decorative background elements */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-20 right-[10%] w-[400px] h-[400px] rounded-full bg-gradient-to-br from-[#d4a574]/20 to-transparent blur-3xl animate-[float_8s_ease-in-out_infinite]" />
          <div className="absolute bottom-20 left-[15%] w-[300px] h-[300px] rounded-full bg-gradient-to-tr from-[#7a9b76]/15 to-transparent blur-3xl animate-[float_10s_ease-in-out_infinite]" style={{ animationDelay: '-2s' }} />
        </div>

        <div className="relative min-h-full flex items-center justify-center px-6 py-20">
          <div className="w-full max-w-5xl">
            <div className="text-center mb-16 animate-[slideDown_0.8s_ease-out]">
              <h1 className="text-5xl lg:text-7xl mb-6 text-[#2d2d2d] tracking-tight" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                Bem-vindo
              </h1>
              <p className="text-xl text-[#5a5a5a] max-w-2xl mx-auto">
                Escolha como deseja acessar o sistema
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {/* Card Usuário */}
              <div
                onClick={() => {
                  setTipoAcesso('usuario');
                  setSubmitted(false);
                }}
                className="group relative bg-white rounded-3xl p-10 border-2 border-[#e8e4df]/50 hover:border-[#8b6f47] hover:shadow-2xl transition-all duration-500 cursor-pointer animate-[slideUp_0.8s_ease-out]"
                style={{ animationDelay: '0.2s', animationFillMode: 'both' }}
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#7a9b76]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-2xl rounded-full" />

                <div className="relative z-10">
                  <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-[#7a9b76] to-[#5f7c5e] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>

                  <h3 className="text-3xl text-center mb-4 text-[#2d2d2d]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                    Usuário
                  </h3>

                  <p className="text-center text-[#5a5a5a] mb-6 leading-relaxed">
                    Entre em contato conosco, envie sua mensagem e tire suas dúvidas
                  </p>

                  <div className="flex items-center justify-center gap-2 text-[#7a9b76] font-medium group-hover:gap-4 transition-all">
                    <span>Enviar mensagem</span>
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Card Administrador */}
              <div
                onClick={() => {
                  setTipoAcesso('admin');
                  setSubmitted(false);
                }}
                className="group relative bg-white rounded-3xl p-10 border-2 border-[#e8e4df]/50 hover:border-[#8b6f47] hover:shadow-2xl transition-all duration-500 cursor-pointer animate-[slideUp_0.8s_ease-out]"
                style={{ animationDelay: '0.4s', animationFillMode: 'both' }}
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#8b6f47]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-2xl rounded-full" />

                <div className="relative z-10">
                  <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-[#8b6f47] to-[#6d5738] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>

                  <h3 className="text-3xl text-center mb-4 text-[#2d2d2d]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                    Administrador
                  </h3>

                  <p className="text-center text-[#5a5a5a] mb-6 leading-relaxed">
                    Acesse o painel administrativo e gerencie todo o sistema
                  </p>

                  <div className="flex items-center justify-center gap-2 text-[#8b6f47] font-medium group-hover:gap-4 transition-all">
                    <span>Fazer login</span>
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <style>{`
          @keyframes slideDown {
            from {
              opacity: 0;
              transform: translateY(-30px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes slideUp {
            from {
              opacity: 0;
              transform: translateY(30px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes float {
            0%, 100% {
              transform: translate(0, 0) scale(1);
            }
            50% {
              transform: translate(30px, -30px) scale(1.1);
            }
          }
        `}</style>
      </div>
    );
  }

  // Tela de login do administrador
  if (tipoAcesso === 'admin') {
    return (
      <div className="size-full overflow-auto bg-[#faf8f5]" style={{ fontFamily: "'Outfit', sans-serif" }}>
        {/* Decorative background elements */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-20 right-[10%] w-[400px] h-[400px] rounded-full bg-gradient-to-br from-[#8b6f47]/20 to-transparent blur-3xl animate-[float_8s_ease-in-out_infinite]" />
          <div className="absolute bottom-20 left-[15%] w-[300px] h-[300px] rounded-full bg-gradient-to-tr from-[#d4a574]/15 to-transparent blur-3xl animate-[float_10s_ease-in-out_infinite]" style={{ animationDelay: '-2s' }} />
        </div>

        <div className="relative min-h-full flex items-center justify-center px-6 py-20">
          <div className="w-full max-w-md">
            <button
              onClick={() => {
                setTipoAcesso('selecao');
                setSubmitted(false);
              }}
              className="mb-8 flex items-center gap-2 text-[#5a5a5a] hover:text-[#8b6f47] transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Voltar
            </button>

            <div className="bg-white rounded-3xl p-10 border border-[#e8e4df]/50 shadow-2xl animate-[scaleIn_0.5s_ease-out]">
              <div className="text-center mb-8">
                <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-[#8b6f47] to-[#6d5738] flex items-center justify-center shadow-lg">
                  <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <h2 className="text-3xl text-[#2d2d2d] mb-2" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                  Login Administrativo
                </h2>
                <p className="text-[#5a5a5a]">Acesse o painel de controle</p>
              </div>

              {submitted && (
                <div className="mb-6 p-4 bg-[#7a9b76]/10 border border-[#7a9b76]/30 rounded-xl flex items-start gap-3 animate-[slideDown_0.3s_ease-out]">
                  <svg className="w-5 h-5 text-[#7a9b76] flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-sm text-[#7a9b76] font-medium">Login realizado com sucesso!</p>
                    <p className="text-xs text-[#5a5a5a] mt-1">Redirecionando para o dashboard...</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleLoginAdmin} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-[#2d2d2d] mb-2">E-mail</label>
                  <input
                    type="email"
                    value={loginAdmin.email}
                    onChange={(e) => setLoginAdmin({ ...loginAdmin, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[#e8e4df] focus:border-[#8b6f47] focus:ring-2 focus:ring-[#8b6f47]/20 outline-none transition-all"
                    placeholder="seu@email.com"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#2d2d2d] mb-2">Senha</label>
                  <input
                    type="password"
                    value={loginAdmin.senha}
                    onChange={(e) => setLoginAdmin({ ...loginAdmin, senha: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[#e8e4df] focus:border-[#8b6f47] focus:ring-2 focus:ring-[#8b6f47]/20 outline-none transition-all"
                    placeholder="••••••••"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 bg-gradient-to-r from-[#8b6f47] to-[#6d5738] text-white rounded-xl font-medium shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
                >
                  Entrar no Sistema
                </button>
              </form>
            </div>
          </div>
        </div>

        <style>{`
          @keyframes float {
            0%, 100% {
              transform: translate(0, 0) scale(1);
            }
            50% {
              transform: translate(30px, -30px) scale(1.1);
            }
          }

          @keyframes scaleIn {
            from {
              transform: scale(0.9);
              opacity: 0;
            }
            to {
              transform: scale(1);
              opacity: 1;
            }
          }

          @keyframes slideDown {
            from {
              opacity: 0;
              transform: translateY(-8px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}</style>
      </div>
    );
  }

  // Tela de contato do usuário (formulário original)
  return (
    <div className="size-full overflow-auto bg-[#faf8f5]" style={{ fontFamily: "'Outfit', sans-serif" }}>
      {/* Decorative background elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 right-[10%] w-[400px] h-[400px] rounded-full bg-gradient-to-br from-[#d4a574]/20 to-transparent blur-3xl animate-[float_8s_ease-in-out_infinite]" />
        <div className="absolute bottom-20 left-[15%] w-[300px] h-[300px] rounded-full bg-gradient-to-tr from-[#7a9b76]/15 to-transparent blur-3xl animate-[float_10s_ease-in-out_infinite]" style={{ animationDelay: '-2s' }} />
      </div>

      <div className="relative min-h-full flex items-center justify-center px-6 py-20">
        <div className="w-full max-w-6xl">
          <button
            onClick={() => {
              setTipoAcesso('selecao');
              setSubmitted(false);
            }}
            className="mb-8 flex items-center gap-2 text-[#5a5a5a] hover:text-[#7a9b76] transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Voltar
          </button>

          <div className="grid lg:grid-cols-[1fr_1.2fr] gap-16 items-center">
          {/* Left side - Header content */}
          <div className="space-y-8 animate-[slideInLeft_0.8s_ease-out]">
            <div className="space-y-4">
              <div className="inline-block px-4 py-1.5 rounded-full bg-[#d4a574]/10 border border-[#d4a574]/20">
                <span className="text-sm text-[#8b6f47]" style={{ fontFamily: "'Outfit', sans-serif" }}>Entre em Contato</span>
              </div>
              <h1
                className="text-6xl lg:text-7xl tracking-tight text-[#2d2d2d] leading-[1.1]"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                Vamos criar<br />
                <span className="italic text-[#8b6f47]">algo especial</span><br />
                juntos
              </h1>
            </div>
            <p className="text-lg text-[#5a5a5a] leading-relaxed max-w-md">
              Compartilhe seus pensamentos, ideias ou questões. Cada mensagem é uma oportunidade para começar uma nova conversa significativa.
            </p>

            {/* Decorative line element */}
            <div className="flex items-center gap-4 pt-4">
              <div className="w-24 h-[2px] bg-gradient-to-r from-[#d4a574] to-transparent" />
              <span className="text-sm text-[#8b6f47]">Resposta em 24h</span>
            </div>
          </div>

          {/* Right side - Form */}
          <div className="relative animate-[slideInRight_0.8s_ease-out]">
            {/* Form container with subtle shadow */}
            <div className="relative bg-white rounded-3xl p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[#e8e4df]">
              {submitted && (
                <div className="absolute inset-0 bg-white rounded-3xl flex items-center justify-center z-10 animate-[fadeIn_0.3s_ease-out]">
                  <div className="text-center space-y-6 px-8">
                    <div className="w-20 h-20 rounded-full bg-[#7a9b76]/10 flex items-center justify-center mx-auto animate-[scaleIn_0.5s_ease-out]">
                      <svg className="w-10 h-10 text-[#7a9b76]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-2xl text-[#2d2d2d] mb-2" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                        Mensagem Enviada!
                      </h3>
                      <p className="text-[#5a5a5a]">Recebemos sua mensagem e entraremos em contato em breve.</p>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => {
                          setSubmitted(false);
                          setFormData({
                            name: '',
                            email: '',
                            phone: '',
                            company: '',
                            subject: '',
                            message: ''
                          });
                          setValidation({
                            name: { isValid: false, error: '', touched: false },
                            email: { isValid: false, error: '', touched: false },
                            phone: { isValid: false, error: '', touched: false },
                            company: { isValid: true, error: '', touched: false },
                            subject: { isValid: false, error: '', touched: false },
                            message: { isValid: false, error: '', touched: false },
                          });
                        }}
                        className="flex-1 py-3 px-6 bg-[#f5f3ef] text-[#2d2d2d] rounded-xl hover:bg-[#e8e4df] transition-colors"
                      >
                        Enviar Outra Mensagem
                      </button>
                      <button
                        onClick={() => setTipoAcesso('selecao')}
                        className="flex-1 py-3 px-6 bg-gradient-to-r from-[#7a9b76] to-[#5f7c5e] text-white rounded-xl hover:shadow-lg transition-all"
                      >
                        Voltar ao Início
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Nome */}
                <div className="space-y-2 group">
                  <label
                    htmlFor="name"
                    className="block text-sm text-[#5a5a5a] transition-colors"
                    style={{ fontFamily: "'Outfit', sans-serif" }}
                  >
                    Nome Completo
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      onFocus={() => setFocusedField('name')}
                      onBlur={() => handleBlur('name')}
                      required
                      placeholder="João Silva"
                      className={`w-full px-0 py-3 pr-8 bg-transparent border-b-2 outline-none transition-all duration-300 text-[#2d2d2d] placeholder:text-[#c4c4c4] ${
                        validation.name.touched && !validation.name.isValid
                          ? 'border-[#d4183d]'
                          : validation.name.isValid
                          ? 'border-[#7a9b76]'
                          : 'border-[#e8e4df] focus:border-[#d4a574]'
                      }`}
                      style={{ fontFamily: "'Outfit', sans-serif" }}
                    />
                    {validation.name.isValid && (
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 animate-[scaleIn_0.3s_ease-out]">
                        <svg className="w-5 h-5 text-[#7a9b76]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                    {validation.name.touched && !validation.name.isValid && (
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 animate-[scaleIn_0.3s_ease-out]">
                        <svg className="w-5 h-5 text-[#d4183d]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </div>
                    )}
                  </div>
                  {validation.name.touched && !validation.name.isValid && (
                    <p className="text-xs text-[#d4183d] animate-[slideDown_0.3s_ease-out]" style={{ fontFamily: "'Outfit', sans-serif" }}>
                      {validation.name.error}
                    </p>
                  )}
                </div>

                {/* Email e Telefone - Two column layout */}
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-2 group">
                    <label
                      htmlFor="email"
                      className="block text-sm text-[#5a5a5a] transition-colors"
                      style={{ fontFamily: "'Outfit', sans-serif" }}
                    >
                      Email
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        onFocus={() => setFocusedField('email')}
                        onBlur={() => handleBlur('email')}
                        required
                        placeholder="joao@email.com"
                        className={`w-full px-0 py-3 pr-8 bg-transparent border-b-2 outline-none transition-all duration-300 text-[#2d2d2d] placeholder:text-[#c4c4c4] ${
                          validation.email.touched && !validation.email.isValid
                            ? 'border-[#d4183d]'
                            : validation.email.isValid
                            ? 'border-[#7a9b76]'
                            : 'border-[#e8e4df] focus:border-[#d4a574]'
                        }`}
                        style={{ fontFamily: "'Outfit', sans-serif" }}
                      />
                      {validation.email.isValid && (
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 animate-[scaleIn_0.3s_ease-out]">
                          <svg className="w-5 h-5 text-[#7a9b76]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                      {validation.email.touched && !validation.email.isValid && (
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 animate-[scaleIn_0.3s_ease-out]">
                          <svg className="w-5 h-5 text-[#d4183d]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </div>
                      )}
                    </div>
                    {validation.email.touched && !validation.email.isValid && (
                      <p className="text-xs text-[#d4183d] animate-[slideDown_0.3s_ease-out]" style={{ fontFamily: "'Outfit', sans-serif" }}>
                        {validation.email.error}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2 group">
                    <label
                      htmlFor="phone"
                      className="block text-sm text-[#5a5a5a] transition-colors"
                      style={{ fontFamily: "'Outfit', sans-serif" }}
                    >
                      Telefone
                    </label>
                    <div className="relative">
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        onFocus={() => setFocusedField('phone')}
                        onBlur={() => handleBlur('phone')}
                        required
                        placeholder="(11) 99999-9999"
                        maxLength={15}
                        className={`w-full px-0 py-3 pr-8 bg-transparent border-b-2 outline-none transition-all duration-300 text-[#2d2d2d] placeholder:text-[#c4c4c4] ${
                          validation.phone.touched && !validation.phone.isValid
                            ? 'border-[#d4183d]'
                            : validation.phone.isValid
                            ? 'border-[#7a9b76]'
                            : 'border-[#e8e4df] focus:border-[#d4a574]'
                        }`}
                        style={{ fontFamily: "'Outfit', sans-serif" }}
                      />
                      {validation.phone.isValid && (
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 animate-[scaleIn_0.3s_ease-out]">
                          <svg className="w-5 h-5 text-[#7a9b76]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                      {validation.phone.touched && !validation.phone.isValid && (
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 animate-[scaleIn_0.3s_ease-out]">
                          <svg className="w-5 h-5 text-[#d4183d]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </div>
                      )}
                    </div>
                    {validation.phone.touched && !validation.phone.isValid && (
                      <p className="text-xs text-[#d4183d] animate-[slideDown_0.3s_ease-out]" style={{ fontFamily: "'Outfit', sans-serif" }}>
                        {validation.phone.error}
                      </p>
                    )}
                  </div>
                </div>

                {/* Company */}
                <div className="space-y-2 group">
                  <label
                    htmlFor="company"
                    className="block text-sm text-[#5a5a5a] transition-colors"
                    style={{ fontFamily: "'Outfit', sans-serif" }}
                  >
                    Empresa <span className="text-[#a8a8a8]">(opcional)</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      id="company"
                      name="company"
                      value={formData.company}
                      onChange={handleChange}
                      onFocus={() => setFocusedField('company')}
                      onBlur={() => handleBlur('company')}
                      placeholder="Sua Empresa Ltda"
                      className="w-full px-0 py-3 pr-8 bg-transparent border-b-2 border-[#e8e4df] focus:border-[#d4a574] outline-none transition-all duration-300 text-[#2d2d2d] placeholder:text-[#c4c4c4]"
                      style={{ fontFamily: "'Outfit', sans-serif" }}
                    />
                  </div>
                </div>

                {/* Subject */}
                <div className="space-y-2 group">
                  <label
                    htmlFor="subject"
                    className="block text-sm text-[#5a5a5a] transition-colors"
                    style={{ fontFamily: "'Outfit', sans-serif" }}
                  >
                    Assunto
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      onFocus={() => setFocusedField('subject')}
                      onBlur={() => handleBlur('subject')}
                      required
                      placeholder="Como podemos ajudar?"
                      className={`w-full px-0 py-3 pr-8 bg-transparent border-b-2 outline-none transition-all duration-300 text-[#2d2d2d] placeholder:text-[#c4c4c4] ${
                        validation.subject.touched && !validation.subject.isValid
                          ? 'border-[#d4183d]'
                          : validation.subject.isValid
                          ? 'border-[#7a9b76]'
                          : 'border-[#e8e4df] focus:border-[#d4a574]'
                      }`}
                      style={{ fontFamily: "'Outfit', sans-serif" }}
                    />
                    {validation.subject.isValid && (
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 animate-[scaleIn_0.3s_ease-out]">
                        <svg className="w-5 h-5 text-[#7a9b76]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                    {validation.subject.touched && !validation.subject.isValid && (
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 animate-[scaleIn_0.3s_ease-out]">
                        <svg className="w-5 h-5 text-[#d4183d]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </div>
                    )}
                  </div>
                  {validation.subject.touched && !validation.subject.isValid && (
                    <p className="text-xs text-[#d4183d] animate-[slideDown_0.3s_ease-out]" style={{ fontFamily: "'Outfit', sans-serif" }}>
                      {validation.subject.error}
                    </p>
                  )}
                </div>

                {/* Message */}
                <div className="space-y-2 group">
                  <label
                    htmlFor="message"
                    className="block text-sm text-[#5a5a5a] transition-colors"
                    style={{ fontFamily: "'Outfit', sans-serif" }}
                  >
                    Mensagem
                  </label>
                  <div className="relative">
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      onFocus={() => setFocusedField('message')}
                      onBlur={() => handleBlur('message')}
                      required
                      rows={5}
                      placeholder="Conte-nos mais sobre seu projeto ou dúvida..."
                      className={`w-full px-0 py-3 pr-8 bg-transparent border-b-2 outline-none transition-all duration-300 text-[#2d2d2d] resize-none placeholder:text-[#c4c4c4] ${
                        validation.message.touched && !validation.message.isValid
                          ? 'border-[#d4183d]'
                          : validation.message.isValid
                          ? 'border-[#7a9b76]'
                          : 'border-[#e8e4df] focus:border-[#d4a574]'
                      }`}
                      style={{ fontFamily: "'Outfit', sans-serif" }}
                    />
                    {validation.message.isValid && (
                      <div className="absolute right-2 top-3 animate-[scaleIn_0.3s_ease-out]">
                        <svg className="w-5 h-5 text-[#7a9b76]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                    {validation.message.touched && !validation.message.isValid && (
                      <div className="absolute right-2 top-3 animate-[scaleIn_0.3s_ease-out]">
                        <svg className="w-5 h-5 text-[#d4183d]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </div>
                    )}
                  </div>
                  {validation.message.touched && !validation.message.isValid && (
                    <p className="text-xs text-[#d4183d] animate-[slideDown_0.3s_ease-out]" style={{ fontFamily: "'Outfit', sans-serif" }}>
                      {validation.message.error}
                    </p>
                  )}
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={!(validation.name.isValid && validation.email.isValid && validation.phone.isValid && validation.subject.isValid && validation.message.isValid)}
                  className={`group relative w-full sm:w-auto px-12 py-4 text-white rounded-full overflow-hidden transition-all duration-300 ${
                    validation.name.isValid && validation.email.isValid && validation.phone.isValid && validation.subject.isValid && validation.message.isValid
                      ? 'bg-[#2d2d2d] hover:bg-[#8b6f47] hover:shadow-[0_8px_20px_rgba(139,111,71,0.3)] cursor-pointer'
                      : 'bg-[#c4c4c4] cursor-not-allowed opacity-50'
                  }`}
                  style={{ fontFamily: "'Outfit', sans-serif" }}
                >
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    Enviar Mensagem
                    <svg className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-[#d4a574] to-[#8b6f47] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </button>
              </form>
            </div>

            {/* Decorative element - floating accent */}
            <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-gradient-to-br from-[#7a9b76]/20 to-[#d4a574]/20 blur-2xl -z-10" />
          </div>
        </div>
      </div>
      </div>

      <style>{`
        @keyframes slideInLeft {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0px) scale(1);
          }
          50% {
            transform: translateY(-20px) scale(1.05);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes scaleIn {
          from {
            transform: scale(0.8);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}