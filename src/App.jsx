import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Plus, LayoutDashboard, List, Kanban as KanbanIcon, Settings } from 'lucide-react';
import { useLeadsStore } from './store/useLeadsStore';
import { testConnection, initDatabase } from './utils/mysql';
import DashboardPage from './pages/DashboardPage';
import KanbanPage from './pages/KanbanPage';
import LeadsListPage from './pages/LeadsListPage';
import DemoButton from './components/DemoButton';
import LeadModal from './components/LeadModal';

function AppContent() {
  const [novoLeadModal, setNovoLeadModal] = useState(false);
  const location = useLocation();

  const carregarDoStorage = useLeadsStore((state) => state.carregarDoStorage);
  const atualizarDiasSemContato = useLeadsStore((state) => state.atualizarDiasSemContato);
  const leads = useLeadsStore((state) => state.leads);

  useEffect(() => {
    // Inicializar MySQL e carregar dados
    const initApp = async () => {
      try {
        // Testar conexão e inicializar tabelas
        const connected = await testConnection();
        if (connected) {
          await initDatabase();
          // Carregar dados do MySQL
          await carregarDoStorage();
        } else {
          // Tentar carregar do cache local
          carregarDoStorage();
        }
      } catch (error) {
        console.error('Erro ao inicializar app:', error);
        carregarDoStorage();
      }
    };

    initApp();

    // Atualizar dias sem contato periodicamente
    const interval = setInterval(() => {
      atualizarDiasSemContato();
    }, 1000 * 60 * 60); // A cada hora

    return () => clearInterval(interval);
  }, []);

  const handleNovoLead = () => {
    setNovoLeadModal(true);
  };

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/':
      case '/dashboard':
        return 'Visão Geral';
      case '/kanban':
        return 'Pipeline de Vendas';
      case '/leads':
        return 'Leads Cadastrados';
      default:
        return 'CRM';
    }
  };

  return (
    <div className="min-h-screen bg-black flex font-sans selection:bg-white/20 text-slate-200">
      {/* Sidebar - Precision Glass */}
      <aside className="sidebar-compact bg-[#050505] border-r border-white/5 flex flex-col z-20">
        <div className="p-5 border-b border-white/[0.03] flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center border border-white/10 shadow-[0_0_15px_rgba(255,255,255,0.02)]">
             <span className="text-white font-black text-xs">PC</span>
          </div>
          <div>
            <h1 className="text-sm font-semibold text-white tracking-tight">Pipeline</h1>
            <p className="text-[10px] text-slate-500 font-medium uppercase tracking-widest leading-none mt-0.5">CRM</p>
          </div>
        </div>

        <nav className="flex-1 p-3">
          <ul className="space-y-1">
            <li>
              <Link
                to="/dashboard"
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold transition-all ${location.pathname === '/dashboard' || location.pathname === '/'
                  ? 'bg-red-600/10 text-red-500 shadow-[inset_0_0_0_1px_rgba(239,68,68,0.2)]'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
                  }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                DASHBOARD
              </Link>
            </li>
            <li>
              <Link
                to="/kanban"
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold transition-all ${location.pathname === '/kanban'
                  ? 'bg-red-600/10 text-red-500 shadow-[inset_0_0_0_1px_rgba(239,68,68,0.2)]'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
                  }`}
              >
                <KanbanIcon className="w-4 h-4" />
                PIPELINE
              </Link>
            </li>
            <li>
              <Link
                to="/leads"
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${location.pathname === '/leads'
                  ? 'bg-white/10 text-white shadow-[0_2px_10px_rgba(0,0,0,0.2)]'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
                  }`}
              >
                <List className="w-4 h-4" />
                LEADS
              </Link>
            </li>
          </ul>
        </nav>

        <div className="p-4 border-t border-white/[0.03]">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-400 hover:bg-white/5 hover:text-slate-100 transition-colors">
            <Settings className="w-5 h-5" />
            Configurações
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 relative z-0 h-screen overflow-hidden">
        {/* Minimalist Top Header */}
        <header className="h-14 glass border-b border-white/[0.03] flex items-center justify-between px-6 flex-shrink-0 z-20">
            <div className="flex items-center gap-4">
                {/* Breadcrumbs utilitários */}
                <div className="text-slate-500 text-[11px] font-medium tracking-wide flex items-center gap-2">
                    <span>Workspace</span>
                    <span className="text-slate-600">/</span>
                    <span className="text-slate-200">Visão Geral</span>
                </div>
            </div>
            
            <div className="flex items-center gap-4">
                <button onClick={handleNovoLead} className="btn-primary">
                  <Plus className="w-4 h-4" />
                  Gerar Lead
                </button>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest data-mono bg-white/5 px-2 py-1 rounded-md">{leads.length} OPERAÇÕES ATIVAS</span>
            </div>
        </header>

        <div className="flex-1 overflow-x-hidden overflow-y-auto custom-scrollbar relative">
            <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none h-32" />
            <div className="main-container max-w-[1600px] mx-auto h-full animate-entrance">
              <Routes>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/kanban" element={<KanbanPage />} />
                <Route path="/leads" element={<LeadsListPage />} />
              </Routes>
            </div>
        </div>
      </main>

      {/* Botão Demo Enviada */}
      <DemoButton />

      {/* Modal Novo Lead */}
      {novoLeadModal && (
        <LeadModal
          lead={{
            id: null,
            nomeDecissor: '',
            nomeEmpresa: '',
            nicho: '',
            celular: '',
            email: '',
            linkedinUrl: '',
            instagramUrl: '',
            produtoTags: [],
            valorEstimado: 0,
            linkedDemo: '',
            dataPrimeiroContato: new Date().toISOString(),
            dataUltimoContato: new Date().toISOString(),
            next_action_date: new Date().toISOString().slice(0, 16),
            anotacoes: '',
            colunaAtual: 'DEMO_PRODUCAO',
            motivoPerda: null,
          }}
          onClose={() => setNovoLeadModal(false)}
        />
      )}

      {/* Toast Notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#1e293b',
            color: '#f1f5f9',
            border: '1px solid #334155',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#f1f5f9',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#f1f5f9',
            },
          },
        }}
      />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
