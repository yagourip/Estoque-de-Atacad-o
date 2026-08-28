import React, { useState } from 'react';
import { 
  X, 
  History, 
  ArrowDownCircle, 
  ArrowUpCircle, 
  Truck, 
  SlidersHorizontal,
  Search, 
  Calendar, 
  FileText,
  DollarSign
} from 'lucide-react';
import { StockMovement, MovementType } from '../types';
import { formatCurrency } from '../services/storage';

interface MovementHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  movements: StockMovement[];
}

export const MovementHistoryModal: React.FC<MovementHistoryModalProps> = ({
  isOpen,
  onClose,
  movements,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  if (!isOpen) return null;

  const filtered = movements.filter(m => {
    const matchesSearch = 
      m.item_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.item_sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (m.document_number && m.document_number.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (m.reason && m.reason.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesType = typeFilter === 'all' || m.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const getBadgeForType = (type: MovementType) => {
    switch (type) {
      case 'saida_venda':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-300 flex items-center space-x-1">
            <ArrowDownCircle className="w-3 h-3 mr-1 text-amber-600" /> Venda Atacado (Saída)
          </span>
        );
      case 'recebimento_transito':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-50 text-sky-800 border border-sky-300 flex items-center space-x-1">
            <Truck className="w-3 h-3 mr-1 text-sky-600" /> Recebimento Doca (Entrada)
          </span>
        );
      case 'entrada_nf':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-300 flex items-center space-x-1">
            <ArrowUpCircle className="w-3 h-3 mr-1 text-emerald-600" /> Entrada por Compra/NF
          </span>
        );
      case 'pedido_compras':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-800 border border-indigo-300 flex items-center space-x-1">
            <Truck className="w-3 h-3 mr-1 text-indigo-600" /> Pedido Despachado
          </span>
        );
      case 'saida_perda':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-800 border border-rose-300 flex items-center space-x-1">
            <ArrowDownCircle className="w-3 h-3 mr-1 text-rose-600" /> Baixa / Quebra
          </span>
        );
      case 'ajuste_inventario':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-purple-800 border border-purple-300 flex items-center space-x-1">
            <SlidersHorizontal className="w-3 h-3 mr-1 text-purple-600" /> Ajuste de Balanço
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <History className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Histórico & Auditoria de Movimentações
              </h2>
              <p className="text-[11px] text-slate-500">
                Registro detalhado de todas as entradas, descarregamentos de cargas, vendas e ajustes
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

        {/* Filters */}
        <div className="p-3 bg-slate-50/70 border-b border-slate-200 flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por produto, SKU, documento ou motivo..."
              className="w-full pl-8 pr-2.5 py-1 bg-white border border-slate-300 rounded-md text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-white border border-slate-300 text-slate-800 text-xs rounded-md px-2.5 py-1 focus:outline-none focus:ring-1 focus:ring-amber-500"
          >
            <option value="all">Todos os Tipos de Operação</option>
            <option value="saida_venda">Vendas no Atacado</option>
            <option value="recebimento_transito">Recebimento de Cargas</option>
            <option value="entrada_nf">Entradas por Compra/NF</option>
            <option value="pedido_compras">Pedidos ao Fornecedor</option>
            <option value="ajuste_inventario">Ajustes de Inventário</option>
            <option value="saida_perda">Baixas por Avaria</option>
          </select>
        </div>

        {/* Movement List */}
        <div className="p-4 overflow-y-auto space-y-2.5">
          {filtered.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <History className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              <p className="text-xs font-semibold text-slate-600">Nenhuma movimentação registrada</p>
              <p className="text-[11px]">Realize operações de entrada ou saída para gerar registros de auditoria.</p>
            </div>
          ) : (
            filtered.map((mov) => (
              <div
                key={mov.id}
                className="bg-white border border-slate-200 hover:border-slate-300 rounded-lg p-3 transition-all space-y-1.5 shadow-2xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                  <div className="flex items-center space-x-2">
                    {getBadgeForType(mov.type)}
                    <span className="font-bold text-slate-900 text-xs">
                      {mov.item_name}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1.5 text-[11px] text-slate-500">
                    <Calendar className="w-3 h-3" />
                    <span>{new Date(mov.created_at).toLocaleString('pt-BR')}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-1.5 border-t border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-medium block">SKU / Ref</span>
                    <span className="font-mono text-slate-700">{mov.item_sku}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-medium block">Quantidade</span>
                    <span className="font-bold text-slate-900 text-xs">
                      {mov.quantity} {mov.unit}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-medium block">Valor Total</span>
                    <span className="font-bold text-emerald-700">
                      {formatCurrency(mov.total_price)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-medium block">Documento</span>
                    <span className="text-slate-700 font-mono">{mov.document_number || 'Sem documento'}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-600 bg-slate-50 px-2 py-1 rounded border border-slate-100">
                  <span><strong>Motivo:</strong> {mov.reason}</span>
                  <span className="text-slate-400">{mov.user_name}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-md text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
};
