import { useState } from 'react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { useLeadsStore, COLUNAS_CONFIG } from '../store/useLeadsStore';
import LeadCard from './LeadCard';
import LeadModal from './LeadModal';
import { Zap, Search, X } from 'lucide-react';

const ItemTypes = {
    LEAD: 'lead',
};

const DraggableLeadCard = ({ lead, onEdit }) => {
    const moveLead = useLeadsStore((state) => state.moveLead);

    const [{ isDragging }, drag] = useDrag(() => ({
        type: ItemTypes.LEAD,
        item: { id: lead.id, colunaAtual: lead.colunaAtual },
        collect: (monitor) => ({
            isDragging: monitor.isDragging(),
        }),
    }));

    return (
        <div
            ref={drag}
            style={{ opacity: isDragging ? 0.5 : 1 }}
            className="cursor-move"
        >
            <LeadCard lead={lead} onClick={() => onEdit(lead)} />
        </div>
    );
};

const KanbanColumnInner = ({ coluna, leads, onEditLead }) => {
    const moveLead = useLeadsStore((state) => state.moveLead);

    const [{ isOver }, drop] = useDrop(() => ({
        accept: ItemTypes.LEAD,
        drop: (item) => {
            if (item.colunaAtual !== coluna.id) {
                moveLead(item.id, coluna.id);
            }
        },
        collect: (monitor) => ({
            isOver: monitor.isOver(),
        }),
    }));

    return (
        <div
            ref={drop}
            className={`min-h-[600px] rounded-b-xl transition-colors duration-200 ${isOver ? 'bg-blue-50 border border-blue-200 border-dashed rounded-xl' : ''}`}
        >
            <div className="space-y-2">
                {leads.length === 0 ? (
                    <div className="text-center py-10 text-slate-300">
                        <Zap className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    </div>
                ) : (
                    leads.map((lead) => (
                        <DraggableLeadCard key={lead.id} lead={lead} onEdit={onEditLead} />
                    ))
                )}
            </div>
        </div>
    );
};

const KanbanBoard = () => {
    const [leadSelecionado, setLeadSelecionado] = useState(null);
    const [modalAberto, setModalAberto] = useState(false);

    const getLeadsByColuna = useLeadsStore((state) => state.getLeadsByColuna);
    const actionMode = useLeadsStore((state) => state.actionMode);
    const toggleActionMode = useLeadsStore((state) => state.toggleActionMode);
    const filtros = useLeadsStore((state) => state.filtros);
    const setFiltros = useLeadsStore((state) => state.setFiltros);
    const limparFiltros = useLeadsStore((state) => state.limparFiltros);

    const handleEditLead = (lead) => {
        setLeadSelecionado(lead);
        setModalAberto(true);
    };

    const handleCloseModal = () => {
        setModalAberto(false);
        setLeadSelecionado(null);
    };

    const temFiltrosAtivos = () => {
        return filtros.busca || filtros.nicho !== 'Todos' || filtros.status !== 'Todos' || filtros.urgencia !== 'Todas';
    };

    const formatarMoeda = (valor) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
            minimumFractionDigits: 0,
        }).format(valor);
    };

    return (
        <DndProvider backend={HTML5Backend}>
            {/* Pipeline Header */}
            <div className="bg-white p-4 rounded-xl mb-6 border border-slate-200 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center border border-blue-100">
                            <Zap className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                            <h2 className="text-sm font-heading font-semibold text-slate-900 tracking-tight">Pipeline de Vendas</h2>
                            <p className="text-[11px] text-slate-400 font-medium">Gestão de Oportunidades</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={toggleActionMode}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                                actionMode
                                ? 'bg-blue-600 text-white shadow-[0_0_12px_rgba(37,99,235,0.3)]'
                                : 'bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-700 hover:bg-slate-200'
                            }`}
                        >
                            <Zap className={`w-3.5 h-3.5 ${actionMode ? 'fill-white' : ''}`} />
                            {actionMode ? 'ACTION MODE ATIVO' : 'ACTION MODE'}
                        </button>
                    </div>
                </div>

                {/* Search & Filter bar */}
                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
                    <div className="flex-1 min-w-[200px] relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Buscar leads..."
                            value={filtros.busca}
                            onChange={(e) => setFiltros({ busca: e.target.value })}
                            className="input-field pl-9"
                        />
                    </div>

                    <select
                        value={filtros.nicho}
                        onChange={(e) => setFiltros({ nicho: e.target.value })}
                        className="input-field w-auto min-w-[120px]"
                    >
                        <option value="Todos">Todos os Nichos</option>
                        {['Dentista', 'Advogado', 'Esteticista', 'Contador', 'Médico', 'Outro'].map(n => <option key={n} value={n}>{n}</option>)}
                    </select>

                    <select
                        value={filtros.urgencia}
                        onChange={(e) => setFiltros({ urgencia: e.target.value })}
                        className="input-field w-auto min-w-[120px]"
                    >
                        <option value="Todas">Status FUP</option>
                        <option value="ok">Em dia</option>
                        <option value="normal">Atenção</option>
                        <option value="urgente">Crítico</option>
                    </select>

                    {temFiltrosAtivos() && (
                        <button onClick={limparFiltros} className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
                            <X className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>

            {/* Kanban Board Grid */}
            <div className="kanban-grid">
                {COLUNAS_CONFIG.map((coluna) => {
                    const leads = getLeadsByColuna(coluna.id);
                    const totalValor = leads.reduce((sum, l) => sum + (l.valorEstimado || 0), 0);
                    return (
                        <div key={coluna.id} className="kanban-column animate-entrance">
                            <div className="column-header flex items-center justify-between px-1">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: coluna.cor }} />
                                    <span className="text-[11px] font-heading font-semibold text-slate-700 uppercase tracking-wide">{coluna.nome}</span>
                                    <span className="text-[11px] text-slate-400 data-mono bg-slate-100 px-1.5 py-0.5 rounded">
                                        {leads.length}
                                    </span>
                                </div>
                                {totalValor > 0 && (
                                    <span className="text-[10px] text-emerald-600 data-mono font-medium">
                                        {formatarMoeda(totalValor)}
                                    </span>
                                )}
                            </div>

                            <KanbanColumnInner
                                coluna={coluna}
                                leads={leads}
                                onEditLead={handleEditLead}
                            />
                        </div>
                    );
                })}
            </div>

            {modalAberto && (
                <LeadModal
                    lead={leadSelecionado}
                    onClose={handleCloseModal}
                />
            )}
        </DndProvider>
    );
};

export default KanbanBoard;
