import { useState } from 'react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { useLeadsStore, COLUNAS_CONFIG } from '../store/useLeadsStore';
import LeadCard from './LeadCard';
import LeadModal from './LeadModal';
import { Zap, Search, X, Filter } from 'lucide-react';

const ItemTypes = {
    LEAD: 'lead',
};

// Card com drag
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

// Coluna com drop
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
            className={`min-h-[600px] rounded-b-xl transition-colors duration-200 ${isOver ? 'bg-red-500/5' : ''}`}
        >
            <div className="space-y-2">
                {leads.length === 0 ? (
                    <div className="text-center py-10 opacity-20 filter grayscale">
                        <Zap className="w-8 h-8 mx-auto mb-2" />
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

    // Hooks do Store
    const getLeadsByColuna = useLeadsStore((state) => state.getLeadsByColuna);
    const actionMode = useLeadsStore((state) => state.actionMode);
    const toggleActionMode = useLeadsStore((state) => state.toggleActionMode);
    const filtros = useLeadsStore((state) => state.filtros);
    const setFiltros = useLeadsStore((state) => state.setFiltros);
    const limparFiltros = useLeadsStore((state) => state.limparFiltros);
    const NICHOS = useLeadsStore((state) => state.NICHOS);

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

    return (
        <DndProvider backend={HTML5Backend}>
            {/* Unified Pipeline Header */}
            <div className="glass p-3 rounded-xl mb-6 flex flex-col gap-4 border-white/[0.05] shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center border border-white/10">
                            <Zap className="w-4 h-4 text-white" />
                        </div>
                        <div>
                            <h2 className="text-sm font-semibold text-slate-100 tracking-tight">Pipeline de Vendas</h2>
                            <p className="text-[10px] text-slate-500 font-medium tracking-widest uppercase">Gestão de Oportunidades</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={toggleActionMode}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                                actionMode 
                                ? 'bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.3)]' 
                                : 'bg-transparent border border-white/10 text-slate-400 hover:text-white hover:bg-white/5'
                            }`}
                        >
                            <Zap className={`w-3.5 h-3.5 ${actionMode ? 'fill-black' : ''}`} />
                            {actionMode ? 'ACTION MODE ATIVO' : 'ACTION MODE'}
                        </button>
                    </div>
                </div>

                {/* Integrated Search & Filter bar */}
                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/5">
                    <div className="flex-1 min-w-[200px] relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                        <input
                            type="text"
                            placeholder="Buscar leads..."
                            value={filtros.busca}
                            onChange={(e) => setFiltros({ busca: e.target.value })}
                            className="input-field pl-9 bg-white/5 border-transparent focus:bg-white/10"
                        />
                    </div>
                    
                    <select
                        value={filtros.nicho}
                        onChange={(e) => setFiltros({ nicho: e.target.value })}
                        className="input-field w-auto min-w-[120px] bg-white/5 border-transparent text-slate-400"
                    >
                        <option value="Todos">Todos os Nichos</option>
                        {['Dentista', 'Advogado', 'Esteticista', 'Contador', 'Médico', 'Outro'].map(n => <option key={n} value={n}>{n}</option>)}
                    </select>

                    <select
                        value={filtros.urgencia}
                        onChange={(e) => setFiltros({ urgencia: e.target.value })}
                        className="input-field w-auto min-w-[120px] bg-white/5 border-transparent text-slate-400"
                    >
                        <option value="Todas">Status FUP</option>
                        <option value="ok">✅ Em dia</option>
                        <option value="normal">⚠️ Atenção</option>
                        <option value="urgente">🔴 Crítico</option>
                    </select>

                    {temFiltrosAtivos() && (
                        <button onClick={limparFiltros} className="p-2 text-slate-500 hover:text-white transition-colors">
                            <X className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>

            {/* Kanban Board Grid */}
            <div className="kanban-grid">
                {COLUNAS_CONFIG.map((coluna) => {
                    const leads = getLeadsByColuna(coluna.id);
                    return (
                        <div key={coluna.id} className="kanban-column animate-entrance">
                            {/* Column Header - Utilitarian */}
                            <div className="column-header flex items-center justify-between px-1">
                                <div className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full opacity-70" style={{ backgroundColor: coluna.cor }} />
                                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">{coluna.nome}</span>
                                </div>
                                <span className="text-[10px] text-slate-500 data-mono bg-white/5 px-2 py-0.5 rounded-md">
                                    {leads.length}
                                </span>
                            </div>

                            {/* Column Body with Drop Zone */}
                            <KanbanColumnInner
                                coluna={coluna}
                                leads={leads}
                                onEditLead={handleEditLead}
                            />
                        </div>
                    );
                })}
            </div>

            {/* Modal de Edição */}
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
