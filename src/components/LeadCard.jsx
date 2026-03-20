import { Phone, Calendar, ExternalLink } from 'lucide-react';
import { getStatusSemaforo, getHorasAtraso } from '../store/useLeadsStore';

const LeadCard = ({ lead, onClick }) => {
    const status = getStatusSemaforo(lead.next_action_date);
    const horasAtraso = Math.abs(getHorasAtraso(lead.next_action_date));

    const formatarMoeda = (valor) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
            minimumFractionDigits: 0,
        }).format(valor);
    };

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

    const getInitials = (name) => {
        if (!name) return '??';
        return name.split(' ').map(w => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
    };

    const getCardStyle = () => {
        const base = "glass-card p-3 mb-2 flex flex-col gap-2";
        switch (status) {
            case 'critico':
                return `${base} border-l-2 border-l-red-500`;
            case 'iminente':
                return `${base} border-l-2 border-l-amber-500`;
            case 'hoje':
                return `${base} border-l-2 border-l-yellow-500`;
            default:
                return base;
        }
    };

    const getStatusIndicator = () => {
        switch (status) {
            case 'critico':
                return <span className="led-badge text-red-600"><div className="led led-red" /> ATRASADO {horasAtraso}H</span>;
            case 'iminente':
                return <span className="led-badge text-amber-600"><div className="led led-orange" /> IMINENTE</span>;
            case 'hoje':
                return <span className="led-badge text-yellow-700"><div className="led led-yellow" /> HOJE</span>;
            default:
                return <span className="led-badge text-blue-600"><div className="led led-blue" /> FILA</span>;
        }
    };

    const getInitialsColor = () => {
        switch (status) {
            case 'critico': return 'bg-red-50 text-red-600 border-red-200';
            case 'iminente': return 'bg-amber-50 text-amber-600 border-amber-200';
            case 'hoje': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
            default: return 'bg-blue-50 text-blue-600 border-blue-200';
        }
    };

    return (
        <div className={getCardStyle()} onClick={onClick}>
            {/* Top Row: Avatar + Info + Value */}
            <div className="flex items-start gap-2.5">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold border flex-shrink-0 ${getInitialsColor()}`}>
                    {getInitials(lead.nomeEmpresa)}
                </div>
                <div className="flex-1 min-w-0">
                    <h4 className="text-slate-800 font-medium text-[13px] leading-tight truncate">
                        {lead.nomeDecissor || 'Sem nome'}
                    </h4>
                    <p className="text-slate-400 text-[11px] truncate">
                        {lead.nomeEmpresa || 'Sem empresa'}
                    </p>
                </div>
                {lead.valorEstimado > 0 && (
                    <span className="text-emerald-600 font-semibold text-[11px] data-mono flex-shrink-0">
                        {formatarMoeda(lead.valorEstimado)}
                    </span>
                )}
            </div>

            {/* Bottom Row: Status + Date + Actions */}
            <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                    {getStatusIndicator()}
                </div>

                <div className="flex items-center gap-2">
                    <div className={`flex items-center gap-1 text-[10px] data-mono ${
                        status === 'critico' ? 'text-red-500' :
                        status === 'iminente' ? 'text-amber-500' :
                        'text-slate-400'
                    }`}>
                        <Calendar className="w-3 h-3" />
                        {formatarDataHora(lead.next_action_date)}
                    </div>
                    {lead.celular && <Phone className="w-3 h-3 text-slate-300 hover:text-slate-500 transition-colors" />}
                    {lead.linkedDemo && <ExternalLink className="w-3 h-3 text-slate-300 hover:text-slate-500 transition-colors" />}
                </div>
            </div>
        </div>
    );
};

export default LeadCard;
