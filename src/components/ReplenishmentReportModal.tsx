import React, { useState } from 'react';
import { 
  X, 
  AlertTriangle, 
  ShoppingCart, 
  Truck, 
  CheckCircle2, 
  Printer, 
  DollarSign,
  Package,
  Layers
} from 'lucide-react';
import { StockItem, StockMovement } from '../types';
import { formatCurrency, formatQuantity } from '../services/storage';

interface ReplenishmentReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: StockItem[];
  onOrderBatch: (orders: { item: StockItem; orderQty: number; arrivalDate: string }[]) => void;
}

export const ReplenishmentReportModal: React.FC<ReplenishmentReportModalProps> = ({
  isOpen,
  onClose,
  items,
  onOrderBatch,
}) => {
  const criticalItems = items.filter(i => Number(i.quantity_current) <= Number(i.min_stock));
  
  const [selectedOrders, setSelectedOrders] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    criticalItems.forEach(i => {
      // Suggest order to reach max_stock or at least 2.5x min_stock
      const deficit = (i.max_stock || i.min_stock * 3) - i.quantity_current;
      map[i.id] = Math.max(i.min_stock || 10, deficit);
    });
    return map;
  });

  const [arrivalDate, setArrivalDate] = useState<string>(
    new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]
  );

  if (!isOpen) return null;

  const handleQtyChange = (id: string, val: number) => {
    setSelectedOrders(prev => ({
      ...prev,
      [id]: Math.max(1, val),
    }));
  };

  // Group by supplier
  const groupedBySupplier: Record<string, StockItem[]> = {};
  criticalItems.forEach(item => {
    const sup = item.supplier || 'Fornecedor Diversos / Não Especificado';
    if (!groupedBySupplier[sup]) groupedBySupplier[sup] = [];
    groupedBySupplier[sup].push(item);
  });

  let totalBudget = 0;
  let totalUnits = 0;
  criticalItems.forEach(item => {
    const qty = selectedOrders[item.id] || 0;
    totalUnits += qty;
    totalBudget += qty * item.cost_price;
  });

  const handleConfirmOrders = () => {
    const batch = criticalItems.map(item => ({
      item,
      orderQty: selectedOrders[item.id] || (item.min_stock * 2),
      arrivalDate,
    }));
    onOrderBatch(batch);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Relatório de Reposição & Sugestão de Compras
              </h2>
              <p className="text-[11px] text-rose-700 font-medium">
                {criticalItems.length} itens estão abaixo do estoque mínimo de segurança no armazém
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Summary banner */}
        <div className="p-3 bg-slate-50 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-2xs">
            <span className="text-[10px] text-slate-500 uppercase font-medium block">Itens Críticos</span>
            <span className="text-base font-extrabold text-rose-700">{criticalItems.length} SKUs</span>
          </div>
          <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-2xs">
            <span className="text-[10px] text-slate-500 uppercase font-medium block">Volume Total a Comprar</span>
            <span className="text-base font-extrabold text-amber-700">{totalUnits} caixas/fardos</span>
          </div>
          <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-2xs">
            <span className="text-[10px] text-slate-500 uppercase font-medium block">Orçamento Estimado de Custo</span>
            <span className="text-base font-extrabold text-emerald-700">{formatCurrency(totalBudget)}</span>
          </div>
        </div>

        {/* Items List by Supplier */}
        <div className="p-4 overflow-y-auto space-y-3.5">
          
          {criticalItems.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
              <h3 className="text-sm font-bold text-slate-800">Estoque 100% Regularizado</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Todos os produtos estão com níveis acima do estoque mínimo configurado.
              </p>
            </div>
          ) : (
            Object.entries(groupedBySupplier).map(([supplier, itemsList]) => (
              <div key={supplier} className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-2xs">
                <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <span className="font-bold text-slate-800 text-xs flex items-center">
                    <Truck className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
                    Fornecedor: <strong className="ml-1 text-slate-900">{supplier}</strong>
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {itemsList.length} itens a repor
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {itemsList.map(item => {
                    const current = item.quantity_current;
                    const min = item.min_stock;
                    const orderQty = selectedOrders[item.id] || (min * 2);
                    const subtotal = orderQty * item.cost_price;

                    return (
                      <div key={item.id} className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                        
                        <div className="space-y-0.5 flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-slate-900">{item.name}</span>
                            <span className="font-mono text-[10px] bg-slate-100 px-1.5 py-0.2 rounded border border-slate-200 text-slate-700 font-semibold">
                              {item.sku}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2.5 text-[11px] text-slate-500">
                            <span className="text-rose-700 font-bold">
                              Estoque: {current} {item.unit}
                            </span>
                            <span>•</span>
                            <span>Mín: {min} {item.unit}</span>
                            <span>•</span>
                            <span>Custo: {formatCurrency(item.cost_price)}</span>
                            {item.quantity_incoming > 0 && (
                              <span className="text-sky-700 font-semibold">
                                (+{item.quantity_incoming} {item.unit} a caminho)
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Order Quantity Input */}
                        <div className="flex items-center space-x-2.5 bg-slate-50 px-2.5 py-1.5 rounded-md border border-slate-200">
                          <div>
                            <span className="text-[10px] text-slate-500 block">Qtd a Pedir</span>
                            <div className="flex items-center space-x-1">
                              <input
                                type="number"
                                min="1"
                                value={orderQty}
                                onChange={(e) => handleQtyChange(item.id, Number(e.target.value))}
                                className="w-16 px-1.5 py-0.5 bg-white border border-slate-300 rounded text-center font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-amber-500"
                              />
                              <span className="text-[11px] text-slate-500 font-semibold">{item.unit}</span>
                            </div>
                          </div>

                          <div className="text-right pl-2 border-l border-slate-200 min-w-[80px]">
                            <span className="text-[10px] text-slate-500 block">Subtotal</span>
                            <span className="font-extrabold text-emerald-700 text-xs">
                              {formatCurrency(subtotal)}
                            </span>
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}

          {/* Delivery Date for generated orders */}
          {criticalItems.length > 0 && (
            <div className="bg-sky-50/70 border border-sky-200 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <span className="text-xs font-bold text-sky-900 block">
                  Data Prevista de Chegada dos Pedidos
                </span>
                <span className="text-[11px] text-slate-500">
                  Os itens solicitados serão colocados com status "A Caminho" automaticamente.
                </span>
              </div>
              <input
                type="date"
                value={arrivalDate}
                onChange={(e) => setArrivalDate(e.target.value)}
                className="px-2.5 py-1 bg-white border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-sky-500"
              />
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <button
            onClick={() => window.print()}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-300 transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Imprimir Relatório</span>
          </button>

          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-md text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors"
            >
              Fechar
            </button>
            {criticalItems.length > 0 && (
              <button
                onClick={handleConfirmOrders}
                className="flex items-center space-x-1.5 px-4 py-1.5 rounded-md text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-xs transition-all active:scale-95"
              >
                <ShoppingCart className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Gerar Pedidos ({criticalItems.length})</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
