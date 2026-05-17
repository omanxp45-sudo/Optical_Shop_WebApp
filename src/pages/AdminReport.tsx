import { useEffect, useState } from 'react';
// print page — no router navigation needed
import { Printer, ArrowLeft, Eye } from 'lucide-react';
import { getSummary, getRevenue, getOrdersByStatus, getTopProducts, getInventoryStatus } from '../api';
import { useLanguage } from '../contexts/LanguageContext';
import { omr } from '../utils/currency';
import { loadSettings, type ShopSettings } from '../utils/shopSettings';
import type { Summary, RevenueDataPoint, StatusCount, TopProduct, InventoryStatusRow } from '../types';

const STATUS_AR: Record<string, string> = {
  pending: 'معلق', processing: 'قيد المعالجة', ready: 'جاهز', delivered: 'تم التسليم', cancelled: 'ملغى'
};
const CAT_AR: Record<string, string> = {
  frame: 'إطارات', lens: 'عدسات', contact_lens: 'عدسات لاصقة', accessory: 'إكسسوارات'
};

export default function AdminReport() {
  const { t, lang, dir } = useLanguage();
  const shop: ShopSettings = loadSettings();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [revenue, setRevenue] = useState<RevenueDataPoint[]>([]);
  const [statusData, setStatusData] = useState<StatusCount[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [invStatus, setInvStatus] = useState<InventoryStatusRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState(() => {
    const d = new Date(); d.setMonth(d.getMonth() - 1); return d.toISOString().split('T')[0];
  });
  const [endDate] = useState(() => new Date().toISOString().split('T')[0]);

  useEffect(() => {
    Promise.all([getSummary(), getRevenue('daily', 90), getOrdersByStatus(), getTopProducts(), getInventoryStatus()])
      .then(([s, r, sd, tp, is]) => { setSummary(s); setRevenue(r); setStatusData(sd); setTopProducts(tp); setInvStatus(is); })
      .finally(() => setLoading(false));
  }, []);

  const filteredRevenue = revenue.filter(r => r.date >= startDate && r.date <= endDate);
  const periodRevenue = filteredRevenue.reduce((s, r) => s + r.revenue, 0);
  const totalOrders = statusData.reduce((s, d) => s + d.count, 0);

  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
    </div>
  );

  return (
    <div dir={dir} className="min-h-screen bg-white">
      {/* Toolbar */}
      <div className="no-print bg-slate-900 text-white px-6 py-3 flex items-center gap-3">
        <button onClick={() => window.close()} className="flex items-center gap-2 text-slate-300 hover:text-white text-sm transition-colors">
          <ArrowLeft size={16} /> {t('close')}
        </button>
        <span className="text-slate-600">|</span>
        <span className="text-sm text-slate-300">{t('admin_report')}</span>
        <div className="flex-1" />
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm">
            <label className="text-slate-400">{t('from')}:</label>
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)}
              className="bg-slate-800 border border-slate-600 rounded px-2 py-1 text-white text-xs focus:outline-none" />
            <label className="text-slate-400">{t('to')}:</label>
            <span className="text-slate-300 text-xs">{endDate}</span>
          </div>
          <button onClick={() => window.print()} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-4 py-1.5 rounded-lg text-sm font-medium transition-colors">
            <Printer size={15} /> {t('print')}
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-8 print:p-6 print:max-w-none space-y-8">
        {/* Header */}
        <div className="flex items-start justify-between border-b-2 border-indigo-600 pb-5">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="bg-indigo-600 rounded-lg p-2 print:hidden"><Eye size={20} className="text-white" /></div>
              <h1 className="text-2xl font-bold text-slate-900">{t('app_name')}</h1>
            </div>
            <p className="text-slate-500 text-sm">{t('optical_shop')}</p>
          </div>
          <div className={`text-${lang === 'ar' ? 'left' : 'right'}`}>
            <h2 className="text-xl font-bold text-indigo-600">{t('admin_report')}</h2>
            <p className="text-sm text-slate-500 mt-1">{t('date_range')}: {startDate} → {endDate}</p>
            <p className="text-xs text-slate-400 mt-0.5">{t('generated_on')}: {new Date().toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
        </div>

        {/* Summary Stats */}
        <section>
          <h3 className="text-base font-semibold text-slate-800 border-b border-slate-200 pb-2 mb-4">{t('summary_stats')}</h3>
          <div className="grid grid-cols-4 gap-4">
            {[
              { label: t('stat_total_patients'), value: summary?.totalPatients ?? 0, prefix: '' },
              { label: t('total_revenue'), value: omr(summary?.totalRevenue ?? 0), prefix: '' },
              { label: t('total_orders'), value: totalOrders, prefix: '' },
              { label: t('pending_payment'), value: omr(summary?.pendingPayment ?? 0), prefix: '' },
            ].map((s, i) => (
              <div key={i} className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-center">
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wide mb-2">{s.label}</p>
                <p className="text-2xl font-bold text-indigo-600">{s.prefix}{s.value}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-center">
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wide mb-2">{t('revenue_trend')} ({startDate} → {endDate})</p>
              <p className="text-2xl font-bold text-emerald-600">{omr(periodRevenue)}</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-center">
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wide mb-2">{t('stat_low_stock')}</p>
              <p className="text-2xl font-bold text-amber-600">{summary?.lowStock ?? 0}</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-center">
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wide mb-2">{t('stat_out_of_stock')}</p>
              <p className="text-2xl font-bold text-red-600">{summary?.outOfStock ?? 0}</p>
            </div>
          </div>
        </section>

        {/* Revenue by Period */}
        <section>
          <h3 className="text-base font-semibold text-slate-800 border-b border-slate-200 pb-2 mb-4">{t('revenue_by_period')}</h3>
          {filteredRevenue.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-4 italic">{t('no_period_data')}</p>
          ) : (
            <table className="w-full text-sm border border-slate-200 rounded-lg overflow-hidden">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">{t('date_col')}</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase">{t('revenue_col')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRevenue.map((row, i) => (
                  <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                    <td className="px-4 py-2">{row.date}</td>
                    <td className="px-4 py-2 text-right font-medium">{omr(row.revenue)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-indigo-50 border-t-2 border-indigo-200">
                <tr>
                  <td className="px-4 py-3 font-bold text-indigo-800">{t('total')}</td>
                  <td className="px-4 py-3 text-right font-bold text-indigo-800">{omr(periodRevenue)}</td>
                </tr>
              </tfoot>
            </table>
          )}
        </section>

        {/* Orders by Status */}
        <section>
          <h3 className="text-base font-semibold text-slate-800 border-b border-slate-200 pb-2 mb-4">{t('orders_summary')}</h3>
          <table className="w-full text-sm border border-slate-200 rounded-lg overflow-hidden">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">{t('status')}</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase">{t('count_col')}</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase">%</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {statusData.map((row, i) => {
                const pct = totalOrders > 0 ? (row.count / totalOrders * 100).toFixed(1) : '0';
                return (
                  <tr key={i}>
                    <td className="px-4 py-2 capitalize font-medium">{lang === 'ar' ? (STATUS_AR[row.status] || row.status) : row.status.charAt(0).toUpperCase() + row.status.slice(1)}</td>
                    <td className="px-4 py-2 text-right">{row.count}</td>
                    <td className="px-4 py-2 text-right text-slate-500">{pct}%</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="bg-slate-50 border-t border-slate-200">
              <tr>
                <td className="px-4 py-3 font-bold">{t('total')}</td>
                <td className="px-4 py-3 text-right font-bold">{totalOrders}</td>
                <td className="px-4 py-3 text-right font-bold">100%</td>
              </tr>
            </tfoot>
          </table>
        </section>

        {/* Top Products */}
        <section>
          <h3 className="text-base font-semibold text-slate-800 border-b border-slate-200 pb-2 mb-4">{t('top_10_products')}</h3>
          {topProducts.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-4 italic">{t('no_sales')}</p>
          ) : (
            <table className="w-full text-sm border border-slate-200 rounded-lg overflow-hidden">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">{t('rank_col')}</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">{t('product_col')}</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase">{t('units_sold')}</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase">{t('revenue_col')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topProducts.map((p, i) => (
                  <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                    <td className="px-4 py-2 text-slate-400 font-medium">{i + 1}</td>
                    <td className="px-4 py-2 font-medium">{p.name}</td>
                    <td className="px-4 py-2 text-right">{p.quantity}</td>
                    <td className="px-4 py-2 text-right font-semibold text-indigo-600">{omr(p.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        {/* Inventory Status */}
        <section>
          <h3 className="text-base font-semibold text-slate-800 border-b border-slate-200 pb-2 mb-4">{t('inventory_status_title')}</h3>
          <table className="w-full text-sm border border-slate-200 rounded-lg overflow-hidden">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">{t('category')}</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase">{t('total_stock')}</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase">{t('stock_value')}</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase">{t('low_stock_col')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invStatus.map((row, i) => (
                <tr key={i}>
                  <td className="px-4 py-2 capitalize font-medium">{lang === 'ar' ? (CAT_AR[row.category] || row.category) : row.category.replace('_', ' ')}</td>
                  <td className="px-4 py-2 text-right">{row.totalItems}</td>
                  <td className="px-4 py-2 text-right">{omr(row.totalValue)}</td>
                  <td className="px-4 py-2 text-right">
                    {row.lowStock > 0 ? <span className="text-amber-600 font-medium">{row.lowStock}</span> : <span className="text-emerald-600">{t('all_good')}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Footer */}
        <div className="border-t border-slate-200 pt-4 flex justify-between items-center text-xs text-slate-400">
          <span>{t('app_name')} — {t('optical_shop')}</span>
          <span>{t('generated_on')}: {new Date().toLocaleString(lang === 'ar' ? 'ar-SA' : 'en-US')}</span>
        </div>
      </div>
    </div>
  );
}
