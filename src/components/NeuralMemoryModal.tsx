import React, { useState, useRef } from 'react';
import { Database, Plus, Trash2, X, HardDrive, Key, Tag, Sparkles, Save, ShieldCheck, Download, Upload, Cloud, Mail } from 'lucide-react';
import { MemorySlot } from '../types';
import { soundFX } from '../utils/audioEffects';

interface NeuralMemoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  memorySlots: MemorySlot[];
  onAddMemory: (slot: Omit<MemorySlot, 'id' | 'updatedAt'>) => void;
  onDeleteMemory: (id: string) => void;
  onClearAllMemory: () => void;
  onImportMemoryBatch?: (slots: MemorySlot[]) => void;
}

export const NeuralMemoryModal: React.FC<NeuralMemoryModalProps> = ({
  isOpen,
  onClose,
  memorySlots,
  onAddMemory,
  onDeleteMemory,
  onClearAllMemory,
  onImportMemoryBatch,
}) => {
  const [keyInput, setKeyInput] = useState('');
  const [valueInput, setValueInput] = useState('');
  const [categoryInput, setCategoryInput] = useState<MemorySlot['category']>('PREFERENCE');
  const [vaultKey, setVaultKey] = useState<string>(() => {
    return localStorage.getItem('jerry_vault_key') || 'SR-BOSS-VAULT-01';
  });
  const [cloudSyncStatus, setCloudSyncStatus] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handlePushCloudSync = async () => {
    if (!vaultKey.trim()) return;
    soundFX.playBeep();
    setIsSyncing(true);
    localStorage.setItem('jerry_vault_key', vaultKey.trim().toUpperCase());
    try {
      const res = await fetch('/api/memory/cloud-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vaultKey: vaultKey.trim(), slots: memorySlots }),
      });
      const data = await res.json();
      if (data.success) {
        setCloudSyncStatus(`CLOUD SYNC SUCCESS: Vault [${data.vaultKey}] updated at ${new Date(data.lastSynced).toLocaleTimeString()}`);
      } else {
        setCloudSyncStatus(`CLOUD SYNC ERROR: ${data.message || 'Push failed'}`);
      }
    } catch (err: any) {
      setCloudSyncStatus(`CLOUD SYNC ERROR: ${err.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handlePullCloudSync = async () => {
    if (!vaultKey.trim()) return;
    soundFX.playBeep();
    setIsSyncing(true);
    localStorage.setItem('jerry_vault_key', vaultKey.trim().toUpperCase());
    try {
      const res = await fetch(`/api/memory/cloud-sync?vaultKey=${encodeURIComponent(vaultKey.trim())}`);
      const data = await res.json();
      if (data.success && Array.isArray(data.slots) && onImportMemoryBatch) {
        onImportMemoryBatch(data.slots);
        setCloudSyncStatus(`RESTORED FROM CLOUD: ${data.slots.length} memory slots pulled from Vault [${data.vaultKey}]`);
      } else {
        setCloudSyncStatus(`CLOUD RESTORE NOTICE: ${data.message || 'No record found'}`);
      }
    } catch (err: any) {
      setCloudSyncStatus(`CLOUD RESTORE ERROR: ${err.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyInput.trim() || !valueInput.trim()) return;
    soundFX.playBeep();
    onAddMemory({
      key: keyInput.trim(),
      value: valueInput.trim(),
      category: categoryInput,
    });
    setKeyInput('');
    setValueInput('');
  };

  const handleExportJson = () => {
    soundFX.playBeep();
    const dataStr = JSON.stringify(memorySlots, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `JERRY_Neural_Memory_Backup_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed) && onImportMemoryBatch) {
          soundFX.playBeep();
          onImportMemoryBatch(parsed);
          alert(`Successfully imported ${parsed.length} memory slots into J.E.R.R.Y. Neural Core!`);
        } else {
          alert('Invalid memory file format.');
        }
      } catch (err) {
        alert('Failed to parse memory JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const getCategoryBadge = (cat: MemorySlot['category']) => {
    switch (cat) {
      case 'DIRECTIVE':
        return 'bg-rose-950 text-rose-300 border-rose-500/40';
      case 'PREFERENCE':
        return 'bg-cyan-950 text-cyan-300 border-cyan-500/40';
      case 'PROFILE':
        return 'bg-amber-950 text-amber-300 border-amber-500/40';
      case 'FACT':
        return 'bg-emerald-950 text-emerald-300 border-emerald-500/40';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-hud-enter-center">
      <div className="hud-panel w-full max-w-2xl bg-slate-900 border border-cyan-500/40 rounded-2xl p-4 sm:p-6 shadow-[0_0_50px_rgba(6,182,212,0.25)] flex flex-col gap-4 max-h-[90vh] overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-cyan-500/30 pb-3">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-cyan-400 animate-pulse" />
            <div>
              <h3 className="font-orbitron font-bold text-sm sm:text-base text-cyan-200 tracking-wider flex items-center gap-2">
                NEURAL MEMORY CORE
                <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/40 text-cyan-300">
                  PERSISTENT
                </span>
              </h3>
              <p className="text-[11px] font-mono-tech text-slate-400">
                Long-term context slots automatically injected into J.E.R.R.Y. system directives
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              soundFX.playBeep();
              onClose();
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-300 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cloud Vault Sync Bar */}
        <div className="bg-slate-950/90 border border-cyan-500/30 p-3 rounded-xl flex flex-col gap-2 font-mono-tech text-xs">
          <div className="flex items-center justify-between">
            <span className="text-cyan-400 font-bold flex items-center gap-1.5 text-[11px]">
              <Cloud className="w-4 h-4 text-cyan-400 animate-pulse" />
              CLOUD VAULT CROSS-DEVICE SYNC
            </span>
            <span className="text-[10px] text-slate-500">SECURE END-TO-END VAULT</span>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
            <input
              type="text"
              value={vaultKey}
              onChange={(e) => setVaultKey(e.target.value)}
              placeholder="Cloud Vault Key / ID..."
              className="flex-1 bg-slate-900 border border-cyan-500/30 focus:border-cyan-400 focus:outline-none rounded-lg px-3 py-1.5 text-xs text-cyan-200 font-mono-tech"
            />
            <button
              onClick={handlePushCloudSync}
              disabled={isSyncing || !vaultKey.trim()}
              className="px-3 py-1.5 bg-cyan-950 text-cyan-300 border border-cyan-500/50 hover:bg-cyan-900 rounded-lg text-xs font-bold transition-all cursor-pointer disabled:opacity-40 shrink-0 flex items-center gap-1"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>SYNC TO CLOUD</span>
            </button>
            <button
              onClick={handlePullCloudSync}
              disabled={isSyncing || !vaultKey.trim()}
              className="px-3 py-1.5 bg-emerald-950 text-emerald-300 border border-emerald-500/50 hover:bg-emerald-900 rounded-lg text-xs font-bold transition-all cursor-pointer disabled:opacity-40 shrink-0 flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" />
              <span>RESTORE FROM CLOUD</span>
            </button>
          </div>

          {cloudSyncStatus && (
            <p className="text-[10px] text-cyan-300/90 bg-cyan-950/40 p-1.5 rounded border border-cyan-500/20">
              {cloudSyncStatus}
            </p>
          )}
        </div>

        {/* Add Memory Form */}
        <form onSubmit={handleAdd} className="bg-slate-950/80 border border-cyan-500/30 p-3 sm:p-4 rounded-xl flex flex-col gap-2.5">
          <div className="flex items-center justify-between text-xs font-mono-tech text-cyan-400">
            <span className="flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" />
              RECORD NEW MEMORY DIRECTIVE
            </span>
            <span className="text-[10px] text-slate-500">AUTO-SYNCS WITH GEMINI PROMPT</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <div className="sm:col-span-4">
              <input
                type="text"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="Topic / Slot Key (e.g., Favorite Coffee)"
                className="w-full bg-slate-900 border border-cyan-500/30 focus:border-cyan-400 focus:outline-none rounded-xl px-3 py-2 text-xs text-slate-100 font-mono-tech"
              />
            </div>
            <div className="sm:col-span-5">
              <input
                type="text"
                value={valueInput}
                onChange={(e) => setValueInput(e.target.value)}
                placeholder="Value / Directive (e.g., Triple espresso, no sugar)"
                className="w-full bg-slate-900 border border-cyan-500/30 focus:border-cyan-400 focus:outline-none rounded-xl px-3 py-2 text-xs text-slate-100 font-mono-tech"
              />
            </div>
            <div className="sm:col-span-3 flex gap-2">
              <select
                value={categoryInput}
                onChange={(e) => setCategoryInput(e.target.value as any)}
                className="flex-1 bg-slate-900 border border-cyan-500/30 text-xs font-mono-tech text-cyan-300 rounded-xl px-2 py-2 focus:outline-none cursor-pointer"
              >
                <option value="PREFERENCE">PREFERENCE</option>
                <option value="DIRECTIVE">DIRECTIVE</option>
                <option value="PROFILE">PROFILE</option>
                <option value="FACT">FACT</option>
              </select>
              <button
                type="submit"
                disabled={!keyInput.trim() || !valueInput.trim()}
                className="px-3 py-2 bg-cyan-500 text-slate-950 font-bold text-xs rounded-xl hover:bg-cyan-400 transition-all disabled:opacity-40 cursor-pointer shrink-0 flex items-center justify-center"
              >
                <Save className="w-4 h-4" />
              </button>
            </div>
          </div>
        </form>

        {/* Memory Slots List */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1 no-scrollbar">
          {memorySlots.length === 0 ? (
            <div className="text-center py-8 font-mono-tech text-slate-500 text-xs flex flex-col items-center gap-2">
              <HardDrive className="w-8 h-8 text-slate-600 animate-pulse" />
              <span>No persistent memory slots recorded yet. Add your preferred name, directives, or habits above.</span>
            </div>
          ) : (
            memorySlots.map((slot) => (
              <div
                key={slot.id}
                className="p-3 rounded-xl bg-slate-950/70 border border-cyan-500/20 hover:border-cyan-500/50 transition-all flex items-center justify-between gap-3"
              >
                <div className="flex flex-col gap-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono-tech border ${getCategoryBadge(slot.category)}`}>
                      {slot.category}
                    </span>
                    <span className="font-mono-tech font-bold text-xs text-cyan-200 truncate">
                      {slot.key}
                    </span>
                    <span className="text-[10px] font-mono-tech text-slate-500">
                      {slot.updatedAt}
                    </span>
                  </div>
                  <p className="text-xs font-mono-tech text-slate-300 pl-1">
                    {slot.value}
                  </p>
                </div>

                <button
                  onClick={() => {
                    soundFX.playBeep();
                    onDeleteMemory(slot.id);
                  }}
                  className="p-2 text-slate-500 hover:text-rose-400 cursor-pointer rounded-lg hover:bg-slate-900 transition-colors"
                  title="Purge Memory Slot"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-cyan-500/20 pt-3 flex flex-wrap items-center justify-between font-mono-tech text-xs gap-2">
          <div className="flex items-center gap-2 text-emerald-400 text-[11px]">
            <ShieldCheck className="w-4 h-4" />
            <span>SLOTS: {memorySlots.length} ACTIVE (INJECTED TO SYSTEM)</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Import JSON */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImportJson}
              accept=".json"
              className="hidden"
            />
            <button
              onClick={() => {
                soundFX.playBeep();
                fileInputRef.current?.click();
              }}
              className="px-2.5 py-1 rounded bg-slate-950 border border-slate-700 text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40 text-[10px] flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Import memory slots from JSON backup file"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>IMPORT BACKUP</span>
            </button>

            {/* Export JSON */}
            <button
              onClick={handleExportJson}
              disabled={memorySlots.length === 0}
              className="px-2.5 py-1 rounded bg-slate-950 border border-slate-700 text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40 text-[10px] flex items-center gap-1.5 cursor-pointer disabled:opacity-40 transition-colors"
              title="Download memory backup as JSON file"
            >
              <Download className="w-3.5 h-3.5" />
              <span>EXPORT BACKUP</span>
            </button>

            {memorySlots.length > 0 && (
              <button
                onClick={() => {
                  soundFX.playBeep();
                  if (confirm('Clear all stored long-term memory slots?')) {
                    onClearAllMemory();
                  }
                }}
                className="text-rose-400 hover:text-rose-300 text-[11px] hover:underline cursor-pointer ml-2"
              >
                PURGE ALL
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
