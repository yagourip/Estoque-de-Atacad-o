import React, { useState, useEffect } from 'react';
import { 
  X, 
  ArrowDownCircle, 
  ArrowUpCircle, 
  Truck, 
  Trash2, 
  SlidersHorizontal,
  CheckCircle2,
  FileText,
  AlertCircle
} from 'lucide-react';
import { StockItem, StockMovement, MovementType } from '../types';
import { formatCurrency } from '../services/storage';

interface StockMovementModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: StockItem | null;
  onConfirmMovement: (updatedItem: StockItem, movement: StockMovement) => void;
}

export const StockMovementModal: React.FC<StockMovementModalProps> = ({
  isOpen,
  onClose,
  item,
  onConfirmMovement,
}) => {
  const [movementType, setMovementType] = useState<MovementType>('saida_venda');
  const [quantity, setQuantity] = useState<number>(1);
  const [documentNumber, setDocumentNumber] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [customPrice, setCustomPrice] = useState<number>(0);
  const [expectedArrival, setExpectedArrival] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (item) {
      setQuantity(item.wholesale_min_qty || 1);
      setCustomPrice(item.wholesale_price);
      setMovementType('saida_venda');
      setDocumentNumber(`PED-${Math.floor(1000 + Math.random() * 9000)}`);
      setReason('');
      setExpectedArrival(new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]);
      setError('');
    }
  }, [item, isOpen]);

  if (!isOpen || !item) return null;

  const currentStock = Number(item.quantity_current) || 0;
  const currentIncoming = Number(item.quantity_incoming) || 0;

  let newCalculatedStock = currentStock;
  let newCalculatedIncoming = currentIncoming;

  if (movementType === 'saida_venda' || movementType === 'saida_perda') {
    newCalculatedStock = Math.max(0, currentStock - quantity);
  } else if (movementType === 'entrada_nf') {
    newCalculatedStock = currentStock + quantity;
  } else if (movementType === 'pedido_compras') {
    newCalculatedIncoming = currentIncoming + quantity;
  } else if (movementType === 'ajuste_inventario') {
    newCalculatedStock = quantity; // Absolute adjustment
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity <= 0 && movementType !== 'ajuste_inventario') {
      setError('A quantidade deve ser maior que zero.');
      return;
    }
    if ((movementType === 'saida_venda' || movementType === 'saida_perda') && quantity > currentStock) {
      setError(`Estoque físico insuficiente (${currentStock} ${item.unit} disponíveis).`);
      return;
    }

    const updatedItem: StockItem = {
      ...item,
      quantity_current: newCalculatedStock,
      quantity_incoming: newCalculatedIncoming,
      expected_arrival_date: movementType === 'pedido_compras' && expectedArrival 
        ? new Date(expectedArrival).toISOString() 
        : item.expected_arrival_date,
      updated_at: new Date().toISOString(),
    };

    const unitPrice = movementType === 'saida_venda' ? (customPrice || item.wholesale_price) : item.cost_price;

    const defaultReasons: Record<MovementType, string> = {
      saida_venda: `Venda Atacado (${documentNumber || 'Balcão'})`,
      saida_perda: `Baixa por avaria/quebra de embalagem (${documentNumber || 'Almoxarifado'})`,
      entrada_nf: `Entrada física no estoque (${documentNumber || 'NF-e'})`,
      recebimento_transito: `Descarregamento de carga em trânsito (${documentNumber})`,
      pedido_compras: `Novo pedido de compras despachado pelo fornecedor (${documentNumber})`,
      ajuste_inventario: `Ajuste de inventário físico / contagem de prateleira (${documentNumber || 'Auditoria'})`,
    };

    const movement: StockMovement = {
      id: `mov-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      item_id: item.id,
      item_name: item.name,
      item_sku: item.sku,
      type: movementType,
      quantity: movementType === 'ajuste_inventario' ? Math.abs(quantity - currentStock) : quantity,
      unit: item.unit,
      unit_price: unitPrice,
      total_price: quantity * unitPrice,
      reason: reason.trim() || defaultReasons[movementType],
      document_number: documentNumber,
      user_name: 'Operador de Estoque',
      created_at: new Date().toISOString(),
    };

    onConfirmMovement(updatedItem, movement);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Registrar Movimentação de Estoque
            </h2>
            <p className="text-[11px] text-slate-500 truncate max-w-sm">
              {item.name} ({item.sku})
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          
          {error && (
            <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Current Stock Preview */}
          <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-center">
            <div>
              <span className="text-[10px] text-slate-500 font-medium uppercase block">Estoque Físico Atual</span>
              <span className="text-sm font-extrabold text-emerald-700">
                {currentStock} {item.unit}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-medium uppercase block">Estoque Mínimo</span>
              <span className="text-sm font-extrabold text-amber-700">
                {item.min_stock} {item.unit}
              </span>
            </div>
          </div>

          {/* Movement Type Selection */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Tipo de Movimentação *
            </label>
            <div className="grid grid-cols-2 gap-2">
              
              <button
                type="button"
                onClick={() => setMovementType('saida_venda')}
                className={`p-2 rounded-lg border text-left flex items-center space-x-2 text-xs transition-all ${
                  movementType === 'saida_venda'
                    ? 'bg-amber-50 border-amber-400 text-amber-900 font-bold shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <ArrowDownCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Venda Atacado (Saída)</span>
              </button>

              <button
                type="button"
                onClick={() => setMovementType('entrada_nf')}
                className={`p-2 rounded-lg border text-left flex items-center space-x-2 text-xs transition-all ${
                  movementType === 'entrada_nf'
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <ArrowUpCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Entrada / Compra</span>
              </button>

              <button
                type="button"
                onClick={() => setMovementType('pedido_compras')}
                className={`p-2 rounded-lg border text-left flex items-center space-x-2 text-xs transition-all ${
                  movementType === 'pedido_compras'
                    ? 'bg-sky-50 border-sky-400 text-sky-900 font-bold shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Truck className="w-4 h-4 text-sky-600 shrink-0" />
                <span>Novo Pedido (A Caminho)</span>
              </button>

              <button
                type="button"
                onClick={() => setMovementType('ajuste_inventario')}
                className={`p-2 rounded-lg border text-left flex items-center space-x-2 text-xs transition-all ${
                  movementType === 'ajuste_inventario'
                    ? 'bg-purple-50 border-purple-400 text-purple-900 font-bold shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4 text-purple-600 shrink-0" />
                <span>Ajuste de Balanço Físico</span>
              </button>

            </div>
          </div>

          {/* Quantity Input */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              {movementType === 'ajuste_inventario' ? 'Nova Quantidade Contada no Balanço' : 'Quantidade *'}
            </label>
            <div className="relative">
              <input
                type="number"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-md text-sm font-extrabold text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <span className="absolute right-2.5 top-1.5 text-xs text-slate-500 font-semibold">
                {item.unit}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] mt-1 text-slate-500">
              <span>Resultado após operação:</span>
              <strong className="text-slate-900 font-bold">
                {movementType === 'pedido_compras' ? `${newCalculatedIncoming} ${item.unit} a caminho` : `${newCalculatedStock} ${item.unit} em estoque`}
              </strong>
            </div>
          </div>

          {/* Expected arrival if pedido_compras */}
          {movementType === 'pedido_compras' && (
            <div>
              <label className="block text-[11px] font-semibold text-sky-800 mb-1">
                Data Prevista de Entrega da Carga
              </label>
              <input
                type="date"
                value={expectedArrival}
                onChange={(e) => setExpectedArrival(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-sky-500"
              />
            </div>
          )}

          {/* Document & Reason */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Documento / NF-e / Pedido
              </label>
              <input
                type="text"
                value={documentNumber}
                onChange={(e) => setDocumentNumber(e.target.value)}
                placeholder="Ex: NF-e 049219"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Motivo / Justificativa
              </label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Ex: Atendimento a cliente atacado"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-md text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex items-center space-x-1.5 px-4 py-1.5 rounded-md text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-all active:scale-95"
            >
              <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Confirmar Movimentação</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
