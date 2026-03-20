import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Carregar .env da raiz
dotenv.config({ path: path.join(__dirname, '../.env') });

const config = {
  host: process.env.VITE_MYSQL_HOST || '127.0.0.1',
  user: process.env.VITE_MYSQL_USER || 'root',
  password: process.env.VITE_MYSQL_PASSWORD || '',
  port: parseInt(process.env.VITE_MYSQL_PORT) || 3306,
};

const databaseName = process.env.VITE_MYSQL_DATABASE || 'pipeline_crm';

async function setupDatabase() {
  console.log('🔧 Setting up MySQL for Pipeline CRM...\n');
  console.log('Configuração:', { ...config, database: databaseName });

  let connection;
  try {
    // Conectar sem banco específico
    connection = await mysql.createConnection(config);
    console.log('✅ Conectado ao MySQL');

    // Criar banco de dados
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${databaseName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log(`✅ Banco de dados "${databaseName}" criado/verificado`);

    // Usar o banco
    await connection.query(`USE \`${databaseName}\``);

    // Criar tabela leads
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS leads (
        id VARCHAR(255) PRIMARY KEY,
        nomeDecissor VARCHAR(255) NOT NULL,
        nomeEmpresa VARCHAR(255) NOT NULL,
        telefone VARCHAR(50),
        email VARCHAR(255),
        instagram VARCHAR(255),
        linkedin VARCHAR(255),
        site VARCHAR(255),
        nicho VARCHAR(100),
        colunaAtual VARCHAR(100) DEFAULT 'DEMO_PRODUCAO',
        valorEstimado DECIMAL(15, 2) DEFAULT 0,
        dataPrimeiroContato DATETIME DEFAULT CURRENT_TIMESTAMP,
        dataUltimoContato DATETIME DEFAULT CURRENT_TIMESTAMP,
        next_action_date DATETIME,
        observacoes TEXT,
        motivoPerda VARCHAR(255),
        posicaoKanban INT DEFAULT 0,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_coluna (colunaAtual),
        INDEX idx_nicho (nicho),
        INDEX idx_data (dataUltimoContato),
        INDEX idx_next_action (next_action_date)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ Tabela "leads" criada/verificada');

    // Criar tabela daily_metrics
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS daily_metrics (
        date DATE PRIMARY KEY,
        count INT DEFAULT 0,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_date (date)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ Tabela "daily_metrics" criada/verificada');

    console.log('\n🎉 Banco de dados configurado com sucesso!');
    console.log('\nPróximos passos:');
    console.log('1. Atualize o arquivo .env com as credenciais MySQL');
    console.log('2. Execute npm run dev para iniciar o CRM');

  } catch (error) {
    console.error('\n❌ Erro:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Verifique se o Laragon/MySQL está rodando na porta 3306');
    }
    process.exit(1);
  } finally {
    if (connection) await connection.end();
  }
}

setupDatabase();
