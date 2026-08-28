export type UnitType = 'CX' | 'FD' | 'UN' | 'KG' | 'LT' | 'PL' | 'PCT';

export type ItemStatus = 'em_estoque' | 'a_caminho' | 'encomendado' | 'critico' | 'zerado';

export type MovementType = 
  | 'entrada_nf' 
  | 'recebimento_transito' 
  | 'saida_venda' 
  | 'saida_perda' 
  | 'ajuste_inventario' 
  | 'pedido_compras';

export interface StockItem {
  id: string;
  sku: string;
  barcode: string;
  name: string;
  category: string;
  unit: UnitType;
  items_per_box: number;
  quantity_current: number;    // Quantidade atual física em estoque
  quantity_incoming: number;   // Quantidade a caminho (chegando)
  quantity_ordered: number;    // Quantidade em pedido / encomendada
  min_stock: number;           // Estoque mínimo de segurança
  max_stock: number;           // Capacidade / Estoque máximo
  cost_price: number;          // Preço de custo unitário/embalagem (R$)
  wholesale_price: number;     // Preço de atacado (R$)
  retail_price: number;        // Preço de varejo / referência (R$)
  wholesale_min_qty: number;   // Quantidade mínima para preço de atacado
  location: string;            // Rua / Prateleira / Palete (ex: Rua A - Prat. 03 - Box 12)
  supplier: string;            // Fornecedor
  expected_arrival_date?: string | null; // Data prevista para itens a caminho
  batch_number?: string;       // Lote
  expiration_date?: string | null; // Data de validade
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface StockMovement {
  id: string;
  item_id: string;
  item_name: string;
  item_sku: string;
  type: MovementType;
  quantity: number;
  unit: UnitType;
  unit_price: number;
  total_price: number;
  reason: string;
  document_number?: string;    // Nota Fiscal / Romaneio / Pedido
  user_name: string;
  created_at: string;
}

export interface SupabaseSettings {
  url: string;
  anonKey: string;
  tableName: string;
  movementsTableName: string;
  autoSync: boolean;
}

export interface StockSummary {
  totalItems: number;
  totalStockQuantity: number;
  totalIncomingQuantity: number;
  totalCostValue: number;
  totalWholesaleValue: number;
  criticalItemsCount: number;
  incomingItemsCount: number;
  categoriesCount: number;
  suppliersCount: number;
}
