import React from 'react';
import { 
  Truck, 
  AlertTriangle, 
  Edit, 
  Trash2, 
  ArrowDownCircle, 
  ArrowUpCircle, 
  MapPin, 
  Calendar, 
  Barcode, 
  CheckCircle2,
  PackageCheck,
  TrendingUp,
  Boxes
} from 'lucide-react';
import { StockItem } from '../types';
import { formatCurrency, formatQuantity } from '../services/storage';

interface ItemTableViewProps {
  items: StockItem[];
  onEditItem: (item: StockItem) => void;
  onDeleteItem: (id: string, name: string) => void;
  onReceiveShipment: (item: StockItem) => void;
  onMovement: (item: StockItem) => void;
}

export const ItemTableView: React.FC<ItemTableViewProps> = ({
  items,
  onEditItem,
  onDeleteItem,
  onReceiveShipment,
  onMovement,
}) => {
  if (items.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-xs">
        <Boxes className="w-10 h-10 text-slate-400 mx-auto mb-2.5" />
        <h3 className="text-sm font-bold text-slate-700">Nenhum item encontrado</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
          Tente ajustar os filtros de busca, categoria ou cadastre um novo item no estoque.
        </p>
      </div>
    );
  }

  return (
    <div id="items-table-container" className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-700">
          
          <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] font-bold border-b border-slate-200">
            <tr>
              <th className="py-2.5 px-3.5">Produto & Identificação</th>
              <th className="py-2.5 px-3">Localização</th>
              <th className="py-2.5 px-3 text-center">Estoque Físico</th>
              <th className="py-2.5 px-3 text-center">A Caminho / Chegando</th>
              <th className="py-2.5 px-3">Custo & Venda Atacado</th>
              <th className="py-2.5 px-3">Validade / Lote</th>
              <th className="py-2.5 px-3.5 text-right">Ações</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {items.map((item) => {
              const isBelowMin = Number(item.quantity_current) <= Number(item.min_stock);
              const isOutOfStock = Number(item.quantity_current) === 0;
              const hasIncoming = Number(item.quantity_incoming) > 0;
              const profitMargin = item.cost_price > 0 
                ? (((item.wholesale_price - item.cost_price) / item.cost_price) * 100).toFixed(1)
                : '0.0';

              const stockPercent = item.max_stock > 0 
                ? Math.min(100, Math.round((item.quantity_current / item.max_stock) * 100))
                : Math.min(100, Math.round((item.quantity_current / (item.min_stock * 2 || 1)) * 50));

              return (
                <tr 
                  key={item.id}
                  className="hover:bg-slate-50/80 transition-colors group"
                >
                  
                  {/* Produto & SKU */}
                  <td className="py-2.5 px-3.5">
                    <div className="flex flex-col space-y-0.5">
                      <div className="flex items-center space-x-1.5">
                        <span className="font-bold text-slate-900 text-xs sm:text-sm group-hover:text-indigo-600 transition-colors">
                          {item.name}
                        </span>
                        
                        {/* Status Badges */}
                        {isOutOfStock ? (
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            Esgotado
                          </span>
                        ) : isBelowMin ? (
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 flex items-center space-x-1">
                            <AlertTriangle className="w-2.5 h-2.5 mr-0.5 text-amber-600" />
                            Abaixo do Mínimo
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Normal
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                        <span className="bg-slate-100 px-1 py-0.2 rounded font-mono text-slate-700 text-[10px] font-semibold">
                          SKU: {item.sku}
                        </span>
                        {item.barcode && (
                          <span className="flex items-center space-x-0.5 text-slate-500 text-[10px]">
                            <Barcode className="w-3 h-3 text-slate-400" />
                            <span>{item.barcode}</span>
                          </span>
                        )}
                        <span className="text-indigo-600 font-medium">
                          {item.category}
                        </span>
                        <span>•</span>
                        <span className="text-slate-500">
                          {item.supplier}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Localização no Galpão */}
                  <td className="py-2.5 px-3">
                    <div className="flex items-center space-x-1 text-slate-800">
                      <MapPin className="w-3 h-3 text-amber-500 shrink-0" />
                      <span className="text-xs font-semibold">{item.location || 'Não especificada'}</span>
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Emb: {item.unit} ({item.items_per_box} un/cx)
                    </div>
                  </td>

                  {/* Estoque Físico x Mínimo */}
                  <td className="py-2.5 px-3 text-center">
                    <div className="inline-flex flex-col items-center">
                      <div className="flex items-baseline space-x-1">
                        <span className={`text-sm sm:text-base font-extrabold ${
                          isOutOfStock ? 'text-rose-600' : isBelowMin ? 'text-amber-600' : 'text-emerald-700'
                        }`}>
                          {item.quantity_current}
                        </span>
                        <span className="text-[10px] text-slate-500 font-medium">{item.unit}</span>
                      </div>

                      {/* Stock Bar vs Min */}
                      <div className="w-20 bg-slate-100 border border-slate-200 h-1.5 rounded-full mt-1 overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${
                            isOutOfStock ? 'bg-rose-500' : isBelowMin ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.max(5, stockPercent)}%` }}
                        />
                      </div>
                      
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        Mínimo: <strong className="text-slate-700">{item.min_stock} {item.unit}</strong>
                      </div>
                    </div>
                  </td>

                  {/* A Caminho / Chegando */}
                  <td className="py-2.5 px-3 text-center">
                    {hasIncoming ? (
                      <div className="inline-flex flex-col items-center bg-sky-50 border border-sky-200 rounded-md p-1">
                        <div className="flex items-center space-x-1 text-sky-800 font-bold text-[11px]">
                          <Truck className="w-3 h-3 text-sky-600" />
                          <span>+{item.quantity_incoming} {item.unit}</span>
                        </div>
                        {item.expected_arrival_date && (
                          <div className="flex items-center space-x-1 text-[10px] text-sky-700 mt-0.5">
                            <Calendar className="w-2.5 h-2.5" />
                            <span>
                              {new Date(item.expected_arrival_date).toLocaleDateString('pt-BR')}
                            </span>
                          </div>
                        )}
                        <button
                          onClick={() => onReceiveShipment(item)}
                          className="mt-1 text-[10px] font-bold text-white bg-sky-600 hover:bg-sky-700 px-2 py-0.5 rounded transition-colors shadow-xs"
                          title="Dar entrada imediata desta remessa em estoque"
                        >
                          Receber Carga
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400 italic">Sem remessa</span>
                    )}
                  </td>

                  {/* Custo & Venda Atacado */}
                  <td className="py-2.5 px-3">
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold text-slate-900">
                        Atacado: <span className="text-slate-900 font-extrabold">{formatCurrency(item.wholesale_price)}</span>
                        <span className="text-[10px] text-slate-500 font-normal"> (min. {item.wholesale_min_qty} {item.unit})</span>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Custo: {formatCurrency(item.cost_price)} / {item.unit}
                      </div>
                      <div className="flex items-center text-[10px] text-emerald-700 font-semibold">
                        <TrendingUp className="w-2.5 h-2.5 mr-0.5 text-emerald-600" />
                        Margem: +{profitMargin}% ({formatCurrency(item.wholesale_price - item.cost_price)}/un)
                      </div>
                    </div>
                  </td>

                  {/* Validade / Lote */}
                  <td className="py-2.5 px-3">
                    <div className="text-xs text-slate-700">
                      {item.expiration_date ? (
                        <span className="text-slate-700 font-medium">
                          {new Date(item.expiration_date).toLocaleDateString('pt-BR')}
                        </span>
                      ) : (
                        <span className="text-slate-400">N/A</span>
                      )}
                    </div>
                    {item.batch_number && (
                      <div className="text-[10px] font-mono text-slate-500 mt-0.5">
                        Lote: {item.batch_number}
                      </div>
                    )}
                  </td>

                  {/* Ações */}
                  <td className="py-2.5 px-3.5 text-right">
                    <div className="flex items-center justify-end space-x-1">
                      
                      {/* Movimentar Estoque */}
                      <button
                        id={`btn-move-${item.id}`}
                        onClick={() => onMovement(item)}
                        className="p-1 rounded-md bg-slate-100 border border-slate-200 text-slate-700 hover:text-indigo-600 hover:bg-slate-200 transition-colors"
                        title="Registrar Movimentação (Entrada / Saída / Venda / Ajuste)"
                      >
                        <ArrowUpDown className="w-3.5 h-3.5" />
                      </button>

                      {/* Editar Item */}
                      <button
                        id={`btn-edit-${item.id}`}
                        onClick={() => onEditItem(item)}
                        className="p-1 rounded-md bg-slate-100 border border-slate-200 text-slate-700 hover:text-amber-600 hover:bg-slate-200 transition-colors"
                        title="Editar Informações do Produto"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>

                      {/* Excluir Item */}
                      <button
                        id={`btn-delete-${item.id}`}
                        onClick={() => onDeleteItem(item.id, item.name)}
                        className="p-1 rounded-md bg-slate-100 border border-slate-200 text-slate-700 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Excluir Produto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                    </div>
                  </td>

                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

function ArrowUpDown({ className }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m21 16-4 4-4-4"/><path d="M17 20V4"/><path d="m3 8 4-4 4 4"/><path d="M7 4v16"/>
    </svg>
  );
}
