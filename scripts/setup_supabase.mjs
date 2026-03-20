import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const connectionString = `postgresql://${process.env.SUPABASE_DB_USER}:${process.env.SUPABASE_DB_PASSWORD}@${process.env.SUPABASE_DB_HOST}:${process.env.SUPABASE_DB_PORT}/${process.env.SUPABASE_DB_NAME}`;

async function setupDatabase() {
  console.log('🔧 Setting up Supabase tables for Pipeline CRM...\n');

  const client = new pg.Client({ connectionString, ssl: { rejectUnauthorized: false } });

  try {
    await client.connect();
    console.log('✅ Connected to Supabase PostgreSQL');

    // Drop existing tables (fresh start)
    await client.query('DROP TABLE IF EXISTS leads CASCADE');
    await client.query('DROP TABLE IF EXISTS daily_metrics CASCADE');
    console.log('🗑️  Dropped existing tables (fresh start)');

    // Create leads table
    await client.query(`
      CREATE TABLE leads (
        id TEXT PRIMARY KEY,
        "nomeDecissor" TEXT NOT NULL,
        "nomeEmpresa" TEXT NOT NULL,
        telefone TEXT,
        email TEXT,
        instagram TEXT,
        linkedin TEXT,
        site TEXT,
        nicho TEXT,
        "colunaAtual" TEXT DEFAULT 'DEMO_PRODUCAO',
        "valorEstimado" DECIMAL(15, 2) DEFAULT 0,
        "dataPrimeiroContato" TIMESTAMPTZ DEFAULT NOW(),
        "dataUltimoContato" TIMESTAMPTZ DEFAULT NOW(),
        next_action_date TIMESTAMPTZ,
        observacoes TEXT,
        "motivoPerda" TEXT,
        "posicaoKanban" INT DEFAULT 0,
        "createdAt" TIMESTAMPTZ DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ DEFAULT NOW()
      )
    `);
    console.log('✅ Table "leads" created');

    // Create indexes
    await client.query('CREATE INDEX idx_coluna ON leads ("colunaAtual")');
    await client.query('CREATE INDEX idx_nicho ON leads (nicho)');
    await client.query('CREATE INDEX idx_data ON leads ("dataUltimoContato")');
    await client.query('CREATE INDEX idx_next_action ON leads (next_action_date)');
    console.log('✅ Indexes created on leads');

    // Create daily_metrics table
    await client.query(`
      CREATE TABLE daily_metrics (
        date DATE PRIMARY KEY,
        count INT DEFAULT 0,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);
    console.log('✅ Table "daily_metrics" created');

    // Disable RLS (single-user CRM, no auth needed)
    await client.query('ALTER TABLE leads ENABLE ROW LEVEL SECURITY');
    await client.query('ALTER TABLE daily_metrics ENABLE ROW LEVEL SECURITY');
    await client.query(`CREATE POLICY "Allow all on leads" ON leads FOR ALL USING (true) WITH CHECK (true)`);
    await client.query(`CREATE POLICY "Allow all on daily_metrics" ON daily_metrics FOR ALL USING (true) WITH CHECK (true)`);
    console.log('✅ RLS policies configured (public access)');

    console.log('\n🎉 Supabase database ready!\n');
    console.log('Next: npm run dev');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

setupDatabase();
