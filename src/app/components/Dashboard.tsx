import { useState } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';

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

interface DashboardProps {
  userName: string;
  tipoUsuario: 'admin' | 'usuario';
  onLogout: () => void;
  contatos: Contato[];
}

type Usuario = {
  id: number;
  nome: string;
  email: string;
  plano: string;
  status: string;
  data: string;
};

export default function Dashboard({ userName, tipoUsuario, onLogout, contatos }: DashboardProps) {
  const [activeMenu, setActiveMenu] = useState(tipoUsuario === 'admin' ? 'dashboard' : 'minhas-mensagens');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  console.log("cheguei 1");

  // Estados Gerais
  const [modalAtividades, setModalAtividades] = useState(false);
  const [modalGerenciarPlano, setModalGerenciarPlano] = useState<any>(null);
  const [modalAlterarFoto, setModalAlterarFoto] = useState(false);
  const [fotoUsuario, setFotoUsuario] = useState<string | null>(null);
  const [modalDetalheAtividade, setModalDetalheAtividade] = useState<any>(null);
  const [modalGerarPDF, setModalGerarPDF] = useState(false);
  const [opcoesPDF, setOpcoesPDF] = useState({
    periodo: 'mes_atual',
    formato: 'completo',
    incluirGraficos: true,
  });

  // Estados para Cancelamentos
  const [cancelamentos, setCancelamentos] = useState([
    { id: 1, usuario: 'Pedro Oliveira', plano: 'Basic', motivo: 'Preço muito alto', data: '14/04/2026', status: 'Processando' },
    { id: 2, usuario: 'Lucas Ferreira', plano: 'Pro', motivo: 'Não uso mais o serviço', data: '13/04/2026', status: 'Concluído' },
    { id: 3, usuario: 'Carla Mendes', plano: 'Free', motivo: 'Migrando para concorrente', data: '12/04/2026', status: 'Concluído' },
    { id: 4, usuario: 'Roberto Lima', plano: 'Enterprise', motivo: 'Falta de recursos', data: '10/04/2026', status: 'Pendente' },
  ]);

  // Estados para Usuários
  const [usuarios, setUsuarios] = useState<Usuario[]>([
    { id: 1, nome: 'João Silva', email: 'joao@email.com', plano: 'Pro', status: 'Ativo', data: '10/03/2026' },
    { id: 2, nome: 'Maria Santos', email: 'maria@email.com', plano: 'Enterprise', status: 'Ativo', data: '08/03/2026' },
    { id: 3, nome: 'Pedro Oliveira', email: 'pedro@email.com', plano: 'Basic', status: 'Inativo', data: '05/03/2026' },
    { id: 4, nome: 'Ana Costa', email: 'ana@email.com', plano: 'Pro', status: 'Ativo', data: '01/03/2026' },
    { id: 5, nome: 'Carlos Souza', email: 'carlos@email.com', plano: 'Free', status: 'Ativo', data: '28/02/2026' },
    { id: 6, nome: 'Juliana Lima', email: 'juliana@email.com', plano: 'Basic', status: 'Ativo', data: '25/02/2026' },
    { id: 7, nome: 'Roberto Alves', email: 'roberto@email.com', plano: 'Pro', status: 'Ativo', data: '20/02/2026' },
    { id: 8, nome: 'Fernanda Cruz', email: 'fernanda@email.com', plano: 'Enterprise', status: 'Ativo', data: '18/02/2026' },
    { id: 9, nome: 'Lucas Martins', email: 'lucas@email.com', plano: 'Free', status: 'Inativo', data: '15/02/2026' },
    { id: 10, nome: 'Patricia Rocha', email: 'patricia@email.com', plano: 'Basic', status: 'Ativo', data: '10/02/2026' },
    { id: 11, nome: 'Rafael Gomes', email: 'rafael@email.com', plano: 'Pro', status: 'Ativo', data: '05/02/2026' },
    { id: 12, nome: 'Camila Dias', email: 'camila@email.com', plano: 'Free', status: 'Ativo', data: '01/02/2026' },
  ]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filtroPlano, setFiltroPlano] = useState('Todos os planos');
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [modalAberto, setModalAberto] = useState<'adicionar' | 'editar' | 'visualizar' | 'deletar' | null>(null);
  const [usuarioSelecionado, setUsuarioSelecionado] = useState<Usuario | null>(null);
  const [novoUsuario, setNovoUsuario] = useState({ nome: '', email: '', plano: 'Free', status: 'Ativo' });

  const itensPorPagina = 5;
  // Dados simulados - Acessos por dia da semana
  const acessosPorDia = [
    { dia: 'Seg', acessos: 2400, novos: 1200 },
    { dia: 'Ter', acessos: 1398, novos: 800 },
    { dia: 'Qua', acessos: 9800, novos: 2200 },
    { dia: 'Qui', acessos: 3908, novos: 1500 },
    { dia: 'Sex', acessos: 4800, novos: 2100 },
    { dia: 'Sáb', acessos: 3800, novos: 900 },
    { dia: 'Dom', acessos: 4300, novos: 1100 },
  ];

  // Dados simulados - Pagamentos por mês
  const pagamentosMensais = [
    { mes: 'Jan', valor: 45000, transacoes: 234 },
    { mes: 'Fev', valor: 52000, transacoes: 267 },
    { mes: 'Mar', valor: 61000, transacoes: 312 },
    { mes: 'Abr', valor: 58000, transacoes: 289 },
    { mes: 'Mai', valor: 71000, transacoes: 356 },
    { mes: 'Jun', valor: 68000, transacoes: 341 },
  ];

  // Dados simulados - Distribuição de usuários por plano
  const usuariosPorPlano = [
    { nome: 'Free', valor: 4320, porcentagem: 45 },
    { nome: 'Basic', valor: 2880, porcentagem: 30 },
    { nome: 'Pro', valor: 1920, porcentagem: 20 },
    { nome: 'Enterprise', valor: 480, porcentagem: 5 },
  ];

  // Dados simulados - Status de pagamentos
  const statusPagamentos = [
    { nome: 'Aprovados', valor: 8540 },
    { nome: 'Pendentes', valor: 1230 },
    { nome: 'Rejeitados', valor: 430 },
    { nome: 'Reembolsados', valor: 180 },
  ];

  // Dados simulados - Crescimento de receita
  const crescimentoReceita = [
    { mes: 'Jan', receita: 45000, meta: 50000 },
    { mes: 'Fev', receita: 52000, meta: 55000 },
    { mes: 'Mar', receita: 61000, meta: 60000 },
    { mes: 'Abr', receita: 58000, meta: 65000 },
    { mes: 'Mai', receita: 71000, meta: 70000 },
    { mes: 'Jun', receita: 68000, meta: 72000 },
  ];

  // Cores para os gráficos - paleta vibrante moderna
  const COLORS = ['#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];
  const CHART_COLORS = {
    primary: '#8b5cf6',
    secondary: '#ec4899',
    accent: '#10b981',
    muted: '#f59e0b',
  };

  const firstName = userName.split(' ')[0];

  // Funções para Usuários
  const usuariosFiltrados = usuarios.filter(usuario => {
    const matchBusca = usuario.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       usuario.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchPlano = filtroPlano === 'Todos os planos' || usuario.plano === filtroPlano;
    return matchBusca && matchPlano;
  });

  const totalPaginas = Math.ceil(usuariosFiltrados.length / itensPorPagina);
  const usuariosPaginados = usuariosFiltrados.slice(
    (paginaAtual - 1) * itensPorPagina,
    paginaAtual * itensPorPagina
  );

  const handleAdicionarUsuario = () => {
    const novoId = Math.max(...usuarios.map(u => u.id)) + 1;
    const hoje = new Date().toLocaleDateString('pt-BR');
    setUsuarios([...usuarios, { id: novoId, ...novoUsuario, data: hoje }]);
    setModalAberto(null);
    setNovoUsuario({ nome: '', email: '', plano: 'Free', status: 'Ativo' });
  };

  const handleEditarUsuario = () => {
    if (usuarioSelecionado) {
      setUsuarios(usuarios.map(u => u.id === usuarioSelecionado.id ? usuarioSelecionado : u));
      setModalAberto(null);
      setUsuarioSelecionado(null);
    }
  };

  const handleDeletarUsuario = () => {
    if (usuarioSelecionado) {
      setUsuarios(usuarios.filter(u => u.id !== usuarioSelecionado.id));
      setModalAberto(null);
      setUsuarioSelecionado(null);
    }
  };

  const handleProcessarCancelamento = (id: number) => {
    setCancelamentos(cancelamentos.map(c =>
      c.id === id ? { ...c, status: 'Processando' } : c
    ));
  };

  const handleAlterarFoto = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFotoUsuario(reader.result as string);
        setModalAlterarFoto(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClicarAtividade = (atividade: any) => {
    setModalDetalheAtividade(atividade);
  };

  const handleGerarPDF = () => {
    // Criar conteúdo do PDF
    const conteudoPDF = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Histórico de Pagamentos</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; color: #2d2d2d; }
          h1 { color: #8b6f47; font-size: 32px; margin-bottom: 10px; }
          .info { color: #5a5a5a; margin-bottom: 30px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e8e4df; }
          th { background-color: #f5f3ef; color: #5a5a5a; font-weight: 600; }
          .status { padding: 4px 12px; border-radius: 12px; font-size: 12px; display: inline-block; }
          .status-aprovado { background-color: #7a9b76; color: white; }
          .status-pendente { background-color: #b89068; color: white; }
          .status-reembolsado { background-color: #d4183d; color: white; }
          .total { margin-top: 30px; font-size: 18px; font-weight: bold; color: #8b6f47; }
          .footer { margin-top: 50px; text-align: center; color: #9a9a9a; font-size: 12px; }
        </style>
      </head>
      <body>
        <h1>Histórico de Pagamentos</h1>
        <p class="info">Período: ${opcoesPDF.periodo === 'mes_atual' ? 'Mês Atual' : opcoesPDF.periodo === 'ultimo_mes' ? 'Último Mês' : opcoesPDF.periodo === 'ultimo_trimestre' ? 'Último Trimestre' : 'Todo o Período'}</p>
        <p class="info">Gerado em: ${new Date().toLocaleString('pt-BR')}</p>

        ${opcoesPDF.formato === 'completo' ? `
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 30px;">
            <div style="background: #f5f3ef; padding: 20px; border-radius: 12px;">
              <p style="color: #5a5a5a; font-size: 14px;">Total Recebido</p>
              <p style="font-size: 28px; font-weight: bold; color: #7a9b76;">R$ 68.000,00</p>
              <p style="color: #5a5a5a; font-size: 12px;">341 transações</p>
            </div>
            <div style="background: #f5f3ef; padding: 20px; border-radius: 12px;">
              <p style="color: #5a5a5a; font-size: 14px;">Pendentes</p>
              <p style="font-size: 28px; font-weight: bold; color: #b89068;">R$ 12.300,00</p>
              <p style="color: #5a5a5a; font-size: 12px;">23 transações</p>
            </div>
            <div style="background: #f5f3ef; padding: 20px; border-radius: 12px;">
              <p style="color: #5a5a5a; font-size: 14px;">Reembolsados</p>
              <p style="font-size: 28px; font-weight: bold; color: #d4183d;">R$ 1.800,00</p>
              <p style="color: #5a5a5a; font-size: 12px;">5 transações</p>
            </div>
          </div>
        ` : ''}

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Cliente</th>
              <th>Plano</th>
              <th>Valor</th>
              <th>Status</th>
              <th>Data</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>#3847</td>
              <td>João Santos</td>
              <td>Pro</td>
              <td>R$ 199,00</td>
              <td><span class="status status-aprovado">Aprovado</span></td>
              <td>15/04/2026</td>
            </tr>
            <tr>
              <td>#3846</td>
              <td>Tech Corp</td>
              <td>Enterprise</td>
              <td>R$ 999,00</td>
              <td><span class="status status-aprovado">Aprovado</span></td>
              <td>14/04/2026</td>
            </tr>
            <tr>
              <td>#3845</td>
              <td>Maria Silva</td>
              <td>Basic</td>
              <td>R$ 49,00</td>
              <td><span class="status status-pendente">Pendente</span></td>
              <td>14/04/2026</td>
            </tr>
            <tr>
              <td>#3844</td>
              <td>Ana Costa</td>
              <td>Pro</td>
              <td>R$ 199,00</td>
              <td><span class="status status-aprovado">Aprovado</span></td>
              <td>13/04/2026</td>
            </tr>
            <tr>
              <td>#3843</td>
              <td>Pedro Oliveira</td>
              <td>Basic</td>
              <td>R$ 49,00</td>
              <td><span class="status status-reembolsado">Reembolsado</span></td>
              <td>12/04/2026</td>
            </tr>
          </tbody>
        </table>

        <p class="total">Total de transações: 5</p>
        <p class="footer">Este documento foi gerado automaticamente pelo sistema</p>
      </body>
      </html>
    `;

    // Criar uma nova janela para impressão/PDF
    const janelaImpressao = window.open('', '_blank');
    if (janelaImpressao) {
      janelaImpressao.document.write(conteudoPDF);
      janelaImpressao.document.close();

      // Aguardar carregamento e então imprimir
      setTimeout(() => {
        janelaImpressao.print();
      }, 250);
    }

    setModalGerarPDF(false);
  };

  const allMenuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      adminOnly: true,
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
    },
    {
      id: 'minhas-mensagens',
      label: 'Minhas Mensagens',
      adminOnly: false,
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      id: 'usuarios',
      label: 'Usuários',
      adminOnly: true,
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
    },
    {
      id: 'planos',
      label: 'Planos',
      adminOnly: true,
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
    },
    {
      id: 'pagamentos',
      label: 'Pagamentos',
      adminOnly: true,
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      ),
    },
    {
      id: 'cancelamentos',
      label: 'Cancelamentos',
      adminOnly: true,
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
        </svg>
      ),
    },
    {
      id: 'contatos',
      label: 'Contatos',
      adminOnly: true,
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      id: 'perfil',
      label: 'Perfil',
      adminOnly: false,
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
    },
  ];

  const menuItems = tipoUsuario === 'admin'
    ? allMenuItems.filter(item => item.adminOnly || item.id === 'perfil')
    : allMenuItems.filter(item => !item.adminOnly);

  return (
    <div className="size-full flex bg-[#f8f9fe]" style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-full z-50 bg-white shadow-sm transition-all duration-300 ${
          sidebarOpen ? 'w-64' : 'w-20'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo / Brand */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-purple-700 flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold text-lg">C</span>
              </div>
              {sidebarOpen && (
                <div>
                  <h2 className="text-lg font-bold text-gray-800">
                    Creativo
                  </h2>
                </div>
              )}
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 overflow-y-auto">
            <div className="space-y-1">
              {menuItems.map((item, index) => {
                const badges = ['', '#26d9a3', '#5ba8f5', '', '#ff9066', '', ''];
                const badgeColors = ['', 'bg-emerald-400', 'bg-blue-400', '', 'bg-orange-400', '', ''];
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveMenu(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                      activeMenu === item.id
                        ? 'bg-purple-50 text-purple-600'
                        : 'text-gray-700 hover:bg-gray-50'
                    } ${!sidebarOpen && 'justify-center'}`}
                  >
                    <div className="flex-shrink-0">
                      {item.icon}
                    </div>
                    {sidebarOpen && (
                      <>
                        <span className="text-sm font-medium flex-1 text-left">
                          {item.label}
                        </span>
                        {badges[index] && (
                          <span className={`w-2 h-2 rounded-full ${badgeColors[index]}`}></span>
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Logout Section */}
          <div className="p-4 border-t border-gray-100 mt-auto">
            <button
              onClick={onLogout}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors ${!sidebarOpen && 'justify-center'}`}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              {sidebarOpen && <span className="text-sm">Sair</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="sticky top-0 z-40 bg-white border-b border-gray-100">
          <div className="px-6 lg:px-10 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden w-10 h-10 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors"
              >
                <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div>
                <h1 className="text-lg text-purple-600 font-medium">
                  Olá, <span className="font-semibold">Bem-vindo de volta {firstName}!</span>
                </h1>
              </div>
            </div>
            <div className="flex items-center gap-6">
              {/* Breadcrumb */}
              <div className="hidden md:flex items-center gap-2 text-sm text-gray-500">
                <span>Home</span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
                <span className="text-gray-900 font-medium">
                  {menuItems.find(item => item.id === activeMenu)?.label || 'Dashboard'}
                </span>
              </div>

              <div className="flex items-center gap-3 ml-auto">
                <button className="w-10 h-10 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors">
                  <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </button>
                <button className="w-10 h-10 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors relative">
                  <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>
                <button className="w-10 h-10 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors">
                  <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                  </svg>
                </button>
                <div className="flex items-center gap-3 pl-3 ml-3 border-l border-gray-200">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-semibold text-sm">
                    {firstName.charAt(0)}
                  </div>
                  <div className="hidden lg:block">
                    <p className="text-sm font-semibold text-gray-700">{firstName}</p>
                    <p className="text-xs text-gray-500">{tipoUsuario === 'admin' ? 'Admin' : 'Usuário'}</p>
                  </div>
                  <svg className="w-4 h-4 text-gray-400 hidden lg:block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-auto">
          <div className="relative max-w-[1800px] mx-auto px-6 lg:px-12 py-8 lg:py-12">

        {/* Dashboard Content */}
        {activeMenu === 'dashboard' && (
          <>
        {/* Cards de Métricas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {[
            {
              label: 'CLIENTES SUCESSO',
              value: '2000+',
              icon: (
                <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              ),
              gradient: 'from-[#26d9a3] to-[#1fb386]',
            },
            {
              label: 'EXPERIÊNCIA',
              value: '26 Yrs',
              icon: (
                <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
              ),
              gradient: 'from-[#c74cec] to-[#b133d4]',
            },
            {
              label: 'PAÍSES SERVIDOS',
              value: '120+',
              icon: (
                <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ),
              gradient: 'from-[#5ba8f5] to-[#3d8edb]',
            },
            {
              label: 'ECONOMIA MEMBROS',
              value: '$230K',
              icon: (
                <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ),
              gradient: 'from-[#ff9066] to-[#ff7347]',
            },
          ].map((metric, index) => (
            <div
              key={index}
              className={`relative bg-gradient-to-br ${metric.gradient} rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105`}
            >
              <div className="flex flex-col items-start justify-between h-full">
                <div className="text-white/90 mb-4">
                  {metric.icon}
                </div>
                <div>
                  <h3 className="text-4xl font-bold text-white mb-1">
                    {metric.value}
                  </h3>
                  <p className="text-sm text-white/80 font-medium tracking-wide uppercase">
                    {metric.label}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Recursos e Categorias */}
        <div className="bg-white rounded-2xl p-8 mb-8 shadow-sm">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">Recursos e Ferramentas</h2>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-6">
            {[
              { label: 'Catálogo de Cursos', icon: '📚', gradient: 'from-orange-400 to-orange-500' },
              { label: 'Academia de Liderança', icon: '🎓', gradient: 'from-purple-400 to-purple-500' },
              { label: 'Treinamento Estadual', icon: '🏛️', gradient: 'from-green-400 to-green-500' },
              { label: 'Prevenção de Assédio', icon: '🛡️', gradient: 'from-pink-400 to-pink-500' },
              { label: 'Cursos Online Individuais', icon: '💻', gradient: 'from-teal-400 to-teal-500' },
              { label: 'Portal de e-Training', icon: '🎯', gradient: 'from-rose-400 to-rose-500' },
              { label: 'Avaliação de Lacunas', icon: '📊', gradient: 'from-amber-400 to-amber-500' },
              { label: 'Curso Prep SHRM', icon: '📝', gradient: 'from-fuchsia-400 to-fuchsia-500' },
            ].map((item, index) => (
              <div key={index} className="flex flex-col items-center text-center group cursor-pointer">
                <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${item.gradient} flex items-center justify-center text-2xl mb-3 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  {item.icon}
                </div>
                <h3 className="text-sm font-medium text-gray-700 leading-snug">
                  {item.label}
                </h3>
                <p className="text-xs text-gray-400 mt-1">Acessar</p>
              </div>
            ))}
          </div>
        </div>

        {/* Suporte Personalizado */}
        <div className="bg-white rounded-2xl p-8 mb-8 shadow-sm">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">Suporte Personalizado RH</h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { label: 'Central de Ajuda', icon: '💬', gradient: 'from-purple-400 to-purple-500' },
              { label: 'Especialistas', icon: '👥', gradient: 'from-orange-400 to-orange-500' },
              { label: 'Biblioteca de Referência', icon: '📚', gradient: 'from-pink-400 to-pink-500' },
              { label: 'Atendimento ao Cliente', icon: '🎧', gradient: 'from-amber-400 to-amber-500' },
            ].map((item, index) => (
              <div key={index} className="flex flex-col items-center text-center group cursor-pointer">
                <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${item.gradient} flex items-center justify-center text-2xl mb-3 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  {item.icon}
                </div>
                <h3 className="text-sm font-medium text-gray-700 leading-snug">
                  {item.label}
                </h3>
                <p className="text-xs text-gray-400 mt-1">Acessar</p>
              </div>
            ))}
          </div>
        </div>

        {/* Gráficos - Grid principal */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Gráfico de Área - Acessos */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">
                  Acessos da Semana
                </h3>
                <p className="text-sm text-gray-500 mt-1">Comparativo entre total e novos usuários</p>
              </div>
              <div className="flex gap-2">
                <button className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs text-gray-600 transition-colors">7 dias</button>
                <button className="px-3 py-1.5 bg-purple-600 text-white rounded-lg text-xs transition-colors">30 dias</button>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={acessosPorDia}>
                <defs>
                  <linearGradient id="colorAcessos" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b6f47" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#8b6f47" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorNovos" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7a9b76" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#7a9b76" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e8e4df" vertical={false} />
                <XAxis dataKey="dia" stroke="#9a9a9a" style={{ fontFamily: "'Outfit', sans-serif", fontSize: '13px' }} axisLine={false} tickLine={false} />
                <YAxis stroke="#9a9a9a" style={{ fontFamily: "'Outfit', sans-serif", fontSize: '13px' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: 'none',
                    borderRadius: '16px',
                    fontFamily: "'Outfit', sans-serif",
                    boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                  }}
                />
                <Legend wrapperStyle={{ fontFamily: "'Outfit', sans-serif", fontSize: '14px', paddingTop: '20px' }} />
                <Area type="monotone" dataKey="acessos" stroke="#8b6f47" fillOpacity={1} fill="url(#colorAcessos)" strokeWidth={3} />
                <Area type="monotone" dataKey="novos" stroke="#7a9b76" fillOpacity={1} fill="url(#colorNovos)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Gráfico de Pizza - Usuários por Plano */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800">
                Planos Ativos
              </h3>
              <p className="text-sm text-gray-500 mt-1">Distribuição de usuários</p>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={usuariosPorPlano}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ nome, porcentagem }) => `${nome}\n${porcentagem}%`}
                  outerRadius={95}
                  fill="#8884d8"
                  dataKey="valor"
                  strokeWidth={0}
                >
                  {usuariosPorPlano.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: 'none',
                    borderRadius: '16px',
                    fontFamily: "'Outfit', sans-serif",
                    boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-3 mt-4">
              {usuariosPorPlano.map((plano, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                  <span className="text-xs text-[#5a5a5a]">{plano.nome}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Segunda linha de gráficos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Gráfico de Barras - Pagamentos */}
          <div className="bg-white rounded-3xl p-6 lg:p-10 border border-[#e8e4df]/50 shadow-xl hover:shadow-2xl transition-all duration-500 animate-[slideUp_0.8s_ease-out]" style={{ animationDelay: '0.6s', animationFillMode: 'both' }}>
            <div className="mb-8">
              <h3 className="text-2xl text-[#2d2d2d] tracking-tight" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                Receita Mensal
              </h3>
              <p className="text-sm text-[#5a5a5a] mt-2">Valores em reais e transações</p>
            </div>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={pagamentosMensais}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e8e4df" vertical={false} />
                <XAxis dataKey="mes" stroke="#9a9a9a" style={{ fontFamily: "'Outfit', sans-serif", fontSize: '13px' }} axisLine={false} tickLine={false} />
                <YAxis stroke="#9a9a9a" style={{ fontFamily: "'Outfit', sans-serif", fontSize: '13px' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: 'none',
                    borderRadius: '16px',
                    fontFamily: "'Outfit', sans-serif",
                    boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                  }}
                  formatter={(value: number, name: string) => {
                    if (name === 'valor') return [`R$ ${value.toLocaleString()}`, 'Valor'];
                    return [value, 'Transações'];
                  }}
                />
                <Legend wrapperStyle={{ fontFamily: "'Outfit', sans-serif", fontSize: '14px', paddingTop: '20px' }} />
                <Bar dataKey="valor" fill="#d4a574" radius={[12, 12, 0, 0]} />
                <Bar dataKey="transacoes" fill="#b89068" radius={[12, 12, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Gráfico de Linha - Crescimento */}
          <div className="bg-white rounded-3xl p-6 lg:p-10 border border-[#e8e4df]/50 shadow-xl hover:shadow-2xl transition-all duration-500 animate-[slideUp_0.8s_ease-out]" style={{ animationDelay: '0.7s', animationFillMode: 'both' }}>
            <div className="mb-8">
              <h3 className="text-2xl text-[#2d2d2d] tracking-tight" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                Performance vs Meta
              </h3>
              <p className="text-sm text-[#5a5a5a] mt-2">Crescimento semestral</p>
            </div>
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={crescimentoReceita}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e8e4df" vertical={false} />
                <XAxis dataKey="mes" stroke="#9a9a9a" style={{ fontFamily: "'Outfit', sans-serif", fontSize: '13px' }} axisLine={false} tickLine={false} />
                <YAxis stroke="#9a9a9a" style={{ fontFamily: "'Outfit', sans-serif", fontSize: '13px' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: 'none',
                    borderRadius: '16px',
                    fontFamily: "'Outfit', sans-serif",
                    boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                  }}
                  formatter={(value: number) => `R$ ${value.toLocaleString()}`}
                />
                <Legend wrapperStyle={{ fontFamily: "'Outfit', sans-serif", fontSize: '14px', paddingTop: '20px' }} />
                <Line type="monotone" dataKey="receita" stroke="#7a9b76" strokeWidth={4} dot={{ r: 6, fill: '#7a9b76', strokeWidth: 0 }} activeDot={{ r: 8 }} />
                <Line type="monotone" dataKey="meta" stroke="#8b6f47" strokeWidth={3} strokeDasharray="8 8" dot={{ r: 5, fill: '#8b6f47', strokeWidth: 0 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Lista de últimas atividades */}
        <div className="bg-white rounded-3xl p-6 lg:p-10 border border-[#e8e4df]/50 shadow-xl hover:shadow-2xl transition-all duration-500 animate-[slideUp_0.8s_ease-out]" style={{ animationDelay: '0.8s', animationFillMode: 'both' }}>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-2xl text-[#2d2d2d] tracking-tight" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                Atividades Recentes
              </h3>
              <p className="text-sm text-[#5a5a5a] mt-2">Transações e eventos do sistema</p>
            </div>
            <button
              onClick={() => setModalAtividades(true)}
              className="px-5 py-2.5 bg-[#f5f3ef] hover:bg-[#e8e4df] rounded-xl text-sm text-[#5a5a5a] transition-colors flex items-center gap-2"
            >
              Ver todas
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
          <div className="space-y-1">
            {[
              { tipo: 'Pagamento', descricao: 'Assinatura Pro - João Santos', valor: 'R$ 199,00', status: 'aprovado', tempo: '2 min atrás' },
              { tipo: 'Novo Usuário', descricao: 'Maria Silva cadastrou-se', valor: 'Plano Free', status: 'novo', tempo: '15 min atrás' },
              { tipo: 'Pagamento', descricao: 'Upgrade Enterprise - Tech Corp', valor: 'R$ 1.499,00', status: 'aprovado', tempo: '1 hora atrás' },
              { tipo: 'Cancelamento', descricao: 'Pedro Oliveira cancelou assinatura', valor: 'Plano Basic', status: 'cancelado', tempo: '2 horas atrás' },
              { tipo: 'Pagamento', descricao: 'Renovação Pro - Ana Costa', valor: 'R$ 199,00', status: 'pendente', tempo: '3 horas atrás' },
            ].map((atividade, index) => (
              <div
                key={index}
                onClick={() => handleClicarAtividade(atividade)}
                className="group flex items-center justify-between py-5 px-5 hover:bg-gradient-to-r hover:from-[#faf8f5] hover:to-transparent rounded-2xl transition-all duration-300 cursor-pointer"
              >
                <div className="flex items-center gap-5">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300 ${
                    atividade.status === 'aprovado' ? 'bg-gradient-to-br from-[#7a9b76] to-[#5f7c5e]' :
                    atividade.status === 'novo' ? 'bg-gradient-to-br from-[#d4a574] to-[#b88a5f]' :
                    atividade.status === 'pendente' ? 'bg-gradient-to-br from-[#b89068] to-[#9a7555]' :
                    'bg-gradient-to-br from-[#d4183d] to-[#a81430]'
                  }`}>
                    {atividade.status === 'aprovado' && (
                      <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                    {atividade.status === 'novo' && (
                      <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    )}
                    {atividade.status === 'pendente' && (
                      <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    )}
                    {atividade.status === 'cancelado' && (
                      <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    )}
                  </div>
                  <div>
                    <p className="text-[#2d2d2d] font-medium text-base">{atividade.tipo}</p>
                    <p className="text-sm text-[#5a5a5a] mt-0.5">{atividade.descricao}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[#2d2d2d] font-semibold text-base">{atividade.valor}</p>
                  <p className="text-xs text-[#9a9a9a] mt-0.5">{atividade.tempo}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        </>
        )}

        {/* Modal Ver Todas Atividades */}
        {modalAtividades && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-[fadeIn_0.3s_ease-out]">
            <div className="bg-white rounded-3xl p-8 max-w-4xl w-full mx-4 max-h-[80vh] overflow-y-auto animate-[scaleIn_0.3s_ease-out]">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-semibold text-[#2d2d2d]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                  Todas as Atividades
                </h3>
                <button
                  onClick={() => setModalAtividades(false)}
                  className="p-2 hover:bg-[#f5f3ef] rounded-lg transition-colors"
                >
                  <svg className="w-6 h-6 text-[#5a5a5a]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="space-y-1">
                {[
                  { tipo: 'Pagamento', descricao: 'Assinatura Pro - João Santos', valor: 'R$ 199,00', status: 'aprovado', tempo: '2 min atrás' },
                  { tipo: 'Novo Usuário', descricao: 'Maria Silva cadastrou-se', valor: 'Plano Free', status: 'novo', tempo: '15 min atrás' },
                  { tipo: 'Pagamento', descricao: 'Upgrade Enterprise - Tech Corp', valor: 'R$ 1.499,00', status: 'aprovado', tempo: '1 hora atrás' },
                  { tipo: 'Cancelamento', descricao: 'Pedro Oliveira cancelou assinatura', valor: 'Plano Basic', status: 'cancelado', tempo: '2 horas atrás' },
                  { tipo: 'Pagamento', descricao: 'Renovação Pro - Ana Costa', valor: 'R$ 199,00', status: 'pendente', tempo: '3 horas atrás' },
                  { tipo: 'Pagamento', descricao: 'Assinatura Basic - Carlos Lima', valor: 'R$ 49,00', status: 'aprovado', tempo: '4 horas atrás' },
                  { tipo: 'Novo Usuário', descricao: 'Juliana Rocha cadastrou-se', valor: 'Plano Pro', status: 'novo', tempo: '5 horas atrás' },
                  { tipo: 'Pagamento', descricao: 'Renovação Enterprise - StartUp Inc', valor: 'R$ 999,00', status: 'aprovado', tempo: '6 horas atrás' },
                  { tipo: 'Cancelamento', descricao: 'Rafael Santos cancelou assinatura', valor: 'Plano Free', status: 'cancelado', tempo: '8 horas atrás' },
                  { tipo: 'Pagamento', descricao: 'Assinatura Pro - Beatriz Costa', valor: 'R$ 199,00', status: 'pendente', tempo: '10 horas atrás' },
                ].map((atividade, index) => (
                  <div
                    key={index}
                    onClick={() => handleClicarAtividade(atividade)}
                    className="group flex items-center justify-between py-5 px-5 hover:bg-gradient-to-r hover:from-[#faf8f5] hover:to-transparent rounded-2xl transition-all duration-300 cursor-pointer"
                  >
                    <div className="flex items-center gap-5">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg ${
                        atividade.status === 'aprovado' ? 'bg-gradient-to-br from-[#7a9b76] to-[#5f7c5e]' :
                        atividade.status === 'novo' ? 'bg-gradient-to-br from-[#d4a574] to-[#b88a5f]' :
                        atividade.status === 'pendente' ? 'bg-gradient-to-br from-[#b89068] to-[#9a7555]' :
                        'bg-gradient-to-br from-[#d4183d] to-[#a81430]'
                      }`}>
                        {atividade.status === 'aprovado' && (
                          <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                        {atividade.status === 'novo' && (
                          <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                        )}
                        {atividade.status === 'pendente' && (
                          <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        )}
                        {atividade.status === 'cancelado' && (
                          <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        )}
                      </div>
                      <div>
                        <p className="text-[#2d2d2d] font-medium text-base">{atividade.tipo}</p>
                        <p className="text-sm text-[#5a5a5a] mt-0.5">{atividade.descricao}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[#2d2d2d] font-semibold text-base">{atividade.valor}</p>
                      <p className="text-xs text-[#9a9a9a] mt-0.5">{atividade.tempo}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Usuários Content */}
        {activeMenu === 'usuarios' && (
          <div className="animate-[fadeIn_0.5s_ease-out]">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                Gerenciamento de Usuários
              </h2>
              <p className="text-gray-500">Visualize e gerencie todos os usuários cadastrados</p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3 flex-1 w-full sm:w-auto">
                  <div className="relative flex-1 max-w-md">
                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                      type="search"
                      placeholder="Buscar usuário..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 outline-none transition-all"
                    />
                  </div>
                  <select
                    value={filtroPlano}
                    onChange={(e) => setFiltroPlano(e.target.value)}
                    className="px-4 py-2.5 rounded-lg border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 outline-none transition-all"
                  >
                    <option>Todos os planos</option>
                    <option>Free</option>
                    <option>Basic</option>
                    <option>Pro</option>
                    <option>Enterprise</option>
                  </select>
                </div>
                <button
                  onClick={() => setModalAberto('adicionar')}
                  className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:shadow-lg hover:scale-105 transition-all font-medium"
                >
                  + Novo Usuário
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Usuário</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Email</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Plano</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Cadastro</th>
                      <th className="text-right py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usuariosPaginados.map((usuario, index) => (
                      <tr key={index} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-semibold text-sm">
                              {usuario.nome.charAt(0)}
                            </div>
                            <span className="font-medium text-gray-800">{usuario.nome}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-gray-600 text-sm">{usuario.email}</td>
                        <td className="py-4 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            usuario.plano === 'Enterprise' ? 'bg-purple-100 text-purple-700' :
                            usuario.plano === 'Pro' ? 'bg-blue-100 text-blue-700' :
                            usuario.plano === 'Basic' ? 'bg-orange-100 text-orange-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {usuario.plano}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            usuario.status === 'Ativo' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {usuario.status}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-gray-600 text-sm">{usuario.data}</td>
                        <td className="py-4 px-4">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => {
                                setUsuarioSelecionado(usuario);
                                setModalAberto('visualizar');
                              }}
                              className="p-2 hover:bg-purple-50 text-purple-600 rounded-lg transition-colors"
                              title="Visualizar"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => {
                                setUsuarioSelecionado(usuario);
                                setModalAberto('editar');
                              }}
                              className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors"
                              title="Editar"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => {
                                setUsuarioSelecionado(usuario);
                                setModalAberto('deletar');
                              }}
                              className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
                              title="Deletar"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-6 border-t border-gray-100">
                <p className="text-sm text-gray-600">
                  Mostrando <span className="font-semibold text-gray-800">{usuariosPaginados.length > 0 ? (paginaAtual - 1) * itensPorPagina + 1 : 0}</span> - <span className="font-semibold text-gray-800">{Math.min(paginaAtual * itensPorPagina, usuariosFiltrados.length)}</span> de <span className="font-semibold text-gray-800">{usuariosFiltrados.length}</span> usuários
                </p>
                <div className="flex gap-1">
                  <button
                    onClick={() => setPaginaAtual(Math.max(1, paginaAtual - 1))}
                    disabled={paginaAtual === 1}
                    className={`px-3 py-2 rounded-lg transition-colors ${
                      paginaAtual === 1 ? 'opacity-50 cursor-not-allowed text-gray-400' : 'hover:bg-gray-100 text-gray-700'
                    }`}
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  {[...Array(totalPaginas)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setPaginaAtual(i + 1)}
                      className={`px-3 py-2 min-w-[40px] rounded-lg font-medium transition-colors ${
                        paginaAtual === i + 1
                          ? 'bg-purple-600 text-white'
                          : 'hover:bg-gray-100 text-gray-700'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => setPaginaAtual(Math.min(totalPaginas, paginaAtual + 1))}
                    disabled={paginaAtual === totalPaginas}
                    className={`px-3 py-2 rounded-lg transition-colors ${
                      paginaAtual === totalPaginas ? 'opacity-50 cursor-not-allowed text-gray-400' : 'hover:bg-gray-100 text-gray-700'
                    }`}
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Adicionar Usuário */}
            {modalAberto === 'adicionar' && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-[fadeIn_0.3s_ease-out]">
                <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 animate-[scaleIn_0.3s_ease-out] shadow-xl">
                  <h3 className="text-2xl font-semibold text-gray-800 mb-6">
                    Adicionar Novo Usuário
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-[#5a5a5a] mb-2">Nome Completo</label>
                      <input
                        type="text"
                        value={novoUsuario.nome}
                        onChange={(e) => setNovoUsuario({...novoUsuario, nome: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-[#e8e4df] focus:border-[#8b6f47] outline-none"
                        placeholder="João Silva"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#5a5a5a] mb-2">Email</label>
                      <input
                        type="email"
                        value={novoUsuario.email}
                        onChange={(e) => setNovoUsuario({...novoUsuario, email: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-[#e8e4df] focus:border-[#8b6f47] outline-none"
                        placeholder="joao@email.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#5a5a5a] mb-2">Plano</label>
                      <select
                        value={novoUsuario.plano}
                        onChange={(e) => setNovoUsuario({...novoUsuario, plano: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-[#e8e4df] focus:border-[#8b6f47] outline-none"
                      >
                        <option>Free</option>
                        <option>Basic</option>
                        <option>Pro</option>
                        <option>Enterprise</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#5a5a5a] mb-2">Status</label>
                      <select
                        value={novoUsuario.status}
                        onChange={(e) => setNovoUsuario({...novoUsuario, status: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-[#e8e4df] focus:border-[#8b6f47] outline-none"
                      >
                        <option>Ativo</option>
                        <option>Inativo</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={handleAdicionarUsuario}
                      className="flex-1 px-6 py-3 bg-gradient-to-r from-[#8b6f47] to-[#6d5738] text-white rounded-xl hover:shadow-lg transition-all"
                    >
                      Adicionar
                    </button>
                    <button
                      onClick={() => {
                        setModalAberto(null);
                        setNovoUsuario({ nome: '', email: '', plano: 'Free', status: 'Ativo' });
                      }}
                      className="flex-1 px-6 py-3 border-2 border-[#e8e4df] text-[#2d2d2d] rounded-xl hover:border-[#8b6f47] transition-all"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Modal Editar Usuário */}
            {modalAberto === 'editar' && usuarioSelecionado && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-[fadeIn_0.3s_ease-out]">
                <div className="bg-white rounded-3xl p-8 max-w-md w-full mx-4 animate-[scaleIn_0.3s_ease-out]">
                  <h3 className="text-2xl font-semibold text-[#2d2d2d] mb-6" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                    Editar Usuário
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-[#5a5a5a] mb-2">Nome Completo</label>
                      <input
                        type="text"
                        value={usuarioSelecionado.nome}
                        onChange={(e) => setUsuarioSelecionado({...usuarioSelecionado, nome: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-[#e8e4df] focus:border-[#8b6f47] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#5a5a5a] mb-2">Email</label>
                      <input
                        type="email"
                        value={usuarioSelecionado.email}
                        onChange={(e) => setUsuarioSelecionado({...usuarioSelecionado, email: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-[#e8e4df] focus:border-[#8b6f47] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#5a5a5a] mb-2">Plano</label>
                      <select
                        value={usuarioSelecionado.plano}
                        onChange={(e) => setUsuarioSelecionado({...usuarioSelecionado, plano: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-[#e8e4df] focus:border-[#8b6f47] outline-none"
                      >
                        <option>Free</option>
                        <option>Basic</option>
                        <option>Pro</option>
                        <option>Enterprise</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#5a5a5a] mb-2">Status</label>
                      <select
                        value={usuarioSelecionado.status}
                        onChange={(e) => setUsuarioSelecionado({...usuarioSelecionado, status: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-[#e8e4df] focus:border-[#8b6f47] outline-none"
                      >
                        <option>Ativo</option>
                        <option>Inativo</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={handleEditarUsuario}
                      className="flex-1 px-6 py-3 bg-gradient-to-r from-[#8b6f47] to-[#6d5738] text-white rounded-xl hover:shadow-lg transition-all"
                    >
                      Salvar
                    </button>
                    <button
                      onClick={() => {
                        setModalAberto(null);
                        setUsuarioSelecionado(null);
                      }}
                      className="flex-1 px-6 py-3 border-2 border-[#e8e4df] text-[#2d2d2d] rounded-xl hover:border-[#8b6f47] transition-all"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Modal Visualizar Usuário */}
            {modalAberto === 'visualizar' && usuarioSelecionado && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-[fadeIn_0.3s_ease-out]">
                <div className="bg-white rounded-3xl p-8 max-w-md w-full mx-4 animate-[scaleIn_0.3s_ease-out]">
                  <h3 className="text-2xl font-semibold text-[#2d2d2d] mb-6" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                    Detalhes do Usuário
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 pb-4 border-b border-[#e8e4df]">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#8b6f47] to-[#d4a574] flex items-center justify-center text-white text-2xl font-bold">
                        {usuarioSelecionado.nome.charAt(0)}
                      </div>
                      <div>
                        <h4 className="text-xl font-semibold text-[#2d2d2d]">{usuarioSelecionado.nome}</h4>
                        <p className="text-sm text-[#5a5a5a]">ID: #{usuarioSelecionado.id}</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#5a5a5a] mb-1">Email</p>
                      <p className="text-[#2d2d2d]">{usuarioSelecionado.email}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#5a5a5a] mb-1">Plano</p>
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                        usuarioSelecionado.plano === 'Enterprise' ? 'bg-[#8b6f47]/10 text-[#8b6f47]' :
                        usuarioSelecionado.plano === 'Pro' ? 'bg-[#7a9b76]/10 text-[#7a9b76]' :
                        usuarioSelecionado.plano === 'Basic' ? 'bg-[#d4a574]/10 text-[#d4a574]' :
                        'bg-[#e8e4df] text-[#5a5a5a]'
                      }`}>
                        {usuarioSelecionado.plano}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#5a5a5a] mb-1">Status</p>
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                        usuarioSelecionado.status === 'Ativo' ? 'bg-[#7a9b76]/10 text-[#7a9b76]' : 'bg-[#d4183d]/10 text-[#d4183d]'
                      }`}>
                        {usuarioSelecionado.status}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#5a5a5a] mb-1">Data de Cadastro</p>
                      <p className="text-[#2d2d2d]">{usuarioSelecionado.data}</p>
                    </div>
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={() => {
                        setModalAberto(null);
                        setUsuarioSelecionado(null);
                      }}
                      className="flex-1 px-6 py-3 bg-gradient-to-r from-[#8b6f47] to-[#6d5738] text-white rounded-xl hover:shadow-lg transition-all"
                    >
                      Fechar
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Modal Deletar Usuário */}
            {modalAberto === 'deletar' && usuarioSelecionado && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-[fadeIn_0.3s_ease-out]">
                <div className="bg-white rounded-3xl p-8 max-w-md w-full mx-4 animate-[scaleIn_0.3s_ease-out]">
                  <div className="text-center">
                    <div className="w-16 h-16 rounded-full bg-[#d4183d]/10 flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-[#d4183d]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-semibold text-[#2d2d2d] mb-2" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                      Confirmar Exclusão
                    </h3>
                    <p className="text-[#5a5a5a] mb-6">
                      Tem certeza que deseja excluir o usuário <strong>{usuarioSelecionado.nome}</strong>? Esta ação não pode ser desfeita.
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={handleDeletarUsuario}
                      className="flex-1 px-6 py-3 bg-[#d4183d] text-white rounded-xl hover:shadow-lg transition-all"
                    >
                      Excluir
                    </button>
                    <button
                      onClick={() => {
                        setModalAberto(null);
                        setUsuarioSelecionado(null);
                      }}
                      className="flex-1 px-6 py-3 border-2 border-[#e8e4df] text-[#2d2d2d] rounded-xl hover:border-[#8b6f47] transition-all"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Planos Content */}
        {activeMenu === 'planos' && (
          <div className="animate-[fadeIn_0.5s_ease-out]">
            <div className="mb-8">
              <h2 className="text-3xl text-[#2d2d2d] mb-2" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                Planos de Assinatura
              </h2>
              <p className="text-[#5a5a5a]">Gerencie os planos disponíveis para seus usuários</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { nome: 'Free', preco: 'R$ 0', usuarios: 4320, cor: 'from-[#e8e4df] to-[#d4d0cb]', features: ['1 usuário', '5 GB storage', 'Suporte por email'] },
                { nome: 'Basic', preco: 'R$ 49', usuarios: 2880, cor: 'from-[#d4a574] to-[#b88a5f]', features: ['5 usuários', '50 GB storage', 'Suporte prioritário', 'API access'] },
                { nome: 'Pro', preco: 'R$ 199', usuarios: 1920, cor: 'from-[#7a9b76] to-[#5f7c5e]', popular: true, features: ['20 usuários', '500 GB storage', 'Suporte 24/7', 'API ilimitada', 'Analytics avançado'] },
                { nome: 'Enterprise', preco: 'R$ 999', usuarios: 480, cor: 'from-[#8b6f47] to-[#6d5738]', features: ['Usuários ilimitados', 'Storage ilimitado', 'Suporte dedicado', 'White label', 'SLA garantido'] },
              ].map((plano, index) => (
                <div key={index} className="relative bg-white rounded-3xl p-8 border border-[#e8e4df]/50 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
                  {plano.popular && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-[#8b6f47] to-[#6d5738] text-white text-xs font-semibold rounded-full">
                      MAIS POPULAR
                    </div>
                  )}
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${plano.cor} flex items-center justify-center text-white text-2xl font-bold mb-6`}>
                    {plano.nome.charAt(0)}
                  </div>
                  <h3 className="text-2xl font-semibold text-[#2d2d2d] mb-2">{plano.nome}</h3>
                  <div className="flex items-baseline gap-1 mb-2">
                    <span className="text-4xl font-bold text-[#2d2d2d]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{plano.preco}</span>
                    <span className="text-[#5a5a5a]">/mês</span>
                  </div>
                  <p className="text-sm text-[#5a5a5a] mb-6">{plano.usuarios.toLocaleString()} usuários ativos</p>
                  <ul className="space-y-3 mb-8">
                    {plano.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-[#5a5a5a]">
                        <svg className="w-5 h-5 text-[#7a9b76] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                        </svg>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => setModalGerenciarPlano(plano)}
                    className={`w-full py-3 rounded-xl font-medium transition-all ${
                      plano.popular
                        ? 'bg-gradient-to-r from-[#8b6f47] to-[#6d5738] text-white hover:shadow-lg'
                        : 'border-2 border-[#e8e4df] text-[#2d2d2d] hover:border-[#8b6f47]'
                    }`}
                  >
                    Gerenciar Plano
                  </button>
                </div>
              ))}
            </div>

            {/* Modal Gerenciar Plano */}
            {modalGerenciarPlano && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-[fadeIn_0.3s_ease-out]">
                <div className="bg-white rounded-3xl p-8 max-w-md w-full mx-4 animate-[scaleIn_0.3s_ease-out]">
                  <h3 className="text-2xl font-semibold text-[#2d2d2d] mb-6" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                    Gerenciar Plano {modalGerenciarPlano.nome}
                  </h3>
                  <div className="space-y-4">
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${modalGerenciarPlano.cor} flex items-center justify-center text-white text-2xl font-bold mb-4`}>
                      {modalGerenciarPlano.nome.charAt(0)}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#5a5a5a] mb-2">Preço Mensal</label>
                      <input
                        type="text"
                        defaultValue={modalGerenciarPlano.preco}
                        className="w-full px-4 py-3 rounded-xl border border-[#e8e4df] focus:border-[#8b6f47] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#5a5a5a] mb-2">Usuários Ativos</label>
                      <input
                        type="text"
                        defaultValue={modalGerenciarPlano.usuarios.toLocaleString()}
                        disabled
                        className="w-full px-4 py-3 rounded-xl border border-[#e8e4df] bg-[#f5f3ef] text-[#5a5a5a]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#5a5a5a] mb-2">Status</label>
                      <select className="w-full px-4 py-3 rounded-xl border border-[#e8e4df] focus:border-[#8b6f47] outline-none">
                        <option>Ativo</option>
                        <option>Pausado</option>
                        <option>Inativo</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#5a5a5a] mb-2">Recursos</label>
                      <div className="bg-[#f5f3ef] rounded-xl p-4 space-y-2">
                        {modalGerenciarPlano.features.map((feature: string, i: number) => (
                          <div key={i} className="flex items-center gap-2 text-sm text-[#5a5a5a]">
                            <svg className="w-5 h-5 text-[#7a9b76] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                            </svg>
                            {feature}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={() => setModalGerenciarPlano(null)}
                      className="flex-1 px-6 py-3 bg-gradient-to-r from-[#8b6f47] to-[#6d5738] text-white rounded-xl hover:shadow-lg transition-all"
                    >
                      Salvar Alterações
                    </button>
                    <button
                      onClick={() => setModalGerenciarPlano(null)}
                      className="flex-1 px-6 py-3 border-2 border-[#e8e4df] text-[#2d2d2d] rounded-xl hover:border-[#8b6f47] transition-all"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Pagamentos Content */}
        {activeMenu === 'pagamentos' && (
          <div className="animate-[fadeIn_0.5s_ease-out]">
            <div className="mb-8 flex items-start justify-between">
              <div>
                <h2 className="text-3xl text-[#2d2d2d] mb-2" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                  Histórico de Pagamentos
                </h2>
                <p className="text-[#5a5a5a]">Acompanhe todas as transações realizadas</p>
              </div>
              <button
                onClick={() => setModalGerarPDF(true)}
                className="px-6 py-3 bg-gradient-to-r from-[#8b6f47] to-[#6d5738] text-white rounded-xl hover:shadow-lg transition-all flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Gerar PDF
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-2xl p-6 border border-[#e8e4df]/50 shadow-lg">
                <p className="text-sm text-[#5a5a5a] mb-2">Total Recebido (Mês)</p>
                <p className="text-3xl font-bold text-[#7a9b76]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>R$ 68.000</p>
                <p className="text-xs text-[#5a5a5a] mt-2">341 transações</p>
              </div>
              <div className="bg-white rounded-2xl p-6 border border-[#e8e4df]/50 shadow-lg">
                <p className="text-sm text-[#5a5a5a] mb-2">Pendentes</p>
                <p className="text-3xl font-bold text-[#b89068]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>R$ 12.300</p>
                <p className="text-xs text-[#5a5a5a] mt-2">23 transações</p>
              </div>
              <div className="bg-white rounded-2xl p-6 border border-[#e8e4df]/50 shadow-lg">
                <p className="text-sm text-[#5a5a5a] mb-2">Reembolsados</p>
                <p className="text-3xl font-bold text-[#d4183d]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>R$ 1.800</p>
                <p className="text-xs text-[#5a5a5a] mt-2">5 transações</p>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-[#e8e4df]/50 shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[#e8e4df]">
                      <th className="text-left py-4 px-4 text-sm font-medium text-[#5a5a5a]">ID</th>
                      <th className="text-left py-4 px-4 text-sm font-medium text-[#5a5a5a]">Cliente</th>
                      <th className="text-left py-4 px-4 text-sm font-medium text-[#5a5a5a]">Plano</th>
                      <th className="text-left py-4 px-4 text-sm font-medium text-[#5a5a5a]">Valor</th>
                      <th className="text-left py-4 px-4 text-sm font-medium text-[#5a5a5a]">Status</th>
                      <th className="text-left py-4 px-4 text-sm font-medium text-[#5a5a5a]">Data</th>
                      <th className="text-left py-4 px-4 text-sm font-medium text-[#5a5a5a]">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { id: '#3847', cliente: 'João Santos', plano: 'Pro', valor: 'R$ 199,00', status: 'Aprovado', data: '15/04/2026' },
                      { id: '#3846', cliente: 'Tech Corp', plano: 'Enterprise', valor: 'R$ 999,00', status: 'Aprovado', data: '14/04/2026' },
                      { id: '#3845', cliente: 'Maria Silva', plano: 'Basic', valor: 'R$ 49,00', status: 'Pendente', data: '14/04/2026' },
                      { id: '#3844', cliente: 'Ana Costa', plano: 'Pro', valor: 'R$ 199,00', status: 'Aprovado', data: '13/04/2026' },
                      { id: '#3843', cliente: 'Pedro Oliveira', plano: 'Basic', valor: 'R$ 49,00', status: 'Reembolsado', data: '12/04/2026' },
                    ].map((pagamento, index) => (
                      <tr key={index} className="border-b border-[#e8e4df]/50 hover:bg-[#faf8f5] transition-colors">
                        <td className="py-4 px-4 font-mono text-sm text-[#8b6f47]">{pagamento.id}</td>
                        <td className="py-4 px-4 font-medium text-[#2d2d2d]">{pagamento.cliente}</td>
                        <td className="py-4 px-4 text-[#5a5a5a]">{pagamento.plano}</td>
                        <td className="py-4 px-4 font-semibold text-[#2d2d2d]">{pagamento.valor}</td>
                        <td className="py-4 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            pagamento.status === 'Aprovado' ? 'bg-[#7a9b76]/10 text-[#7a9b76]' :
                            pagamento.status === 'Pendente' ? 'bg-[#b89068]/10 text-[#b89068]' :
                            'bg-[#d4183d]/10 text-[#d4183d]'
                          }`}>
                            {pagamento.status}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-[#5a5a5a]">{pagamento.data}</td>
                        <td className="py-4 px-4">
                          <button
                            onClick={() => setModalGerarPDF(true)}
                            className="p-2 hover:bg-[#f5f3ef] rounded-lg transition-colors group"
                            title="Ver histórico / Gerar PDF"
                          >
                            <svg className="w-5 h-5 text-[#8b6f47] group-hover:text-[#6d5738]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Cancelamentos Content */}
        {activeMenu === 'cancelamentos' && (
          <div className="animate-[fadeIn_0.5s_ease-out]">
            <div className="mb-8">
              <h2 className="text-3xl text-[#2d2d2d] mb-2" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                Cancelamentos
              </h2>
              <p className="text-[#5a5a5a]">Gerencie solicitações de cancelamento de assinaturas</p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-[#e8e4df]/50 shadow-xl">
              <div className="space-y-4">
                {cancelamentos.map((cancelamento) => (
                  <div key={cancelamento.id} className="p-6 rounded-2xl border border-[#e8e4df] hover:shadow-lg transition-all">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#d4183d] to-[#a81430] flex items-center justify-center text-white font-semibold">
                          {cancelamento.usuario.charAt(0)}
                        </div>
                        <div>
                          <h4 className="font-semibold text-[#2d2d2d] mb-1">{cancelamento.usuario}</h4>
                          <p className="text-sm text-[#5a5a5a] mb-2">Plano: {cancelamento.plano}</p>
                          <p className="text-sm text-[#5a5a5a]"><span className="font-medium">Motivo:</span> {cancelamento.motivo}</p>
                          <p className="text-xs text-[#9a9a9a] mt-2">{cancelamento.data}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-4 py-1.5 rounded-full text-xs font-medium ${
                          cancelamento.status === 'Concluído' ? 'bg-[#e8e4df] text-[#5a5a5a]' :
                          cancelamento.status === 'Processando' ? 'bg-[#b89068]/10 text-[#b89068]' :
                          'bg-[#d4183d]/10 text-[#d4183d]'
                        }`}>
                          {cancelamento.status}
                        </span>
                        {cancelamento.status === 'Pendente' && (
                          <button
                            onClick={() => handleProcessarCancelamento(cancelamento.id)}
                            className="px-4 py-2 bg-gradient-to-r from-[#8b6f47] to-[#6d5738] text-white text-sm rounded-lg hover:shadow-lg transition-all"
                          >
                            Processar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Contatos Content */}
        {activeMenu === 'contatos' && (
          <div className="animate-[fadeIn_0.5s_ease-out]">
            <div className="mb-8">
              <h2 className="text-3xl text-[#2d2d2d] mb-2" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                Contatos Recebidos
              </h2>
              <p className="text-[#5a5a5a]">Visualize todas as mensagens de contato enviadas através do formulário</p>
            </div>

            {/* Cards de Resumo */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-2xl p-6 border border-[#e8e4df]/50 shadow-lg">
                <p className="text-sm text-[#5a5a5a] mb-2">Total de Contatos</p>
                <p className="text-3xl font-bold text-[#8b6f47]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{contatos.length}</p>
              </div>
              <div className="bg-white rounded-2xl p-6 border border-[#e8e4df]/50 shadow-lg">
                <p className="text-sm text-[#5a5a5a] mb-2">Novos</p>
                <p className="text-3xl font-bold text-[#d4a574]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                  {contatos.filter(c => c.status === 'Novo').length}
                </p>
              </div>
              <div className="bg-white rounded-2xl p-6 border border-[#e8e4df]/50 shadow-lg">
                <p className="text-sm text-[#5a5a5a] mb-2">Em Andamento</p>
                <p className="text-3xl font-bold text-[#b89068]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                  {contatos.filter(c => c.status === 'Em andamento').length}
                </p>
              </div>
              <div className="bg-white rounded-2xl p-6 border border-[#e8e4df]/50 shadow-lg">
                <p className="text-sm text-[#5a5a5a] mb-2">Respondidos</p>
                <p className="text-3xl font-bold text-[#7a9b76]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                  {contatos.filter(c => c.status === 'Respondido').length}
                </p>
              </div>
            </div>

            {/* Lista de Contatos */}
            <div className="bg-white rounded-3xl p-8 border border-[#e8e4df]/50 shadow-xl">
              <div className="space-y-4">
                {contatos.map((contato) => (
                  <div key={contato.id} className="p-6 rounded-2xl border border-[#e8e4df] hover:shadow-lg transition-all group">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-4 flex-1">
                        <div className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-semibold text-lg ${
                          contato.status === 'Novo' ? 'bg-gradient-to-br from-[#d4a574] to-[#b88a5f]' :
                          contato.status === 'Em andamento' ? 'bg-gradient-to-br from-[#b89068] to-[#9a7555]' :
                          'bg-gradient-to-br from-[#7a9b76] to-[#5f7c5e]'
                        }`}>
                          {contato.nome.charAt(0)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h4 className="font-semibold text-[#2d2d2d] text-lg">{contato.nome}</h4>
                              <div className="flex items-center gap-3 mt-1">
                                <p className="text-sm text-[#5a5a5a] flex items-center gap-1">
                                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                  </svg>
                                  {contato.email}
                                </p>
                                <p className="text-sm text-[#5a5a5a] flex items-center gap-1">
                                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                  </svg>
                                  {contato.telefone}
                                </p>
                              </div>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              contato.status === 'Novo' ? 'bg-[#d4a574]/10 text-[#d4a574]' :
                              contato.status === 'Em andamento' ? 'bg-[#b89068]/10 text-[#b89068]' :
                              'bg-[#7a9b76]/10 text-[#7a9b76]'
                            }`}>
                              {contato.status}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-4 mt-3 mb-3">
                            {contato.empresa && (
                              <div>
                                <p className="text-xs text-[#9a9a9a] uppercase tracking-wider mb-1">Empresa</p>
                                <p className="text-sm text-[#2d2d2d] font-medium">{contato.empresa}</p>
                              </div>
                            )}
                            <div>
                              <p className="text-xs text-[#9a9a9a] uppercase tracking-wider mb-1">Assunto</p>
                              <p className="text-sm text-[#2d2d2d] font-medium">{contato.assunto}</p>
                            </div>
                          </div>

                          <div className="bg-[#faf8f5] rounded-xl p-4 mb-3">
                            <p className="text-xs text-[#9a9a9a] uppercase tracking-wider mb-2">Mensagem</p>
                            <p className="text-sm text-[#2d2d2d] leading-relaxed">{contato.mensagem}</p>
                          </div>

                          <div className="flex items-center justify-between">
                            <p className="text-xs text-[#9a9a9a]">
                              Recebido em {contato.data}
                            </p>
                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button className="px-4 py-2 bg-[#7a9b76] text-white rounded-lg text-sm hover:bg-[#5f7c5e] transition-colors">
                                Responder
                              </button>
                              <button className="px-4 py-2 bg-[#f5f3ef] text-[#2d2d2d] rounded-lg text-sm hover:bg-[#e8e4df] transition-colors">
                                Marcar como lido
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {contatos.length === 0 && (
                <div className="text-center py-12">
                  <svg className="w-16 h-16 text-[#e8e4df] mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <p className="text-[#5a5a5a]">Nenhum contato recebido ainda</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Minhas Mensagens Content - Para usuários não-admin */}
        {activeMenu === 'minhas-mensagens' && (
          <div className="animate-[fadeIn_0.5s_ease-out]">
            <div className="mb-8">
              <h2 className="text-3xl text-[#2d2d2d] mb-2" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                Minhas Mensagens
              </h2>
              <p className="text-[#5a5a5a]">Acompanhe o status das suas mensagens enviadas</p>
            </div>

            {/* Cards de Resumo */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-2xl p-6 border border-[#e8e4df]/50 shadow-lg">
                <p className="text-sm text-[#5a5a5a] mb-2">Mensagens Enviadas</p>
                <p className="text-3xl font-bold text-[#8b6f47]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                  {contatos.filter(c => c.nome.toLowerCase().includes(userName.split('@')[0].toLowerCase()) || c.email.toLowerCase() === userName.toLowerCase()).length}
                </p>
              </div>
              <div className="bg-white rounded-2xl p-6 border border-[#e8e4df]/50 shadow-lg">
                <p className="text-sm text-[#5a5a5a] mb-2">Em Análise</p>
                <p className="text-3xl font-bold text-[#b89068]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                  {contatos.filter(c => (c.nome.toLowerCase().includes(userName.split('@')[0].toLowerCase()) || c.email.toLowerCase() === userName.toLowerCase()) && (c.status === 'Novo' || c.status === 'Em andamento')).length}
                </p>
              </div>
              <div className="bg-white rounded-2xl p-6 border border-[#e8e4df]/50 shadow-lg">
                <p className="text-sm text-[#5a5a5a] mb-2">Respondidas</p>
                <p className="text-3xl font-bold text-[#7a9b76]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                  {contatos.filter(c => (c.nome.toLowerCase().includes(userName.split('@')[0].toLowerCase()) || c.email.toLowerCase() === userName.toLowerCase()) && c.status === 'Respondido').length}
                </p>
              </div>
            </div>

            {/* Lista de Mensagens do Usuário */}
            <div className="bg-white rounded-3xl p-8 border border-[#e8e4df]/50 shadow-xl">
              <div className="space-y-4">
                {contatos
                  .filter(c => c.nome.toLowerCase().includes(userName.split('@')[0].toLowerCase()) || c.email.toLowerCase() === userName.toLowerCase())
                  .map((mensagem) => (
                  <div key={mensagem.id} className="p-6 rounded-2xl border border-[#e8e4df] hover:shadow-lg transition-all">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-4 flex-1">
                        <div className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-semibold text-lg ${
                          mensagem.status === 'Novo' ? 'bg-gradient-to-br from-[#d4a574] to-[#b88a5f]' :
                          mensagem.status === 'Em andamento' ? 'bg-gradient-to-br from-[#b89068] to-[#9a7555]' :
                          'bg-gradient-to-br from-[#7a9b76] to-[#5f7c5e]'
                        }`}>
                          <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h4 className="font-semibold text-[#2d2d2d] text-lg">{mensagem.assunto}</h4>
                              <p className="text-sm text-[#5a5a5a] mt-1">Enviada em {mensagem.data}</p>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                              mensagem.status === 'Novo' ? 'bg-[#d4a574]/10 text-[#d4a574]' :
                              mensagem.status === 'Em andamento' ? 'bg-[#b89068]/10 text-[#b89068]' :
                              'bg-[#7a9b76]/10 text-[#7a9b76]'
                            }`}>
                              {mensagem.status}
                            </span>
                          </div>

                          {mensagem.empresa && (
                            <div className="mb-3">
                              <p className="text-xs text-[#9a9a9a] uppercase tracking-wider mb-1">Empresa</p>
                              <p className="text-sm text-[#2d2d2d] font-medium">{mensagem.empresa}</p>
                            </div>
                          )}

                          <div className="bg-[#faf8f5] rounded-xl p-4">
                            <p className="text-xs text-[#9a9a9a] uppercase tracking-wider mb-2">Sua Mensagem</p>
                            <p className="text-sm text-[#2d2d2d] leading-relaxed">{mensagem.mensagem}</p>
                          </div>

                          {mensagem.status === 'Respondido' && (
                            <div className="mt-4 bg-gradient-to-r from-[#7a9b76]/10 to-transparent rounded-xl p-4 border-l-4 border-[#7a9b76]">
                              <div className="flex items-start gap-3">
                                <svg className="w-5 h-5 text-[#7a9b76] flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <div>
                                  <p className="text-sm text-[#7a9b76] font-medium mb-1">Mensagem Respondida</p>
                                  <p className="text-xs text-[#5a5a5a]">Nossa equipe entrou em contato por e-mail. Verifique sua caixa de entrada.</p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {contatos.filter(c => c.nome.toLowerCase().includes(userName.split('@')[0].toLowerCase()) || c.email.toLowerCase() === userName.toLowerCase()).length === 0 && (
                  <div className="text-center py-12">
                    <svg className="w-16 h-16 text-[#e8e4df] mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <p className="text-[#5a5a5a] mb-4">Você ainda não enviou nenhuma mensagem</p>
                    <p className="text-sm text-[#9a9a9a]">Entre em contato conosco para começar uma conversa</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Perfil Content */}
        {activeMenu === 'perfil' && (
          <div className="animate-[fadeIn_0.5s_ease-out]">
            <div className="mb-8">
              <h2 className="text-3xl text-[#2d2d2d] mb-2" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                Meu Perfil
              </h2>
              <p className="text-[#5a5a5a]">Gerencie suas informações pessoais</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white rounded-3xl p-8 border border-[#e8e4df]/50 shadow-xl text-center">
                {fotoUsuario ? (
                  <img
                    src={fotoUsuario}
                    alt="Foto do usuário"
                    className="w-32 h-32 rounded-full object-cover mx-auto mb-6 border-4 border-[#e8e4df]"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-full bg-gradient-to-br from-[#8b6f47] to-[#d4a574] flex items-center justify-center text-white text-5xl font-bold mx-auto mb-6" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                    {firstName.charAt(0)}
                  </div>
                )}
                <h3 className="text-2xl font-semibold text-[#2d2d2d] mb-2">{userName}</h3>
                <p className="text-[#5a5a5a] mb-6">{tipoUsuario === 'admin' ? 'Administrador' : 'Usuário'}</p>
                <button
                  onClick={() => setModalAlterarFoto(true)}
                  className="w-full px-6 py-3 bg-gradient-to-r from-[#8b6f47] to-[#6d5738] text-white rounded-xl hover:shadow-lg transition-all mb-3"
                >
                  Alterar Foto
                </button>
                <button
                  onClick={() => setFotoUsuario(null)}
                  className="w-full px-6 py-3 border-2 border-[#e8e4df] text-[#2d2d2d] rounded-xl hover:border-[#8b6f47] transition-all"
                >
                  Remover Foto
                </button>
              </div>

              <div className="lg:col-span-2 bg-white rounded-3xl p-8 border border-[#e8e4df]/50 shadow-xl">
                <h3 className="text-xl font-semibold text-[#2d2d2d] mb-6">Informações Pessoais</h3>
                <form className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-[#5a5a5a] mb-2">Nome Completo</label>
                      <input
                        type="text"
                        defaultValue={userName}
                        className="w-full px-4 py-3 rounded-xl border border-[#e8e4df] focus:border-[#8b6f47] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#5a5a5a] mb-2">Email</label>
                      <input
                        type="email"
                        defaultValue="admin@email.com"
                        className="w-full px-4 py-3 rounded-xl border border-[#e8e4df] focus:border-[#8b6f47] outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-[#5a5a5a] mb-2">Telefone</label>
                      <input
                        type="tel"
                        defaultValue="(11) 99999-9999"
                        className="w-full px-4 py-3 rounded-xl border border-[#e8e4df] focus:border-[#8b6f47] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#5a5a5a] mb-2">Cargo</label>
                      <input
                        type="text"
                        defaultValue="Administrador"
                        className="w-full px-4 py-3 rounded-xl border border-[#e8e4df] focus:border-[#8b6f47] outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#5a5a5a] mb-2">Bio</label>
                    <textarea
                      rows={4}
                      className="w-full px-4 py-3 rounded-xl border border-[#e8e4df] focus:border-[#8b6f47] outline-none resize-none"
                      defaultValue="Desenvolvedor e designer apaixonado por criar experiências digitais incríveis."
                    />
                  </div>
                  <div className="flex gap-4 pt-4">
                    <button type="submit" className="px-8 py-3 bg-gradient-to-r from-[#8b6f47] to-[#6d5738] text-white rounded-xl hover:shadow-lg transition-all">
                      Salvar Alterações
                    </button>
                    <button type="button" className="px-8 py-3 border-2 border-[#e8e4df] text-[#2d2d2d] rounded-xl hover:border-[#8b6f47] transition-all">
                      Cancelar
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Modal Alterar Foto */}
            {modalAlterarFoto && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-[fadeIn_0.3s_ease-out]">
                <div className="bg-white rounded-3xl p-8 max-w-md w-full mx-4 animate-[scaleIn_0.3s_ease-out]">
                  <h3 className="text-2xl font-semibold text-[#2d2d2d] mb-6" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                    Alterar Foto de Perfil
                  </h3>
                  <div className="text-center">
                    <div className="border-2 border-dashed border-[#e8e4df] rounded-2xl p-8 mb-6 hover:border-[#8b6f47] transition-colors">
                      <input
                        type="file"
                        id="file-upload"
                        accept="image/*"
                        onChange={handleAlterarFoto}
                        className="hidden"
                      />
                      <label
                        htmlFor="file-upload"
                        className="cursor-pointer flex flex-col items-center gap-3"
                      >
                        <div className="w-16 h-16 rounded-full bg-[#f5f3ef] flex items-center justify-center">
                          <svg className="w-8 h-8 text-[#8b6f47]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <div>
                          <p className="text-[#2d2d2d] font-medium">Clique para selecionar</p>
                          <p className="text-sm text-[#5a5a5a]">ou arraste uma imagem aqui</p>
                        </div>
                        <p className="text-xs text-[#9a9a9a]">PNG, JPG até 5MB</p>
                      </label>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setModalAlterarFoto(false)}
                      className="flex-1 px-6 py-3 border-2 border-[#e8e4df] text-[#2d2d2d] rounded-xl hover:border-[#8b6f47] transition-all"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Modal Detalhes da Atividade */}
        {modalDetalheAtividade && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-[fadeIn_0.3s_ease-out]">
            <div className="bg-white rounded-3xl p-8 max-w-2xl w-full mx-4 animate-[scaleIn_0.3s_ease-out]">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-semibold text-[#2d2d2d]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                  Detalhes da Atividade
                </h3>
                <button
                  onClick={() => setModalDetalheAtividade(null)}
                  className="p-2 hover:bg-[#f5f3ef] rounded-lg transition-colors"
                >
                  <svg className="w-6 h-6 text-[#5a5a5a]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-6">
                {/* Tipo de Atividade */}
                <div className="flex items-center gap-4 pb-6 border-b border-[#e8e4df]">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg ${
                    modalDetalheAtividade.status === 'aprovado' ? 'bg-gradient-to-br from-[#7a9b76] to-[#5f7c5e]' :
                    modalDetalheAtividade.status === 'novo' ? 'bg-gradient-to-br from-[#d4a574] to-[#b88a5f]' :
                    modalDetalheAtividade.status === 'pendente' ? 'bg-gradient-to-br from-[#b89068] to-[#9a7555]' :
                    'bg-gradient-to-br from-[#d4183d] to-[#a81430]'
                  }`}>
                    {modalDetalheAtividade.status === 'aprovado' && (
                      <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                    {modalDetalheAtividade.status === 'novo' && (
                      <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    )}
                    {modalDetalheAtividade.status === 'pendente' && (
                      <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    )}
                    {modalDetalheAtividade.status === 'cancelado' && (
                      <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    )}
                  </div>
                  <div>
                    <h4 className="text-2xl text-[#2d2d2d] font-semibold" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                      {modalDetalheAtividade.tipo}
                    </h4>
                    <p className="text-sm text-[#5a5a5a] mt-1">{modalDetalheAtividade.tempo}</p>
                  </div>
                </div>

                {/* Informações Detalhadas */}
                <div className="space-y-4">
                  <div className="bg-[#faf8f5] rounded-2xl p-5">
                    <p className="text-xs text-[#5a5a5a] mb-1 uppercase tracking-wider">Descrição</p>
                    <p className="text-base text-[#2d2d2d] font-medium">{modalDetalheAtividade.descricao}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-[#faf8f5] rounded-2xl p-5">
                      <p className="text-xs text-[#5a5a5a] mb-1 uppercase tracking-wider">Valor</p>
                      <p className="text-xl text-[#2d2d2d] font-bold" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                        {modalDetalheAtividade.valor}
                      </p>
                    </div>

                    <div className="bg-[#faf8f5] rounded-2xl p-5">
                      <p className="text-xs text-[#5a5a5a] mb-1 uppercase tracking-wider">Status</p>
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${
                          modalDetalheAtividade.status === 'aprovado' ? 'bg-[#7a9b76]' :
                          modalDetalheAtividade.status === 'novo' ? 'bg-[#d4a574]' :
                          modalDetalheAtividade.status === 'pendente' ? 'bg-[#b89068]' :
                          'bg-[#d4183d]'
                        }`}></div>
                        <p className="text-base text-[#2d2d2d] font-medium capitalize">{modalDetalheAtividade.status}</p>
                      </div>
                    </div>
                  </div>

                  {/* Informações Adicionais baseadas no tipo */}
                  {modalDetalheAtividade.tipo === 'Pagamento' && (
                    <div className="bg-[#faf8f5] rounded-2xl p-5 space-y-3">
                      <p className="text-xs text-[#5a5a5a] mb-2 uppercase tracking-wider">Informações do Pagamento</p>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-[#5a5a5a]">Método</span>
                        <span className="text-sm text-[#2d2d2d] font-medium">Cartão de Crédito</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-[#5a5a5a]">ID Transação</span>
                        <span className="text-sm text-[#2d2d2d] font-mono">TXN-{Math.floor(Math.random() * 1000000)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-[#5a5a5a]">Processadora</span>
                        <span className="text-sm text-[#2d2d2d] font-medium">Stripe</span>
                      </div>
                    </div>
                  )}

                  {modalDetalheAtividade.tipo === 'Novo Usuário' && (
                    <div className="bg-[#faf8f5] rounded-2xl p-5 space-y-3">
                      <p className="text-xs text-[#5a5a5a] mb-2 uppercase tracking-wider">Informações do Usuário</p>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-[#5a5a5a]">Email</span>
                        <span className="text-sm text-[#2d2d2d]">{modalDetalheAtividade.descricao.split(' ')[0].toLowerCase()}@email.com</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-[#5a5a5a]">Data de Cadastro</span>
                        <span className="text-sm text-[#2d2d2d] font-medium">{new Date().toLocaleDateString('pt-BR')}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-[#5a5a5a]">Origem</span>
                        <span className="text-sm text-[#2d2d2d] font-medium">Cadastro Web</span>
                      </div>
                    </div>
                  )}

                  {modalDetalheAtividade.tipo === 'Cancelamento' && (
                    <div className="bg-[#faf8f5] rounded-2xl p-5 space-y-3">
                      <p className="text-xs text-[#5a5a5a] mb-2 uppercase tracking-wider">Informações do Cancelamento</p>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-[#5a5a5a]">Motivo</span>
                        <span className="text-sm text-[#2d2d2d] font-medium">Solicitação do usuário</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-[#5a5a5a]">Tempo de assinatura</span>
                        <span className="text-sm text-[#2d2d2d] font-medium">3 meses</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-[#5a5a5a]">Reembolso</span>
                        <span className="text-sm text-[#2d2d2d] font-medium">Não aplicável</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Ações */}
                <div className="flex gap-3 pt-4">
                  {modalDetalheAtividade.tipo === 'Pagamento' && (
                    <button
                      onClick={() => {
                        setActiveMenu('pagamentos');
                        setModalDetalheAtividade(null);
                      }}
                      className="flex-1 px-6 py-3 bg-gradient-to-r from-[#8b6f47] to-[#6d5738] text-white rounded-xl hover:shadow-lg transition-all"
                    >
                      Ver Todos os Pagamentos
                    </button>
                  )}
                  {modalDetalheAtividade.tipo === 'Novo Usuário' && (
                    <button
                      onClick={() => {
                        setActiveMenu('usuarios');
                        setModalDetalheAtividade(null);
                      }}
                      className="flex-1 px-6 py-3 bg-gradient-to-r from-[#8b6f47] to-[#6d5738] text-white rounded-xl hover:shadow-lg transition-all"
                    >
                      Ver Todos os Usuários
                    </button>
                  )}
                  {modalDetalheAtividade.tipo === 'Cancelamento' && (
                    <button
                      onClick={() => {
                        setActiveMenu('cancelamentos');
                        setModalDetalheAtividade(null);
                      }}
                      className="flex-1 px-6 py-3 bg-gradient-to-r from-[#8b6f47] to-[#6d5738] text-white rounded-xl hover:shadow-lg transition-all"
                    >
                      Ver Todos os Cancelamentos
                    </button>
                  )}
                  <button
                    onClick={() => setModalDetalheAtividade(null)}
                    className="px-6 py-3 border-2 border-[#e8e4df] text-[#2d2d2d] rounded-xl hover:border-[#8b6f47] transition-all"
                  >
                    Fechar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal Gerar PDF */}
        {modalGerarPDF && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-[fadeIn_0.3s_ease-out]">
            <div className="bg-white rounded-3xl p-8 max-w-lg w-full mx-4 animate-[scaleIn_0.3s_ease-out]">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-semibold text-[#2d2d2d]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                  Gerar Relatório em PDF
                </h3>
                <button
                  onClick={() => setModalGerarPDF(false)}
                  className="p-2 hover:bg-[#f5f3ef] rounded-lg transition-colors"
                >
                  <svg className="w-6 h-6 text-[#5a5a5a]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-6">
                {/* Período */}
                <div>
                  <label className="block text-sm font-medium text-[#2d2d2d] mb-3">Período</label>
                  <div className="space-y-2">
                    {[
                      { value: 'mes_atual', label: 'Mês Atual' },
                      { value: 'ultimo_mes', label: 'Último Mês' },
                      { value: 'ultimo_trimestre', label: 'Último Trimestre' },
                      { value: 'todo_periodo', label: 'Todo o Período' },
                    ].map((opcao) => (
                      <label
                        key={opcao.value}
                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#faf8f5] cursor-pointer transition-colors"
                      >
                        <input
                          type="radio"
                          name="periodo"
                          value={opcao.value}
                          checked={opcoesPDF.periodo === opcao.value}
                          onChange={(e) => setOpcoesPDF({ ...opcoesPDF, periodo: e.target.value })}
                          className="w-4 h-4 text-[#8b6f47] focus:ring-[#8b6f47]"
                        />
                        <span className="text-[#2d2d2d]">{opcao.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Formato */}
                <div>
                  <label className="block text-sm font-medium text-[#2d2d2d] mb-3">Formato do Relatório</label>
                  <div className="space-y-2">
                    {[
                      { value: 'completo', label: 'Completo (com resumos e totais)' },
                      { value: 'simples', label: 'Simples (apenas transações)' },
                    ].map((opcao) => (
                      <label
                        key={opcao.value}
                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#faf8f5] cursor-pointer transition-colors"
                      >
                        <input
                          type="radio"
                          name="formato"
                          value={opcao.value}
                          checked={opcoesPDF.formato === opcao.value}
                          onChange={(e) => setOpcoesPDF({ ...opcoesPDF, formato: e.target.value })}
                          className="w-4 h-4 text-[#8b6f47] focus:ring-[#8b6f47]"
                        />
                        <span className="text-[#2d2d2d]">{opcao.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Incluir Gráficos */}
                <div>
                  <label className="flex items-center gap-3 p-4 rounded-xl bg-[#faf8f5] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={opcoesPDF.incluirGraficos}
                      onChange={(e) => setOpcoesPDF({ ...opcoesPDF, incluirGraficos: e.target.checked })}
                      className="w-5 h-5 text-[#8b6f47] rounded focus:ring-[#8b6f47]"
                    />
                    <div>
                      <p className="text-[#2d2d2d] font-medium">Incluir Gráficos</p>
                      <p className="text-sm text-[#5a5a5a]">Adicionar visualizações gráficas ao relatório</p>
                    </div>
                  </label>
                </div>

                {/* Preview */}
                <div className="bg-gradient-to-br from-[#faf8f5] to-[#f5f3ef] rounded-2xl p-5 border border-[#e8e4df]">
                  <div className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-[#8b6f47] mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <p className="text-sm text-[#2d2d2d] font-medium mb-1">Pré-visualização</p>
                      <p className="text-xs text-[#5a5a5a]">
                        Será gerado um relatório {opcoesPDF.formato === 'completo' ? 'completo' : 'simples'} do período selecionado
                        {opcoesPDF.incluirGraficos ? ' com gráficos e visualizações' : ''}.
                        Você poderá salvar como PDF ou imprimir.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Botões de Ação */}
              <div className="flex gap-3 mt-8">
                <button
                  onClick={() => setModalGerarPDF(false)}
                  className="flex-1 px-6 py-3 border-2 border-[#e8e4df] text-[#2d2d2d] rounded-xl hover:border-[#8b6f47] transition-all"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleGerarPDF}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-[#8b6f47] to-[#6d5738] text-white rounded-xl hover:shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Gerar PDF
                </button>
              </div>
            </div>
          </div>
        )}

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
      `}</style>
    </div>
  );
}
