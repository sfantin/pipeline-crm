import { TrendingUp, Target, Calendar, DollarSign, Send, AlertCircle } from 'lucide-react';
import { useLeadsStore, COLUNAS } from '../store/useLeadsStore';

const MetricCard = ({ icon: Icon, titulo, valor, subtitulo, cor = 'text-slate-700' }) => {
    return (
        <div className="glass-card p-6 animate-entrance flex flex-col justify-between h-full group">
            <div className="flex items-start justify-between mb-4">
                <div className={`p-2.5 rounded-xl ${
                    cor === 'text-emerald-600' ? 'bg-emerald-50 border border-emerald-100' :
                    cor === 'text-blue-600' ? 'bg-blue-50 border border-blue-100' :
                    cor === 'text-amber-600' ? 'bg-amber-50 border border-amber-100' :
                    cor === 'text-purple-600' ? 'bg-purple-50 border border-purple-100' :
                    'bg-slate-50 border border-slate-200'
                } group-hover:brightness-95 transition-all`}>
                    <Icon className={`w-5 h-5 ${cor}`} />
                </div>
            </div>
            <div>
                <p className="text-slate-400 text-[11px] font-semibold uppercase tracking-widest mb-1.5">{titulo}</p>
                <p className="text-2xl font-heading font-bold text-slate-900 tracking-tight data-mono mb-1">{valor}</p>
                {subtitulo && <p className="text-slate-400 text-xs font-medium">{subtitulo}</p>}
            </div>
        </div>
    );
};

const Dashboard = () => {
    const leads = useLeadsStore((state) => state.leads);
    const getPipelineValue = useLeadsStore((state) => state.getPipelineValue);
    const getUrgentLeads = useLeadsStore((state) => state.getUrgentLeads);
    const getTaxaConversao = useLeadsStore((state) => state.getTaxaConversao);
    const getValorFechado = useLeadsStore((state) => state.getValorFechado);

    const valorPipeline = getPipelineValue();
    const leadsUrgentes = getUrgentLeads();
    const taxaConversao = getTaxaConversao();
    const valorFechado = getValorFechado();

    const demosEnviadas = leads.filter((l) => l.colunaAtual === COLUNAS.DEMO_ENVIADA).length;
    const reunioesAgendadas = leads.filter((l) => l.colunaAtual === COLUNAS.REUNIAO_AGENDADA).length;
    const fechados = leads.filter((l) => l.colunaAtual === COLUNAS.FECHADO).length;
    const totalOportunidades = leads.filter(
        (l) => ![COLUNAS.FECHADO, COLUNAS.PERDIDO].includes(l.colunaAtual)
    ).length;

    const formatarMoeda = (valor) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
            minimumFractionDigits: 0,
        }).format(valor);
    };

    return (
        <div className="mb-8">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-heading font-bold text-slate-900 mb-1">Pipeline CRM</h1>
                <p className="text-slate-400 text-sm">Visão geral do pipeline de vendas</p>
            </div>

            {/* Alerta de Urgentes */}
            {leadsUrgentes.length > 0 && (
                <div className="glass-card p-4 mb-6 border-red-200 bg-red-50 animate-entrance">
                    <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-red-100 border border-red-200 mt-0.5">
                            <AlertCircle className="w-4 h-4 text-red-600" />
                        </div>
                        <div>
                            <h3 className="text-red-700 font-semibold text-sm tracking-tight mb-1">
                                FOLLOW-UPS URGENTES ({leadsUrgentes.length})
                            </h3>
                            <p className="text-red-500 text-xs mb-3">
                                Leads com mais de 3 dias sem contato:
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {leadsUrgentes.map((lead) => (
                                    <span
                                        key={lead.id}
                                        className="text-[11px] font-semibold text-red-700 bg-red-100 border border-red-200 px-2 py-1 rounded-md"
                                    >
                                        {lead.nomeDecissor} ({lead.diasSemContato} dias)
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Grid de Métricas */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <MetricCard
                    icon={DollarSign}
                    titulo="Valor em Pipeline"
                    valor={formatarMoeda(valorPipeline)}
                    subtitulo={`${totalOportunidades} oportunidades ativas`}
                    cor="text-emerald-600"
                />

                <MetricCard
                    icon={TrendingUp}
                    titulo="Taxa de Conversão"
                    valor={`${taxaConversao}%`}
                    subtitulo={`${fechados} fechados de ${demosEnviadas} demos`}
                    cor="text-blue-600"
                />

                <MetricCard
                    icon={Send}
                    titulo="Demos Enviadas"
                    valor={demosEnviadas}
                    subtitulo="Aguardando resposta"
                    cor="text-amber-600"
                />

                <MetricCard
                    icon={Calendar}
                    titulo="Reuniões Agendadas"
                    valor={reunioesAgendadas}
                    subtitulo="Próximas calls"
                    cor="text-purple-600"
                />
            </div>

            {/* Metas */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Meta Global */}
                <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-blue-50 border border-blue-100">
                                <Target className="w-4 h-4 text-blue-600" />
                            </div>
                            <h3 className="text-sm font-heading font-semibold text-slate-900 tracking-tight">Meta Q1 2026</h3>
                        </div>
                    </div>
                    <div className="space-y-4">
                        <div>
                            <div className="flex justify-between text-xs mb-1.5">
                                <span className="text-slate-400 font-medium">Objetivo</span>
                                <span className="text-slate-700 font-bold data-mono">R$ 100.000</span>
                            </div>
                            <div className="flex justify-between text-xs mb-3">
                                <span className="text-slate-400 font-medium">Atingido</span>
                                <span className="text-emerald-600 font-bold data-mono">{formatarMoeda(valorFechado)}</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                                <div
                                    className="bg-blue-500 h-full rounded-full transition-all duration-500"
                                    style={{ width: `${Math.min((valorFechado / 100000) * 100, 100)}%` }}
                                />
                            </div>
                            <p className="text-slate-400 text-[11px] font-medium mt-3 text-right">
                                {Math.round((valorFechado / 100000) * 100)}% concluído
                            </p>
                        </div>
                    </div>
                </div>

                {/* Últimos 7 Dias */}
                <div className="glass-card p-6">
                    <div className="flex items-center mb-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-purple-50 border border-purple-100">
                                <Calendar className="w-4 h-4 text-purple-600" />
                            </div>
                            <h3 className="text-sm font-heading font-semibold text-slate-900 tracking-tight">Últimos 7 Dias</h3>
                        </div>
                    </div>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                            <span className="text-slate-400 text-xs font-medium">Negócios Fechados</span>
                            <span className="text-emerald-600 font-bold data-mono">{formatarMoeda(valorFechado)}</span>
                        </div>
                        <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                            <span className="text-slate-400 text-xs font-medium">Demos Enviadas</span>
                            <span className="text-slate-700 font-bold data-mono">{demosEnviadas}</span>
                        </div>
                        <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                            <span className="text-slate-400 text-xs font-medium">Calls Agendadas</span>
                            <span className="text-slate-700 font-bold data-mono">{reunioesAgendadas}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-slate-400 text-xs font-medium flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
                                Em Atraso
                            </span>
                            <span className="text-red-600 font-bold data-mono">{leadsUrgentes.length}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
