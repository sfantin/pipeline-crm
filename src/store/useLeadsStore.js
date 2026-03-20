import { create } from 'zustand';
import { getLeads, createLead, updateLead as updateLeadAPI, deleteLead as deleteLeadAPI } from '../utils/supabase';
import toast from 'react-hot-toast';
import { useDailyMetricStore } from './useDailyMetricStore';

// Configurações de Negócio
export const COLUNAS = {
  DEMO_PRODUCAO: 'DEMO_PRODUCAO',
  DEMO_ENVIADA: 'DEMO_ENVIADA',
  REUNIAO_AGENDADA: 'REUNIAO_AGENDADA',
  NEGOCIACAO: 'NEGOCIACAO',
  FECHADO: 'FECHADO',
  PERDIDO: 'PERDIDO',
};

export const COLUNAS_CONFIG = [
  { id: COLUNAS.DEMO_PRODUCAO, nome: 'Demo em Produção', cor: '#3b82f6' },
  { id: COLUNAS.DEMO_ENVIADA, nome: 'Demo Enviada', cor: '#f59e0b' },
  { id: COLUNAS.REUNIAO_AGENDADA, nome: 'Reunião Agendada', cor: '#8b5cf6' },
  { id: COLUNAS.NEGOCIACAO, nome: 'Negociação/Sócio', cor: '#ec4899' },
  { id: COLUNAS.FECHADO, nome: 'Fechado (Won)', cor: '#10b981' },
  { id: COLUNAS.PERDIDO, nome: 'Perdido (Lost)', cor: '#6b7280' },
];

export const NICHOS = ['Dentista', 'Advogado', 'Esteticista', 'Contador', 'Médico', 'Outro'];
export const MOTIVOS_PERDA = ['Sem orçamento', 'Concorrente', 'Sem decisão', 'Timing ruim', 'Não respondeu', 'Outro'];

