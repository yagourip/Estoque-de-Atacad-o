import { StockItem, StockMovement, StockSummary } from '../types';
import { 
  getSupabaseClient, 
  fetchItemsFromSupabase, 
  upsertItemToSupabase, 
  deleteItemFromSupabase, 
  fetchMovementsFromSupabase, 
  insertMovementToSupabase,
  bulkUpsertItemsToSupabase 
} from './supabase';

const LOCAL_ITEMS_KEY = 'atacadostock_items_data';
const LOCAL_MOVEMENTS_KEY = 'atacadostock_movements_data';

export const INITIAL_SEED_ITEMS: StockItem[] = [
  {
    id: 'item-101',
    sku: 'ALM-ARR-CAM-5K',
    barcode: '7896006700018',
    name: 'Arroz Tipo 1 Camil 5kg - Fardo c/ 6 unidades',
    category: 'Alimentos Básicos',
    unit: 'FD',
    items_per_box: 6,
    quantity_current: 45,
    quantity_incoming: 120, // A caminho!
    quantity_ordered: 0,
    min_stock: 50, // Abaixo do mínimo!
    max_stock: 300,
    cost_price: 154.80, // Fardo
    wholesale_price: 179.90,
    retail_price: 198.00,
    wholesale_min_qty: 5,
    location: 'Rua A - Palete 02 (Alimentos)',
    supplier: 'Camil Alimentos S.A.',
    expected_arrival_date: new Date(Date.now() + 86400000 * 2).toISOString(), // Chega em 2 dias
    batch_number: 'LOT-2026-CAM09',
    expiration_date: '2027-08-15',
    notes: 'Carga rodoviária a caminho pela Transportadora Jamef.',
    created_at: new Date(Date.now() - 86400000 * 10).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'item-102',
    sku: 'ALM-FEJ-KIC-1K',
    barcode: '7891048032014',
    name: 'Feijão Carioca Kicaldo 1kg - Fardo c/ 10 unidades',
    category: 'Alimentos Básicos',
    unit: 'FD',
    items_per_box: 10,
    quantity_current: 88,
    quantity_incoming: 0,
    quantity_ordered: 0,
    min_stock: 40,
    max_stock: 250,
    cost_price: 68.50,
    wholesale_price: 84.90,
    retail_price: 95.00,
    wholesale_min_qty: 4,
    location: 'Rua A - Palete 03 (Alimentos)',
    supplier: 'Kicaldo Alimentos',
    expected_arrival_date: null,
    batch_number: 'LOT-KIC-8821',
    expiration_date: '2027-04-30',
    notes: 'Estoque regular em níveis seguros.',
    created_at: new Date(Date.now() - 86400000 * 8).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'item-103',
    sku: 'BEB-COC-2L-FD',
    barcode: '7894900011517',
    name: 'Refrigerante Coca-Cola 2L PET - Fardo c/ 6 unidades',
    category: 'Bebidas',
    unit: 'FD',
    items_per_box: 6,
    quantity_current: 18, // Crítico!
    quantity_incoming: 300, // Carga massiva chegando
    quantity_ordered: 100,
    min_stock: 60,
    max_stock: 500,
    cost_price: 49.20,
    wholesale_price: 58.90,
    retail_price: 66.00,
    wholesale_min_qty: 10,
    location: 'Rua B - Palete 01 (Bebidas)',
    supplier: 'FEMSA Coca-Cola Brasil',
    expected_arrival_date: new Date(Date.now() + 86400000 * 1).toISOString(), // Chega amanhã!
    batch_number: 'LOT-KO-2026B',
    expiration_date: '2026-12-20',
    notes: 'Nota Fiscal emitida nº 884920. Previsão de descarregamento amanhã cedo.',
    created_at: new Date(Date.now() - 86400000 * 12).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'item-104',
    sku: 'BEB-CER-BRA-350',
    barcode: '7891991000826',
    name: 'Cerveja Brahma Chopp Lata 350ml - Caixa Pack c/ 12 unidades',
    category: 'Bebidas',
    unit: 'CX',
    items_per_box: 12,
    quantity_current: 210,
    quantity_incoming: 150,
    quantity_ordered: 0,
    min_stock: 80,
    max_stock: 600,
    cost_price: 36.00,
    wholesale_price: 43.50,
    retail_price: 49.90,
    wholesale_min_qty: 8,
    location: 'Rua B - Palete 05 (Bebidas)',
    supplier: 'Ambev Distribuição',
    expected_arrival_date: new Date(Date.now() + 86400000 * 4).toISOString(),
    batch_number: 'LOT-AMB-441',
    expiration_date: '2026-11-10',
    notes: 'Alta rotatividade em finais de semana.',
    created_at: new Date(Date.now() - 86400000 * 15).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'item-105',
    sku: 'LMP-OMO-LAV-1K',
    barcode: '7891150041232',
    name: 'Sabão em Pó OMO Lavagem Perfeita 1kg - Caixa c/ 24 unidades',
    category: 'Limpeza',
    unit: 'CX',
    items_per_box: 24,
    quantity_current: 32,
    quantity_incoming: 80,
    quantity_ordered: 0,
    min_stock: 40,
    max_stock: 200,
    cost_price: 298.00,
    wholesale_price: 359.00,
    retail_price: 408.00,
    wholesale_min_qty: 3,
    location: 'Rua C - Palete 02 (Químicos/Limpeza)',
    supplier: 'Unilever Brasil',
    expected_arrival_date: new Date(Date.now() + 86400000 * 3).toISOString(),
    batch_number: 'LOT-UNI-9920',
    expiration_date: '2028-01-01',
    notes: 'Carga com laudo de transporte aprovado.',
    created_at: new Date(Date.now() - 86400000 * 6).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'item-106',
    sku: 'LMP-YPE-DET-500',
    barcode: '7896098900213',
    name: 'Detergente Líquido Ypê Neutro 500ml - Caixa c/ 24 unidades',
    category: 'Limpeza',
    unit: 'CX',
    items_per_box: 24,
    quantity_current: 95,
    quantity_incoming: 0,
    quantity_ordered: 0,
    min_stock: 50,
    max_stock: 350,
    cost_price: 48.00,
    wholesale_price: 59.90,
    retail_price: 69.60,
    wholesale_min_qty: 5,
    location: 'Rua C - Palete 04 (Limpeza)',
    supplier: 'Química Amparo (Ypê)',
    expected_arrival_date: null,
    batch_number: 'LOT-YPE-773',
    expiration_date: '2028-06-18',
    notes: 'Estoque organizado por fardamento.',
    created_at: new Date(Date.now() - 86400000 * 14).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'item-107',
    sku: 'HIG-PAP-NEV-16P',
    barcode: '7891100010998',
    name: 'Papel Higiênico Neve Folha Dupla - Fardo c/ 16 pacotes (c/ 4 rolos)',
    category: 'Higiene & Perfumaria',
    unit: 'FD',
    items_per_box: 16,
    quantity_current: 12, // Crítico!
    quantity_incoming: 60,
    quantity_ordered: 40,
    min_stock: 35,
    max_stock: 180,
    cost_price: 112.00,
    wholesale_price: 139.90,
    retail_price: 158.00,
    wholesale_min_qty: 4,
    location: 'Rua D - Palete 01 (Higiene)',
    supplier: 'Kimberly-Clark Brasil',
    expected_arrival_date: new Date(Date.now() + 86400000 * 2).toISOString(),
    batch_number: 'LOT-KC-512',
    expiration_date: null,
    notes: 'Prioridade alta para descarregamento na Doca 3.',
    created_at: new Date(Date.now() - 86400000 * 9).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'item-108',
    sku: 'FRI-LEI-ITA-12L',
    barcode: '7898215150019',
    name: 'Leite UHT Integral Itambé 1L - Caixa c/ 12 unidades',
    category: 'Frios & Laticínios',
    unit: 'CX',
    items_per_box: 12,
    quantity_current: 140,
    quantity_incoming: 200,
    quantity_ordered: 0,
    min_stock: 75,
    max_stock: 450,
    cost_price: 49.80,
    wholesale_price: 59.40,
    retail_price: 67.20,
    wholesale_min_qty: 10,
    location: 'Rua E - Palete 03 (Laticínios)',
    supplier: 'Itambé Alimentos',
    expected_arrival_date: new Date(Date.now() + 86400000 * 1).toISOString(),
    batch_number: 'LOT-ITA-339',
    expiration_date: '2026-10-30',
    notes: 'Manter em local arejado, longe de calor direto.',
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'item-109',
    sku: 'DOC-CHO-NES-BOX',
    barcode: '7891000100102',
    name: 'Bombom Garoto / Nestlé Especialidades - Caixa Display c/ 30 caixas',
    category: 'Doces & Bomboniere',
    unit: 'CX',
    items_per_box: 30,
    quantity_current: 0, // ZERADO!
    quantity_incoming: 50, // Carga prevista
    quantity_ordered: 25,
    min_stock: 20,
    max_stock: 120,
    cost_price: 330.00,
    wholesale_price: 415.00,
    retail_price: 465.00,
    wholesale_min_qty: 2,
    location: 'Rua F - Palete 02 (Doces)',
    supplier: 'Nestlé Brasil Ltda',
    expected_arrival_date: new Date(Date.now() + 86400000 * 5).toISOString(),
    batch_number: 'LOT-NES-881',
    expiration_date: '2027-02-15',
    notes: 'Produto esgotado no salão. Aguardando chegada da fábrica.',
    created_at: new Date(Date.now() - 86400000 * 20).toISOString(),
    updated_at: new Date().toISOString(),
  }
];

