import React from 'react';
import { 
  Truck, 
  AlertTriangle, 
  Edit, 
  Trash2, 
  MapPin, 
  Barcode, 
  TrendingUp,
  Package,
  Calendar,
  Layers,
  ArrowDownCircle,
  ArrowUpCircle
} from 'lucide-react';
import { StockItem } from '../types';
import { formatCurrency } from '../services/storage';

interface ItemCardProps {
  item: StockItem;
  onEditItem: (item: StockItem) => void;
  onDeleteItem: (id: string, name: string) => void;
  onReceiveShipment: (item: StockItem) => void;
  onMovement: (item: StockItem) => void;
}

export const ItemCard: React.FC<ItemCardProps> = ({
  item,
  onEditItem,
  onDeleteItem,
  onReceiveShipment,
  onMovement,
}) => {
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
    <div className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-3.5 transition-all flex flex-col justify-between space-y-2.5 relative group shadow-xs hover:shadow-md">
      
      {/* Top Header */}
      <div>
        <div className="flex items-start justify-between gap-2">
          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
            {item.category}
          </span>

          {/* Status Badge */}
          {isOutOfStock ? (
            <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
              Esgotado
            </span>
          ) : isBelowMin ? (
            <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 flex items-center space-x-0.5">
              <AlertTriangle className="w-2.5 h-2.5 mr-0.5 text-amber-600" />
              Abaixo do Mínimo
            </span>
          ) : (
            <span className="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              Disponível
            </span>
          )}
        </div>

        {/* Product Title */}
        <h3 className="font-bold text-slate-900 text-sm mt-1.5 line-clamp-2 leading-snug group-hover:text-indigo-600 transition-colors">
          {item.name}
        </h3>

        {/* SKU & Barcode */}
        <div className="flex items-center space-x-1.5 text-[11px] text-slate-500 mt-0.5 font-mono">
          <span className="font-semibold">SKU: {item.sku}</span>
          {item.barcode && <span>• EAN: {item.barcode}</span>}
        </div>
      </div>

      {/* Stock Barometer */}
      <div className="bg-slate-50 p-2 rounded-lg border border-slate-200 space-y-1">
        <div className="flex items-baseline justify-between">
          <span className="text-[11px] text-slate-500 font-medium">Estoque Físico Atual:</span>
          <div className="flex items-baseline space-x-1">
            <span className={`text-base sm:text-lg font-black ${
              isOutOfStock ? 'text-rose-600' : isBelowMin ? 'text-amber-600' : 'text-emerald-700'
            }`}>
              {item.quantity_current}
            </span>
            <span className="text-xs text-slate-500 font-medium">{item.unit}</span>
          </div>
        </div>

        {/* Bar */}
        <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full ${
              isOutOfStock ? 'bg-rose-500' : isBelowMin ? 'bg-amber-500' : 'bg-emerald-500'
            }`}
            style={{ width: `${Math.max(5, stockPercent)}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[10px] text-slate-500">
          <span>Estoque Mínimo: <strong className="text-slate-700">{item.min_stock} {item.unit}</strong></span>
          <span>Emb: {item.items_per_box} un</span>
        </div>
      </div>

      {/* Incoming Shipment Info */}
      {hasIncoming && (
        <div className="bg-sky-50 border border-sky-200 rounded-lg p-2 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Truck className="w-4 h-4 text-sky-600 shrink-0" />
            <div>
              <div className="text-xs font-bold text-sky-900">
                +{item.quantity_incoming} {item.unit} a caminho
              </div>
              {item.expected_arrival_date && (
                <div className="text-[10px] text-sky-700">
                  Previsão: {new Date(item.expected_arrival_date).toLocaleDateString('pt-BR')}
                </div>
              )}
            </div>
          </div>
          <button
            onClick={() => onReceiveShipment(item)}
            className="text-[10px] font-bold text-white bg-sky-600 hover:bg-sky-700 px-2 py-1 rounded transition-colors shadow-xs"
          >
            Receber
          </button>
        </div>
      )}

      {/* Price & Values */}
      <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100 text-xs">
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Preço Atacado</span>
          <span className="font-black text-slate-900 text-sm">
            {formatCurrency(item.wholesale_price)}
          </span>
          <span className="text-[10px] text-slate-500 block">min. {item.wholesale_min_qty} {item.unit}</span>
        </div>

        <div>
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Custo Unitário</span>
          <span className="font-semibold text-slate-800">
            {formatCurrency(item.cost_price)}
          </span>
          <span className="text-[10px] text-emerald-700 font-bold flex items-center mt-0.5">
            <TrendingUp className="w-2.5 h-2.5 mr-0.5 text-emerald-600" /> +{profitMargin}%
          </span>
        </div>
      </div>

      {/* Warehouse Location & Supplier */}
      <div className="text-[11px] text-slate-500 space-y-0.5">
        <div className="flex items-center space-x-1.5 truncate">
          <MapPin className="w-3 h-3 text-amber-500 shrink-0" />
          <span className="truncate text-slate-700 font-medium">{item.location || 'Sem localização definida'}</span>
        </div>
        <div className="text-[10px] text-slate-500 truncate">
          Fornecedor: {item.supplier || 'N/A'}
        </div>
      </div>

      {/* Actions Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
        <button
          onClick={() => onMovement(item)}
          className="flex items-center space-x-1 text-xs font-semibold text-slate-700 hover:text-indigo-600 bg-slate-100 hover:bg-slate-200 border border-slate-200 px-2.5 py-1 rounded-md transition-colors"
        >
          <Package className="w-3.5 h-3.5" />
          <span>Movimentar</span>
        </button>

        <div className="flex items-center space-x-1">
          <button
            onClick={() => onEditItem(item)}
            className="p-1 rounded-md bg-slate-100 border border-slate-200 text-slate-700 hover:text-amber-600 hover:bg-slate-200 transition-colors"
            title="Editar Item"
          >
            <Edit className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDeleteItem(item.id, item.name)}
            className="p-1 rounded-md bg-slate-100 border border-slate-200 text-slate-700 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            title="Excluir Item"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

    </div>
  );
};
