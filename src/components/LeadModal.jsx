import { useState, useEffect } from 'react';
import { X, Save, Trash2 } from 'lucide-react';
import { useLeadsStore, COLUNAS_CONFIG, NICHOS, MOTIVOS_PERDA, COLUNAS } from '../store/useLeadsStore';
import toast from 'react-hot-toast';

const LeadModal = ({ lead, onClose }) => {
    const addLead = useLeadsStore((state) => state.addLead);
    const updateLead = useLeadsStore((state) => state.updateLead);
    const deleteLead = useLeadsStore((state) => state.deleteLead);

    const isNovoLead = !lead || !lead.id;

    const [formData, setFormData] = useState({
        nomeDecissor: '',
        nomeEmpresa: '',
        nicho: '',
        celular: '',
        email: '',
        linkedinUrl: '',
        instagramUrl: '',
        produtoTags: [],
        valorEstimado: 0,
        linkedDemo: '',
        dataPrimeiroContato: new Date().toISOString().split('T')[0],
        dataUltimoContato: new Date().toISOString().split('T')[0],
        next_action_date: new Date().toISOString().slice(0, 16),
        anotacoes: '',
        colunaAtual: COLUNAS.DEMO_PRODUCAO,
        motivoPerda: null,
    });

    useEffect(() => {
        if (lead && lead.id) {
            setFormData({
                nomeDecissor: lead.nomeDecissor || '',
                nomeEmpresa: lead.nomeEmpresa || '',
                nicho: lead.nicho || '',
                celular: lead.celular || '',
                email: lead.email || '',
                linkedinUrl: lead.linkedinUrl || '',
                instagramUrl: lead.instagramUrl || '',
                produtoTags: lead.produtoTags || [],
                valorEstimado: lead.valorEstimado || 0,
                linkedDemo: lead.linkedDemo || '',
                dataPrimeiroContato: lead.dataPrimeiroContato || '',
                dataUltimoContato: lead.dataUltimoContato || '',
                next_action_date: lead.next_action_date || '',
                anotacoes: lead.anotacoes || '',
                colunaAtual: lead.colunaAtual || COLUNAS.DEMO_PRODUCAO,
                motivoPerda: lead.motivoPerda || null,
            });
        }
    }, [lead]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        if (type === 'checkbox') {
            if (name === 'produtoTags') {
                setFormData((prev) => ({
                    ...prev,
                    produtoTags: checked
                        ? [...prev.produtoTags, value]
                        : prev.produtoTags.filter((tag) => tag !== value),
                }));
            }
        } else {
            setFormData((prev) => ({
                ...prev,
                [name]: value,
            }));
        }
    };

    const handleSave = async () => {
        if (!formData.nomeDecissor.trim()) {
            toast.error('Nome do decisor é obrigatório');
            return;
        }
        if (!formData.nomeEmpresa.trim()) {
            toast.error('Nome da empresa é obrigatório');
            return;
        }
        if (!formData.celular.trim()) {
            toast.error('Celular é obrigatório');
            return;
        }

        try {
            if (isNovoLead) {
                await addLead(formData);
            } else {
                await updateLead(lead.id, formData);
                toast.success('Lead atualizado com sucesso!');
            }
            onClose();
        } catch (error) {
            console.error('Erro ao salvar:', error);
            toast.error('Erro ao salvar lead.');
        }
    };

    const handleDelete = () => {
        if (window.confirm('Tem certeza que deseja excluir este lead?')) {
            deleteLead(lead.id);
            onClose();
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-slate-200">
                    <h2 className="text-lg font-heading font-bold text-slate-900">
                        {isNovoLead ? 'Novo Lead' : `Editar: ${lead?.nomeDecissor}`}
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">

                    {/* Próxima Ação */}
                    <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                        <label className="block text-blue-700 text-xs font-bold mb-2 uppercase tracking-widest">
                            Próximo Passo Agendado
                        </label>
                        <input
                            type="datetime-local"
                            name="next_action_date"
                            value={formData.next_action_date ? formData.next_action_date.slice(0, 16) : ''}
                            onChange={handleChange}
                            className="input-field border-blue-200 focus:border-blue-500 font-semibold"
                        />
                    </div>

                    {/* Informações Básicas */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                            <label className="block text-slate-500 text-xs font-semibold mb-1.5 uppercase">Empresa *</label>
                            <input type="text" name="nomeEmpresa" value={formData.nomeEmpresa} onChange={handleChange} className="input-field" placeholder="Nome da Empresa" />
                        </div>
                        <div>
                            <label className="block text-slate-500 text-xs font-semibold mb-1.5 uppercase">Nome do Decisor *</label>
                            <input type="text" name="nomeDecissor" value={formData.nomeDecissor} onChange={handleChange} className="input-field" placeholder="João Silva" />
                        </div>
                        <div>
                            <label className="block text-slate-500 text-xs font-semibold mb-1.5 uppercase">Celular *</label>
                            <input type="text" name="celular" value={formData.celular} onChange={handleChange} className="input-field" placeholder="(00) 00000-0000" />
                        </div>
                    </div>

                    {/* Dados de Venda */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                        <div>
                            <label className="block text-slate-500 text-xs font-semibold mb-1.5 uppercase">Nicho</label>
                            <select name="nicho" value={formData.nicho} onChange={handleChange} className="input-field">
                                <option value="">Selecione...</option>
                                {NICHOS.map(n => <option key={n} value={n}>{n}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-slate-500 text-xs font-semibold mb-1.5 uppercase">Valor Estimado</label>
                            <input type="number" name="valorEstimado" value={formData.valorEstimado} onChange={handleChange} className="input-field" />
                        </div>
                    </div>

                    {/* Links */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-slate-500 text-xs font-semibold mb-1.5 uppercase">LinkedIn</label>
                            <input type="url" name="linkedinUrl" value={formData.linkedinUrl} onChange={handleChange} className="input-field" placeholder="https://..." />
                        </div>
                        <div>
                            <label className="block text-slate-500 text-xs font-semibold mb-1.5 uppercase">Instagram</label>
                            <input type="url" name="instagramUrl" value={formData.instagramUrl} onChange={handleChange} className="input-field" placeholder="https://..." />
                        </div>
                    </div>

                    {/* Anotações */}
                    <div>
                        <label className="block text-slate-500 text-xs font-semibold mb-1.5 uppercase">Anotações do Lead</label>
                        <textarea name="anotacoes" value={formData.anotacoes} onChange={handleChange} className="input-field min-h-[100px]" placeholder="Detalhes da conversa, dores do cliente..."></textarea>
                    </div>

                    {/* Pipeline Status */}
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                        <label className="block text-slate-500 text-xs font-semibold mb-2 uppercase">Mover para Coluna</label>
                        <select name="colunaAtual" value={formData.colunaAtual} onChange={handleChange} className="input-field">
                            {COLUNAS_CONFIG.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                        </select>

                        {formData.colunaAtual === COLUNAS.PERDIDO && (
                            <div className="mt-4">
                                <label className="block text-slate-500 text-xs font-semibold mb-1.5 uppercase">Motivo da Perda</label>
                                <select name="motivoPerda" value={formData.motivoPerda || ''} onChange={handleChange} className="input-field border-red-200">
                                    <option value="">Selecione um motivo...</option>
                                    {MOTIVOS_PERDA.map(m => <option key={m} value={m}>{m}</option>)}
                                </select>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between p-6 border-t border-slate-200 bg-slate-50">
                    {!isNovoLead ? (
                        <button onClick={handleDelete} className="text-red-500 hover:text-red-600 text-sm font-semibold flex items-center gap-2 transition-colors">
                            <Trash2 className="w-4 h-4" /> Excluir Lead
                        </button>
                    ) : <div></div>}

                    <div className="flex gap-3">
                        <button onClick={onClose} className="px-4 py-2 text-slate-500 hover:text-slate-700 font-semibold transition-colors rounded-lg hover:bg-slate-100">Cancelar</button>
                        <button onClick={handleSave} className="btn-primary">
                            <Save className="w-4 h-4" /> {isNovoLead ? 'Criar Lead' : 'Salvar'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LeadModal;