export const INITIAL_SEED_MOVEMENTS: StockMovement[] = [
  {
    id: 'mov-001',
    item_id: 'item-101',
    item_name: 'Arroz Tipo 1 Camil 5kg - Fardo c/ 6 unidades',
    item_sku: 'ALM-ARR-CAM-5K',
    type: 'pedido_compras',
    quantity: 120,
    unit: 'FD',
    unit_price: 154.80,
    total_price: 18576.00,
    reason: 'Pedido de reposição enviado ao fornecedor (A caminho)',
    document_number: 'PED-CAMIL-8849',
    user_name: 'Gerente de Compras',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'mov-002',
    item_id: 'item-103',
    item_name: 'Refrigerante Coca-Cola 2L PET - Fardo c/ 6 unidades',
    item_sku: 'BEB-COC-2L-FD',
    type: 'saida_venda',
    quantity: 45,
    unit: 'FD',
    unit_price: 58.90,
    total_price: 2650.50,
    reason: 'Venda Atacado para Restaurante & Lanchonete Central',
    document_number: 'NF-e 049219',
    user_name: 'Caixa Atacado 02',
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: 'mov-003',
    item_id: 'item-104',
    item_name: 'Cerveja Brahma Chopp Lata 350ml - Caixa Pack c/ 12 unidades',
    item_sku: 'BEB-CER-BRA-350',
    type: 'recebimento_transito',
    quantity: 100,
    unit: 'CX',
    unit_price: 36.00,
    total_price: 3600.00,
    reason: 'Conferência e entrada física de carga descarregada na Doca 2',
    document_number: 'ROM-AMBEV-1102',
    user_name: 'Conferente Almoxarifado',
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  }
];