// Utils de Data e Status
const calcularDiasSemContato = (dataUltimoContato) => {
  if (!dataUltimoContato) return 0;
  const hoje = new Date();
  const ultimo = new Date(dataUltimoContato);
  if (isNaN(ultimo.getTime())) return 0;
  const diff = Math.floor((hoje - ultimo) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
};

const determinarStatusFollowup = (diasSemContato) => {
  if (diasSemContato > 3) return 'urgente';
  if (diasSemContato > 1) return 'normal';
  return 'ok';
};

export const getHorasAtraso = (nextActionDate) => {
  if (!nextActionDate) return 0;
  const now = new Date();
  const target = new Date(nextActionDate);
  if (isNaN(target.getTime())) return 0;
  const diffMs = now - target;
  return Math.floor(diffMs / (1000 * 60 * 60));
};

export const getStatusSemaforo = (nextActionDate) => {
  if (!nextActionDate) return 'buffer';
  const now = new Date();
  const target = new Date(nextActionDate);
  if (isNaN(target.getTime())) return 'buffer';

  const diffMs = target - now;
  const diffHours = diffMs / (1000 * 60 * 60);

  if (diffMs < 0) return 'critico';
  const isToday = now.toDateString() === target.toDateString();
  if (isToday) {
    if (diffHours <= 2) return 'iminente';
    return 'hoje';
  }
  return 'buffer';
};

// Store Principal
export const useLeadsStore = create((set, get) => ({
  leads: [],
  loading: false,
  actionMode: false,
  filtros: { busca: '', nicho: 'Todos', status: 'Todos', urgencia: 'Todas' },

  toggleActionMode: () => set((state) => ({ actionMode: !state.actionMode })),

  // Operações de Banco
  carregarDoStorage: async () => {
    set({ loading: true });
    console.log('📦 Carregando leads...');
    try {
      const data = await getLeads();
      
      console.log(`✅ ${data?.length || 0} leads carregados.`);
      const leadsProcessados = (data || []).map(lead => {
        const dias = calcularDiasSemContato(lead.dataUltimoContato);
        return {
          ...lead,
          diasSemContato: dias,
          statusFollowup: determinarStatusFollowup(dias)
        };
      });

      set({ leads: leadsProcessados });
      localStorage.setItem('crm_leads_cache', JSON.stringify(leadsProcessados));
    } catch (error) {
      console.error('❌ Erro ao carregar:', error.message);
      const cache = localStorage.getItem('crm_leads_cache');
      if (cache) {
        set({ leads: JSON.parse(cache) });
      }
    } finally {
      set({ loading: false });
    }
  },

  addLead: async (leadData) => {
    console.log('🚀 Iniciando criação de lead:', leadData.nomeEmpresa);
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

    // Fallback para UUID
    const gerarID = () => {
      if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
      return 'f' + Math.random().toString(36).substr(2, 9) + '-' + Date.now().toString(36);
    };

    const id = gerarID();
    const novoLead = {
      id,
      nomeDecissor: leadData.nomeDecissor,
      nomeEmpresa: leadData.nomeEmpresa,
      telefone: leadData.telefone || null,
      email: leadData.email || null,
      instagram: leadData.instagram || null,
      linkedin: leadData.linkedin || null,
      site: leadData.site || null,
      nicho: leadData.nicho || null,
      colunaAtual: leadData.colunaAtual || COLUNAS.DEMO_PRODUCAO,
      valorEstimado: leadData.valorEstimado || 0,
      dataPrimeiroContato: leadData.dataPrimeiroContato || now,
      dataUltimoContato: leadData.dataUltimoContato || now,
      next_action_date: leadData.next_action_date || now,
      observacoes: leadData.observacoes || null,
      motivoPerda: leadData.motivoPerda || null,
      posicaoKanban: leadData.posicaoKanban || 0,
    };

    try {
      console.log('📡 Enviando para a API...');
      const leadSalvo = await createLead(novoLead);

      console.log('✅ Lead salvo:', leadSalvo);

      const leadProcessado = {
        ...leadSalvo,
        diasSemContato: 0,
        statusFollowup: 'ok'
      };

      set(state => ({ leads: [...state.leads, leadProcessado] }));
      localStorage.setItem('crm_leads_cache', JSON.stringify(get().leads));

      // Incrementar métrica diária se o lead for criado na coluna Demo Enviada
      if (leadProcessado.colunaAtual === COLUNAS.DEMO_ENVIADA) {
        useDailyMetricStore.getState().registrarDemoEnviada();
      }

      toast.success('Lead salvo com sucesso!');
      return leadProcessado;
    } catch (error) {
      console.error('⚠️ Erro no fluxo addLead:', error);
      
      // Fallback local
      const leadLocal = {
        ...novoLead,
        diasSemContato: 0,
        statusFollowup: 'ok'
      };

      set(state => ({ leads: [...state.leads, leadLocal] }));
      toast.error(`Erro na API: ${error.message}. Salvo apenas local.`);
      return leadLocal;
    }
  },

  updateLead: async (id, updates) => {
    try {
      const updated = await updateLeadAPI(id, updates);
      
      set(state => ({
        leads: state.leads.map(l => l.id === id ? { ...l, ...updated } : l)
      }));
      localStorage.setItem('crm_leads_cache', JSON.stringify(get().leads));
    } catch (error) {
      console.error('Update failed:', error);
      const updatedAt = new Date().toISOString().slice(0, 19).replace('T', ' ');
      set(state => ({
        leads: state.leads.map(l => l.id === id ? { ...l, ...updates, updatedAt } : l)
      }));
    }
  },

  moveLead: async (id, novaColuna) => {
    const updatedAt = new Date().toISOString().slice(0, 19).replace('T', ' ');
    const dataUltimoContato = updatedAt;

    try {
      const updated = await updateLeadAPI(id, { 
        colunaAtual: novaColuna, 
        updatedAt,
        dataUltimoContato
      });

      set(state => ({
        leads: state.leads.map(l => l.id === id ? { ...l, ...updated } : l)
      }));
      localStorage.setItem('crm_leads_cache', JSON.stringify(get().leads));

      if (novaColuna === COLUNAS.DEMO_ENVIADA) {
        useDailyMetricStore.getState().registrarDemoEnviada();
      }
    } catch (error) {
      console.error('Move failed:', error);
      set(state => ({
        leads: state.leads.map(l => l.id === id ? { ...l, colunaAtual: novaColuna } : l)
      }));
    }
  },

  deleteLead: async (id) => {
    try {
      await deleteLeadAPI(id);

      set(state => ({ leads: state.leads.filter(l => l.id !== id) }));
      localStorage.setItem('crm_leads_cache', JSON.stringify(get().leads));
      toast.success('Lead removido!');
    } catch (error) {
      console.error('Delete failed:', error);
      set(state => ({ leads: state.leads.filter(l => l.id !== id) }));
    }
  },

  // Filtros e Seletores
  setFiltros: (novosFiltros) => set((state) => ({ filtros: { ...state.filtros, ...novosFiltros } })),
  limparFiltros: () => set({ filtros: { busca: '', nicho: 'Todos', status: 'Todos', urgencia: 'Todas' } }),

  getLeadsFiltrados: () => {
    const { leads, filtros, actionMode } = get();

    let filtered = leads.filter(l => {
      if (actionMode && getStatusSemaforo(l.next_action_date) === 'buffer') return false;

      if (filtros.busca) {
        const b = filtros.busca.toLowerCase();
        if (!l.nomeDecissor?.toLowerCase().includes(b) &&
            !l.nomeEmpresa?.toLowerCase().includes(b)) return false;
      }
      if (filtros.nicho !== 'Todos' && l.nicho !== filtros.nicho) return false;
      if (filtros.status !== 'Todos' && l.colunaAtual !== filtros.status) return false;
      if (filtros.urgencia !== 'Todas' && l.statusFollowup !== filtros.urgencia) return false;
      return true;
    });

    // Ordenação FUP
    return filtered.sort((a, b) => {
      const sA = getStatusSemaforo(a.next_action_date);
      const sB = getStatusSemaforo(b.next_action_date);
      const peso = { critico: 0, iminente: 1, hoje: 2, buffer: 3 };
      if (peso[sA] !== peso[sB]) return peso[sA] - peso[sB];
      return new Date(a.next_action_date) - new Date(b.next_action_date);
    });
  },

  getLeadsByColuna: (coluna) => get().getLeadsFiltrados().filter(l => l.colunaAtual === coluna),

  getPipelineValue: () => get().leads
    .filter(l => ![COLUNAS.FECHADO, COLUNAS.PERDIDO].includes(l.colunaAtual))
    .reduce((sum, l) => sum + Number(l.valorEstimado || 0), 0),

  getUrgentLeads: () => get().leads.filter(l => l.statusFollowup === 'urgente'),

  getTaxaConversao: () => {
    const d = get().leads.filter(l => l.colunaAtual === COLUNAS.DEMO_ENVIADA).length;
    const f = get().leads.filter(l => l.colunaAtual === COLUNAS.FECHADO).length;
    return d === 0 ? 0 : Math.round((f / d) * 100);
  },

  getValorFechado: () => get().leads
    .filter(l => l.colunaAtual === COLUNAS.FECHADO)
    .reduce((sum, l) => sum + Number(l.valorEstimado || 0), 0),

  atualizarDiasSemContato: () => {
    set(state => ({
      leads: state.leads.map(l => {
        const dias = calcularDiasSemContato(l.dataUltimoContato);
        return { ...l, diasSemContato: dias, statusFollowup: determinarStatusFollowup(dias) };
      })
    }));
  },
}));
