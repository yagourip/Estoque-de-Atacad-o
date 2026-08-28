import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { StockItem, StockMovement, SupabaseSettings } from '../types';

const SETTINGS_KEY = 'atacadostock_supabase_config';

const envUrl = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_URL) || '';
const envKey = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_ANON_KEY) || '';

export const DEFAULT_SUPABASE_SETTINGS: SupabaseSettings = {
  url: envUrl,
  anonKey: envKey,
  tableName: 'atacado_items',
  movementsTableName: 'atacado_movements',
  autoSync: true,
};

export function getStoredSupabaseSettings(): SupabaseSettings {
  try {
    const data = localStorage.getItem(SETTINGS_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      return {
        ...DEFAULT_SUPABASE_SETTINGS,
        ...parsed,
        // prioritize env if local is empty
        url: parsed.url || DEFAULT_SUPABASE_SETTINGS.url,
        anonKey: parsed.anonKey || DEFAULT_SUPABASE_SETTINGS.anonKey,
      };
    }
  } catch (e) {
    console.error('Error loading Supabase settings', e);
  }
  return DEFAULT_SUPABASE_SETTINGS;
}

export function saveStoredSupabaseSettings(settings: SupabaseSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Error saving Supabase settings', e);
  }
}

let cachedClient: SupabaseClient | null = null;
let currentUrl = '';
let currentKey = '';

export function getSupabaseClient(): SupabaseClient | null {
  const settings = getStoredSupabaseSettings();
  if (!settings.url || !settings.anonKey) {
    return null;
  }

  // Reuse client if config hasn't changed
  if (cachedClient && currentUrl === settings.url && currentKey === settings.anonKey) {
    return cachedClient;
  }

  try {
    cachedClient = createClient(settings.url, settings.anonKey, {
      auth: {
        persistSession: false,
      },
    });
    currentUrl = settings.url;
    currentKey = settings.anonKey;
    return cachedClient;
  } catch (err) {
    console.error('Failed to create Supabase client', err);
    return null;
  }
}

export async function testSupabaseConnection(url?: string, key?: string): Promise<{ success: boolean; message: string; tableExists?: boolean }> {
  try {
    const testUrl = url || getStoredSupabaseSettings().url;
    const testKey = key || getStoredSupabaseSettings().anonKey;
    const tableName = getStoredSupabaseSettings().tableName || 'atacado_items';

    if (!testUrl || !testKey) {
      return { success: false, message: 'URL ou Chave Anônima do Supabase não configurados.' };
    }

    const client = createClient(testUrl, testKey, { auth: { persistSession: false } });
    
    // Check if we can reach the items table
    const { data, error } = await client
      .from(tableName)
      .select('id')
      .limit(1);

    if (error) {
      if (error.code === '42P01' || error.message.includes('relation') || error.message.includes('does not exist')) {
        return { 
          success: true, 
          tableExists: false, 
          message: `Conectado ao Supabase com sucesso, mas a tabela '${tableName}' ainda não foi criada. Use o script SQL fornecido abaixo no editor do Supabase.` 
        };
      }
      return { success: false, message: `Erro ao conectar: ${error.message}` };
    }

    return { 
      success: true, 
      tableExists: true, 
      message: `Conexão bem sucedida com o Supabase! Tabela '${tableName}' pronta para uso.` 
    };
  } catch (err: any) {
    return { success: false, message: `Falha na conexão: ${err.message || 'Verifique as credenciais e URL.'}` };
  }
}

export async function fetchItemsFromSupabase(): Promise<{ data: StockItem[] | null; error: string | null }> {
  const client = getSupabaseClient();
  const settings = getStoredSupabaseSettings();
  if (!client) {
    return { data: null, error: 'Supabase não configurado' };
  }

  try {
    const { data, error } = await client
      .from(settings.tableName)
      .select('*')
      .order('updated_at', { ascending: false });

    if (error) {
      return { data: null, error: error.message };
    }

    return { data: (data as StockItem[]) || [], error: null };
  } catch (e: any) {
    return { data: null, error: e.message || 'Erro inesperado ao buscar itens do Supabase' };
  }
}

