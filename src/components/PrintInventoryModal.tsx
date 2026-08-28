import React from 'react';
import { X, Printer, Download, Boxes } from 'lucide-react';
import { StockItem } from '../types';
import { formatCurrency } from '../services/storage';

interface PrintInventoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: StockItem[];
}

export const PrintInventoryModal: React.FC<PrintInventoryModalProps> = ({
  isOpen,
  onClose,
  items,
}) => {
  if (!isOpen) return null;

  const totalCost = items.reduce((acc, i) => acc + (i.quantity_current * i.cost_price), 0);
  const totalWholesale = items.reduce((acc, i) => acc + (i.quantity_current * i.wholesale_price), 0);
  const totalUnits = items.reduce((acc, i) => acc + i.quantity_current, 0);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 print:p-0 print:bg-white print:fixed print:inset-0">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-5xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] print:max-h-none print:border-none print:shadow-none print:bg-white print:text-black">
        
        {/* Modal Controls (Hidden in print) */}
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between print:hidden">
          <div className="flex items-center space-x-2.5">
            <Boxes className="w-4 h-4 text-slate-700" />
            <h2 className="text-sm font-bold text-slate-900">
              Espelho Geral de Estoque & Romaneio Físico
            </h2>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir / Salvar PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Content */}
        <div className="p-5 overflow-y-auto print:p-0 print:overflow-visible space-y-3.5 print:text-black">
          
          {/* Header for print */}
          <div className="border-b border-slate-200 pb-2.5 flex justify-between items-start">
            <div>
              <h1 className="text-base font-bold text-slate-900 print:text-black">
                ATACADOSTOCK - RELATÓRIO OFICIAL DE ESTOQUE
              </h1>
              <p className="text-[11px] text-slate-500 print:text-gray-600">
                Data de Emissão: {new Date().toLocaleString('pt-BR')} | Total de SKUs: {items.length}
              </p>
            </div>
            <div className="text-right text-[11px] text-slate-600 print:text-gray-800">
              <div>Patrimônio a Custo: <strong className="text-slate-900">{formatCurrency(totalCost)}</strong></div>
              <div>Potencial Atacado: <strong className="text-slate-900">{formatCurrency(totalWholesale)}</strong></div>
              <div>Volume Físico: <strong className="text-slate-900">{totalUnits} fardos/caixas</strong></div>
            </div>
          </div>

          {/* Table */}
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-700 print:bg-gray-100 print:text-black border-b border-slate-200 font-semibold text-[11px]">
                <th className="py-2 px-2">SKU</th>
                <th className="py-2 px-2">Descrição do Produto</th>
                <th className="py-2 px-2">Categoria</th>
                <th className="py-2 px-2">Localização</th>
                <th className="py-2 px-2 text-center">Físico</th>
                <th className="py-2 px-2 text-center">Mínimo</th>
                <th className="py-2 px-2 text-center">A Caminho</th>
                <th className="py-2 px-2 text-right">Custo Unit.</th>
                <th className="py-2 px-2 text-right">Venda Atacado</th>
                <th className="py-2 px-2 text-right">Total Custo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 print:divide-gray-300 text-slate-800 print:text-black text-xs">
              {items.map(item => (
                <tr key={item.id} className="hover:bg-slate-50 print:hover:bg-transparent">
                  <td className="py-1.5 px-2 font-mono text-[11px] text-slate-600 font-semibold">{item.sku}</td>
                  <td className="py-1.5 px-2 font-semibold text-slate-900">{item.name}</td>
                  <td className="py-1.5 px-2 text-slate-600 text-[11px]">{item.category}</td>
                  <td className="py-1.5 px-2 text-[11px] text-slate-500">{item.location || '-'}</td>
                  <td className="py-1.5 px-2 text-center font-bold text-slate-900">
                    {item.quantity_current} {item.unit}
                  </td>
                  <td className="py-1.5 px-2 text-center text-slate-600">
                    {item.min_stock} {item.unit}
                  </td>
                  <td className="py-1.5 px-2 text-center text-sky-700 font-semibold">
                    {item.quantity_incoming > 0 ? `+${item.quantity_incoming} ${item.unit}` : '-'}
                  </td>
                  <td className="py-1.5 px-2 text-right text-slate-600">{formatCurrency(item.cost_price)}</td>
                  <td className="py-1.5 px-2 text-right font-bold text-slate-900">{formatCurrency(item.wholesale_price)}</td>
                  <td className="py-1.5 px-2 text-right font-bold text-emerald-700">
                    {formatCurrency(item.quantity_current * item.cost_price)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Signature lines for physical inventory check */}
          <div className="pt-6 grid grid-cols-2 gap-8 text-center text-xs text-slate-500 print:text-black">
            <div>
              <div className="border-t border-slate-300 print:border-black pt-1">
                Conferente Responsável (Assinatura)
              </div>
            </div>
            <div>
              <div className="border-t border-slate-300 print:border-black pt-1">
                Gerente de Operações / Almoxarifado
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
