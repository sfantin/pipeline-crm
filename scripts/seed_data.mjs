import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const connectionString = `postgresql://${process.env.SUPABASE_DB_USER}:${process.env.SUPABASE_DB_PASSWORD}@${process.env.SUPABASE_DB_HOST}:${process.env.SUPABASE_DB_PORT}/${process.env.SUPABASE_DB_NAME}`;

const now = new Date();
const daysAgo = (d) => new Date(now - d * 86400000).toISOString();
const hoursFrom = (h) => new Date(now.getTime() + h * 3600000).toISOString();
const hoursAgo = (h) => new Date(now.getTime() - h * 3600000).toISOString();

const leads = [
  // DEMO_PRODUCAO — em produção de demo
  {
    id: randomUUID(),
    nomeDecissor: 'Dr. Rafael Oliveira',
    nomeEmpresa: 'Clínica Oliveira Odontologia',
    telefone: '(11) 99841-2230',
    email: 'rafael@oliveiraodonro.com.br',
    instagram: '@drarafelodonto',
    linkedin: null,
    site: 'clinicaoliveira.com.br',
    nicho: 'Dentista',
    colunaAtual: 'DEMO_PRODUCAO',
    valorEstimado: 2800,
    dataPrimeiroContato: daysAgo(2),
    dataUltimoContato: daysAgo(1),
    next_action_date: hoursFrom(4),
    observacoes: 'Muito interessado em automação de agendamentos. Tem 2 consultórios.',
    motivoPerda: null,
    posicaoKanban: 0,
    createdAt: daysAgo(2),
    updatedAt: daysAgo(1),
  },
  {
    id: randomUUID(),
    nomeDecissor: 'Dra. Camila Ferreira',
    nomeEmpresa: 'Studio Camila Estética',
    telefone: '(31) 98712-4455',
    email: 'camila@studiocamila.com.br',
    instagram: '@studiocamilaestetica',
    linkedin: null,
    site: null,
    nicho: 'Esteticista',
    colunaAtual: 'DEMO_PRODUCAO',
    valorEstimado: 1800,
    dataPrimeiroContato: daysAgo(1),
    dataUltimoContato: daysAgo(1),
    next_action_date: hoursFrom(26),
    observacoes: 'Indicação da Dra. Márcia. Quer site + chatbot IA para captar clientes.',
    motivoPerda: null,
    posicaoKanban: 1,
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
  },
  {
    id: randomUUID(),
    nomeDecissor: 'Adv. Bruno Mendes',
    nomeEmpresa: 'Mendes & Associados Advocacia',
    telefone: '(21) 97634-8820',
    email: 'bruno@mendesadvocacia.adv.br',
    instagram: '@brunomendesadv',
    linkedin: 'linkedin.com/in/brunomendesadv',
    site: 'mendesadvocacia.adv.br',
    nicho: 'Advogado',
    colunaAtual: 'DEMO_PRODUCAO',
    valorEstimado: 3200,
    dataPrimeiroContato: daysAgo(3),
    dataUltimoContato: daysAgo(2),
    next_action_date: hoursAgo(5),
    observacoes: 'Escritório familiar com 4 advogados. Quer presença digital e captura de leads.',
    motivoPerda: null,
    posicaoKanban: 2,
    createdAt: daysAgo(3),
    updatedAt: daysAgo(2),
  },

  // DEMO_ENVIADA — demo enviada, aguardando resposta
  {
    id: randomUUID(),
    nomeDecissor: 'Dr. Thiago Costa',
    nomeEmpresa: 'Dr. Thiago Costa — Ortopedia',
    telefone: '(41) 99523-7701',
    email: 'thiago@drthi agocosta.com.br',
    instagram: '@drthiagocosta',
    linkedin: null,
    site: null,
    nicho: 'Médico',
    colunaAtual: 'DEMO_ENVIADA',
    valorEstimado: 2500,
    dataPrimeiroContato: daysAgo(5),
    dataUltimoContato: daysAgo(1),
    next_action_date: hoursFrom(2),
    observacoes: 'Enviado demo dia 18/03. Respondeu que vai analisar com a secretária.',
    motivoPerda: null,
    posicaoKanban: 0,
    createdAt: daysAgo(5),
    updatedAt: daysAgo(1),
  },
  {
    id: randomUUID(),
    nomeDecissor: 'Contadora Patrícia Souza',
    nomeEmpresa: 'PS Contabilidade & Gestão',
    telefone: '(51) 98234-6610',
    email: 'patricia@pscontabilidade.com.br',
    instagram: '@pscontabilidade',
    linkedin: 'linkedin.com/in/patriciasouzacont',
    site: 'pscontabilidade.com.br',
    nicho: 'Contador',
    colunaAtual: 'DEMO_ENVIADA',
    valorEstimado: 2200,
    dataPrimeiroContato: daysAgo(6),
    dataUltimoContato: daysAgo(3),
    next_action_date: hoursAgo(12),
    observacoes: 'Demo enviada segunda-feira. Abriu o link mas não respondeu ainda. Fazer follow-up hoje.',
    motivoPerda: null,
    posicaoKanban: 1,
    createdAt: daysAgo(6),
    updatedAt: daysAgo(3),
  },
  {
    id: randomUUID(),
    nomeDecissor: 'Dra. Juliana Alves',
    nomeEmpresa: 'Clínica Alves Dermatologia',
    telefone: '(11) 96701-3398',
    email: 'juliana@clinicaalvesderm.com.br',
    instagram: '@drajulianaalves',
    linkedin: null,
    site: 'clinicaalvesderm.com.br',
    nicho: 'Médico',
    colunaAtual: 'DEMO_ENVIADA',
    valorEstimado: 3100,
    dataPrimeiroContato: daysAgo(4),
    dataUltimoContato: daysAgo(2),
    next_action_date: hoursFrom(48),
    observacoes: 'Super engajada no Instagram. Viu 2 reels antes de entrar em contato. Demo bem aceita.',
    motivoPerda: null,
    posicaoKanban: 2,
    createdAt: daysAgo(4),
    updatedAt: daysAgo(2),
  },

  // REUNIAO_AGENDADA — reunião marcada
  {
    id: randomUUID(),
    nomeDecissor: 'Dr. Leonardo Pires',
    nomeEmpresa: 'Pires Odontologia Avançada',
    telefone: '(11) 99102-5540',
    email: 'leo@piresodonro.com.br',
    instagram: '@drleoodonro',
    linkedin: null,
    site: null,
    nicho: 'Dentista',
    colunaAtual: 'REUNIAO_AGENDADA',
    valorEstimado: 3600,
    dataPrimeiroContato: daysAgo(7),
    dataUltimoContato: daysAgo(1),
    next_action_date: hoursFrom(18),
    observacoes: 'Reunião AMANHÃ às 10h via Google Meet. Quer site + SEO + chatbot. Tem 3 clínicas.',
    motivoPerda: null,
    posicaoKanban: 0,
    createdAt: daysAgo(7),
    updatedAt: daysAgo(1),
  },
  {
    id: randomUUID(),
    nomeDecissor: 'Adv. Fernanda Lima',
    nomeEmpresa: 'Fernanda Lima Direito Trabalhista',
    telefone: '(85) 98800-1123',
    email: 'fernanda@flimadireirotrabalhista.com.br',
    instagram: '@fernandalima.adv',
    linkedin: 'linkedin.com/in/fernanda-lima-adv',
    site: null,
    nicho: 'Advogado',
    colunaAtual: 'REUNIAO_AGENDADA',
    valorEstimado: 2900,
    dataPrimeiroContato: daysAgo(8),
    dataUltimoContato: daysAgo(2),
    next_action_date: hoursFrom(50),
    observacoes: 'Reunião quinta-feira 14h. Ela quer ver exemplos de sites de advogados que fizemos.',
    motivoPerda: null,
    posicaoKanban: 1,
    createdAt: daysAgo(8),
    updatedAt: daysAgo(2),
  },

  // NEGOCIACAO — em negociação
  {
    id: randomUUID(),
    nomeDecissor: 'Dr. Anderson Rocha',
    nomeEmpresa: 'Clínica Rocha Implantes',
    telefone: '(62) 99344-8871',
    email: 'anderson@clinicaochaimplantes.com.br',
    instagram: '@drandersonrocha',
    linkedin: null,
    site: 'clinicaochaimplantes.com.br',
    nicho: 'Dentista',
    colunaAtual: 'NEGOCIACAO',
    valorEstimado: 4800,
    dataPrimeiroContato: daysAgo(14),
    dataUltimoContato: daysAgo(1),
    next_action_date: hoursFrom(6),
    observacoes: 'Proposta enviada R$4.800 (site + Google Ads + chatbot). Está pesquisando concorrentes. Sócio precisa aprovar.',
    motivoPerda: null,
    posicaoKanban: 0,
    createdAt: daysAgo(14),
    updatedAt: daysAgo(1),
  },
  {
    id: randomUUID(),
    nomeDecissor: 'Dra. Mariana Campos',
    nomeEmpresa: 'Estética Mariana Campos',
    telefone: '(11) 97090-4432',
    email: 'mariana@esteticamariana.com.br',
    instagram: '@marianacampos.estetica',
    linkedin: null,
    site: null,
    nicho: 'Esteticista',
    colunaAtual: 'NEGOCIACAO',
    valorEstimado: 2100,
    dataPrimeiroContato: daysAgo(10),
    dataUltimoContato: daysAgo(2),
    next_action_date: hoursAgo(3),
    observacoes: 'Pediu desconto de 20%. Contra-oferta: parcelamento em 3x sem juros. Aguardando resposta.',
    motivoPerda: null,
    posicaoKanban: 1,
    createdAt: daysAgo(10),
    updatedAt: daysAgo(2),
  },

  // FECHADO — ganhos
  {
    id: randomUUID(),
    nomeDecissor: 'Adv. Roberto Nascimento',
    nomeEmpresa: 'Nascimento Advocacia Criminal',
    telefone: '(71) 98561-0047',
    email: 'roberto@nascimentoadv.com.br',
    instagram: '@robertonascimentoadv',
    linkedin: 'linkedin.com/in/roberto-nascimento-adv',
    site: null,
    nicho: 'Advogado',
    colunaAtual: 'FECHADO',
    valorEstimado: 3400,
    dataPrimeiroContato: daysAgo(20),
    dataUltimoContato: daysAgo(5),
    next_action_date: daysAgo(5),
    observacoes: 'FECHADO! Contrato assinado dia 15/03. Site + SEO + 3 meses Google Ads. Onboarding semana que vem.',
    motivoPerda: null,
    posicaoKanban: 0,
    createdAt: daysAgo(20),
    updatedAt: daysAgo(5),
  },
  {
    id: randomUUID(),
    nomeDecissor: 'Dra. Isabela Torres',
    nomeEmpresa: 'Torres Clínica de Estética Avançada',
    telefone: '(48) 99201-7763',
    email: 'isabela@torresclinica.com.br',
    instagram: '@isabelatorres.estetica',
    linkedin: null,
    site: 'torresclinica.com.br',
    nicho: 'Esteticista',
    colunaAtual: 'FECHADO',
    valorEstimado: 2600,
    dataPrimeiroContato: daysAgo(18),
    dataUltimoContato: daysAgo(8),
    next_action_date: daysAgo(8),
    observacoes: 'FECHADO R$2.600 — site com portfólio + chatbot IA. Site vai no ar semana que vem.',
    motivoPerda: null,
    posicaoKanban: 1,
    createdAt: daysAgo(18),
    updatedAt: daysAgo(8),
  },

  // PERDIDO — perdidos
  {
    id: randomUUID(),
    nomeDecissor: 'Dr. Gustavo Pereira',
    nomeEmpresa: 'Pereira & Silva Contabilidade',
    telefone: '(27) 98130-9920',
    email: 'gustavo@peirasilva.com.br',
    instagram: null,
    linkedin: 'linkedin.com/in/gustavo-pereira-cont',
    site: null,
    nicho: 'Contador',
    colunaAtual: 'PERDIDO',
    valorEstimado: 1900,
    dataPrimeiroContato: daysAgo(25),
    dataUltimoContato: daysAgo(12),
    next_action_date: daysAgo(12),
    observacoes: 'Escolheu agência local. Preço menor. Possível retomar em 6 meses.',
    motivoPerda: 'Concorrente',
    posicaoKanban: 0,
    createdAt: daysAgo(25),
    updatedAt: daysAgo(12),
  },
  {
    id: randomUUID(),
    nomeDecissor: 'Dr. Felipe Barbosa',
    nomeEmpresa: 'Clínica Barbosa Pediatria',
    telefone: '(11) 95522-6614',
    email: 'felipe@clinicabarbosa.com.br',
    instagram: '@drfelipebarbosa',
    linkedin: null,
    site: null,
    nicho: 'Médico',
    colunaAtual: 'PERDIDO',
    valorEstimado: 2200,
    dataPrimeiroContato: daysAgo(30),
    dataUltimoContato: daysAgo(15),
    next_action_date: daysAgo(15),
    observacoes: 'Disse que vai fazer com sobrinho que "mexe com computador". Sem orçamento agora.',
    motivoPerda: 'Sem orçamento',
    posicaoKanban: 1,
    createdAt: daysAgo(30),
    updatedAt: daysAgo(15),
  },
];

