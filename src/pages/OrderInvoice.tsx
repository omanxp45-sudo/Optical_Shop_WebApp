import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Printer, Eye } from 'lucide-react';
import { getOrder } from '../api';
import { useLanguage } from '../contexts/LanguageContext';
import { omr } from '../utils/currency';
import { loadSettings } from '../utils/shopSettings';
import type { Order } from '../types';

const STATUS_AR: Record<string, string> = {
  pending: 'معلق', processing: 'قيد المعالجة', ready: 'جاهز', delivered: 'تم التسليم', cancelled: 'ملغى'
};

export default function OrderInvoice() {
  const { id } = useParams<{ id: string }>();
  const { t, lang, dir } = useLanguage();
  const shop = loadSettings();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOrder(parseInt(id!))
      .then(setOrder)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" /></div>;
  if (!order) return <div className="flex items-center justify-center h-screen"><p className="text-gray-500">Order not found.</p></div>;

  const shopName = lang === 'ar' ? (shop.shopArabicName || shop.shopName) : shop.shopName;
  const shopTagline = lang === 'ar' ? (shop.taglineAr || shop.tagline) : shop.tagline;
  const shopAddress = lang === 'ar' ? (shop.addressAr || shop.address) : shop.address;
  const statusLabel = lang === 'ar' ? (STATUS_AR[order.status] || order.status) : order.status.charAt(0).toUpperCase() + order.status.slice(1);
  const balance = order.totalAmount - order.paidAmount;

  return (
    <div dir={dir} className="min-h-screen bg-white">
      {/* Toolbar */}
      <div className="no-print bg-slate-900 text-white px-6 py-3 flex items-center gap-3">
        <button onClick={() => window.close()} className="flex items-center gap-2 text-slate-300 hover:text-white text-sm transition-colors">
          ✕ {t('close')}
        </button>
        <span className="text-slate-600">|</span>
        <span className="text-sm text-slate-300">{t('invoice')} #{order.id.toString().padStart(4, '0')}</span>
        <div className="flex-1" />
        <button onClick={() => window.print()} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-4 py-1.5 rounded-lg text-sm font-medium transition-colors">
          <Printer size={15} /> {t('print')}
        </button>
      </div>

      <div className="max-w-3xl mx-auto p-8 print:p-6 print:max-w-none">
        {/* Invoice Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-indigo-600 rounded-lg p-2 print:hidden"><Eye size={20} className="text-white" /></div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">{shopName || t('app_name')}</h1>
                {shopTagline && <p className="text-slate-500 text-xs">{shopTagline}</p>}
              </div>
            </div>
            <div className="text-xs text-slate-500 space-y-0.5 mt-2">
              {shopAddress && <p>📍 {shopAddress}</p>}
              {shop?.phone && <p>📞 {shop.phone}</p>}
              {shop?.email && <p>✉️ {shop.email}</p>}
              {shop?.vatNumber && <p>{t('vat_number')}: {shop.vatNumber}</p>}
              {shop?.crNumber && <p>{t('cr_number')}: {shop.crNumber}</p>}
            </div>
          </div>
          <div className={`text-${lang === 'ar' ? 'left' : 'right'}`}>
            <div className="bg-indigo-600 text-white px-6 py-2 rounded-lg mb-3">
              <p className="text-2xl font-bold tracking-widest">{t('invoice')}</p>
            </div>
            <div className="text-sm space-y-1">
              <div className="flex justify-between gap-6">
                <span className="text-slate-500">{t('invoice_number')}:</span>
                <span className="font-bold text-slate-900">#{order.id.toString().padStart(4, '0')}</span>
              </div>
              <div className="flex justify-between gap-6">
                <span className="text-slate-500">{t('invoice_date')}:</span>
                <span className="font-medium">{new Date(order.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US')}</span>
              </div>
              <div className="flex justify-between gap-6">
                <span className="text-slate-500">{t('status')}:</span>
                <span className="font-medium capitalize">{statusLabel}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bill To */}
        <div className="bg-slate-50 rounded-xl p-4 mb-6">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">{t('bill_to')}</p>
          <p className="font-bold text-slate-900 text-lg">{order.patientName}</p>
          {order.notes && <p className="text-sm text-slate-500 mt-1">{t('notes')}: {order.notes}</p>}
        </div>

        {/* Items Table */}
        <table className="w-full text-sm mb-6 border border-slate-200 rounded-xl overflow-hidden">
          <thead className="bg-slate-800 text-white">
            <tr>
              <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wide">#</th>
              <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wide">{t('item_name')}</th>
              <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide">{t('qty')}</th>
              <th className="px-4 py-3 text-end text-xs font-semibold uppercase tracking-wide">{t('selling_price')}</th>
              <th className="px-4 py-3 text-end text-xs font-semibold uppercase tracking-wide">{t('total')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {order.items.map((item, i) => (
              <tr key={item.id} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                <td className="px-4 py-3 text-slate-400 font-medium">{i + 1}</td>
                <td className="px-4 py-3 font-medium text-slate-900">{item.itemName}</td>
                <td className="px-4 py-3 text-center">{item.quantity}</td>
                <td className="px-4 py-3 text-end font-mono">{omr(item.unitPrice)}</td>
                <td className="px-4 py-3 text-end font-mono font-semibold">{omr(item.totalPrice)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="flex justify-end mb-8">
          <div className="w-72 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>{t('subtotal')}</span>
              <span className="font-mono">{omr(order.totalAmount)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>{t('paid')}</span>
              <span className="font-mono text-emerald-600">− {omr(order.paidAmount)}</span>
            </div>
            <div className="flex justify-between border-t-2 border-slate-900 pt-2 mt-2">
              <span className="font-bold text-slate-900 text-base">{t('balance_due')}</span>
              <span className={`font-bold font-mono text-base ${balance > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                {omr(balance)}
              </span>
            </div>
          </div>
        </div>

        {/* Thank you */}
        <div className="border-t-2 border-indigo-100 pt-5 text-center">
          <p className="text-indigo-700 font-semibold text-lg">{t('thank_you')}</p>
          {shop?.website && <p className="text-slate-400 text-xs mt-1">{shop.website}</p>}
        </div>

        <div className="mt-4 text-center text-xs text-slate-300">
          {t('generated_on')}: {new Date().toLocaleString(lang === 'ar' ? 'ar-SA' : 'en-US')}
        </div>
      </div>
    </div>
  );
}