export async function loadItems(): Promise<{ items: StockItem[]; isSupabase: boolean; error?: string }> {
  const client = getSupabaseClient();
  
  if (client) {
    const { data, error } = await fetchItemsFromSupabase();
    if (!error && data && data.length > 0) {
      // Save local backup
      localStorage.setItem(LOCAL_ITEMS_KEY, JSON.stringify(data));
      return { items: data, isSupabase: true };
    }
    if (!error && data && data.length === 0) {
      // Supabase table is empty, seed it with default items!
      console.log('Seeding Supabase with initial wholesale items...');
      await bulkUpsertItemsToSupabase(INITIAL_SEED_ITEMS);
      localStorage.setItem(LOCAL_ITEMS_KEY, JSON.stringify(INITIAL_SEED_ITEMS));
      return { items: INITIAL_SEED_ITEMS, isSupabase: true };
    }
  }

  // Fallback to LocalStorage
  try {
    const local = localStorage.getItem(LOCAL_ITEMS_KEY);
    if (local) {
      const parsed = JSON.parse(local);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return { items: parsed, isSupabase: false };
      }
    }
  } catch (e) {
    console.error('Error reading local items', e);
  }

  // Seed default
  localStorage.setItem(LOCAL_ITEMS_KEY, JSON.stringify(INITIAL_SEED_ITEMS));
  return { items: INITIAL_SEED_ITEMS, isSupabase: false };
}

export async function saveItem(item: StockItem): Promise<{ success: boolean; isSupabase: boolean; error?: string }> {
  // Update local storage first for snappy UI
  try {
    const local = localStorage.getItem(LOCAL_ITEMS_KEY);
    let items: StockItem[] = local ? JSON.parse(local) : [...INITIAL_SEED_ITEMS];
    const index = items.findIndex(i => i.id === item.id);
    if (index >= 0) {
      items[index] = item;
    } else {
      items.unshift(item);
    }
    localStorage.setItem(LOCAL_ITEMS_KEY, JSON.stringify(items));
  } catch (e) {
    console.error('Error saving local item', e);
  }

  // Sync to Supabase if connected
  const client = getSupabaseClient();
  if (client) {
    const res = await upsertItemToSupabase(item);
    return { success: res.success, isSupabase: true, error: res.error };
  }

  return { success: true, isSupabase: false };
}