// Métricas diárias (últimas 2 semanas de dias úteis)
const metricas = [
  { date: '2026-03-20', count: 2 }, // hoje
  { date: '2026-03-19', count: 3 },
  { date: '2026-03-18', count: 1 },
  { date: '2026-03-17', count: 4 },
  { date: '2026-03-16', count: 2 },
  { date: '2026-03-13', count: 3 },
  { date: '2026-03-12', count: 2 },
  { date: '2026-03-11', count: 5 },
  { date: '2026-03-10', count: 3 },
  { date: '2026-03-09', count: 1 },
  { date: '2026-03-06', count: 4 },
  { date: '2026-03-05', count: 2 },
  { date: '2026-03-04', count: 3 },
  { date: '2026-03-03', count: 2 },
];

async function seed() {
  console.log('🌱 Populando banco Supabase com dados realistas...\n');
  const client = new pg.Client({ connectionString, ssl: { rejectUnauthorized: false } });

  try {
    await client.connect();
    console.log('✅ Conectado ao Supabase\n');

    // Limpar dados existentes
    await client.query('DELETE FROM daily_metrics');
    await client.query('DELETE FROM leads');
    console.log('🗑️  Dados anteriores removidos\n');

    // Inserir leads
    for (const lead of leads) {
      await client.query(
        `INSERT INTO leads (id, "nomeDecissor", "nomeEmpresa", telefone, email, instagram, linkedin, site, nicho, "colunaAtual", "valorEstimado", "dataPrimeiroContato", "dataUltimoContato", next_action_date, observacoes, "motivoPerda", "posicaoKanban", "createdAt", "updatedAt")
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)`,
        [
          lead.id, lead.nomeDecissor, lead.nomeEmpresa, lead.telefone, lead.email,
          lead.instagram, lead.linkedin, lead.site, lead.nicho, lead.colunaAtual,
          lead.valorEstimado, lead.dataPrimeiroContato, lead.dataUltimoContato,
          lead.next_action_date, lead.observacoes, lead.motivoPerda,
          lead.posicaoKanban, lead.createdAt, lead.updatedAt,
        ]
      );
      console.log(`  ✅ ${lead.colunaAtual.padEnd(20)} → ${lead.nomeDecissor} (${lead.nomeEmpresa})`);
    }

    // Inserir métricas
    console.log('\n📊 Inserindo métricas diárias...');
    for (const m of metricas) {
      await client.query(
        `INSERT INTO daily_metrics (date, count, updated_at) VALUES ($1, $2, NOW())`,
        [m.date, m.count]
      );
    }

    console.log(`\n🎉 Seed concluído!`);
    console.log(`   ${leads.length} leads inseridos`);
    console.log(`   ${metricas.length} dias de métricas`);
    console.log(`\nAcesse http://localhost:5174 para ver o resultado.`);

  } catch (err) {
    console.error('❌ Erro:', err.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

seed();
