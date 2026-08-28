import React, { useState, useEffect } from 'react';
import { 
  X, 
  Save, 
  Sparkles, 
  Barcode, 
  DollarSign, 
  Boxes, 
  Truck, 
  MapPin, 
  Calendar, 
  TrendingUp, 
  AlertCircle 
} from 'lucide-react';
import { StockItem, UnitType } from '../types';
import { formatCurrency } from '../services/storage';

interface ItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: StockItem) => void;
  itemToEdit: StockItem | null;
  existingCategories: string[];
  existingSuppliers: string[];
}

const DEFAULT_CATEGORIES = [
  'Alimentos Básicos',
  'Bebidas',
  'Limpeza',
  'Higiene & Perfumaria',
  'Frios & Laticínios',
  'Doces & Bomboniere',
  'Descartáveis & Embalagens',
  'Bazar & Utilidades',
  'Carnes & Congelados',
  'Outros'
];

const UNIT_OPTIONS: { label: string; value: UnitType }[] = [
  { label: 'FD - Fardo', value: 'FD' },
  { label: 'CX - Caixa', value: 'CX' },
  { label: 'UN - Unidade', value: 'UN' },
  { label: 'KG - Quilograma', value: 'KG' },
  { label: 'LT - Litro', value: 'LT' },
  { label: 'PL - Palete', value: 'PL' },
  { label: 'PCT - Pacote', value: 'PCT' },
];

