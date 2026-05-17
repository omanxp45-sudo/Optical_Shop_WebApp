import { useState, useEffect, useRef } from 'react';
import { Download, Upload, Trash2, RotateCcw, Database, CheckCircle, AlertCircle, HardDrive, FolderOpen } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface BackupFile {
  filename: string;
  size: number;
  createdAt: string;
}

export default function Backup() {
  const { t } = useLanguage();
  const [backups, setBackups] = useState<BackupFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => { loadBackups(); }, []);

  function flash(type: 'success' | 'error', text: string) {
    setMsg({ type, text });
    setTimeout(() => setMsg(null), 5000);
  }

  async function loadBackups() {
    try {
      const res = await fetch('/api/backup/list');
      if (res.ok) setBackups(await res.json());
    } catch { /* server offline */ }
  }

  // Download with "Save As" dialog (File System Access API) or fallback
  async function handleExport() {
    try {
      const res = await fetch('/api/backup/export');
      if (!res.ok) throw new Error('export failed');
      const blob = await res.blob();
      const today = new Date().toISOString().split('T')[0];
      const suggestedName = `optishop_backup_${today}.json`;

      // Modern browser: show native "Save As" picker so user can pick location
      if ('showSaveFilePicker' in window) {
        try {
          const handle = await (window as any).showSaveFilePicker({
            suggestedName,
            types: [{ description: 'JSON Backup File', accept: { 'application/json': ['.json'] } }],
          });
          const writable = await handle.createWritable();
          await writable.write(blob);
          await writable.close();
          flash('success', t('backup_downloaded'));
          return;
        } catch (e: any) {
          if (e.name === 'AbortError') return; // user cancelled the dialog
          // fall through to the <a> fallback
        }
      }

      // Fallback: trigger browser download to default downloads folder
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = suggestedName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      flash('success', t('backup_downloaded'));
    } catch {
      flash('error', t('backup_error'));
    }
  }

  async function handleCreateBackup() {
    setLoading(true);
    try {
      const res = await fetch('/api/backup/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label: 'manual' }),
      });
      if (res.ok) {
        flash('success', t('backup_created'));
        loadBackups();
      } else {
        flash('error', t('backup_error'));
      }
    } catch {
      flash('error', t('backup_error'));
    }
    setLoading(false);
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate it looks like JSON before even asking
    if (!file.name.endsWith('.json') && file.type !== 'application/json') {
      flash('error', t('backup_invalid_file'));
      e.target.value = '';
      return;
    }

    if (!confirm(t('backup_import_confirm'))) {
      e.target.value = '';
      return;
    }

    setLoading(true);
    try {
      const text = await file.text();
      let data: unknown;
      try {
        data = JSON.parse(text);
      } catch {
        flash('error', t('backup_invalid_file'));
        setLoading(false);
        e.target.value = '';
        return;
      }

      const res = await fetch('/api/backup/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        flash('success', t('backup_restored'));
        loadBackups();
      } else {
        const err = await res.json().catch(() => ({}));
        flash('error', (err as any).error || t('backup_error'));
      }
    } catch {
      flash('error', t('backup_invalid_file'));
    }
    setLoading(false);
    e.target.value = '';
  }

  async function handleRestore(filename: string) {
    if (!confirm(t('backup_restore_confirm'))) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/backup/restore/${encodeURIComponent(filename)}`, {
        method: 'POST',
      });
      if (res.ok) {
        flash('success', t('backup_restored'));
        loadBackups();
      } else {
        const err = await res.json().catch(() => ({}));
        flash('error', (err as any).error || t('backup_error'));
      }
    } catch {
      flash('error', t('backup_error'));
    }
    setLoading(false);
  }

  // Download a saved backup file to local disk (with Save As dialog)
  async function handleDownloadBackup(filename: string) {
    try {
      const res = await fetch(`/api/backup/download/${encodeURIComponent(filename)}`);
      if (!res.ok) throw new Error('not found');
      const blob = await res.blob();

      if ('showSaveFilePicker' in window) {
        try {
          const handle = await (window as any).showSaveFilePicker({
            suggestedName: filename,
            types: [{ description: 'JSON Backup File', accept: { 'application/json': ['.json'] } }],
          });
          const writable = await handle.createWritable();
          await writable.write(blob);
          await writable.close();
          flash('success', t('backup_downloaded'));
          return;
        } catch (e: any) {
          if (e.name === 'AbortError') return;
        }
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      flash('success', t('backup_downloaded'));
    } catch {
      flash('error', t('backup_error'));
    }
  }

  async function handleDelete(filename: string) {
    if (!confirm(t('backup_delete_confirm'))) return;
    try {
      const res = await fetch(`/api/backup/${encodeURIComponent(filename)}`, { method: 'DELETE' });
      if (res.ok) {
        flash('success', t('backup_deleted'));
        setBackups(prev => prev.filter(b => b.filename !== filename));
      } else {
        flash('error', t('backup_error'));
      }
    } catch {
      flash('error', t('backup_error'));
    }
  }

  function fmtSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  function fmtDate(iso: string) {
    return new Date(iso).toLocaleString();
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('backup_title')}</h1>
          <p className="text-sm text-gray-500 mt-1">{t('backup_subtitle')}</p>
        </div>
        {msg && (
          <div className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold shadow-sm border ${
            msg.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
              : 'bg-red-50 border-red-300 text-red-800'
          }`}>
            {msg.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
            {msg.text}
          </div>
        )}
      </div>

      {/* Export / Download */}
      <div className="card">
        <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
          <div className="bg-indigo-100 rounded-lg p-2">
            <Download size={18} className="text-indigo-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">{t('backup_export_title')}</h2>
            <p className="text-sm text-gray-500">{t('backup_export_desc')}</p>
          </div>
        </div>
        <div className="pt-4 flex flex-wrap gap-3">
          <button className="btn-primary flex items-center gap-2" onClick={handleExport} disabled={loading}>
            <FolderOpen size={15} /> {t('backup_download')}
          </button>
          <button
            className="btn-secondary flex items-center gap-2"
            onClick={handleCreateBackup}
            disabled={loading}
          >
            <HardDrive size={15} /> {t('backup_save_server')}
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-3">{t('backup_save_location_hint')}</p>
      </div>

      {/* Restore from File */}
      <div className="card">
        <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
          <div className="bg-amber-100 rounded-lg p-2">
            <Upload size={18} className="text-amber-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">{t('backup_import_title')}</h2>
            <p className="text-sm text-gray-500">{t('backup_import_desc')}</p>
          </div>
        </div>
        <div className="pt-4">
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={handleImport}
          />
          <button
            className="btn-secondary flex items-center gap-2"
            onClick={() => fileRef.current?.click()}
            disabled={loading}
          >
            <Upload size={15} /> {t('backup_choose_file')}
          </button>
          <p className="text-xs text-amber-600 mt-2 font-medium">{t('backup_import_note')}</p>
        </div>
      </div>

      {/* Saved Backups on Server */}
      <div className="card">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="bg-slate-100 rounded-lg p-2">
              <Database size={18} className="text-slate-600" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">{t('backup_list_title')}</h2>
              <p className="text-sm text-gray-500">{t('backup_list_desc')}</p>
            </div>
          </div>
          <button
            className="text-xs text-indigo-600 hover:text-indigo-800 font-medium px-2 py-1 rounded hover:bg-indigo-50 transition-colors"
            onClick={loadBackups}
          >
            {t('backup_refresh')}
          </button>
        </div>
        <div className="pt-4">
          {backups.length === 0 ? (
            <p className="text-sm text-gray-400">{t('backup_no_backups')}</p>
          ) : (
            <div className="space-y-2">
              {backups.map(b => (
                <div
                  key={b.filename}
                  className="flex items-center justify-between bg-gray-50 border border-gray-100 rounded-lg px-4 py-3 gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{b.filename}</p>
                    <p className="text-xs text-gray-400">{fmtDate(b.createdAt)} · {fmtSize(b.size)}</p>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      className="flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 px-2 py-1.5 rounded hover:bg-slate-100 transition-colors"
                      onClick={() => handleDownloadBackup(b.filename)}
                      title={t('backup_download')}
                    >
                      <Download size={13} />
                    </button>
                    <button
                      className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800 px-2 py-1.5 rounded hover:bg-indigo-50 transition-colors"
                      onClick={() => handleRestore(b.filename)}
                      disabled={loading}
                    >
                      <RotateCcw size={13} /> {t('backup_restore')}
                    </button>
                    <button
                      className="flex items-center gap-1 text-xs font-medium text-red-400 hover:text-red-600 px-2 py-1.5 rounded hover:bg-red-50 transition-colors"
                      onClick={() => handleDelete(b.filename)}
                    >
                      <Trash2 size={13} /> {t('delete')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
