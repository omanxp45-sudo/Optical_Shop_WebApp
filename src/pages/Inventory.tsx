import { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2, AlertTriangle } from 'lucide-react';
import Modal from '../components/Modal';
import { getInventory, createInventoryItem, updateInventoryItem, deleteInventoryItem } from '../api';
import { useLanguage } from '../contexts/LanguageContext';
import { omr } from '../utils/currency';
import type { InventoryItem, ItemCategory } from '../types';

const CATEGORY_COLORS: Record<ItemCategory, string> = {
  frame: 'bg-blue-100 text-blue-700',
  lens: 'bg-indigo-100 text-indigo-700',
  contact_lens: 'bg-purple-100 text-purple-700',
  accessory: 'bg-gray-100 text-gray-700'
};

const emptyForm = { name: '', category: 'frame' as ItemCategory, brand: '', sku: '', quantity: '', costPrice: '', sellingPrice: '', description: '' };

export default function Inventory() {
  const { t } = useLanguage();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<ItemCategory | ''>('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { getInventory().then(setItems).finally(() => setLoading(false)); }, []);

  const categories: { value: ItemCategory | ''; label: string }[] = [
    { value: '', label: t('all_categories') },
    { value: 'frame', label: t('cat_frame') },
    { value: 'lens', label: t('cat_lens') },
    { value: 'contact_lens', label: t('cat_contact_lens') },
    { value: 'accessory', label: t('cat_accessory') }
  ];

  const catLabel = (c: ItemCategory) => {
    const map: Record<ItemCategory, string> = { frame: t('cat_frame'), lens: t('cat_lens'), contact_lens: t('cat_contact_lens'), accessory: t('cat_accessory') };
    return map[c] || c;
  };

  const filtered = items.filter(i => {
    const matchSearch = i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.brand.toLowerCase().includes(search.toLowerCase()) ||
      i.sku.toLowerCase().includes(search.toLowerCase());
    return matchSearch && (!catFilter || i.category === catFilter);
  });

  const lowStockCount = items.filter(i => i.quantity > 0 && i.quantity <= 5).length;
  const outOfStockCount = items.filter(i => i.quantity === 0).length;

  function openCreate() { setEditing(null); setForm(emptyForm); setError(''); setShowModal(true); }
  function openEdit(item: InventoryItem) {
    setEditing(item);
    setForm({ name: item.name, category: item.category, brand: item.brand, sku: item.sku, quantity: String(item.quantity), costPrice: String(item.costPrice), sellingPrice: String(item.sellingPrice), description: item.description });
    setError(''); setShowModal(true);
  }

  async function handleSave() {
    if (!form.name.trim() || !form.category) { setError(t('name_cat_required')); return; }
    setSaving(true); setError('');
    try {
      const payload = { ...form, quantity: parseInt(form.quantity) || 0, costPrice: parseFloat(form.costPrice) || 0, sellingPrice: parseFloat(form.sellingPrice) || 0 };
      if (editing) {
        const updated = await updateInventoryItem(editing.id, payload);
        setItems(is => is.map(i => i.id === updated.id ? updated : i));
      } else {
        const created = await createInventoryItem(payload);
        setItems(is => [created, ...is]);
      }
      setShowModal(false);
    } catch { setError('Failed to save item.'); }
    finally { setSaving(false); }
  }

  async function handleDelete(item: InventoryItem) {
    if (!confirm(`Delete "${item.name}"?`)) return;
    await deleteInventoryItem(item.id);
    setItems(is => is.filter(i => i.id !== item.id));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('inventory_title')}</h1>
          <p className="text-sm text-gray-500 mt-1">{items.length} {t('total_items_sub')}</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={openCreate}>
          <Plus size={16} /> {t('add_item')}
        </button>
      </div>

      {(lowStockCount > 0 || outOfStockCount > 0) && (
        <div className="flex gap-3 flex-wrap">
          {lowStockCount > 0 && (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 rounded-lg px-4 py-2.5 text-sm">
              <AlertTriangle size={15} /> <strong>{lowStockCount}</strong> {t('low_stock_alert')}
            </div>
          )}
          {outOfStockCount > 0 && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-2.5 text-sm">
              <AlertTriangle size={15} /> <strong>{outOfStockCount}</strong> {t('out_of_stock_alert')}
            </div>
          )}
        </div>
      )}

      <div className="card">
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input className="input-field ps-9" placeholder={t('search')} value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex gap-2 flex-wrap">
            {categories.map(c => (
              <button key={c.value} onClick={() => setCatFilter(c.value as ItemCategory | '')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${catFilter === c.value ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="table-th">{t('item_name')}</th>
                  <th className="table-th">{t('category')}</th>
                  <th className="table-th">{t('sku')}</th>
                  <th className="table-th">{t('stock_col')}</th>
                  <th className="table-th">{t('cost_price')}</th>
                  <th className="table-th">{t('selling_price')}</th>
                  <th className="table-th">{t('margin')}</th>
                  <th className="table-th">{t('actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(item => {
                  const margin = item.costPrice > 0 ? ((item.sellingPrice - item.costPrice) / item.costPrice * 100).toFixed(0) : '—';
                  const stockColor = item.quantity === 0 ? 'text-red-600 font-semibold' : item.quantity <= 5 ? 'text-amber-600 font-semibold' : 'text-gray-700';
                  return (
                    <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                      <td className="table-td">
                        <p className="font-medium text-gray-900">{item.name}</p>
                        {item.brand && <p className="text-xs text-gray-400">{item.brand}</p>}
                      </td>
                      <td className="table-td">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${CATEGORY_COLORS[item.category]}`}>
                          {catLabel(item.category)}
                        </span>
                      </td>
                      <td className="table-td font-mono text-xs">{item.sku || '—'}</td>
                      <td className={`table-td ${stockColor}`}>
                        {item.quantity === 0 ? t('out_of_stock_label') : item.quantity <= 5 ? `${item.quantity} (${t('low_label')})` : item.quantity}
                      </td>
                      <td className="table-td">{omr(item.costPrice)}</td>
                      <td className="table-td font-medium">{omr(item.sellingPrice)}</td>
                      <td className="table-td text-emerald-600">{margin !== '—' ? `${margin}%` : '—'}</td>
                      <td className="table-td">
                        <div className="flex gap-2">
                          <button onClick={() => openEdit(item)} className="text-gray-400 hover:text-indigo-600 transition-colors"><Edit2 size={15} /></button>
                          <button onClick={() => handleDelete(item)} className="text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr><td colSpan={8} className="table-td text-center text-gray-400 py-10">{t('no_items')}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <Modal title={editing ? t('edit_item') : t('add_item_title')} onClose={() => setShowModal(false)}>
          <div className="p-6 space-y-4">
            {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">{error}</div>}
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('item_name')} *</label>
                <input className="input-field" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder={t('item_name_ph')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('category')} *</label>
                <select className="input-field" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value as ItemCategory }))}>
                  <option value="frame">{t('cat_frame')}</option>
                  <option value="lens">{t('cat_lens')}</option>
                  <option value="contact_lens">{t('cat_contact_lens')}</option>
                  <option value="accessory">{t('cat_accessory')}</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('brand')}</label>
                <input className="input-field" value={form.brand} onChange={e => setForm(f => ({ ...f, brand: e.target.value }))} placeholder={t('brand_ph')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('sku')}</label>
                <input className="input-field" value={form.sku} onChange={e => setForm(f => ({ ...f, sku: e.target.value }))} placeholder="SKU-001" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('quantity')}</label>
                <input type="number" min="0" className="input-field" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} placeholder="0" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('cost_price')}</label>
                <input type="number" min="0" step="0.01" className="input-field" value={form.costPrice} onChange={e => setForm(f => ({ ...f, costPrice: e.target.value }))} placeholder="0.00" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('selling_price')}</label>
                <input type="number" min="0" step="0.01" className="input-field" value={form.sellingPrice} onChange={e => setForm(f => ({ ...f, sellingPrice: e.target.value }))} placeholder="0.00" />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('description')}</label>
                <textarea className="input-field resize-none" rows={2} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder={t('description_ph')} />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button className="btn-secondary" onClick={() => setShowModal(false)}>{t('cancel')}</button>
              <button className="btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? t('saving') : (editing ? t('update') : t('add_item'))}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