export const ItemModal: React.FC<ItemModalProps> = ({
  isOpen,
  onClose,
  onSave,
  itemToEdit,
  existingCategories,
  existingSuppliers,
}) => {
  const [formData, setFormData] = useState<Partial<StockItem>>({
    name: '',
    sku: '',
    barcode: '',
    category: 'Alimentos Básicos',
    unit: 'FD',
    items_per_box: 6,
    quantity_current: 0,
    quantity_incoming: 0,
    quantity_ordered: 0,
    min_stock: 20,
    max_stock: 200,
    cost_price: 0,
    wholesale_price: 0,
    retail_price: 0,
    wholesale_min_qty: 5,
    location: '',
    supplier: '',
    expected_arrival_date: '',
    batch_number: '',
    expiration_date: '',
    notes: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (itemToEdit) {
      setFormData({
        ...itemToEdit,
        expected_arrival_date: itemToEdit.expected_arrival_date 
          ? itemToEdit.expected_arrival_date.split('T')[0] 
          : '',
        expiration_date: itemToEdit.expiration_date 
          ? itemToEdit.expiration_date.split('T')[0] 
          : '',
      });
    } else {
      setFormData({
        name: '',
        sku: '',
        barcode: '',
        category: existingCategories[0] || 'Alimentos Básicos',
        unit: 'FD',
        items_per_box: 6,
        quantity_current: 0,
        quantity_incoming: 0,
        quantity_ordered: 0,
        min_stock: 20,
        max_stock: 200,
        cost_price: 0,
        wholesale_price: 0,
        retail_price: 0,
        wholesale_min_qty: 5,
        location: '',
        supplier: existingSuppliers[0] || '',
        expected_arrival_date: '',
        batch_number: '',
        expiration_date: '',
        notes: '',
      });
    }
    setErrors({});
  }, [itemToEdit, isOpen]);

  if (!isOpen) return null;

  const cost = Number(formData.cost_price) || 0;
  const wholesale = Number(formData.wholesale_price) || 0;
  const marginPercent = cost > 0 ? (((wholesale - cost) / cost) * 100).toFixed(1) : '0.0';
  const profitPerUnit = wholesale - cost;

  const generateAutoSKU = () => {
    const catCode = (formData.category || 'GER').substring(0, 3).toUpperCase();
    const nameCode = (formData.name || 'ITEM')
      .replace(/[^a-zA-Z0-9]/g, '')
      .substring(0, 4)
      .toUpperCase();
    const rand = Math.floor(100 + Math.random() * 900);
    const unitCode = formData.unit || 'CX';
    const newSku = `${catCode}-${nameCode}-${unitCode}-${rand}`;
    setFormData(prev => ({ ...prev, sku: newSku }));
  };

  const generateAutoBarcode = () => {
    // Generate valid 13-digit EAN-like barcode starting with 789 (Brazil prefix)
    const base = '789' + Math.floor(100000000 + Math.random() * 900000000).toString().substring(0, 9);
    // Simple checksum
    let sum = 0;
    for (let i = 0; i < 12; i++) {
      sum += parseInt(base[i]) * (i % 2 === 0 ? 1 : 3);
    }
    const checkDigit = (10 - (sum % 10)) % 10;
    setFormData(prev => ({ ...prev, barcode: base + checkDigit }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!formData.name?.trim()) newErrors.name = 'Nome do item é obrigatório';
    if (!formData.category?.trim()) newErrors.category = 'Categoria é obrigatória';
    if (!formData.sku?.trim()) newErrors.sku = 'SKU é obrigatório';
    if (Number(formData.cost_price) < 0) newErrors.cost_price = 'Preço de custo inválido';
    if (Number(formData.wholesale_price) < 0) newErrors.wholesale_price = 'Preço de atacado inválido';
    if (Number(formData.min_stock) < 0) newErrors.min_stock = 'Estoque mínimo não pode ser negativo';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const now = new Date().toISOString();
    const finalItem: StockItem = {
      id: itemToEdit?.id || `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name: formData.name!.trim(),
      sku: formData.sku!.trim().toUpperCase(),
      barcode: formData.barcode?.trim() || '',
      category: formData.category!.trim(),
      unit: (formData.unit as UnitType) || 'FD',
      items_per_box: Number(formData.items_per_box) || 1,
      quantity_current: Number(formData.quantity_current) || 0,
      quantity_incoming: Number(formData.quantity_incoming) || 0,
      quantity_ordered: Number(formData.quantity_ordered) || 0,
      min_stock: Number(formData.min_stock) || 0,
      max_stock: Number(formData.max_stock) || 0,
      cost_price: Number(formData.cost_price) || 0,
      wholesale_price: Number(formData.wholesale_price) || 0,
      retail_price: Number(formData.retail_price) || 0,
      wholesale_min_qty: Number(formData.wholesale_min_qty) || 1,
      location: formData.location?.trim() || '',
      supplier: formData.supplier?.trim() || '',
      expected_arrival_date: formData.expected_arrival_date ? new Date(formData.expected_arrival_date).toISOString() : null,
      batch_number: formData.batch_number?.trim() || '',
      expiration_date: formData.expiration_date ? new Date(formData.expiration_date).toISOString() : null,
      notes: formData.notes?.trim() || '',
      created_at: itemToEdit?.created_at || now,
      updated_at: now,
    };

    onSave(finalItem);
  };

  const allCategories = Array.from(new Set([...DEFAULT_CATEGORIES, ...existingCategories]));

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
              <Boxes className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                {itemToEdit ? 'Editar Item do Estoque' : 'Cadastrar Novo Item de Atacado'}
              </h2>
              <p className="text-[11px] text-slate-500">
                Preencha os dados de identificação, fluxo físico, estoque mínimo e precificação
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

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-5">
          
          {/* Section 1: Dados de Identificação */}
          <div className="space-y-2.5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-700 border-b border-slate-200 pb-1">
              1. Identificação do Produto
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              
              {/* Nome */}
              <div className="md:col-span-8">
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Nome Completo / Descrição do Item *
                </label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: Arroz Tipo 1 Camil 5kg - Fardo c/ 6 unidades"
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                />
                {errors.name && <p className="text-[11px] text-rose-600 mt-0.5">{errors.name}</p>}
              </div>

              {/* Categoria */}
              <div className="md:col-span-4">
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Categoria *
                </label>
                <select
                  value={formData.category || 'Alimentos Básicos'}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  {allCategories.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* SKU */}
              <div className="md:col-span-6">
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-semibold text-slate-700">
                    Código SKU / Referência Interna *
                  </label>
                  <button
                    type="button"
                    onClick={generateAutoSKU}
                    className="text-[11px] text-indigo-600 hover:text-indigo-700 flex items-center font-semibold"
                  >
                    <Sparkles className="w-3 h-3 mr-1" /> Gerar SKU
                  </button>
                </div>
                <input
                  type="text"
                  value={formData.sku || ''}
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value.toUpperCase() })}
                  placeholder="Ex: ALM-ARR-CAM-5K"
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 font-mono uppercase focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                />
                {errors.sku && <p className="text-[11px] text-rose-600 mt-0.5">{errors.sku}</p>}
              </div>

              {/* Barcode / EAN */}
              <div className="md:col-span-6">
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-semibold text-slate-700">
                    Código de Barras (EAN-13 / GTIN)
                  </label>
                  <button
                    type="button"
                    onClick={generateAutoBarcode}
                    className="text-[11px] text-indigo-600 hover:text-indigo-700 flex items-center font-semibold"
                  >
                    <Barcode className="w-3 h-3 mr-1" /> Gerar EAN
                  </button>
                </div>
                <input
                  type="text"
                  value={formData.barcode || ''}
                  onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                  placeholder="Ex: 7896006700018"
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 font-mono focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              {/* Unidade & Itens por Caixa */}
              <div className="md:col-span-6">
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Unidade de Medida / Embalagem
                </label>
                <select
                  value={formData.unit || 'FD'}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value as UnitType })}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  {UNIT_OPTIONS.map(u => (
                    <option key={u.value} value={u.value}>{u.label}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-6">
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Qtd. de Unidades Internas por Embalagem
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.items_per_box || 1}
                  onChange={(e) => setFormData({ ...formData, items_per_box: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

            </div>
          </div>

          {/* Section 2: Gestão de Fluxo de Estoque & Mínimos */}
          <div className="space-y-2.5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-700 border-b border-slate-200 pb-1 flex items-center justify-between">
              <span>2. Controle de Fluxo Físico, Mínimo & Cargas a Chegar</span>
              <span className="text-[11px] text-slate-500 normal-case font-normal">
                Unidade: <strong className="text-slate-800">{formData.unit}</strong>
              </span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              
              {/* Estoque Físico Atual */}
              <div className="bg-emerald-50/60 border border-emerald-200 p-2.5 rounded-lg">
                <label className="block text-[11px] font-bold text-emerald-800 mb-1">
                  Estoque Físico Atual
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    value={formData.quantity_current ?? 0}
                    onChange={(e) => setFormData({ ...formData, quantity_current: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 bg-white border border-emerald-300 rounded-md text-sm font-extrabold text-emerald-900 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                  <span className="absolute right-2.5 top-1.5 text-xs text-slate-500 font-semibold">{formData.unit}</span>
                </div>
                <p className="text-[10px] text-emerald-700 mt-1">Disponível no galpão agora</p>
              </div>

              {/* Estoque Mínimo de Segurança */}
              <div className="bg-amber-50/60 border border-amber-200 p-2.5 rounded-lg">
                <label className="block text-[11px] font-bold text-amber-800 mb-1">
                  Estoque Mínimo (Alerta) *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    value={formData.min_stock ?? 20}
                    onChange={(e) => setFormData({ ...formData, min_stock: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 bg-white border border-amber-300 rounded-md text-sm font-extrabold text-amber-900 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                  <span className="absolute right-2.5 top-1.5 text-xs text-slate-500 font-semibold">{formData.unit}</span>
                </div>
                <p className="text-[10px] text-amber-700 mt-1">Gatilho de reposição</p>
              </div>

              {/* A Caminho / Chegando */}
              <div className="bg-sky-50/60 border border-sky-200 p-2.5 rounded-lg">
                <label className="block text-[11px] font-bold text-sky-800 mb-1 flex items-center">
                  <Truck className="w-3 h-3 mr-1 text-sky-600" /> A Caminho / Chegando
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    value={formData.quantity_incoming ?? 0}
                    onChange={(e) => setFormData({ ...formData, quantity_incoming: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 bg-white border border-sky-300 rounded-md text-sm font-extrabold text-sky-900 focus:outline-none focus:ring-1 focus:ring-sky-500"
                  />
                  <span className="absolute right-2.5 top-1.5 text-xs text-slate-500 font-semibold">{formData.unit}</span>
                </div>
                <p className="text-[10px] text-sky-700 mt-1">Carga despachada</p>
              </div>

              {/* Previsão de Chegada */}
              <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-lg">
                <label className="block text-[11px] font-semibold text-slate-700 mb-1 flex items-center">
                  <Calendar className="w-3 h-3 mr-1 text-slate-500" /> Previsão Entrega
                </label>
                <input
                  type="date"
                  value={formData.expected_arrival_date || ''}
                  onChange={(e) => setFormData({ ...formData, expected_arrival_date: e.target.value })}
                  className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <p className="text-[10px] text-slate-500 mt-1">Data estimada da carga</p>
              </div>

            </div>
          </div>

          {/* Section 3: Valores, Custos e Precificação Atacado */}
          <div className="space-y-2.5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-700 border-b border-slate-200 pb-1 flex items-center justify-between">
              <span>3. Precificação, Custos e Margem de Lucro</span>
              <span className="text-[11px] font-semibold text-emerald-700 flex items-center">
                <TrendingUp className="w-3 h-3 mr-1 text-emerald-600" /> Margem Bruta: +{marginPercent}% ({formatCurrency(profitPerUnit)} / {formData.unit})
              </span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              
              {/* Preço de Custo */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Preço de Custo (por {formData.unit}) *
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1.5 text-xs text-slate-400 font-medium">R$</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.cost_price ?? 0}
                    onChange={(e) => setFormData({ ...formData, cost_price: Number(e.target.value) })}
                    className="w-full pl-8 pr-2.5 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Preço Atacado */}
              <div>
                <label className="block text-[11px] font-bold text-slate-800 mb-1">
                  Preço Venda Atacado *
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1.5 text-xs text-slate-600 font-bold">R$</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.wholesale_price ?? 0}
                    onChange={(e) => setFormData({ ...formData, wholesale_price: Number(e.target.value) })}
                    className="w-full pl-8 pr-2.5 py-1.5 bg-white border border-slate-300 rounded-md text-xs font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Qtd Mínima Atacado */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Qtd. Mínima p/ Atacado
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.wholesale_min_qty || 1}
                  onChange={(e) => setFormData({ ...formData, wholesale_min_qty: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {/* Preço Varejo */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Preço Varejo / Referência
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1.5 text-xs text-slate-400 font-medium">R$</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.retail_price ?? 0}
                    onChange={(e) => setFormData({ ...formData, retail_price: Number(e.target.value) })}
                    className="w-full pl-8 pr-2.5 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

            </div>
          </div>

          {/* Section 4: Logística, Fornecedor e Lote */}
          <div className="space-y-2.5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-700 border-b border-slate-200 pb-1">
              4. Logística de Armazenagem & Fornecedor
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              
              {/* Localização no Galpão */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Localização / Endereço Galpão
                </label>
                <input
                  type="text"
                  value={formData.location || ''}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Ex: Rua B - Prateleira 04 - Palete 12"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {/* Fornecedor */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Fornecedor Principal
                </label>
                <input
                  type="text"
                  value={formData.supplier || ''}
                  onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                  placeholder="Ex: Ambev Distribuição S.A."
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {/* Lote & Validade */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Lote
                  </label>
                  <input
                    type="text"
                    value={formData.batch_number || ''}
                    onChange={(e) => setFormData({ ...formData, batch_number: e.target.value })}
                    placeholder="LOT-2026-X"
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 font-mono focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Validade
                  </label>
                  <input
                    type="date"
                    value={formData.expiration_date || ''}
                    onChange={(e) => setFormData({ ...formData, expiration_date: e.target.value })}
                    className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Observações */}
              <div className="md:col-span-3">
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Observações / Instruções de Transporte e Armazenamento
                </label>
                <textarea
                  rows={2}
                  value={formData.notes || ''}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Ex: Armazenar em local seco. Carga com prioridade de conferência na Doca 2."
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

            </div>
          </div>

          {/* Modal Footer Buttons */}
          <div className="pt-3.5 border-t border-slate-200 flex items-center justify-end space-x-2">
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
              <Save className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{itemToEdit ? 'Salvar Alterações' : 'Cadastrar no Estoque'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
