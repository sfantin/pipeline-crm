import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Plus, LayoutDashboard, List, Kanban as KanbanIcon, Settings } from 'lucide-react';
import { useLeadsStore } from './store/useLeadsStore';
import { testConnection, initDatabase } from './utils/supabase';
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
    const initApp = async () => {
      try {
        const connected = await testConnection();
        if (connected) {
          await initDatabase();
          await carregarDoStorage();
        } else {
          carregarDoStorage();
        }
      } catch (error) {
        console.error('Erro ao inicializar app:', error);
        carregarDoStorage();
      }
    };

    initApp();

    const interval = setInterval(() => {
      atualizarDiasSemContato();
    }, 1000 * 60 * 60);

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
    <div className="min-h-screen bg-[#F8FAFC] flex font-sans text-slate-800">
      {/* Sidebar */}
      <aside className="sidebar-compact bg-white border-r border-slate-200 flex flex-col z-20">
        <div className="p-5 border-b border-slate-200 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
             <span className="text-white font-bold text-xs">PC</span>
          </div>
          <div>
            <h1 className="text-sm font-heading font-semibold text-slate-900 tracking-tight">Pipeline</h1>
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest leading-none mt-0.5">CRM</p>
          </div>
        </div>

        <nav className="flex-1 p-3">
          <ul className="space-y-1">
            <li>
              <Link
                to="/dashboard"
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${location.pathname === '/dashboard' || location.pathname === '/'
                  ? 'bg-blue-50 text-blue-600 shadow-[inset_0_0_0_1px_rgba(37,99,235,0.2)]'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                  }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                DASHBOARD
              </Link>
            </li>
            <li>
              <Link
                to="/kanban"
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${location.pathname === '/kanban'
                  ? 'bg-blue-50 text-blue-600 shadow-[inset_0_0_0_1px_rgba(37,99,235,0.2)]'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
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
                  ? 'bg-blue-50 text-blue-600 shadow-[inset_0_0_0_1px_rgba(37,99,235,0.2)]'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                  }`}
              >
                <List className="w-4 h-4" />
                LEADS
              </Link>
            </li>
          </ul>
        </nav>

        <div className="p-4 border-t border-slate-200">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors">
            <Settings className="w-5 h-5" />
            Configurações
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 relative z-0 h-screen overflow-hidden">
        {/* Top Header */}
        <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 flex-shrink-0 z-20">
            <div className="flex items-center gap-4">
                <div className="text-slate-400 text-[12px] font-medium tracking-wide flex items-center gap-2">
                    <span>Workspace</span>
                    <span className="text-slate-300">/</span>
                    <span className="text-slate-700">{getPageTitle()}</span>
                </div>
            </div>

            <div className="flex items-center gap-4">
                <button onClick={handleNovoLead} className="btn-primary">
                  <Plus className="w-4 h-4" />
                  Gerar Lead
                </button>
                <span className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider data-mono bg-slate-100 px-3 py-1.5 rounded-md border border-slate-200">{leads.length} LEADS ATIVOS</span>
            </div>
        </header>

        <div className="flex-1 overflow-x-hidden overflow-y-auto relative">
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
            background: '#FFFFFF',
            color: '#0F172A',
            border: '1px solid #E2E8F0',
            borderRadius: '10px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
          },
          success: {
            iconTheme: {
              primary: '#059669',
              secondary: '#FFFFFF',
            },
          },
          error: {
            iconTheme: {
              primary: '#EF4444',
              secondary: '#FFFFFF',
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
