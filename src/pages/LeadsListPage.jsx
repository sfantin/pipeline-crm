import { useState, useMemo, useEffect } from 'react';
import { useLeadsStore, COLUNAS_CONFIG, NICHOS } from '../store/useLeadsStore';
import { Search, ArrowUpDown, Copy, ExternalLink, MessageCircle, Edit, MoveRight, Download, Trash2 } from 'lucide-react';
import LeadModal from '../components/LeadModal';
import toast from 'react-hot-toast';

const LeadsListPage = () => {
    const leads = useLeadsStore((state) => state.leads);
    const loading = useLeadsStore((state) => state.loading);
    const carregarDoStorage = useLeadsStore((state) => state.carregarDoStorage);
    const moveLead = useLeadsStore((state) => state.moveLead);
    const deleteLead = useLeadsStore((state) => state.deleteLead);

    // Garantir que os dados estejam carregados
    useEffect(() => {
        console.log('📋 LeadsListPage montada. Total de leads:', leads.length);
        if (leads.length === 0 && !loading) {
            console.log('⚠️ Nenhum lead encontrado, forçando recarga...');
            carregarDoStorage();
        }
    }, []);

    // Filtros e ordenação
    const [busca, setBusca] = useState('');
    const [filtroColuna, setFiltroColuna] = useState('Todos');
    const [filtroNicho, setFiltroNicho] = useState('Todos');
    const [filtroUrgencia, setFiltroUrgencia] = useState('Todos');
    const [ordenacao, setOrdenacao] = useState('ultimoContato');
    const [apenasUrgentes, setApenasUrgentes] = useState(false);

    // Modal
    const [leadSelecionado, setLeadSelecionado] = useState(null);
    const [modalAberto, setModalAberto] = useState(false);

    // Bulk actions
    const [selecionados, setSelecionados] = useState([]);

    // Leads filtrados e ordenados
    const leadsFiltrados = useMemo(() => {
        let resultado = [...leads];

        // Busca
        if (busca) {
            const b = busca.toLowerCase();
            resultado = resultado.filter(
                (lead) =>
                    lead.nomeDecissor?.toLowerCase().includes(b) ||
                    lead.nomeEmpresa?.toLowerCase().includes(b) ||
                    lead.celular?.includes(b)
            );
        }

        // Filtro por coluna
        if (filtroColuna !== 'Todos') {
            resultado = resultado.filter((lead) => lead.colunaAtual === filtroColuna);
        }

        // Filtro por nicho
        if (filtroNicho !== 'Todos') {
            resultado = resultado.filter((lead) => lead.nicho === filtroNicho);
        }

        // Filtro por urgência
        if (filtroUrgencia !== 'Todos') {
            resultado = resultado.filter((lead) => lead.statusFollowup === filtroUrgencia);
        }

        // Apenas urgentes
        if (apenasUrgentes) {
            resultado = resultado.filter((lead) => lead.statusFollowup === 'urgente');
        }

        // Ordenação
        resultado.sort((a, b) => {
            switch (ordenacao) {
                case 'ultimoContato':
                    return new Date(b.dataUltimoContato) - new Date(a.dataUltimoContato);
                case 'diasSemContato':
                    return (b.diasSemContato || 0) - (a.diasSemContato || 0);
                case 'valor':
                    return (b.valorEstimado || 0) - (a.valorEstimado || 0);
                case 'nome':
                    return (a.nomeDecissor || '').localeCompare(b.nomeDecissor || '');
                default:
                    return 0;
            }
        });

        return resultado;
    }, [leads, busca, filtroColuna, filtroNicho, filtroUrgencia, apenasUrgentes, ordenacao]);

    // Handlers
    const handleEditarLead = (lead) => {
        setLeadSelecionado(lead);
        setModalAberto(true);
    };

    const handleMoverLead = async (leadId, novaColuna) => {
        await moveLead(leadId, novaColuna);
        toast.success('Lead movido com sucesso!');
    };

    const handleWhatsApp = (celular, nome) => {
        const numero = celular.replace(/\D/g, '');
        const mensagem = encodeURIComponent(`Olá ${nome}, tudo bem?`);
        window.open(`https://wa.me/55${numero}?text=${mensagem}`, '_blank');
    };

    const handleCopiarDemo = (url) => {
        if (!url) {
            toast.error('Este lead não possui demo cadastrada');
            return;
        }
        navigator.clipboard.writeText(url);
        toast.success('Link da demo copiado!');
    };

    const handleToggleSelecionado = (leadId) => {
        setSelecionados((prev) =>
            prev.includes(leadId) ? prev.filter((id) => id !== leadId) : [...prev, leadId]
        );
    };

    const handleSelecionarTodos = () => {
        if (selecionados.length === leadsFiltrados.length) {
            setSelecionados([]);
        } else {
            setSelecionados(leadsFiltrados.map((lead) => lead.id));
        }
    };

    const handleBulkMover = async (novaColuna) => {
        for (const leadId of selecionados) {
            await moveLead(leadId, novaColuna);
        }
        toast.success(`${selecionados.length} leads movidos!`);
        setSelecionados([]);
    };

    const handleBulkExportar = () => {
        const csv = [
            ['Nome', 'Empresa', 'Celular', 'Email', 'Nicho', 'Status', 'Valor', 'Dias sem Contato', 'Último Contato'].join(','),
            ...leadsFiltrados.map((lead) =>
                [
                    lead.nomeDecissor,
                    lead.nomeEmpresa,
                    lead.celular,
                    lead.email,
                    lead.nicho,
                    lead.colunaAtual,
                    lead.valorEstimado,
                    lead.diasSemContato,
                    lead.dataUltimoContato,
                ].join(',')
            ),
        ].join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `leads-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        toast.success('CSV exportado com sucesso!');
    };

    const getBadgeColor = (status) => {
        switch (status) {
            case 'urgente':
                return 'bg-red-500/20 text-red-400 border-red-500/30';
            case 'normal':
                return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
            case 'ok':
                return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
            default:
                return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-sm text-slate-400 uppercase tracking-wide">Leads Cadastrados</h2>
                <p className="text-slate-500 text-sm mt-1">
                    {loading ? 'Carregando...' : `${leadsFiltrados.length} leads encontrados`}
                </p>
            </div>

            {/* Topbar de Controle */}
            <div className="card p-4 space-y-4">
                {/* Busca */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Buscar por nome, empresa, celular..."
                        value={busca}
                        onChange={(e) => setBusca(e.target.value)}
                        className="input-field pl-10"
                    />
                </div>

                {/* Filtros e Ordenação */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                    <select value={filtroColuna} onChange={(e) => setFiltroColuna(e.target.value)} className="input-field">
                        <option value="Todos">Todos os Status</option>
                        {COLUNAS_CONFIG.map((col) => (
                            <option key={col.id} value={col.id}>
                                {col.nome}
                            </option>
                        ))}
                    </select>

                    <select value={filtroNicho} onChange={(e) => setFiltroNicho(e.target.value)} className="input-field">
                        <option value="Todos">Todos os Nichos</option>
                        {NICHOS.map((nicho) => (
                            <option key={nicho} value={nicho}>
                                {nicho}
                            </option>
                        ))}
                    </select>

                    <select value={filtroUrgencia} onChange={(e) => setFiltroUrgencia(e.target.value)} className="input-field">
                        <option value="Todos">Todas Urgências</option>
                        <option value="ok">OK</option>
                        <option value="normal">Normal</option>
                        <option value="urgente">Urgente</option>
                    </select>

                    <select value={ordenacao} onChange={(e) => setOrdenacao(e.target.value)} className="input-field">
                        <option value="ultimoContato">Último Contato ↓</option>
                        <option value="diasSemContato">Dias sem Contato ↓</option>
                        <option value="valor">Valor ↓</option>
                        <option value="nome">Nome ↑</option>
                    </select>

                    <button
                        onClick={() => setApenasUrgentes(!apenasUrgentes)}
                        className={`btn-secondary ${apenasUrgentes ? 'bg-red-600 text-white border-red-600' : ''}`}
                    >
                        {apenasUrgentes ? '🔴 Urgentes' : 'Ver Urgentes'}
                    </button>
                </div>
            </div>

            {/* Bulk Actions */}
            {selecionados.length > 0 && (
                <div className="card p-4 bg-slate-800 border-red-600">
                    <div className="flex items-center justify-between">
                        <span className="text-slate-100 font-medium">{selecionados.length} leads selecionados</span>
                        <div className="flex gap-3">
                            <select
                                onChange={(e) => {
                                    if (e.target.value) handleBulkMover(e.target.value);
                                    e.target.value = '';
                                }}
                                className="input-field w-auto"
                            >
                                <option value="">Mover para...</option>
                                {COLUNAS_CONFIG.map((col) => (
                                    <option key={col.id} value={col.id}>
                                        {col.nome}
                                    </option>
                                ))}
                            </select>
                            <button onClick={handleBulkExportar} className="btn-secondary">
                                <Download className="w-4 h-4" />
                                Exportar CSV
                            </button>
                            <button onClick={() => setSelecionados([])} className="btn-secondary">
                                Limpar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Tabela */}
            <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-900 border-b border-slate-700">
                            <tr>
                                <th className="p-4 text-left">
                                    <input
                                        type="checkbox"
                                        checked={selecionados.length === leadsFiltrados.length && leadsFiltrados.length > 0}
                                        onChange={handleSelecionarTodos}
                                        className="w-4 h-4 text-red-600 bg-slate-900 border-slate-600 rounded"
                                    />
                                </th>
                                <th className="p-4 text-left text-slate-300 text-sm font-semibold">Nome</th>
                                <th className="p-4 text-left text-slate-300 text-sm font-semibold">Empresa</th>
                                <th className="p-4 text-left text-slate-300 text-sm font-semibold">Celular</th>
                                <th className="p-4 text-left text-slate-300 text-sm font-semibold">Nicho</th>
                                <th className="p-4 text-left text-slate-300 text-sm font-semibold">Status</th>
                                <th className="p-4 text-left text-slate-300 text-sm font-semibold">Valor</th>
                                <th className="p-4 text-left text-slate-300 text-sm font-semibold">Dias s/ Contato</th>
                                <th className="p-4 text-left text-slate-300 text-sm font-semibold">Último Contato</th>
                                <th className="p-4 text-left text-slate-300 text-sm font-semibold">Demo</th>
                                <th className="p-4 text-left text-slate-300 text-sm font-semibold">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                            {leadsFiltrados.map((lead) => (
                                <tr
                                    key={lead.id}
                                    className={`hover:bg-slate-800/50 transition-colors ${lead.statusFollowup === 'urgente' ? 'bg-red-950/20' : ''
                                        }`}
                                >
                                    <td className="p-4">
                                        <input
                                            type="checkbox"
                                            checked={selecionados.includes(lead.id)}
                                            onChange={() => handleToggleSelecionado(lead.id)}
                                            className="w-4 h-4 text-red-600 bg-slate-900 border-slate-600 rounded"
                                        />
                                    </td>
                                    <td className="p-4 text-slate-100 font-medium">{lead.nomeDecissor}</td>
                                    <td className="p-4 text-slate-300">{lead.nomeEmpresa}</td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-2">
                                            <span className="text-slate-300 font-mono text-sm">{lead.celular}</span>
                                            {lead.celular && (
                                                <button
                                                    onClick={() => handleWhatsApp(lead.celular, lead.nomeDecissor)}
                                                    className="text-emerald-500 hover:text-emerald-400"
                                                    title="WhatsApp"
                                                >
                                                    <MessageCircle className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <span className="badge bg-slate-700 text-slate-300">{lead.nicho || '-'}</span>
                                    </td>
                                    <td className="p-4">
                                        <span className="badge bg-slate-700 text-slate-300 text-xs">
                                            {COLUNAS_CONFIG.find((c) => c.id === lead.colunaAtual)?.nome || lead.colunaAtual}
                                        </span>
                                    </td>
                                    <td className="p-4 text-emerald-400 font-mono font-semibold">
                                        R$ {(lead.valorEstimado || 0).toLocaleString('pt-BR')}
                                    </td>
                                    <td className="p-4">
                                        <span className={`badge ${getBadgeColor(lead.statusFollowup)}`}>
                                            {lead.diasSemContato || 0} dias
                                        </span>
                                    </td>
                                    <td className="p-4 text-slate-400 text-sm">
                                        {lead.dataUltimoContato
                                            ? new Date(lead.dataUltimoContato).toLocaleDateString('pt-BR')
                                            : '-'}
                                    </td>
                                    <td className="p-4">
                                        {lead.linkedDemo ? (
                                            <div className="flex gap-1">
                                                <button
                                                    onClick={() => window.open(lead.linkedDemo, '_blank')}
                                                    className="text-blue-400 hover:text-blue-300"
                                                    title="Abrir demo"
                                                >
                                                    <ExternalLink className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleCopiarDemo(lead.linkedDemo)}
                                                    className="text-slate-400 hover:text-slate-300"
                                                    title="Copiar link"
                                                >
                                                    <Copy className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ) : (
                                            <span className="text-slate-600 text-sm">-</span>
                                        )}
                                    </td>
                                    <td className="p-4">
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleEditarLead(lead)}
                                                className="text-slate-400 hover:text-slate-100"
                                                title="Editar"
                                            >
                                                <Edit className="w-4 h-4" />
                                            </button>
                                            <select
                                                onChange={(e) => {
                                                    if (e.target.value) handleMoverLead(lead.id, e.target.value);
                                                    e.target.value = '';
                                                }}
                                                className="bg-slate-800 text-slate-300 border border-slate-600 rounded px-2 py-1 text-xs"
                                                title="Mover para"
                                            >
                                                <option value="">Mover</option>
                                                {COLUNAS_CONFIG.map((col) => (
                                                    <option key={col.id} value={col.id}>
                                                        {col.nome}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {leadsFiltrados.length === 0 && (
                        <div className="p-12 text-center text-slate-500">
                            <p className="text-lg">Nenhum lead encontrado</p>
                            <p className="text-sm mt-2">Tente ajustar os filtros ou adicionar novos leads</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal de Edição */}
            {modalAberto && leadSelecionado && (
                <LeadModal lead={leadSelecionado} onClose={() => setModalAberto(false)} />
            )}
        </div>
    );
};

export default LeadsListPage;
