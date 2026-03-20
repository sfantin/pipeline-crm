import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Carregar .env da raiz
dotenv.config({ path: path.join(__dirname, '../.env') });

const app = express();
const PORT = process.env.API_PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Configuração MySQL
const dbConfig = {
  host: process.env.VITE_MYSQL_HOST || '127.0.0.1',
  user: process.env.VITE_MYSQL_USER || 'root',
  password: process.env.VITE_MYSQL_PASSWORD || '',
  database: process.env.VITE_MYSQL_DATABASE || 'pipeline_crm',
  port: parseInt(process.env.VITE_MYSQL_PORT) || 3306,
};

// Pool de conexões
const pool = mysql.createPool(dbConfig);

// Helper para queries
async function query(sql, params = []) {
  const [results] = await pool.execute(sql, params);
  return results;
}

// Health check
app.get('/api/health', async (req, res) => {
  try {
    await pool.execute('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// LEADS API

// Listar todos os leads
app.get('/api/leads', async (req, res) => {
  try {
    const leads = await query('SELECT * FROM leads ORDER BY posicaoKanban ASC');
    res.json(leads);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Criar lead
app.post('/api/leads', async (req, res) => {
  try {
    const lead = req.body;
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    
    const result = await query(
      `INSERT INTO leads (id, nomeDecissor, nomeEmpresa, telefone, email, instagram, linkedin, site, nicho, colunaAtual, valorEstimado, dataPrimeiroContato, dataUltimoContato, next_action_date, observacoes, motivoPerda, posicaoKanban, createdAt, updatedAt) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        lead.id,
        lead.nomeDecissor,
        lead.nomeEmpresa,
        lead.telefone || null,
        lead.email || null,
        lead.instagram || null,
        lead.linkedin || null,
        lead.site || null,
        lead.nicho || null,
        lead.colunaAtual || 'DEMO_PRODUCAO',
        lead.valorEstimado || 0,
        lead.dataPrimeiroContato || now,
        lead.dataUltimoContato || now,
        lead.next_action_date || now,
        lead.observacoes || null,
        lead.motivoPerda || null,
        lead.posicaoKanban || 0,
        now,
        now
      ]
    );
    
    res.status(201).json({ id: lead.id, ...lead });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Atualizar lead
app.put('/api/leads/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const fields = [];
    const values = [];
    
    Object.entries(updates).forEach(([key, value]) => {
      if (value !== undefined && key !== 'id') {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    });
    
    if (fields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }
    
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    values.push(now, id);
    
    await query(`UPDATE leads SET ${fields.join(', ')}, updatedAt = ? WHERE id = ?`, values);
    
    const [updated] = await query('SELECT * FROM leads WHERE id = ?', [id]);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Deletar lead
app.delete('/api/leads/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM leads WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DAILY METRICS API

// Listar métricas
app.get('/api/metrics', async (req, res) => {
  try {
    const metrics = await query('SELECT * FROM daily_metrics ORDER BY date DESC LIMIT 30');
    res.json(metrics);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Criar/atualizar métrica (upsert)
app.post('/api/metrics', async (req, res) => {
  try {
    const { date, count } = req.body;
    
    await query(
      `INSERT INTO daily_metrics (date, count, updated_at) 
       VALUES (?, ?, NOW()) 
       ON DUPLICATE KEY UPDATE count = ?, updated_at = NOW()`,
      [date, count, count]
    );
    
    res.json({ date, count });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 API Server rodando em http://localhost:${PORT}`);
  console.log(`📊 Endpoints disponíveis:`);
  console.log(`   GET  /api/health`);
  console.log(`   GET  /api/leads`);
  console.log(`   POST /api/leads`);
  console.log(`   PUT  /api/leads/:id`);
  console.log(`   DELETE /api/leads/:id`);
  console.log(`   GET  /api/metrics`);
  console.log(`   POST /api/metrics`);
});

export default app;
