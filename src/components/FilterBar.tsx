import React from 'react';
import { 
  Search, 
  Filter, 
  Layers, 
  Truck, 
  AlertTriangle, 
  LayoutGrid, 
  Table, 
  Download, 
  Printer, 
  ArrowUpDown,
  X
} from 'lucide-react';

export type StatusFilterType = 'all' | 'in_stock' | 'incoming' | 'critical' | 'out_of_stock';
export type ViewMode = 'table' | 'grid';
export type SortOption = 'name_asc' | 'stock_asc' | 'stock_desc' | 'incoming_desc' | 'value_desc' | 'updated_desc';

interface FilterBarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  statusFilter: StatusFilterType;
  onStatusFilterChange: (status: StatusFilterType) => void;
  categoryFilter: string;
  onCategoryFilterChange: (cat: string) => void;
  categories: string[];
  supplierFilter: string;
  onSupplierFilterChange: (sup: string) => void;
  suppliers: string[];
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  onExportCSV: () => void;
  onPrint: () => void;
  totalFilteredCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  categories,
  supplierFilter,
  onSupplierFilterChange,
  suppliers,
  viewMode,
  onViewModeChange,
  sortBy,
  onSortChange,
  onExportCSV,
  onPrint,
  totalFilteredCount,
}) => {
  return (
    <div id="stock-filter-bar" className="bg-white border border-slate-200 rounded-xl p-3 space-y-2.5 shadow-xs">
      
      {/* Search & Top Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-2.5">
        
        {/* Search Bar */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            id="input-search-items"
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar por nome do produto, SKU, código de barras (EAN), localização ou fornecedor..."
            className="w-full pl-9 pr-8 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all"
          />
          {searchTerm && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Categories & Suppliers Dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          
          {/* Category */}
          <select
            id="select-category-filter"
            value={categoryFilter}
            onChange={(e) => onCategoryFilterChange(e.target.value)}
            className="bg-slate-50 border border-slate-300 text-slate-800 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-600 focus:bg-white"
          >
            <option value="all">Todas as Categorias</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* Supplier */}
          <select
            id="select-supplier-filter"
            value={supplierFilter}
            onChange={(e) => onSupplierFilterChange(e.target.value)}
            className="bg-slate-50 border border-slate-300 text-slate-800 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-600 focus:bg-white max-w-[160px] truncate"
          >
            <option value="all">Todos os Fornecedores</option>
            {suppliers.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          {/* Sort By */}
          <select
            id="select-sort-by"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="bg-slate-50 border border-slate-300 text-slate-800 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-600 focus:bg-white"
          >
            <option value="updated_desc">Mais Recentes</option>
            <option value="name_asc">Nome (A - Z)</option>
            <option value="stock_asc">Menor Estoque (Físico)</option>
            <option value="stock_desc">Maior Estoque (Físico)</option>
            <option value="incoming_desc">Maior Volume Chegando</option>
            <option value="value_desc">Maior Valor Total (R$)</option>
          </select>

          {/* View Toggle */}
          <div className="flex items-center bg-slate-100 border border-slate-200 rounded-lg p-0.5">
            <button
              id="btn-view-table"
              onClick={() => onViewModeChange('table')}
              className={`p-1.5 rounded-md text-xs transition-colors ${
                viewMode === 'table' ? 'bg-white text-indigo-700 shadow-xs font-semibold' : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Visualização em Tabela Detalhada"
            >
              <Table className="w-3.5 h-3.5" />
            </button>
            <button
              id="btn-view-grid"
              onClick={() => onViewModeChange('grid')}
              className={`p-1.5 rounded-md text-xs transition-colors ${
                viewMode === 'grid' ? 'bg-white text-indigo-700 shadow-xs font-semibold' : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Visualização em Cards"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Export Actions */}
          <button
            id="btn-export-csv"
            onClick={onExportCSV}
            className="p-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 rounded-lg text-xs transition-colors"
            title="Exportar dados para planilha CSV"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          <button
            id="btn-print-inventory"
            onClick={onPrint}
            className="p-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 rounded-lg text-xs transition-colors"
            title="Imprimir Espelho de Estoque / Romaneio"
          >
            <Printer className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            id="tab-filter-all"
            onClick={() => onStatusFilterChange('all')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
              statusFilter === 'all'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Todos os Itens
          </button>

          <button
            id="tab-filter-in-stock"
            onClick={() => onStatusFilterChange('in_stock')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
              statusFilter === 'in_stock'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            📦 Em Estoque
          </button>

          <button
            id="tab-filter-incoming"
            onClick={() => onStatusFilterChange('incoming')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center space-x-1 transition-all ${
              statusFilter === 'incoming'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100'
            }`}
          >
            <Truck className="w-3 h-3" />
            <span>A Caminho / Chegando</span>
          </button>

          <button
            id="tab-filter-critical"
            onClick={() => onStatusFilterChange('critical')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center space-x-1 transition-all ${
              statusFilter === 'critical'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
            }`}
          >
            <AlertTriangle className="w-3 h-3" />
            <span>Abaixo do Mínimo</span>
          </button>

          <button
            id="tab-filter-out-of-stock"
            onClick={() => onStatusFilterChange('out_of_stock')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
              statusFilter === 'out_of_stock'
                ? 'bg-slate-700 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Zerados
          </button>
        </div>

        <div className="text-xs text-slate-500">
          Exibindo <strong className="text-slate-900 font-bold">{totalFilteredCount}</strong> produtos
        </div>
      </div>

    </div>
  );
};
