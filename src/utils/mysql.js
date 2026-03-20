// Cliente API para MySQL (browser)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Helper para fetch com tratamento de erro
async function fetchAPI(endpoint, options = {}) {
  const url = `${API_URL}${endpoint}`;
  
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Unknown error' }));
      throw new Error(error.error || error.message || `HTTP ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// Verificar conexão
export const testConnection = async () => {
  try {
    await fetchAPI('/api/health');
    console.log('✅ Conexão API estabelecida com sucesso!');
    return true;
  } catch (error) {
    console.error('❌ Erro ao conectar à API:', error.message);
    return false;
  }
};

// Inicializar banco (verificar se API está ok)
export const initDatabase = async () => {
  try {
    await testConnection();
    console.log('✅ API conectada e pronta!');
    return true;
  } catch (error) {
    console.error('❌ Erro ao conectar à API:', error);
    throw error;
  }
};

// LEADS API

export const getLeads = async () => {
  return await fetchAPI('/api/leads');
};

export const createLead = async (leadData) => {
  return await fetchAPI('/api/leads', {
    method: 'POST',
    body: JSON.stringify(leadData),
  });
};

export const updateLead = async (id, updates) => {
  return await fetchAPI(`/api/leads/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
};

export const deleteLead = async (id) => {
  return await fetchAPI(`/api/leads/${id}`, {
    method: 'DELETE',
  });
};

// METRICS API

export const getMetrics = async () => {
  return await fetchAPI('/api/metrics');
};

export const upsertMetric = async (data) => {
  return await fetchAPI('/api/metrics', {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

// Exportar query como alias para compatibilidade
export const query = async (sql, params = []) => {
  console.warn('query() deprecated, use specific API functions');
  return [];
};
