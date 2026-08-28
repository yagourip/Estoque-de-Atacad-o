import React from 'react';
import { 
  DollarSign, 
  Package, 
  Truck, 
  AlertTriangle, 
  TrendingUp, 
  Boxes, 
  ArrowUpRight,
  ShieldAlert
} from 'lucide-react';
import { StockSummary } from '../types';
import { formatCurrency } from '../services/storage';

interface MetricCardsProps {
  summary: StockSummary;
  onFilterCritical: () => void;
  onFilterIncoming: () => void;
  onFilterAll: () => void;
}

export const MetricCards: React.FC<MetricCardsProps> = ({
  summary,
  onFilterCritical,
  onFilterIncoming,
  onFilterAll,
}) => {
  const estimatedProfit = summary.totalWholesaleValue - summary.totalCostValue;
  const profitMarginPercent = summary.totalCostValue > 0 
    ? ((estimatedProfit / summary.totalCostValue) * 100).toFixed(1) 
    : '0.0';

  return (
    <div id="metrics-dashboard" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
      
      {/* 1. Valor Total em Estoque */}
      <div 
        id="card-metric-total-value"
        onClick={onFilterAll}
        className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-3.5 transition-all shadow-xs hover:shadow-md cursor-pointer group"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Patrimônio em Estoque
          </span>
          <div className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 group-hover:scale-105 transition-transform">
            <DollarSign className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2">
          <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {formatCurrency(summary.totalCostValue)}
          </div>
          <div className="flex items-center justify-between mt-1 text-xs text-slate-600">
            <span>Venda: <strong className="text-slate-800">{formatCurrency(summary.totalWholesaleValue)}</strong></span>
            <span className="flex items-center text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded text-[11px]">
              <TrendingUp className="w-3 h-3 mr-0.5" /> +{profitMarginPercent}%
            </span>
          </div>
        </div>
      </div>

      {/* 2. Total de Itens e Volume Físico */}
      <div 
        id="card-metric-stock-volume"
        onClick={onFilterAll}
        className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-3.5 transition-all shadow-xs hover:shadow-md cursor-pointer group"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Estoque Físico Disponível
          </span>
          <div className="w-7 h-7 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 group-hover:scale-105 transition-transform">
            <Boxes className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2">
          <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-baseline space-x-1.5">
            <span>{new Intl.NumberFormat('pt-BR').format(summary.totalStockQuantity)}</span>
            <span className="text-xs font-medium text-slate-500">fardos / caixas</span>
          </div>
          <div className="flex items-center space-x-2 mt-1 text-xs text-slate-600">
            <span><strong>{summary.totalItems}</strong> SKUs</span>
            <span>•</span>
            <span><strong>{summary.categoriesCount}</strong> Categorias</span>
          </div>
        </div>
      </div>

      {/* 3. Cargas a Chegar (A Caminho) */}
      <div 
        id="card-metric-incoming"
        onClick={onFilterIncoming}
        className="bg-white border border-slate-200 hover:border-sky-300 rounded-xl p-3.5 transition-all shadow-xs hover:shadow-md cursor-pointer group relative overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
            Cargas a Chegar / Trânsito
          </span>
          <div className="w-7 h-7 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600 group-hover:scale-105 transition-transform">
            <Truck className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2">
          <div className="text-xl sm:text-2xl font-black text-sky-900 tracking-tight flex items-baseline space-x-1.5">
            <span>{new Intl.NumberFormat('pt-BR').format(summary.totalIncomingQuantity)}</span>
            <span className="text-xs font-medium text-slate-500">un/cx a receber</span>
          </div>
          <div className="flex items-center justify-between mt-1 text-xs text-slate-600">
            <span><strong>{summary.incomingItemsCount}</strong> produtos a caminho</span>
            <span className="text-sky-700 font-semibold group-hover:underline flex items-center text-[11px]">
              Ver remessas <ArrowUpRight className="w-3 h-3 ml-0.5" />
            </span>
          </div>
        </div>
      </div>

      {/* 4. Alertas de Reposição (Abaixo do Mínimo) */}
      <div 
        id="card-metric-critical"
        onClick={onFilterCritical}
        className={`border rounded-xl p-3.5 transition-all shadow-xs hover:shadow-md cursor-pointer group ${
          summary.criticalItemsCount > 0
            ? 'bg-rose-50/70 border-rose-200 hover:border-rose-300'
            : 'bg-white border-slate-200 hover:border-slate-300'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className={`text-[11px] font-bold uppercase tracking-wider ${
            summary.criticalItemsCount > 0 ? 'text-rose-700' : 'text-slate-500'
          }`}>
            Estoque Crítico / Mínimo
          </span>
          <div className={`w-7 h-7 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform ${
            summary.criticalItemsCount > 0 
              ? 'bg-rose-100 border border-rose-300 text-rose-600' 
              : 'bg-emerald-50 border border-emerald-200 text-emerald-600'
          }`}>
            {summary.criticalItemsCount > 0 ? (
              <AlertTriangle className="w-4 h-4" />
            ) : (
              <ShieldAlert className="w-4 h-4" />
            )}
          </div>
        </div>
        <div className="mt-2">
          <div className={`text-xl sm:text-2xl font-black tracking-tight ${
            summary.criticalItemsCount > 0 ? 'text-rose-900' : 'text-emerald-700'
          }`}>
            {summary.criticalItemsCount > 0 ? (
              <span>{summary.criticalItemsCount} Itens em Risco</span>
            ) : (
              <span className="text-lg">Nível Regular</span>
            )}
          </div>
          <div className="flex items-center justify-between mt-1 text-xs text-slate-600">
            <span>{summary.criticalItemsCount > 0 ? 'Exige reposição' : 'Acima do mínimo'}</span>
            {summary.criticalItemsCount > 0 && (
              <span className="text-rose-700 font-bold text-[11px] group-hover:underline flex items-center">
                Filtrar <ArrowUpRight className="w-3 h-3 ml-0.5" />
              </span>
            )}
          </div>
        </div>
      </div>

    </div>
  );
};
