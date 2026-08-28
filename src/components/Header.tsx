import React from 'react';
import { 
  Boxes, 
  Database, 
  Truck, 
  Plus, 
  History, 
  AlertTriangle, 
  RefreshCw, 
  CloudCheck, 
  CloudOff,
  ShoppingBag
} from 'lucide-react';

interface HeaderProps {
  isSupabase: boolean;
  onOpenNewItem: () => void;
  onOpenReceiveShipment: () => void;
  onOpenMovements: () => void;
  onOpenReplenishment: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  criticalCount: number;
  incomingCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  isSupabase,
  onOpenNewItem,
  onOpenReceiveShipment,
  onOpenMovements,
  onOpenReplenishment,
  onRefresh,
  isRefreshing,
  criticalCount,
  incomingCount,
}) => {
  return (
    <header id="app-header" className="bg-slate-900 border-b border-slate-800 sticky top-0 z-30 shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-2.5 gap-2.5">
          
          {/* Brand & Identity */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-400 flex items-center justify-center shadow-xs text-slate-950">
                <Boxes className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h1 className="text-lg font-bold tracking-tight text-white font-sans leading-tight">
                    Atacado<span className="text-amber-400">Stock</span>
                  </h1>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-700">
                    Atacadão & Logística
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 hidden sm:block leading-tight">
                  Controle de Cargas, Estoque Físico, Chegadas & Precificação
                </p>
              </div>
            </div>

            {/* Mobile Refresh Button */}
            <button
              id="btn-mobile-refresh"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="md:hidden p-1.5 rounded-md bg-slate-800 text-slate-300 hover:text-white"
              title="Atualizar dados"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-amber-400' : ''}`} />
            </button>
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            
            {/* Replenishment Alert Indicator */}
            {criticalCount > 0 && (
              <button
                id="btn-header-replenishment"
                onClick={onOpenReplenishment}
                className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold bg-rose-950/90 border border-rose-500/50 text-rose-200 hover:bg-rose-900 transition-colors"
                title={`${criticalCount} itens abaixo do estoque mínimo`}
              >
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400 animate-bounce" />
                <span className="font-bold">{criticalCount}</span>
                <span className="hidden sm:inline">Repor Estoque</span>
              </button>
            )}

            {/* Quick Receive Incoming Shipments */}
            <button
              id="btn-header-receive"
              onClick={onOpenReceiveShipment}
              className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold bg-sky-950/80 border border-sky-500/40 text-sky-200 hover:bg-sky-900 transition-colors"
              title="Conferir e dar entrada em mercadorias a caminho ou novas cargas"
            >
              <Truck className="w-3.5 h-3.5 text-sky-400" />
              <span>Receber Cargas</span>
              {incomingCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-sky-400 text-slate-950 font-bold">
                  {incomingCount}
                </span>
              )}
            </button>

            {/* Movements History */}
            <button
              id="btn-header-history"
              onClick={onOpenMovements}
              className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 hover:text-white transition-colors"
              title="Ver histórico de movimentações e entradas/saídas"
            >
              <History className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline">Movimentações</span>
            </button>

            {/* Refresh */}
            <button
              id="btn-header-refresh"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="hidden md:flex items-center justify-center p-1.5 rounded-md bg-slate-800 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
              title="Atualizar / Sincronizar dados"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-amber-400' : ''}`} />
            </button>

            {/* New Item Button */}
            <button
              id="btn-header-new-item"
              onClick={onOpenNewItem}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-xs transition-all transform active:scale-95"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Cadastrar Item</span>
            </button>

          </div>
        </div>
      </div>
    </header>
  );
};
