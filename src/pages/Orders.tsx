import { useEffect, useState } from 'react';
import { Plus, Search, Eye, Trash2, ChevronDown, Printer } from 'lucide-react';
import Modal from '../components/Modal';
import { getOrders, getPatients, getInventory, createOrder, updateOrderStatus, deleteOrder } from '../api';
import { useLanguage } from '../contexts/LanguageContext';
import { omr } from '../utils/currency';
import type { Order, Patient, InventoryItem, OrderStatus } from '../types';

const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-700', processing: 'bg-blue-100 text-blue-700',
  ready: 'bg-purple-100 text-purple-700', delivered: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700'
};
const ALL_STATUSES: OrderStatus[] = ['pending', 'processing', 'ready', 'delivered', 'cancelled'];

interface CartItem { inventoryId: number; name: string; quantity: number; unitPrice: number; totalPrice: number; }

export default function Orders() {
  const { t } = useLanguage();
  const [orders, setOrders] = useState<Order[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('');
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [viewOrder, setViewOrder] = useState<Order | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [newOrderId, setNewOrderId] = useState<number | null>(null);
  const [formPatientId, setFormPatientId] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formPaid, setFormPaid] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedItem, setSelectedItem] = useState('');
  const [selectedQty, setSelectedQty] = useState('1');

  const statusLabel = (s: string) => {
    const map: Record<string, string> = {
      pending: t('status_pending'), processing: t('status_processing'),
      ready: t('status_ready'), delivered: t('status_delivered'), cancelled: t('status_cancelled')
    };
    return map[s] || s;
  };

  useEffect(() => {
    Promise.all([getOrders(), getPatients(), getInventory()])
      .then(([os, ps, inv]) => { setOrders(os); setPatients(ps); setInventory(inv); })
      .finally(() => setLoading(false));
  }, []);

  const filtered = orders.filter(o =>
    ((o.patientName || '').toLowerCase().includes(search.toLowerCase()) || String(o.id).includes(search)) &&
    (!statusFilter || o.status === statusFilter)
  );

  function openCreate() {
    setFormPatientId(''); setFormNotes(''); setFormPaid(''); setCart([]);
    setSelectedItem(''); setSelectedQty('1'); setError(''); setShowCreate(true);
  }

  function addToCart() {
    if (!selectedItem) return;
    const inv = inventory.find(i => i.id === Number(selectedItem));
    if (!inv) return;
    const qty = parseInt(selectedQty) || 1;
    setCart(c => {
      const existing = c.findIndex(ci => ci.inventoryId === inv.id);
      if (existing >= 0) {
        const updated = [...c];
        updated[existing] = { ...updated[existing], quantity: updated[existing].quantity + qty, totalPrice: (updated[existing].quantity + qty) * updated[existing].unitPrice };
        return updated;
      }
      return [...c, { inventoryId: inv.id, name: inv.name, quantity: qty, unitPrice: inv.sellingPrice, totalPrice: qty * inv.sellingPrice }];
    });
    setSelectedItem(''); setSelectedQty('1');
  }

  const cartTotal = cart.reduce((sum, ci) => sum + ci.totalPrice, 0);

  async function handleCreateOrder() {
    if (!formPatientId) { setError(t('patient_required')); return; }
    if (cart.length === 0) { setError(t('items_required')); return; }
    setSaving(true); setError('');
    try {
      const order = await createOrder({
        patientId: Number(formPatientId), totalAmount: cartTotal,
        paidAmount: parseFloat(formPaid) || 0, status: 'pending', notes: formNotes,
        items: cart.map(ci => ({ inventoryId: ci.inventoryId, quantity: ci.quantity, unitPrice: ci.unitPrice, totalPrice: ci.totalPrice }))
      });
      setOrders(os => [order, ...os]);
      setNewOrderId(order.id);
      setShowCreate(false);
    } catch { setError('Failed to create order.'); }
    finally { setSaving(false); }
  }

  async function handleStatusChange(order: Order, status: OrderStatus) {
    const updated = await updateOrderStatus(order.id, status);
    setOrders(os => os.map(o => o.id === updated.id ? updated : o));
    if (viewOrder?.id === order.id) setViewOrder(updated);
  }

  async function handleDelete(order: Order) {
    if (!confirm(`${t('cancel_delete')} #${order.id}?`)) return;
    await deleteOrder(order.id);
    setOrders(os => os.filter(o => o.id !== order.id));
    if (viewOrder?.id === order.id) setViewOrder(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('orders_title')}</h1>
          <p className="text-sm text-gray-500 mt-1">{orders.length} {t('total_orders_sub')}</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={openCreate}>
          <Plus size={16} /> {t('new_order')}
        </button>
      </div>

      {/* Print invoice banner after new order created */}
      {newOrderId && (
        <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-5 py-3">
          <p className="text-emerald-800 text-sm font-medium">✓ {t('create_order')} #{newOrderId} — {t('invoice')} ready</p>
          <div className="flex gap-2">
            <button onClick={() => window.open(`/print/order/${newOrderId}`, '_blank')} className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors">
              <Printer size={14} /> {t('print_invoice')}
            </button>
            <button onClick={() => setNewOrderId(null)} className="text-emerald-600 hover:text-emerald-800 px-2 text-lg leading-none">×</button>
          </div>
        </div>
      )}

      <div className="card">
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input className="input-field ps-9" placeholder={t('search')} value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => setStatusFilter('')} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${!statusFilter ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{t('all_categories')}</button>
            {ALL_STATUSES.map(s => (
              <button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${statusFilter === s ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{statusLabel(s)}</button>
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
                  <th className="table-th">{t('order_col')}</th>
                  <th className="table-th">{t('patient_col')}</th>
                  <th className="table-th">{t('amount_col')}</th>
                  <th className="table-th">{t('paid_col')}</th>
                  <th className="table-th">{t('status')}</th>
                  <th className="table-th">{t('date_col')}</th>
                  <th className="table-th">{t('actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(order => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="table-td font-medium text-indigo-600">#{order.id}</td>
                    <td className="table-td">{order.patientName}</td>
                    <td className="table-td font-medium">{omr(order.totalAmount)}</td>
                    <td className="table-td">
                      <span className={order.paidAmount < order.totalAmount ? 'text-red-500' : 'text-emerald-600'}>
                        {omr(order.paidAmount)}
                      </span>
                    </td>
                    <td className="table-td">
                      <div className="relative inline-block">
                        <select value={order.status} onChange={e => handleStatusChange(order, e.target.value as OrderStatus)}
                          className={`appearance-none ps-2.5 pe-7 py-1 rounded-full text-xs font-medium cursor-pointer border-0 focus:outline-none ${STATUS_COLORS[order.status]}`}>
                          {ALL_STATUSES.map(s => <option key={s} value={s} className="bg-white text-gray-800">{statusLabel(s)}</option>)}
                        </select>
                        <ChevronDown size={11} className="absolute end-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </td>
                    <td className="table-td text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td className="table-td">
                      <div className="flex gap-2">
                        <button title={t('print_invoice')} onClick={() => window.open(`/print/order/${order.id}`, '_blank')} className="text-gray-400 hover:text-indigo-600 transition-colors"><Printer size={15} /></button>
                        <button onClick={() => setViewOrder(order)} className="text-gray-400 hover:text-indigo-600 transition-colors"><Eye size={15} /></button>
                        <button onClick={() => handleDelete(order)} className="text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={7} className="table-td text-center text-gray-400 py-10">{t('no_orders')}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Order Modal */}
      {showCreate && (
        <Modal title={t('new_order')} onClose={() => setShowCreate(false)} size="xl">
          <div className="p-6 space-y-5">
            {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">{error}</div>}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('patient_col')} *</label>
                <select className="input-field" value={formPatientId} onChange={e => setFormPatientId(e.target.value)}>
                  <option value="">{t('select_patient')}</option>
                  {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('amount_paid')}</label>
                <input type="number" min="0" step="0.01" className="input-field" placeholder="0.00" value={formPaid} onChange={e => setFormPaid(e.target.value)} />
              </div>
            </div>

            <div className="border border-gray-100 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">{t('add_items_section')}</h3>
              <div className="flex gap-2 mb-4">
                <select className="input-field flex-1" value={selectedItem} onChange={e => setSelectedItem(e.target.value)}>
                  <option value="">{t('select_item')}</option>
                  {inventory.filter(i => i.quantity > 0).map(i => (
                    <option key={i.id} value={i.id}>{i.name} — ${i.sellingPrice} ({t('stock_col')}: {i.quantity})</option>
                  ))}
                </select>
                <input type="number" min="1" className="input-field w-20" value={selectedQty} onChange={e => setSelectedQty(e.target.value)} placeholder={t('qty')} />
                <button className="btn-primary whitespace-nowrap" onClick={addToCart}>{t('add')}</button>
              </div>
              {cart.length > 0 ? (
                <>
                  <table className="min-w-full text-sm">
                    <thead><tr className="border-b border-gray-100">
                      <th className="table-th">{t('item_name')}</th><th className="table-th">{t('qty')}</th>
                      <th className="table-th">{t('selling_price')}</th><th className="table-th">{t('total')}</th><th className="table-th"></th>
                    </tr></thead>
                    <tbody className="divide-y divide-gray-50">
                      {cart.map((ci, idx) => (
                        <tr key={idx}>
                          <td className="table-td">{ci.name}</td>
                          <td className="table-td">{ci.quantity}</td>
                          <td className="table-td">{omr(ci.unitPrice)}</td>
                          <td className="table-td font-medium">{omr(ci.totalPrice)}</td>
                          <td className="table-td"><button onClick={() => setCart(c => c.filter((_, i) => i !== idx))} className="text-red-400 hover:text-red-600"><Trash2 size={13} /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="flex justify-end mt-3">
                    <p className="text-base font-semibold text-gray-900">{t('total')}: <span className="text-indigo-600">{omr(cartTotal)}</span></p>
                  </div>
                </>
              ) : <p className="text-sm text-gray-400 text-center py-4">{t('no_cart_items')}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('notes')}</label>
              <textarea className="input-field resize-none" rows={2} placeholder={t('special_instructions')} value={formNotes} onChange={e => setFormNotes(e.target.value)} />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button className="btn-secondary" onClick={() => setShowCreate(false)}>{t('cancel')}</button>
              <button className="btn-primary" onClick={handleCreateOrder} disabled={saving}>
                {saving ? t('creating') : t('create_order')}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* View Order Modal */}
      {viewOrder && (
        <Modal title={`${t('view_order')} #${viewOrder.id}`} onClose={() => setViewOrder(null)} size="lg">
          <div className="p-6 space-y-5">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">{t('patient_col')}:</span> <span className="font-medium ms-2">{viewOrder.patientName}</span></div>
              <div><span className="text-gray-500">{t('date_col')}:</span> <span className="ms-2">{new Date(viewOrder.createdAt).toLocaleString()}</span></div>
              <div><span className="text-gray-500">{t('total')}:</span> <span className="font-semibold text-indigo-600 ms-2">{omr(viewOrder.totalAmount)}</span></div>
              <div><span className="text-gray-500">{t('paid')}:</span> <span className={`ms-2 font-medium ${viewOrder.paidAmount < viewOrder.totalAmount ? 'text-red-500' : 'text-emerald-600'}`}>{omr(viewOrder.paidAmount)}</span></div>
              <div><span className="text-gray-500">{t('status')}:</span>
                <span className={`ms-2 px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[viewOrder.status]}`}>{statusLabel(viewOrder.status)}</span>
              </div>
              {viewOrder.notes && <div className="col-span-2"><span className="text-gray-500">{t('notes')}:</span> <span className="ms-2">{viewOrder.notes}</span></div>}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">{t('items_col')}</h3>
              <table className="min-w-full text-sm border border-gray-100 rounded-lg overflow-hidden">
                <thead className="bg-gray-50"><tr>
                  <th className="table-th">{t('item_name')}</th>
                  <th className="table-th">{t('qty')}</th>
                  <th className="table-th">{t('selling_price')}</th>
                  <th className="table-th">{t('total')}</th>
                </tr></thead>
                <tbody className="divide-y divide-gray-50">
                  {viewOrder.items.map(oi => (
                    <tr key={oi.id}>
                      <td className="table-td">{oi.itemName}</td>
                      <td className="table-td">{oi.quantity}</td>
                      <td className="table-td">{omr(oi.unitPrice)}</td>
                      <td className="table-td font-medium">{omr(oi.totalPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-between items-center pt-2 flex-wrap gap-2">
              <div className="flex gap-2 flex-wrap">
                {ALL_STATUSES.filter(s => s !== viewOrder.status).map(s => (
                  <button key={s} onClick={() => handleStatusChange(viewOrder, s)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium ${STATUS_COLORS[s]}`}>
                    {t('mark')} {statusLabel(s)}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button onClick={() => window.open(`/print/order/${viewOrder.id}`, '_blank')} className="btn-secondary flex items-center gap-2">
                  <Printer size={14} /> {t('print_invoice')}
                </button>
                <button className="btn-secondary" onClick={() => setViewOrder(null)}>{t('close')}</button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