export async function deleteItem(id: string): Promise<{ success: boolean; isSupabase: boolean; error?: string }> {
  try {
    const local = localStorage.getItem(LOCAL_ITEMS_KEY);
    if (local) {
      const items: StockItem[] = JSON.parse(local);
      const filtered = items.filter(i => i.id !== id);
      localStorage.setItem(LOCAL_ITEMS_KEY, JSON.stringify(filtered));
    }
  } catch (e) {
    console.error('Error deleting local item', e);
  }

  const client = getSupabaseClient();
  if (client) {
    const res = await deleteItemFromSupabase(id);
    return { success: res.success, isSupabase: true, error: res.error };
  }

  return { success: true, isSupabase: false };
}

export async function loadMovements(): Promise<{ movements: StockMovement[]; isSupabase: boolean }> {
  const client = getSupabaseClient();
  if (client) {
    const { data, error } = await fetchMovementsFromSupabase();
    if (!error && data && data.length > 0) {
      localStorage.setItem(LOCAL_MOVEMENTS_KEY, JSON.stringify(data));
      return { movements: data, isSupabase: true };
    }
    if (!error && data && data.length === 0) {
      for (const m of INITIAL_SEED_MOVEMENTS) {
        await insertMovementToSupabase(m);
      }
      return { movements: INITIAL_SEED_MOVEMENTS, isSupabase: true };
    }
  }

  try {
    const local = localStorage.getItem(LOCAL_MOVEMENTS_KEY);
    if (local) {
      const parsed = JSON.parse(local);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return { movements: parsed, isSupabase: false };
      }
    }
  } catch (e) {
    console.error('Error reading local movements', e);
  }

  localStorage.setItem(LOCAL_MOVEMENTS_KEY, JSON.stringify(INITIAL_SEED_MOVEMENTS));
  return { movements: INITIAL_SEED_MOVEMENTS, isSupabase: false };
}

export async function addMovement(movement: StockMovement): Promise<{ success: boolean; isSupabase: boolean }> {
  try {
    const local = localStorage.getItem(LOCAL_MOVEMENTS_KEY);
    const list: StockMovement[] = local ? JSON.parse(local) : [...INITIAL_SEED_MOVEMENTS];
    list.unshift(movement);
    localStorage.setItem(LOCAL_MOVEMENTS_KEY, JSON.stringify(list));
  } catch (e) {
    console.error('Error saving local movement', e);
  }

  const client = getSupabaseClient();
  if (client) {
    const res = await insertMovementToSupabase(movement);
    return { success: res.success, isSupabase: true };
  }

  return { success: true, isSupabase: false };
}

export function calculateSummary(items: StockItem[]): StockSummary {
  let totalStockQuantity = 0;
  let totalIncomingQuantity = 0;
  let totalCostValue = 0;
  let totalWholesaleValue = 0;
  let criticalItemsCount = 0;
  let incomingItemsCount = 0;
  const categories = new Set<string>();
  const suppliers = new Set<string>();

  for (const item of items) {
    totalStockQuantity += Number(item.quantity_current) || 0;
    totalIncomingQuantity += Number(item.quantity_incoming) || 0;
    totalCostValue += (Number(item.quantity_current) || 0) * (Number(item.cost_price) || 0);
    totalWholesaleValue += (Number(item.quantity_current) || 0) * (Number(item.wholesale_price) || 0);

    if ((Number(item.quantity_current) || 0) <= (Number(item.min_stock) || 0)) {
      criticalItemsCount++;
    }

    if ((Number(item.quantity_incoming) || 0) > 0) {
      incomingItemsCount++;
    }

    if (item.category) categories.add(item.category.trim());
    if (item.supplier) suppliers.add(item.supplier.trim());
  }

  return {
    totalItems: items.length,
    totalStockQuantity,
    totalIncomingQuantity,
    totalCostValue,
    totalWholesaleValue,
    criticalItemsCount,
    incomingItemsCount,
    categoriesCount: categories.size,
    suppliersCount: suppliers.size,
  };
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value || 0);
}

export function formatQuantity(val: number, unit: string): string {
  return `${new Intl.NumberFormat('pt-BR').format(val || 0)} ${unit}`;
}
