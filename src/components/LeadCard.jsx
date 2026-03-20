import { Phone, DollarSign, Calendar, ExternalLink } from 'lucide-react';
import { getStatusSemaforo, getHorasAtraso } from '../store/useLeadsStore';

const LeadCard = ({ lead, onClick }) => {
    const status = getStatusSemaforo(lead.next_action_date);
    const horasAtraso = Math.abs(getHorasAtraso(lead.next_action_date));

    // Formatar moeda
    const formatarMoeda = (valor) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
            minimumFractionDigits: 0,
        }).format(valor);
    };

    // Formatar data e hora
    const formatarDataHora = (dataStr) => {
        if (!dataStr) return 'Sem data';
        const data = new Date(dataStr);
        if (isNaN(data.getTime())) return 'Data Inválida';

        const dia = data.getDate().toString().padStart(2, '0');
        const mes = (data.getMonth() + 1).toString().padStart(2, '0');
        const hora = data.getHours().toString().padStart(2, '0');
        const min = data.getMinutes().toString().padStart(2, '0');
        return `${dia}/${mes} ${hora}:${min}`;
    };

    // Estilos baseados no status (Smart Timing FUP)
    const getCardStyle = () => {
        const base = "glass-card p-3 mb-2 flex flex-col gap-2";
        switch (status) {
            case 'critico': 
                return `${base} border-red-500/30 bg-red-950/10`;
            case 'iminente':
                return `${base} border-orange-500/20 bg-orange-950/10`;
            case 'hoje':
                return `${base} border-yellow-500/20 bg-yellow-950/10`;
            default:
                return base;
        }
    };

    const getStatusIndicator = () => {
        switch (status) {
            case 'critico':
                return <span className="led-badge"><div className="led led-red" /> ATRASADO {horasAtraso}H</span>;
            case 'iminente':
                return <span className="led-badge"><div className="led led-orange" /> IMINENTE</span>;
            case 'hoje':
                return <span className="led-badge"><div className="led led-yellow" /> HOJE</span>;
            default:
                return <span className="led-badge"><div className="led led-blue" /> FILA</span>;
        }
    };

    return (
        <div className={getCardStyle()} onClick={onClick}>
            {/* Top Row: Meta Info */}
            <div className="flex justify-between items-center mb-0.5">
                {getStatusIndicator()}
                {lead.valorEstimado > 0 && (
                    <span className="text-emerald-400 font-bold text-[11px] data-mono">
                        {formatarMoeda(lead.valorEstimado)}
                    </span>
                )}
            </div>

            {/* Main Content: Info Header */}
            <div className="mb-1">
                <h4 className="text-slate-100 font-medium text-[13px] leading-tight truncate tracking-tight">
                    {lead.nomeDecissor || 'Sem nome'}
                </h4>
                <p className="text-slate-500 text-[11px] truncate flex items-center gap-1">
                    {lead.nomeEmpresa || 'Sem empresa'}
                </p>
            </div>

            {/* Bottom Row: Date & Actions */}
            <div className="flex items-center justify-between mt-auto pt-2 border-t border-white/[0.03]">
                <div className={`flex items-center gap-1.5 text-[11px] font-medium tracking-tight data-mono ${
                    status === 'critico' ? 'text-red-400' :
                    status === 'iminente' ? 'text-orange-400' :
                    'text-slate-400'
                }`}>
                    <Calendar className="w-3 h-3 opacity-60" />
                    {formatarDataHora(lead.next_action_date)}
                </div>

                <div className="flex gap-2">
                    {lead.celular && <Phone className="w-3 h-3 text-slate-500 hover:text-white transition-colors" />}
                    {lead.linkedDemo && <ExternalLink className="w-3 h-3 text-slate-500 hover:text-white transition-colors" />}
                </div>
            </div>
        </div>
    );
};

export default LeadCard;
