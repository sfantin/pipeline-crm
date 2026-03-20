import { useState } from 'react';
import { Send, X } from 'lucide-react';
import { useLeadsStore, COLUNAS } from '../store/useLeadsStore';
import toast from 'react-hot-toast';

const DemoButton = () => {
    const [modalAberto, setModalAberto] = useState(false);
    const [formData, setFormData] = useState({
        leadId: '',
        tipoDemo: [],
        url: '',
        metodoEnvio: [],
    });

    const leads = useLeadsStore((state) => state.leads);
    const updateLead = useLeadsStore((state) => state.updateLead);
    const moveLead = useLeadsStore((state) => state.moveLead);

    // Filtrar apenas leads que não estão em FECHADO ou PERDIDO (Permite DEMO_ENVIADA para reenvio/correção)
    const leadsDisponiveis = leads.filter(
        (l) => ![COLUNAS.FECHADO, COLUNAS.PERDIDO].includes(l.colunaAtual)
    );

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        if (type === 'checkbox') {
            setFormData((prev) => ({
                ...prev,
                [name]: checked
                    ? [...prev[name], value]
                    : prev[name].filter((item) => item !== value),
            }));
        } else {
            setFormData((prev) => ({
                ...prev,
                [name]: value,
            }));
        }
    };

    const handleSubmit = () => {
        if (!formData.leadId) {
            toast.error('Selecione um cliente');
            return;
        }

        // Atualizar lead
        updateLead(formData.leadId, {
            linkedDemo: formData.url,
            dataUltimoContato: new Date().toISOString().split('T')[0],
        });

        // Mover para DEMO_ENVIADA
        moveLead(formData.leadId, COLUNAS.DEMO_ENVIADA);

        const leadSelecionado = leads.find((l) => l.id === formData.leadId);
        toast.success(`Demo de ${leadSelecionado?.nomeDecissor} registrada com sucesso! 🎬`);

        // Resetar form
        setFormData({
            leadId: '',
            tipoDemo: [],
            url: '',
            metodoEnvio: [],
        });
        setModalAberto(false);
    };

    return (
        <>
            {/* Botão Flutuante */}
            <button
                onClick={() => setModalAberto(true)}
                className="fixed bottom-8 right-8 btn-primary shadow-2xl text-lg px-6 py-4 h-auto z-40 hover:scale-105 transition-transform"
                title="Registrar Demo Enviada"
            >
                <Send className="w-6 h-6" />
                🎬 DEMO ENVIADA
            </button>

            {/* Modal */}
            {modalAberto && (
                <div className="modal-overlay">
                    <div
                        className="modal-content max-w-md"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-6 border-b border-slate-700">
                            <h2 className="text-xl font-bold text-slate-100">Registrar Demo Enviada</h2>
                            <button
                                onClick={() => setModalAberto(false)}
                                className="text-slate-400 hover:text-slate-100 transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Body */}
                        <div className="p-6 space-y-4">
                            {/* Cliente */}
                            <div>
                                <label className="block text-slate-300 text-sm font-medium mb-2">
                                    Cliente *
                                </label>
                                <select
                                    name="leadId"
                                    value={formData.leadId}
                                    onChange={handleChange}
                                    className="input-field"
                                >
                                    <option value="">Selecione um cliente...</option>
                                    {leadsDisponiveis.map((lead) => (
                                        <option key={lead.id} value={lead.id}>
                                            {lead.nomeDecissor} - {lead.nomeEmpresa}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Tipo de Demo */}
                            <div>
                                <label className="block text-slate-300 text-sm font-medium mb-2">
                                    Tipo de Demo
                                </label>
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-slate-300">
                                        <input
                                            type="checkbox"
                                            name="tipoDemo"
                                            value="Vídeo Loom"
                                            checked={formData.tipoDemo.includes('Vídeo Loom')}
                                            onChange={handleChange}
                                            className="w-4 h-4 text-red-600 bg-slate-900 border-slate-600 rounded focus:ring-red-600"
                                        />
                                        Vídeo Loom
                                    </label>
                                    <label className="flex items-center gap-2 text-slate-300">
                                        <input
                                            type="checkbox"
                                            name="tipoDemo"
                                            value="Link Aura"
                                            checked={formData.tipoDemo.includes('Link Aura')}
                                            onChange={handleChange}
                                            className="w-4 h-4 text-red-600 bg-slate-900 border-slate-600 rounded focus:ring-red-600"
                                        />
                                        Link Aura
                                    </label>
                                    <label className="flex items-center gap-2 text-slate-300">
                                        <input
                                            type="checkbox"
                                            name="tipoDemo"
                                            value="Screenshot"
                                            checked={formData.tipoDemo.includes('Screenshot')}
                                            onChange={handleChange}
                                            className="w-4 h-4 text-red-600 bg-slate-900 border-slate-600 rounded focus:ring-red-600"
                                        />
                                        Screenshot
                                    </label>
                                </div>
                            </div>

                            {/* URL/Link */}
                            <div>
                                <label className="block text-slate-300 text-sm font-medium mb-2">
                                    URL/Link
                                </label>
                                <input
                                    type="url"
                                    name="url"
                                    value={formData.url}
                                    onChange={handleChange}
                                    className="input-field"
                                    placeholder="https://aura.demo/cliente"
                                />
                            </div>

                            {/* Método de Envio */}
                            <div>
                                <label className="block text-slate-300 text-sm font-medium mb-2">
                                    Método de Envio
                                </label>
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2 text-slate-300">
                                        <input
                                            type="checkbox"
                                            name="metodoEnvio"
                                            value="WhatsApp"
                                            checked={formData.metodoEnvio.includes('WhatsApp')}
                                            onChange={handleChange}
                                            className="w-4 h-4 text-red-600 bg-slate-900 border-slate-600 rounded focus:ring-red-600"
                                        />
                                        WhatsApp
                                    </label>
                                    <label className="flex items-center gap-2 text-slate-300">
                                        <input
                                            type="checkbox"
                                            name="metodoEnvio"
                                            value="Email"
                                            checked={formData.metodoEnvio.includes('Email')}
                                            onChange={handleChange}
                                            className="w-4 h-4 text-red-600 bg-slate-900 border-slate-600 rounded focus:ring-red-600"
                                        />
                                        Email
                                    </label>
                                    <label className="flex items-center gap-2 text-slate-300">
                                        <input
                                            type="checkbox"
                                            name="metodoEnvio"
                                            value="Call"
                                            checked={formData.metodoEnvio.includes('Call')}
                                            onChange={handleChange}
                                            className="w-4 h-4 text-red-600 bg-slate-900 border-slate-600 rounded focus:ring-red-600"
                                        />
                                        Call
                                    </label>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-end gap-3 p-6 border-t border-slate-700">
                            <button onClick={() => setModalAberto(false)} className="btn-secondary">
                                Cancelar
                            </button>
                            <button onClick={handleSubmit} className="btn-primary">
                                <Send className="w-4 h-4" />
                                Registrar Demo
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default DemoButton;
