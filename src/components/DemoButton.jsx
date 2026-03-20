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

        updateLead(formData.leadId, {
            linkedDemo: formData.url,
            dataUltimoContato: new Date().toISOString().split('T')[0],
        });

        moveLead(formData.leadId, COLUNAS.DEMO_ENVIADA);

        const leadSelecionado = leads.find((l) => l.id === formData.leadId);
        toast.success(`Demo de ${leadSelecionado?.nomeDecissor} registrada!`);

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
            {/* Floating Button */}
            <button
                onClick={() => setModalAberto(true)}
                className="fixed bottom-8 right-8 bg-blue-600 hover:bg-blue-700 text-white shadow-[0_4px_20px_rgba(37,99,235,0.3)] text-sm font-semibold px-5 py-3 rounded-xl z-40 hover:shadow-[0_4px_24px_rgba(37,99,235,0.4)] transition-all flex items-center gap-2"
                title="Registrar Demo Enviada"
            >
                <Send className="w-5 h-5" />
                DEMO ENVIADA
            </button>

            {/* Modal */}
            {modalAberto && (
                <div className="modal-overlay">
                    <div
                        className="modal-content max-w-md"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-6 border-b border-slate-200">
                            <h2 className="text-lg font-heading font-bold text-slate-900">Registrar Demo Enviada</h2>
                            <button
                                onClick={() => setModalAberto(false)}
                                className="text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Body */}
                        <div className="p-6 space-y-4">
                            {/* Cliente */}
                            <div>
                                <label className="block text-slate-500 text-xs font-semibold mb-1.5 uppercase">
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
                                <label className="block text-slate-500 text-xs font-semibold mb-1.5 uppercase">
                                    Tipo de Demo
                                </label>
                                <div className="space-y-2">
                                    {['Vídeo Loom', 'Link Aura', 'Screenshot'].map((tipo) => (
                                        <label key={tipo} className="flex items-center gap-2 text-slate-600 text-sm">
                                            <input
                                                type="checkbox"
                                                name="tipoDemo"
                                                value={tipo}
                                                checked={formData.tipoDemo.includes(tipo)}
                                                onChange={handleChange}
                                                className="w-4 h-4 text-blue-600 bg-white border-slate-300 rounded focus:ring-blue-500"
                                            />
                                            {tipo}
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* URL/Link */}
                            <div>
                                <label className="block text-slate-500 text-xs font-semibold mb-1.5 uppercase">
                                    URL/Link
                                </label>
                                <input
                                    type="url"
                                    name="url"
                                    value={formData.url}
                                    onChange={handleChange}
                                    className="input-field"
                                    placeholder="https://demo.example.com/cliente"
                                />
                            </div>

                            {/* Método de Envio */}
                            <div>
                                <label className="block text-slate-500 text-xs font-semibold mb-1.5 uppercase">
                                    Método de Envio
                                </label>
                                <div className="flex gap-4">
                                    {['WhatsApp', 'Email', 'Call'].map((metodo) => (
                                        <label key={metodo} className="flex items-center gap-2 text-slate-600 text-sm">
                                            <input
                                                type="checkbox"
                                                name="metodoEnvio"
                                                value={metodo}
                                                checked={formData.metodoEnvio.includes(metodo)}
                                                onChange={handleChange}
                                                className="w-4 h-4 text-blue-600 bg-white border-slate-300 rounded focus:ring-blue-500"
                                            />
                                            {metodo}
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-end gap-3 p-6 border-t border-slate-200">
                            <button onClick={() => setModalAberto(false)} className="px-4 py-2 text-slate-500 hover:text-slate-700 font-semibold transition-colors rounded-lg hover:bg-slate-100">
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
