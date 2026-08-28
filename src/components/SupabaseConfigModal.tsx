import React, { useState } from 'react';
import { 
  X, 
  Database, 
  Check, 
  Copy, 
  RefreshCw, 
  ExternalLink, 
  AlertCircle, 
  CheckCircle2, 
  ShieldCheck,
  DownloadCloud,
  UploadCloud,
  Code
} from 'lucide-react';
import { 
  getStoredSupabaseSettings, 
  saveStoredSupabaseSettings, 
  testSupabaseConnection,
  SUPABASE_SQL_SCHEMA,
  bulkUpsertItemsToSupabase,
  fetchItemsFromSupabase
} from '../services/supabase';
import { SupabaseSettings, StockItem } from '../types';

interface SupabaseConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: StockItem[];
  onSyncComplete: () => void;
}

export const SupabaseConfigModal: React.FC<SupabaseConfigModalProps> = ({
  isOpen,
  onClose,
  items,
  onSyncComplete,
}) => {
  const [settings, setSettings] = useState<SupabaseSettings>(getStoredSupabaseSettings());
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string; tableExists?: boolean } | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSave = () => {
    saveStoredSupabaseSettings(settings);
    setSyncStatus('Configurações salvas no navegador.');
  };

  const handleTest = async () => {
    setIsTesting(true);
    setTestResult(null);
    setSyncStatus(null);
    handleSave();

    const result = await testSupabaseConnection(settings.url, settings.anonKey);
    setIsTesting(false);
    setTestResult(result);
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  const handlePushToSupabase = async () => {
    setIsSyncing(true);
    setSyncStatus(null);
    try {
      const res = await bulkUpsertItemsToSupabase(items);
      if (res.success) {
        setSyncStatus(`Sucesso! ${res.count} itens foram sincronizados com o Supabase.`);
        onSyncComplete();
      } else {
        setSyncStatus(`Erro ao enviar itens: ${res.error}`);
      }
    } catch (e: any) {
      setSyncStatus(`Erro inesperado: ${e.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Configuração do Armazenamento Supabase
              </h2>
              <p className="text-[11px] text-slate-500">
                Conecte seu projeto Supabase para persistência de estoque em nuvem e sincronização em tempo real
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

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          
          {/* Credentials Inputs */}
          <div className="space-y-2.5 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 flex items-center">
              <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-600" /> Credenciais do Projeto Supabase
            </h3>

            <div className="space-y-2.5 pt-1">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Supabase Project URL *
                </label>
                <input
                  type="text"
                  value={settings.url}
                  onChange={(e) => setSettings({ ...settings, url: e.target.value.trim() })}
                  placeholder="https://xyzcompany.supabase.co"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 font-mono placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Supabase Anon (Public) Key *
                </label>
                <input
                  type="password"
                  value={settings.anonKey}
                  onChange={(e) => setSettings({ ...settings, anonKey: e.target.value.trim() })}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-md text-xs text-slate-900 font-mono placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5">
                <button
                  type="button"
                  onClick={handleTest}
                  disabled={isTesting || !settings.url || !settings.anonKey}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-bold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white transition-all shadow-xs"
                >
                  <RefreshCw className={`w-3 h-3 ${isTesting ? 'animate-spin' : ''}`} />
                  <span>{isTesting ? 'Testando Conexão...' : 'Testar Conexão Supabase'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSave}
                  className="px-3 py-1.5 rounded-md text-xs font-semibold bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 transition-colors"
                >
                  Salvar Credenciais
                </button>
              </div>
            </div>
          </div>

          {/* Test Result Alert */}
          {testResult && (
            <div className={`p-3 rounded-lg border flex items-start space-x-2.5 ${
              testResult.success 
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900' 
                : 'bg-rose-50 border-rose-300 text-rose-900'
            }`}>
              {testResult.success ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div className="text-xs space-y-0.5">
                <p className="font-bold">{testResult.success ? 'Conexão Estabelecida!' : 'Erro na Conexão'}</p>
                <p>{testResult.message}</p>
                {testResult.tableExists === false && (
                  <p className="text-amber-800 font-semibold mt-0.5">
                    👉 Copie o script SQL abaixo e execute no SQL Editor do seu painel Supabase para criar as tabelas com um clique.
                  </p>
                )}
              </div>
            </div>
          )}

          {syncStatus && (
            <div className="p-2.5 bg-amber-50 rounded-md text-xs text-amber-900 border border-amber-200">
              {syncStatus}
            </div>
          )}

          {/* SQL Script Generator Box */}
          <div className="space-y-2 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-1.5">
                <Code className="w-4 h-4 text-slate-700" />
                <h3 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider">
                  Script SQL de Inicialização (Supabase SQL Editor)
                </h3>
              </div>

              <button
                type="button"
                onClick={handleCopySql}
                className="flex items-center space-x-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 transition-all"
              >
                {copiedSql ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700 font-bold">Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar SQL</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-[11px] text-slate-500">
              Execute este script uma única vez no editor do Supabase para criar as tabelas <code className="text-slate-800 font-bold font-mono">atacado_items</code> e <code className="text-slate-800 font-bold font-mono">atacado_movements</code>.
            </p>

            <pre className="bg-slate-900 p-2.5 rounded-md text-[10px] font-mono text-slate-200 overflow-x-auto max-h-36 border border-slate-800">
              {SUPABASE_SQL_SCHEMA}
            </pre>
          </div>

          {/* Sync Actions */}
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2.5">
            <div>
              <h4 className="text-xs font-bold text-slate-900">Sincronização de Dados</h4>
              <p className="text-[11px] text-slate-500">
                Enviar dados locais atuais ({items.length} produtos de atacado) para o Supabase.
              </p>
            </div>

            <button
              type="button"
              onClick={handlePushToSupabase}
              disabled={isSyncing || !settings.url || !settings.anonKey}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-bold bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white transition-all shadow-xs"
            >
              <UploadCloud className={`w-3.5 h-3.5 ${isSyncing ? 'animate-bounce' : ''}`} />
              <span>{isSyncing ? 'Sincronizando...' : 'Enviar Itens para Supabase'}</span>
            </button>
          </div>

        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <a
            href="https://supabase.com/dashboard"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-emerald-700 hover:text-emerald-800 flex items-center space-x-1 font-semibold"
          >
            <span>Acessar Painel Supabase</span>
            <ExternalLink className="w-3 h-3" />
          </a>

          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-md text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
};
