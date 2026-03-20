import { create } from 'zustand';
import { getMetrics, upsertMetric } from '../utils/supabase';

const STORAGE_KEY = 'crm_daily_metric';

// Função para obter a data de hoje no formato YYYY-MM-DD (local)
const getDataHoje = () => {
  const hoje = new Date();
  const offset = hoje.getTimezoneOffset();
  const dataLocal = new Date(hoje.getTime() - (offset * 60 * 1000));
  return dataLocal.toISOString().split('T')[0];
};

// Função para verificar se é dia útil (Segunda a Sexta)
const isDiaUtil = () => {
  const hoje = new Date();
  const diaDaSemana = hoje.getDay(); // 0 = Domingo, 6 = Sábado
  return diaDaSemana >= 1 && diaDaSemana <= 5;
};

export const useDailyMetricStore = create((set, get) => ({
  demosEnviadas: 0,
  dataAtual: getDataHoje(),
  historico: [], // Array de { data: 'YYYY-MM-DD', count: number }
  loading: false,

  // Sincronizar com o Banco de Dados (Upsert)
  syncDB: async () => {
    const { demosEnviadas, dataAtual } = get();
    try {
      await upsertMetric({ date: dataAtual, count: demosEnviadas });
      console.log('☁️ Sincronizado com MySQL via API');
    } catch (error) {
      console.error('❌ Erro ao sincronizar:', error.message);
    }
  },

  // Carregar dados (API + Fallback Local)
  carregarDados: async () => {
    set({ loading: true });
    const hoje = getDataHoje();
    console.log('📦 Carregando métricas diárias...');

    try {
      // Carregar da API
      const historicoDB = await getMetrics();

      // Identificar dados de hoje
      const registroHoje = historicoDB?.find(r => r.date === hoje);
      const demosHoje = registroHoje ? registroHoje.count : 0;

      // Mapear histórico para o formato do componente
      const historicoFormatado = (historicoDB || []).map(r => ({
        data: r.date,
        count: r.count
      }));

      set({
        demosEnviadas: demosHoje,
        dataAtual: hoje,
        historico: historicoFormatado,
      });

      // Backup no LocalStorage
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        demosEnviadas: demosHoje,
        dataAtual: hoje,
        historico: historicoFormatado
      }));

    } catch (error) {
      console.error('⚠️ Erro ao carregar da API, usando cache local:', error.message);
      const cache = localStorage.getItem(STORAGE_KEY);
      if (cache) {
        const parsed = JSON.parse(cache);
        set({
          demosEnviadas: parsed.dataAtual === hoje ? parsed.demosEnviadas : 0,
          dataAtual: hoje,
          historico: parsed.historico || [],
        });
      }
    } finally {
      set({ loading: false });
    }
  },

  // Resetar se mudar o dia (chamado por useEffect no widget)
  resetarSeNecessario: () => {
    const { dataAtual } = get();
    const hoje = getDataHoje();

    if (dataAtual !== hoje) {
      console.log(`🔄 Novo dia detectado: ${hoje}. Recarregando dados...`);
      get().carregarDados();
    }
  },

  // Incrementar contador (+1)
  incrementarContador: async () => {
    set((state) => ({
      demosEnviadas: state.demosEnviadas + 1,
    }));
    await get().syncDB();
    // Atualiza histórico localmente para feedback instantâneo no gráfico/dots
    const { demosEnviadas, dataAtual, historico } = get();
    const novoHistorico = [...historico];
    const index = novoHistorico.findIndex(h => h.data === dataAtual);
    if (index >= 0) {
      novoHistorico[index].count = demosEnviadas;
    } else {
      novoHistorico.push({ data: dataAtual, count: demosEnviadas });
    }
    set({ historico: novoHistorico });
  },

  // Decrementar contador (-1)
  decrementarContador: async () => {
    set((state) => ({
      demosEnviadas: Math.max(0, state.demosEnviadas - 1),
    }));
    await get().syncDB();
    // Atualiza histórico localmente
    const { demosEnviadas, dataAtual, historico } = get();
    const novoHistorico = [...historico];
    const index = novoHistorico.findIndex(h => h.data === dataAtual);
    if (index >= 0) {
      novoHistorico[index].count = demosEnviadas;
    }
    set({ historico: novoHistorico });
  },

  // Registrar uma demo enviada
  registrarDemoEnviada: async () => {
    const hoje = getDataHoje();
    const { dataAtual, carregarDados, incrementarContador } = get();

    // Se mudou o dia, garante que carregamos o estado novo antes de incrementar
    if (dataAtual !== hoje) {
      await carregarDados();
    }

    if (isDiaUtil()) {
      await incrementarContador();
    } else {
      console.log('⚠️ Fim de semana: Demo registrada no banco mas contador diário ignorado para meta.');
      // Opcional: mesmo no fim de semana podemos querer contar no banco
      set((state) => ({ demosEnviadas: state.demosEnviadas + 1 }));
      await get().syncDB();
    }
  },
}));

// Inicialização imediata
useDailyMetricStore.getState().carregarDados();
