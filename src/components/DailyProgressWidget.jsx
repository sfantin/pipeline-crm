import { useEffect } from 'react';
import { useDailyMetricStore } from '../store/useDailyMetricStore';
import { Target, TrendingUp, Plus } from 'lucide-react';

const DailyProgressWidget = () => {
    const {
        demosEnviadas,
        historico,
        incrementarContador,
        resetarSeNecessario,
    } = useDailyMetricStore();

    const META_DIARIA = 5;
    const progresso = (demosEnviadas / META_DIARIA) * 100;
    const metaBatida = demosEnviadas >= META_DIARIA;

    useEffect(() => {
        resetarSeNecessario();

        const intervalo = setInterval(() => {
            resetarSeNecessario();
        }, 60000);

        return () => clearInterval(intervalo);
    }, [resetarSeNecessario]);

    const getCorHistorico = (valor) => {
        if (valor >= META_DIARIA) return 'bg-emerald-500';
        if (valor >= 3) return 'bg-amber-500';
        return 'bg-red-500';
    };

    return (
        <div className="glass-card p-6 mb-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${metaBatida ? 'bg-emerald-50 border border-emerald-100' : 'bg-red-50 border border-red-100'}`}>
                        <Target className={`w-5 h-5 ${metaBatida ? 'text-emerald-600' : 'text-red-600'}`} />
                    </div>
                    <div>
                        <h3 className="text-base font-heading font-bold text-slate-900 flex items-center gap-2">
                            Daily Hunter Metric
                            {metaBatida && (
                                <span className="text-[10px] bg-emerald-500 text-white px-2 py-0.5 rounded font-bold">
                                    META BATIDA
                                </span>
                            )}
                        </h3>
                        <p className="text-xs text-slate-400">
                            {metaBatida ? 'Parabéns, Hunter! Dia completo!' : 'O dia não acaba até você bater 5/5'}
                        </p>
                    </div>
                </div>

                <button
                    onClick={incrementarContador}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-all bg-blue-600 text-white hover:bg-blue-700 hover:shadow-[0_4px_12px_rgba(37,99,235,0.25)]"
                    title="Adicionar +1 manualmente"
                >
                    <Plus className="w-4 h-4" />
                    +1
                </button>
            </div>

            {/* Barra de Progresso */}
            <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-slate-600">
                        Demos Enviadas Hoje
                    </span>
                    <span className={`text-xl font-heading font-bold ${metaBatida ? 'text-emerald-600' : 'text-red-600'}`}>
                        {demosEnviadas}/{META_DIARIA}
                    </span>
                </div>

                {/* Progress Bar */}
                <div className="relative w-full h-7 bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
                    <div
                        className={`h-full transition-all duration-500 ease-out ${metaBatida
                            ? 'bg-gradient-to-r from-emerald-600 to-emerald-400'
                            : 'bg-gradient-to-r from-blue-600 to-blue-400'
                            }`}
                        style={{ width: `${Math.min(progresso, 100)}%` }}
                    />

                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-xs font-bold text-white drop-shadow-lg">
                            {Math.round(progresso)}%
                        </span>
                    </div>
                </div>

                {/* Marcadores */}
                <div className="flex justify-between mt-2 px-1">
                    {[1, 2, 3, 4, 5].map((num) => (
                        <div
                            key={num}
                            className={`text-xs font-medium transition-colors ${demosEnviadas >= num
                                ? metaBatida
                                    ? 'text-emerald-600'
                                    : 'text-blue-600'
                                : 'text-slate-300'
                                }`}
                        >
                            {num}
                        </div>
                    ))}
                </div>
            </div>

            {/* Histórico */}
            <div className="pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-slate-400" />
                            <span className="text-xs font-semibold text-slate-400">
                                Evolução (Últimos 7 dias)
                            </span>
                        </div>
                        <span className="text-[10px] text-slate-400 mt-0.5">
                            Total Acumulado: {historico.reduce((acc, curr) => acc + curr.count, 0)} demos
                        </span>
                    </div>
                    <div className="flex gap-2">
                        {historico.slice(-7).map((dia, index) => (
                            <div
                                key={index}
                                className="group relative"
                            >
                                <div
                                    className={`w-3 h-3 rounded-full ${getCorHistorico(dia.count)} transition-transform hover:scale-125 cursor-pointer`}
                                />
                                {/* Tooltip */}
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
                                    {dia.data}: <span className="font-bold">{dia.count}/5</span>
                                </div>
                            </div>
                        ))}
                        {historico.length === 0 && (
                            <span className="text-xs text-slate-300 italic">Iniciando...</span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DailyProgressWidget;
