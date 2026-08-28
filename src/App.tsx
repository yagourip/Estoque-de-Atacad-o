import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Header 
} from './components/Header';
import { 
  MetricCards 
} from './components/MetricCards';
import { 
  FilterBar, 
  StatusFilterType, 
  ViewMode, 
  SortOption 
} from './components/FilterBar';
import { 
  ItemTableView 
} from './components/ItemTableView';
import { 
  ItemCard 
} from './components/ItemCard';
import { 
  ItemModal 
} from './components/ItemModal';
import { 
  ReceiveShipmentModal 
} from './components/ReceiveShipmentModal';
import { 
  StockMovementModal 
} from './components/StockMovementModal';
import { 
  MovementHistoryModal 
} from './components/MovementHistoryModal';
import { 
  SupabaseConfigModal 
} from './components/SupabaseConfigModal';
import { 
  ReplenishmentReportModal 
} from './components/ReplenishmentReportModal';
import { 
  PrintInventoryModal 
} from './components/PrintInventoryModal';
import { 
  ToastContainer, 
  ToastMessage 
} from './components/Toast';
import { 
  StockItem, 
  StockMovement 
} from './types';
import { 
  loadItems, 
  saveItem, 
  deleteItem, 
  loadMovements, 
  addMovement, 
  calculateSummary,
  formatCurrency
} from './services/storage';
import { 
  AlertTriangle, 
  Truck, 
  Plus, 
  Sparkles, 
  RefreshCw,
  Boxes,
  Database
} from 'lucide-react';

