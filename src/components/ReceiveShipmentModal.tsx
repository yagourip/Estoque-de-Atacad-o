import React, { useState, useEffect } from 'react';
import { 
  X, 
  Truck, 
  PackageCheck, 
  MapPin, 
  FileText, 
  Calendar, 
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { StockItem, StockMovement } from '../types';
import { formatCurrency, formatQuantity } from '../services/storage';

interface ReceiveShipmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: StockItem[];
  preselectedItem: StockItem | null;
  onConfirmReceipt: (updatedItem: StockItem, movement: StockMovement) => void;
}

export const ReceiveShipmentModal: React.FC<ReceiveShipmentModalProps> = ({
  isOpen,
  onClose,
  items,
  preselectedItem,
  onConfirmReceipt,
}) => {
  const [selectedItemId, setSelectedItemId] = useState<string>('');
  const [receivedQty, setReceivedQty] = useState<number>(0);
  const [documentNumber, setDocumentNumber] = useState<string>('');
  const [palletLocation, setPalletLocation] = useState<string>('');
  const [batchNumber, setBatchNumber] = useState<string>('');
  const [expirationDate, setExpirationDate] = useState<string>('');
  const [receiptNotes, setReceiptNotes] = useState<string>('');
  const [error, setError] = useState<string>('');

  const incomingItems = items.filter(i => Number(i.quantity_incoming) > 0);

  useEffect(() => {
    if (preselectedItem) {
      setSelectedItemId(preselectedItem.id);
      setReceivedQty(Number(preselectedItem.quantity_incoming) || 1);
      setPalletLocation(preselectedItem.location || '');
      setBatchNumber(preselectedItem.batch_number || `LOT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`);
      setExpirationDate(preselectedItem.expiration_date ? preselectedItem.expiration_date.split('T')[0] : '');
    } else if (incomingItems.length > 0) {
      const first = incomingItems[0];
      setSelectedItemId(first.id);
      setReceivedQty(Number(first.quantity_incoming) || 1);
      setPalletLocation(first.location || '');
      setBatchNumber(first.batch_number || `LOT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`);
      setExpirationDate(first.expiration_date ? first.expiration_date.split('T')[0] : '');
    } else if (items.length > 0) {
      setSelectedItemId(items[0].id);
      setReceivedQty(10);
      setPalletLocation(items[0].location || '');
      setBatchNumber(`LOT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`);
      setExpirationDate('');
    }
    setDocumentNumber(`NF-e ${Math.floor(100000 + Math.random() * 900000)}`);
    setError('');
  }, [preselectedItem, isOpen]);

  const currentItem = items.find(i => i.id === selectedItemId);

  const handleItemSelect = (id: string) => {
    setSelectedItemId(id);
    const item = items.find(i => i.id === id);
    if (item) {
      setReceivedQty(Number(item.quantity_incoming) > 0 ? Number(item.quantity_incoming) : 10);
      setPalletLocation(item.location || '');
      if (item.batch_number) setBatchNumber(item.batch_number);
      if (item.expiration_date) setExpirationDate(item.expiration_date.split('T')[0]);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentItem) {
      setError('Selecione um produto para dar entrada.');
      return;
    }
    if (receivedQty <= 0) {
      setError('A quantidade recebida deve ser maior que zero.');
      return;
    }

    const prevCurrent = Number(currentItem.quantity_current) || 0;
    const prevIncoming = Number(currentItem.quantity_incoming) || 0;
    
    // Decrease incoming quantity up to receivedQty
    const newIncoming = Math.max(0, prevIncoming - receivedQty);
    const newCurrent = prevCurrent + receivedQty;

    const updatedItem: StockItem = {
      ...currentItem,
      quantity_current: newCurrent,
      quantity_incoming: newIncoming,
      expected_arrival_date: newIncoming === 0 ? null : currentItem.expected_arrival_date,
      location: palletLocation || currentItem.location,
      batch_number: batchNumber || currentItem.batch_number,
      expiration_date: expirationDate ? new Date(expirationDate).toISOString() : currentItem.expiration_date,
      updated_at: new Date().toISOString(),
    };

    const movement: StockMovement = {
      id: `mov-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      item_id: currentItem.id,
      item_name: currentItem.name,
      item_sku: currentItem.sku,
      type: prevIncoming > 0 ? 'recebimento_transito' : 'entrada_nf',
      quantity: receivedQty,
      unit: currentItem.unit,
      unit_price: currentItem.cost_price,
      total_price: receivedQty * currentItem.cost_price,
      reason: receiptNotes || `Conferência e descarregamento na Doca de Recebimento (${documentNumber})`,
      document_number: documentNumber,
      user_name: 'Conferente Almoxarifado',
      created_at: new Date().toISOString(),
    };

    onConfirmReceipt(updatedItem, movement);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Doca de Recebimento de Cargas
              </h2>
              <p className="text-[11px] text-slate-500">
                Conferência física, entrada em estoque e baixa de mercadorias a caminho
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          
          {error && (
            <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Pending Shipments Quick Bar */}
          {incomingItems.length > 0 && (
            <div className="bg-sky-50/70 border border-sky-200 rounded-lg p-2.5">
              <span className="text-[10px] font-bold text-sky-900 uppercase tracking-wider block mb-1.5">
                Mercadorias Aguardando Descarregamento ({incomingItems.length})
              </span>
              <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                {incomingItems.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleItemSelect(item.id)}
                    className={`px-2 py-0.5 rounded-md text-xs transition-all flex items-center space-x-1.5 ${
                      selectedItemId === item.id 
                        ? 'bg-sky-600 text-white font-bold shadow-xs' 
                        : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                    }`}
                  >
                    <span>{item.name.substring(0, 24)}...</span>
                    <span className="text-[10px] opacity-90 font-extrabold">+{item.quantity_incoming} {item.unit}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Item Selector */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Produto Selecionado *
            </label>
            <select
              value={selectedItemId}
              onChange={(e) => handleItemSelect(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500"
            >
              {items.map(item => (
                <option key={item.id} value={item.id}>
                  {item.name} | Estoque: {item.quantity_current} {item.unit} {item.quantity_incoming > 0 ? `(A Caminho: +${item.quantity_incoming} ${item.unit})` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Current Status Box */}
          {currentItem && (
            <div className="grid grid-cols-3 gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-center">
              <div>
                <span className="text-[10px] text-slate-500 font-medium uppercase block">Estoque Físico</span>
                <span className="text-sm font-extrabold text-emerald-700">
                  {currentItem.quantity_current} {currentItem.unit}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-medium uppercase block">A Caminho</span>
                <span className="text-sm font-extrabold text-sky-700">
                  {currentItem.quantity_incoming} {currentItem.unit}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-medium uppercase block">Novo Estoque</span>
                <span className="text-sm font-extrabold text-indigo-700">
                  {Number(currentItem.quantity_current) + Number(receivedQty || 0)} {currentItem.unit}
                </span>
              </div>
            </div>
          )}

          {/* Quantity & Document */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            
            <div>
              <label className="block text-[11px] font-bold text-sky-900 mb-1">
                Quantidade Recebida / Conferida *
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  value={receivedQty}
                  onChange={(e) => setReceivedQty(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-white border border-sky-400 rounded-md text-sm font-extrabold text-sky-950 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
                <span className="absolute right-2.5 top-1.5 text-xs text-slate-500 font-semibold">
                  {currentItem?.unit}
                </span>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5">
                Será adicionado ao estoque físico imediatamente.
              </p>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Nº Nota Fiscal / Romaneio / Doca
              </label>
              <input
                type="text"
                value={documentNumber}
                onChange={(e) => setDocumentNumber(e.target.value)}
                placeholder="Ex: NF-e 884920 ou Doca 02"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-sky-500"
              />
            </div>

          </div>

          {/* Location, Batch & Expiration */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Endereço no Galpão / Palete
              </label>
              <input
                type="text"
                value={palletLocation}
                onChange={(e) => setPalletLocation(e.target.value)}
                placeholder="Rua A - Palete 04"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-sky-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Número do Lote
              </label>
              <input
                type="text"
                value={batchNumber}
                onChange={(e) => setBatchNumber(e.target.value)}
                placeholder="LOT-2026-X"
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 font-mono focus:outline-none focus:ring-1 focus:ring-sky-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Data de Validade
              </label>
              <input
                type="date"
                value={expirationDate}
                onChange={(e) => setExpirationDate(e.target.value)}
                className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-sky-500"
              />
            </div>
          </div>

          {/* Receipt Notes */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Observações da Conferência
            </label>
            <input
              type="text"
              value={receiptNotes}
              onChange={(e) => setReceiptNotes(e.target.value)}
              placeholder="Ex: Carga conferida e sem avarias aparentes. Lote íntegro."
              className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-sky-500"
            />
          </div>

          {/* Action Buttons */}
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
              className="flex items-center space-x-1.5 px-4 py-1.5 rounded-md text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white shadow-xs transition-all active:scale-95"
            >
              <PackageCheck className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Confirmar Recebimento & Entrada</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
