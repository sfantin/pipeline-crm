import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);

// Verificar conexão
export const testConnection = async () => {
  try {
    const { error } = await supabase.from('leads').select('id', { count: 'exact', head: true });
    if (error) throw error;
    console.log('✅ Conexão Supabase estabelecida!');
    return true;
  } catch (error) {
    console.error('❌ Erro ao conectar ao Supabase:', error.message);
    return false;
  }
};

// Inicializar banco
export const initDatabase = async () => {
  return await testConnection();
};

// LEADS API

export const getLeads = async () => {
  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .order('posicaoKanban', { ascending: true });
  if (error) throw error;
  return data;
};

export const createLead = async (leadData) => {
  const { data, error } = await supabase
    .from('leads')
    .insert(leadData)
    .select()
    .single();
  if (error) throw error;
  return data;
};

export const updateLead = async (id, updates) => {
  const { data, error } = await supabase
    .from('leads')
    .update({ ...updates, updatedAt: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
};

export const deleteLead = async (id) => {
  const { error } = await supabase
    .from('leads')
    .delete()
    .eq('id', id);
  if (error) throw error;
  return { success: true };
};

// METRICS API

export const getMetrics = async () => {
  const { data, error } = await supabase
    .from('daily_metrics')
    .select('*')
    .order('date', { ascending: false })
    .limit(30);
  if (error) throw error;
  return data;
};

export const upsertMetric = async ({ date, count }) => {
  const { data, error } = await supabase
    .from('daily_metrics')
    .upsert({ date, count, updated_at: new Date().toISOString() }, { onConflict: 'date' })
    .select()
    .single();
  if (error) throw error;
  return data;
};