export default function App() {
  const [items, setItems] = useState<StockItem[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [isSupabase, setIsSupabase] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Filters and sorting
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<StatusFilterType>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [supplierFilter, setSupplierFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('updated_desc');
  const [viewMode, setViewMode] = useState<ViewMode>('table');

  // Modals state
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [itemToEdit, setItemToEdit] = useState<StockItem | null>(null);

  const [isReceiveModalOpen, setIsReceiveModalOpen] = useState(false);
  const [preselectedReceiveItem, setPreselectedReceiveItem] = useState<StockItem | null>(null);

  const [isMovementModalOpen, setIsMovementModalOpen] = useState(false);
  const [selectedMovementItem, setSelectedMovementItem] = useState<StockItem | null>(null);

  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  const [isReplenishmentModalOpen, setIsReplenishmentModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  // Toast notifications
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: 'success' | 'error' | 'info', title: string, message?: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    setToasts(prev => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  const handleDismissToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Initial Data Load
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const itemsRes = await loadItems();
      const movementsRes = await loadMovements();
      setItems(itemsRes.items);
      setMovements(movementsRes.movements);
      setIsSupabase(itemsRes.isSupabase);
    } catch (e) {
      console.error('Error loading stock data', e);
      addToast('error', 'Erro ao carregar estoque', 'Não foi possível carregar os dados.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const itemsRes = await loadItems();
      const movementsRes = await loadMovements();
      setItems(itemsRes.items);
      setMovements(movementsRes.movements);
      setIsSupabase(itemsRes.isSupabase);
      addToast('success', 'Estoque atualizado com sucesso', itemsRes.isSupabase ? 'Sincronizado com o Supabase' : 'Dados locais atualizados');
    } catch (e: any) {
      addToast('error', 'Falha na atualização', e.message);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Summary calculation
  const summary = useMemo(() => calculateSummary(items), [items]);

  // Unique categories and suppliers for filter dropdowns
  const categories = useMemo(() => {
    const set = new Set<string>();
    items.forEach(i => { if (i.category) set.add(i.category.trim()); });
    return Array.from(set).sort();
  }, [items]);

  const suppliers = useMemo(() => {
    const set = new Set<string>();
    items.forEach(i => { if (i.supplier) set.add(i.supplier.trim()); });
    return Array.from(set).sort();
  }, [items]);

  // Filter & Sort Items
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      // Search
      const search = searchTerm.toLowerCase().trim();
      if (search) {
        const matchesName = item.name.toLowerCase().includes(search);
        const matchesSku = item.sku.toLowerCase().includes(search);
        const matchesBarcode = item.barcode && item.barcode.toLowerCase().includes(search);
        const matchesLocation = item.location && item.location.toLowerCase().includes(search);
        const matchesSupplier = item.supplier && item.supplier.toLowerCase().includes(search);
        const matchesCat = item.category.toLowerCase().includes(search);
        if (!matchesName && !matchesSku && !matchesBarcode && !matchesLocation && !matchesSupplier && !matchesCat) {
          return false;
        }
      }

      // Status
      if (statusFilter === 'in_stock' && item.quantity_current <= 0) return false;
      if (statusFilter === 'incoming' && item.quantity_incoming <= 0) return false;
      if (statusFilter === 'critical' && item.quantity_current > item.min_stock) return false;
      if (statusFilter === 'out_of_stock' && item.quantity_current > 0) return false;

      // Category
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;

      // Supplier
      if (supplierFilter !== 'all' && item.supplier !== supplierFilter) return false;

      return true;
    }).sort((a, b) => {
      switch (sortBy) {
        case 'name_asc':
          return a.name.localeCompare(b.name);
        case 'stock_asc':
          return a.quantity_current - b.quantity_current;
        case 'stock_desc':
          return b.quantity_current - a.quantity_current;
        case 'incoming_desc':
          return b.quantity_incoming - a.quantity_incoming;
        case 'value_desc':
          return (b.quantity_current * b.cost_price) - (a.quantity_current * a.cost_price);
        case 'updated_desc':
        default:
          return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
      }
    });
  }, [items, searchTerm, statusFilter, categoryFilter, supplierFilter, sortBy]);

  // Actions
  const handleOpenNewItem = () => {
    setItemToEdit(null);
    setIsItemModalOpen(true);
  };

  const handleEditItem = (item: StockItem) => {
    setItemToEdit(item);
    setIsItemModalOpen(true);
  };

  const handleSaveItem = async (item: StockItem) => {
    const isNew = !items.some(i => i.id === item.id);
    const res = await saveItem(item);
    
    setItems(prev => {
      const idx = prev.findIndex(i => i.id === item.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = item;
        return copy;
      }
      return [item, ...prev];
    });

    if (isNew) {
      // Log creation movement
      const mov: StockMovement = {
        id: `mov-${Date.now()}`,
        item_id: item.id,
        item_name: item.name,
        item_sku: item.sku,
        type: 'entrada_nf',
        quantity: item.quantity_current,
        unit: item.unit,
        unit_price: item.cost_price,
        total_price: item.quantity_current * item.cost_price,
        reason: 'Cadastro inicial do produto no estoque de atacado',
        document_number: 'CADASTRO-INICIAL',
        user_name: 'Gerente de Estoque',
        created_at: new Date().toISOString(),
      };
      await addMovement(mov);
      setMovements(prev => [mov, ...prev]);
    }

    setIsItemModalOpen(false);
    addToast('success', isNew ? 'Item cadastrado com sucesso!' : 'Item atualizado!', `${item.name} (${item.sku})`);
  };

  const handleDeleteItem = async (id: string, name: string) => {
    if (window.confirm(`Tem certeza que deseja excluir o produto "${name}" do estoque?`)) {
      await deleteItem(id);
      setItems(prev => prev.filter(i => i.id !== id));
      addToast('info', 'Item removido', `Produto ${name} foi excluído do sistema.`);
    }
  };

  const handleOpenReceiveShipment = (item?: StockItem) => {
    setPreselectedReceiveItem(item || null);
    setIsReceiveModalOpen(true);
  };

  const handleConfirmReceipt = async (updatedItem: StockItem, movement: StockMovement) => {
    await saveItem(updatedItem);
    await addMovement(movement);

    setItems(prev => {
      const idx = prev.findIndex(i => i.id === updatedItem.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = updatedItem;
        return copy;
      }
      return [updatedItem, ...prev];
    });

    setMovements(prev => [movement, ...prev]);
    setIsReceiveModalOpen(false);
    addToast('success', 'Carga Recebida & Estoque Atualizado!', `+${movement.quantity} ${movement.unit} de ${updatedItem.name} adicionados ao estoque físico.`);
  };

  const handleOpenMovement = (item: StockItem) => {
    setSelectedMovementItem(item);
    setIsMovementModalOpen(true);
  };

  const handleConfirmMovement = async (updatedItem: StockItem, movement: StockMovement) => {
    await saveItem(updatedItem);
    await addMovement(movement);

    setItems(prev => {
      const idx = prev.findIndex(i => i.id === updatedItem.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = updatedItem;
        return copy;
      }
      return [updatedItem, ...prev];
    });

    setMovements(prev => [movement, ...prev]);
    setIsMovementModalOpen(false);
    addToast('success', 'Movimentação registrada com sucesso!', `${movement.reason}`);
  };

  const handleOrderBatch = async (orders: { item: StockItem; orderQty: number; arrivalDate: string }[]) => {
    const updatedList: StockItem[] = [];
    const newMovements: StockMovement[] = [];

    for (const ord of orders) {
      const updated: StockItem = {
        ...ord.item,
        quantity_incoming: (ord.item.quantity_incoming || 0) + ord.orderQty,
        expected_arrival_date: new Date(ord.arrivalDate).toISOString(),
        updated_at: new Date().toISOString(),
      };
      await saveItem(updated);
      updatedList.push(updated);

      const mov: StockMovement = {
        id: `mov-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        item_id: ord.item.id,
        item_name: ord.item.name,
        item_sku: ord.item.sku,
        type: 'pedido_compras',
        quantity: ord.orderQty,
        unit: ord.item.unit,
        unit_price: ord.item.cost_price,
        total_price: ord.orderQty * ord.item.cost_price,
        reason: `Pedido de reposição de estoque crítico (${ord.orderQty} ${ord.item.unit} solicitados)`,
        document_number: `PED-REP-${Date.now().toString().slice(-4)}`,
        user_name: 'Gestor de Compras',
        created_at: new Date().toISOString(),
      };
      await addMovement(mov);
      newMovements.push(mov);
    }

    setItems(prev => {
      const copy = [...prev];
      updatedList.forEach(u => {
        const idx = copy.findIndex(i => i.id === u.id);
        if (idx >= 0) copy[idx] = u;
      });
      return copy;
    });

    setMovements(prev => [...newMovements, ...prev]);
    setIsReplenishmentModalOpen(false);
    addToast('success', 'Pedidos Gerados com Sucesso!', `${orders.length} pedidos de reposição foram registrados com status "A Caminho".`);
  };

  const handleExportCSV = () => {
    if (filteredItems.length === 0) {
      addToast('error', 'Sem dados para exportar');
      return;
    }

    const headers = [
      'SKU',
      'Código de Barras (EAN)',
      'Nome do Produto',
      'Categoria',
      'Unidade',
      'Unidades por Embalagem',
      'Estoque Físico Atual',
      'Estoque Mínimo',
      'A Caminho (Chegando)',
      'Data Prevista Chegada',
      'Preço de Custo (R$)',
      'Preço Venda Atacado (R$)',
      'Qtd Mínima Atacado',
      'Preço Varejo (R$)',
      'Valor Total em Estoque (R$)',
      'Localização Galpão',
      'Fornecedor',
      'Lote',
      'Validade',
    ];

    const rows = filteredItems.map(i => [
      `"${i.sku}"`,
      `"${i.barcode || ''}"`,
      `"${i.name.replace(/"/g, '""')}"`,
      `"${i.category}"`,
      `"${i.unit}"`,
      i.items_per_box,
      i.quantity_current,
      i.min_stock,
      i.quantity_incoming,
      `"${i.expected_arrival_date ? new Date(i.expected_arrival_date).toLocaleDateString('pt-BR') : ''}"`,
      i.cost_price.toFixed(2).replace('.', ','),
      i.wholesale_price.toFixed(2).replace('.', ','),
      i.wholesale_min_qty,
      i.retail_price.toFixed(2).replace('.', ','),
      (i.quantity_current * i.cost_price).toFixed(2).replace('.', ','),
      `"${i.location || ''}"`,
      `"${i.supplier || ''}"`,
      `"${i.batch_number || ''}"`,
      `"${i.expiration_date ? new Date(i.expiration_date).toLocaleDateString('pt-BR') : ''}"`,
    ]);

    const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map(r => r.join(';'))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Estoque_Atacado_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('success', 'Planilha CSV Exportada!', 'O download do relatório foi concluído.');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      
      {/* Top Navbar */}
      <Header
        isSupabase={isSupabase}
        onOpenNewItem={handleOpenNewItem}
        onOpenReceiveShipment={() => handleOpenReceiveShipment()}
        onOpenMovements={() => setIsHistoryModalOpen(true)}
        onOpenReplenishment={() => setIsReplenishmentModalOpen(true)}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
        criticalCount={summary.criticalItemsCount}
        incomingCount={summary.incomingItemsCount}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-4 lg:px-6 py-4 space-y-4">
        
        {/* Critical Stock Alert Banner */}
        {summary.criticalItemsCount > 0 && statusFilter !== 'critical' && (
          <div className="bg-rose-50 border border-rose-200 rounded-lg p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 shadow-2xs">
            <div className="flex items-center space-x-2.5">
              <div className="p-1.5 rounded-md bg-rose-100 text-rose-700">
                <AlertTriangle className="w-4 h-4 animate-bounce" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-rose-900">
                  Alerta de Reposição: {summary.criticalItemsCount} produto(s) abaixo do estoque mínimo
                </h3>
                <p className="text-[11px] text-slate-600">
                  Risco de ruptura no atendimento a pedidos de atacado. Verifique os itens e gere os pedidos aos fornecedores.
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <button
                onClick={() => setStatusFilter('critical')}
                className="flex-1 sm:flex-initial px-2.5 py-1 rounded-md text-xs font-semibold bg-white hover:bg-rose-100 text-rose-800 border border-rose-300 transition-colors text-center shadow-2xs"
              >
                Filtrar Críticos
              </button>
              <button
                onClick={() => setIsReplenishmentModalOpen(true)}
                className="flex-1 sm:flex-initial px-3 py-1 rounded-md text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white transition-colors text-center shadow-2xs"
              >
                Gerar Reposição
              </button>
            </div>
          </div>
        )}

        {/* Incoming Shipments Summary Alert */}
        {summary.totalIncomingQuantity > 0 && statusFilter !== 'incoming' && (
          <div className="bg-sky-50 border border-sky-200 rounded-lg p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 shadow-2xs">
            <div className="flex items-center space-x-2.5">
              <div className="p-1.5 rounded-md bg-sky-100 text-sky-700">
                <Truck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-sky-900">
                  Cargas a Caminho: {new Intl.NumberFormat('pt-BR').format(summary.totalIncomingQuantity)} unidades/fardos previstas
                </h3>
                <p className="text-[11px] text-slate-600">
                  {summary.incomingItemsCount} produto(s) possuem remessas despachadas com previsão de descarregamento na doca.
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <button
                onClick={() => setStatusFilter('incoming')}
                className="flex-1 sm:flex-initial px-2.5 py-1 rounded-md text-xs font-semibold bg-white hover:bg-sky-100 text-sky-800 border border-sky-300 transition-colors text-center shadow-2xs"
              >
                Ver Remessas
              </button>
              <button
                onClick={() => handleOpenReceiveShipment()}
                className="flex-1 sm:flex-initial px-3 py-1 rounded-md text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white transition-colors text-center shadow-2xs"
              >
                Receber Cargas
              </button>
            </div>
          </div>
        )}

        {/* Top Metric Cards Dashboard */}
        <MetricCards
          summary={summary}
          onFilterCritical={() => setStatusFilter('critical')}
          onFilterIncoming={() => setStatusFilter('incoming')}
          onFilterAll={() => setStatusFilter('all')}
        />

        {/* Filter and Control Bar */}
        <FilterBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          categoryFilter={categoryFilter}
          onCategoryFilterChange={setCategoryFilter}
          categories={categories}
          supplierFilter={supplierFilter}
          onSupplierFilterChange={setSupplierFilter}
          suppliers={suppliers}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onExportCSV={handleExportCSV}
          onPrint={() => setIsPrintModalOpen(true)}
          totalFilteredCount={filteredItems.length}
        />

        {/* Main Content Area: Table vs Grid */}
        {loading ? (
          <div className="bg-white border border-slate-200 rounded-lg p-12 text-center space-y-2 shadow-2xs">
            <RefreshCw className="w-6 h-6 text-slate-600 animate-spin mx-auto" />
            <p className="text-xs font-semibold text-slate-700">Carregando estoque do atacadão...</p>
          </div>
        ) : viewMode === 'table' ? (
          <ItemTableView
            items={filteredItems}
            onEditItem={handleEditItem}
            onDeleteItem={handleDeleteItem}
            onReceiveShipment={(item) => handleOpenReceiveShipment(item)}
            onMovement={handleOpenMovement}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filteredItems.map(item => (
              <ItemCard
                key={item.id}
                item={item}
                onEditItem={handleEditItem}
                onDeleteItem={handleDeleteItem}
                onReceiveShipment={(it) => handleOpenReceiveShipment(it)}
                onMovement={handleOpenMovement}
              />
            ))}
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-3 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-slate-700">AtacadoStock</span>
            <span>•</span>
            <span>Sistema de Gestão & Armazenamento</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className={isSupabase ? 'text-emerald-700 font-semibold' : 'text-slate-500'}>
              {isSupabase ? '● Conectado ao Supabase Storage & Database' : '○ Armazenamento Local Ativo (Supabase Disponível)'}
            </span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <ItemModal
        isOpen={isItemModalOpen}
        onClose={() => setIsItemModalOpen(false)}
        onSave={handleSaveItem}
        itemToEdit={itemToEdit}
        existingCategories={categories}
        existingSuppliers={suppliers}
      />

      <ReceiveShipmentModal
        isOpen={isReceiveModalOpen}
        onClose={() => setIsReceiveModalOpen(false)}
        items={items}
        preselectedItem={preselectedReceiveItem}
        onConfirmReceipt={handleConfirmReceipt}
      />

      <StockMovementModal
        isOpen={isMovementModalOpen}
        onClose={() => setIsMovementModalOpen(false)}
        item={selectedMovementItem}
        onConfirmMovement={handleConfirmMovement}
      />

      <MovementHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        movements={movements}
      />

      <SupabaseConfigModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
        items={items}
        onSyncComplete={handleRefresh}
      />

      <ReplenishmentReportModal
        isOpen={isReplenishmentModalOpen}
        onClose={() => setIsReplenishmentModalOpen(false)}
        items={items}
        onOrderBatch={handleOrderBatch}
      />

      <PrintInventoryModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        items={filteredItems}
      />

      {/* Toast Notification Container */}
      <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />

    </div>
  );
}