export async function upsertItemToSupabase(item: StockItem): Promise<{ success: boolean; error?: string }> {
  const client = getSupabaseClient();
  const settings = getStoredSupabaseSettings();
  if (!client) return { success: false, error: 'Supabase não conectado' };

  try {
    const { error } = await client
      .from(settings.tableName)
      .upsert(item, { onConflict: 'id' });

    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function bulkUpsertItemsToSupabase(items: StockItem[]): Promise<{ success: boolean; count: number; error?: string }> {
  const client = getSupabaseClient();
  const settings = getStoredSupabaseSettings();
  if (!client) return { success: false, count: 0, error: 'Supabase não conectado' };

  try {
    const { error } = await client
      .from(settings.tableName)
      .upsert(items, { onConflict: 'id' });

    if (error) {
      return { success: false, count: 0, error: error.message };
    }
    return { success: true, count: items.length };
  } catch (e: any) {
    return { success: false, count: 0, error: e.message };
  }
}

export async function deleteItemFromSupabase(id: string): Promise<{ success: boolean; error?: string }> {
  const client = getSupabaseClient();
  const settings = getStoredSupabaseSettings();
  if (!client) return { success: false, error: 'Supabase não conectado' };

  try {
    const { error } = await client
      .from(settings.tableName)
      .delete()
      .eq('id', id);

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export async function fetchMovementsFromSupabase(): Promise<{ data: StockMovement[] | null; error: string | null }> {
  const client = getSupabaseClient();
  const settings = getStoredSupabaseSettings();
  if (!client) return { data: null, error: 'Supabase não conectado' };

  try {
    const { data, error } = await client
      .from(settings.movementsTableName)
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200);

    if (error) return { data: null, error: error.message };
    return { data: (data as StockMovement[]) || [], error: null };
  } catch (e: any) {
    return { data: null, error: e.message };
  }
}

export async function insertMovementToSupabase(movement: StockMovement): Promise<{ success: boolean; error?: string }> {
  const client = getSupabaseClient();
  const settings = getStoredSupabaseSettings();
  if (!client) return { success: false, error: 'Supabase não conectado' };

  try {
    const { error } = await client
      .from(settings.movementsTableName)
      .insert(movement);

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

export const SUPABASE_SQL_SCHEMA = `-- ==============================================================================
-- ATACADOSTOCK: SCRIPT COMPLETO SQL PARA SUPABASE
-- Inclui tabelas, índices, publicação em tempo real e Políticas de Armazenamento (Storage & RLS)
-- Copie e cole no SQL Editor do seu painel Supabase e clique em RUN
-- ==============================================================================

-- 1. TABELA PRINCIPAL DE ITENS DO ESTOQUE DE ATACADO
CREATE TABLE IF NOT EXISTS atacado_items (
    id TEXT PRIMARY KEY,
    sku TEXT NOT NULL,
    barcode TEXT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    unit TEXT NOT NULL DEFAULT 'CX',
    items_per_box INTEGER NOT NULL DEFAULT 1,
    quantity_current NUMERIC NOT NULL DEFAULT 0,
    quantity_incoming NUMERIC NOT NULL DEFAULT 0,
    quantity_ordered NUMERIC NOT NULL DEFAULT 0,
    min_stock NUMERIC NOT NULL DEFAULT 0,
    max_stock NUMERIC NOT NULL DEFAULT 0,
    cost_price NUMERIC NOT NULL DEFAULT 0,
    wholesale_price NUMERIC NOT NULL DEFAULT 0,
    retail_price NUMERIC NOT NULL DEFAULT 0,
    wholesale_min_qty NUMERIC NOT NULL DEFAULT 1,
    location TEXT,
    supplier TEXT,
    expected_arrival_date TIMESTAMP WITH TIME ZONE,
    batch_number TEXT,
    expiration_date TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. TABELA DE MOVIMENTAÇÕES E AUDITORIA (ENTRADAS, DOCAS, VENDAS, AJUSTES)
CREATE TABLE IF NOT EXISTS atacado_movements (
    id TEXT PRIMARY KEY,
    item_id TEXT NOT NULL,
    item_name TEXT NOT NULL,
    item_sku TEXT NOT NULL,
    type TEXT NOT NULL,
    quantity NUMERIC NOT NULL,
    unit TEXT NOT NULL,
    unit_price NUMERIC NOT NULL DEFAULT 0,
    total_price NUMERIC NOT NULL DEFAULT 0,
    reason TEXT NOT NULL,
    document_number TEXT,
    user_name TEXT NOT NULL DEFAULT 'Operador do Sistema',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. ÍNDICES DE ALTA PERFORMANCE PARA BUSCAS NO ATACADÃO
CREATE INDEX IF NOT EXISTS idx_atacado_items_sku ON atacado_items(sku);
CREATE INDEX IF NOT EXISTS idx_atacado_items_barcode ON atacado_items(barcode);
CREATE INDEX IF NOT EXISTS idx_atacado_items_category ON atacado_items(category);
CREATE INDEX IF NOT EXISTS idx_atacado_items_supplier ON atacado_items(supplier);
CREATE INDEX IF NOT EXISTS idx_atacado_movements_item_id ON atacado_movements(item_id);

-- 4. POLÍTICAS DE SEGURANÇA E ACESSO ÀS TABELAS (ROW LEVEL SECURITY - RLS)
ALTER TABLE atacado_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE atacado_movements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Permitir leitura pública atacado_items" ON atacado_items;
DROP POLICY IF EXISTS "Permitir inserção pública atacado_items" ON atacado_items;
DROP POLICY IF EXISTS "Permitir atualização pública atacado_items" ON atacado_items;
DROP POLICY IF EXISTS "Permitir exclusão pública atacado_items" ON atacado_items;
DROP POLICY IF EXISTS "Permitir acesso completo a atacado_items" ON atacado_items;

CREATE POLICY "Permitir acesso completo a atacado_items" ON atacado_items
    FOR ALL
    TO anon, authenticated
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS "Permitir leitura pública atacado_movements" ON atacado_movements;
DROP POLICY IF EXISTS "Permitir inserção pública atacado_movements" ON atacado_movements;
DROP POLICY IF EXISTS "Permitir acesso completo a atacado_movements" ON atacado_movements;

CREATE POLICY "Permitir acesso completo a atacado_movements" ON atacado_movements
    FOR ALL
    TO anon, authenticated
    USING (true)
    WITH CHECK (true);

-- 5. ATIVAÇÃO DE SINCRONIZAÇÃO EM TEMPO REAL (SUPABASE REALTIME)
DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE atacado_items;
EXCEPTION
    WHEN duplicate_object THEN NULL;
    WHEN undefined_object THEN NULL;
END $$;

DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE atacado_movements;
EXCEPTION
    WHEN duplicate_object THEN NULL;
    WHEN undefined_object THEN NULL;
END $$;

-- 6. CRIAÇÃO DO BUCKET DE ARMAZENAMENTO (STORAGE) PARA PRODUTOS, NOTAS E DOCUMENTOS
INSERT INTO storage.buckets (id, name, public)
VALUES ('atacado-files', 'atacado-files', true)
ON CONFLICT (id) DO NOTHING;

-- 7. POLÍTICAS DE ACESSO AO ARMAZENAMENTO DE ARQUIVOS (STORAGE POLICIES)
-- Permite leitura de arquivos/fotos
DROP POLICY IF EXISTS "Permitir leitura pública no storage atacado-files" ON storage.objects;
CREATE POLICY "Permitir leitura pública no storage atacado-files"
    ON storage.objects
    FOR SELECT
    TO anon, authenticated
    USING (bucket_id = 'atacado-files');

-- Permite upload de arquivos/fotos
DROP POLICY IF EXISTS "Permitir upload no storage atacado-files" ON storage.objects;
CREATE POLICY "Permitir upload no storage atacado-files"
    ON storage.objects
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (bucket_id = 'atacado-files');

-- Permite atualização de arquivos
DROP POLICY IF EXISTS "Permitir atualização no storage atacado-files" ON storage.objects;
CREATE POLICY "Permitir atualização no storage atacado-files"
    ON storage.objects
    FOR UPDATE
    TO anon, authenticated
    USING (bucket_id = 'atacado-files');

-- Permite exclusão de arquivos
DROP POLICY IF EXISTS "Permitir exclusão no storage atacado-files" ON storage.objects;
CREATE POLICY "Permitir exclusão no storage atacado-files"
    ON storage.objects
    FOR DELETE
    TO anon, authenticated
    USING (bucket_id = 'atacado-files');
`;

