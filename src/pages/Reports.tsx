import { useEffect, useState } from 'react';
import { TrendingUp, Package, ShoppingCart, DollarSign, Users, AlertCircle, Printer } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { getSummary, getRevenue, getOrdersByStatus, getTopProducts, getInventoryStatus } from '../api';
import { useLanguage } from '../contexts/LanguageContext';
import { omr } from '../utils/currency';
import type { Summary, RevenueDataPoint, StatusCount, TopProduct, InventoryStatusRow } from '../types';

const STATUS_COLORS: Record<string, string> = {
  pending: '#f59e0b', processing: '#3b82f6', ready: '#8b5cf6', delivered: '#10b981', cancelled: '#ef4444'
};
const CAT_COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

type PeriodOption = { labelKey: 'last_14_days' | 'last_30_days' | 'last_12_weeks' | 'last_6_months'; period: string; days: number };
const PERIODS: PeriodOption[] = [
  { labelKey: 'last_14_days', period: 'daily', days: 14 },
  { labelKey: 'last_30_days', period: 'daily', days: 30 },
  { labelKey: 'last_12_weeks', period: 'weekly', days: 84 },
  { labelKey: 'last_6_months', period: 'monthly', days: 180 }
];

function StatCard({ icon: Icon, label, value, color }: { icon: React.ElementType; label: string; value: string; color: string }) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`${color} rounded-lg p-3`}><Icon size={20} className="text-white" /></div>
      <div>
        <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">{label}</p>
        <p className="text-xl font-bold text-gray-900 mt-0.5">{value}</p>
      </div>
    </div>
  );
}

export default function Reports() {
  const { t, lang } = useLanguage();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [revenue, setRevenue] = useState<RevenueDataPoint[]>([]);
  const [statusData, setStatusData] = useState<StatusCount[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [invStatus, setInvStatus] = useState<InventoryStatusRow[]>([]);
  const [period, setPeriod] = useState<PeriodOption>(PERIODS[1]);
  const [loading, setLoading] = useState(true);

  const statusLabel = (s: string) => {
    const map: Record<string, string> = {
      pending: t('status_pending'), processing: t('status_processing'),
      ready: t('status_ready'), delivered: t('status_delivered'), cancelled: t('status_cancelled')
    };
    return map[s] || s;
  };

  const catLabel = (c: string) => {
    const map: Record<string, string> = { frame: t('cat_frame'), lens: t('cat_lens'), contact_lens: t('cat_contact_lens'), accessory: t('cat_accessory') };
    return map[c] || c;
  };

  useEffect(() => {
    Promise.all([getSummary(), getOrdersByStatus(), getTopProducts(), getInventoryStatus()])
      .then(([s, sd, tp, is]) => { setSummary(s); setStatusData(sd); setTopProducts(tp); setInvStatus(is); })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { getRevenue(period.period, period.days).then(setRevenue); }, [period]);

  const totalRevenue = revenue.reduce((s, d) => s + d.revenue, 0);
  const totalOrders = statusData.reduce((s, d) => s + d.count, 0);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('reports_title')}</h1>
          <p className="text-sm text-gray-500 mt-1">{t('reports_subtitle')}</p>
        </div>
        <button onClick={() => window.open('/print/admin', '_blank')} className="btn-secondary flex items-center gap-2">
          <Printer size={16} /> {t('print_admin_report')}
        </button>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Users} label={t('stat_total_patients')} value={String(summary?.totalPatients ?? 0)} color="bg-indigo-500" />
        <StatCard icon={DollarSign} label={t('total_revenue')} value={omr(summary?.totalRevenue ?? 0)} color="bg-emerald-500" />
        <StatCard icon={ShoppingCart} label={t('total_orders')} value={String(totalOrders)} color="bg-blue-500" />
        <StatCard icon={AlertCircle} label={t('pending_payment')} value={omr(summary?.pendingPayment ?? 0)} color="bg-amber-500" />
      </div>

      {/* Revenue Chart */}
      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <TrendingUp size={18} className="text-indigo-600" />
            <h2 className="font-semibold text-gray-900">{t('revenue_trend')}</h2>
            <span className="text-sm text-gray-400 ms-2">{t('total')}: <span className="text-indigo-600 font-medium">{omr(totalRevenue)}</span></span>
          </div>
          <div className="flex gap-1.5">
            {PERIODS.map(p => (
              <button key={p.labelKey} onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${period.labelKey === p.labelKey ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {t(p.labelKey)}
              </button>
            ))}
          </div>
        </div>
        {revenue.length > 0 ? (
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={revenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={d => d.slice(5)} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => omr(Number(v))} />
              <Tooltip formatter={(v: number) => [omr(v), lang === 'ar' ? 'الإيرادات' : 'Revenue']} />
              <Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        ) : <div className="h-60 flex items-center justify-center text-gray-400 text-sm">{t('no_period_data')}</div>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Orders by Status */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">{t('orders_by_status')}</h2>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={statusData} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={85}
                  label={({ name, percent }) => `${statusLabel(name)}: ${(percent * 100).toFixed(0)}%`} labelLine>
                  {statusData.map((entry) => <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || '#6366f1'} />)}
                </Pie>
                <Tooltip formatter={(v, n) => [v, statusLabel(n as string)]} />
              </PieChart>
            </ResponsiveContainer>
          ) : <div className="h-60 flex items-center justify-center text-gray-400 text-sm">{t('no_orders_yet')}</div>}
        </div>

        {/* Inventory by Category */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Package size={18} className="text-indigo-600" />
            <h2 className="font-semibold text-gray-900">{t('inventory_by_cat')}</h2>
          </div>
          {invStatus.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={invStatus.map(r => ({ ...r, category: catLabel(r.category) }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => [v, lang === 'ar' ? 'المخزون' : 'Stock']} />
                <Bar dataKey="totalItems" radius={[4, 4, 0, 0]}>
                  {invStatus.map((_, i) => <Cell key={i} fill={CAT_COLORS[i % CAT_COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="h-60 flex items-center justify-center text-gray-400 text-sm">{t('no_inventory')}</div>}
        </div>
      </div>

      {/* Top Products */}
      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-4">{t('top_products')}</h2>
        {topProducts.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="table-th">{t('rank_col')}</th>
                    <th className="table-th">{t('product_col')}</th>
                    <th className="table-th">{t('units_sold')}</th>
                    <th className="table-th">{t('revenue_col')}</th>
                    <th className="table-th">{t('revenue_share')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {topProducts.map((p, i) => {
                    const totalRev = topProducts.reduce((s, x) => s + x.revenue, 0);
                    const share = totalRev > 0 ? (p.revenue / totalRev * 100).toFixed(1) : '0';
                    return (
                      <tr key={i} className="hover:bg-gray-50 transition-colors">
                        <td className="table-td text-gray-400 font-medium">{i + 1}</td>
                        <td className="table-td font-medium text-gray-900">{p.name}</td>
                        <td className="table-td">{p.quantity}</td>
                        <td className="table-td font-semibold text-indigo-600">{omr(p.revenue)}</td>
                        <td className="table-td">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                              <div className="bg-indigo-600 h-1.5 rounded-full" style={{ width: `${share}%` }} />
                            </div>
                            <span className="text-xs text-gray-500 w-10">{share}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="mt-5">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={topProducts.slice(0, 7)} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={v => omr(Number(v))} />
                  <YAxis type="category" dataKey="name" width={180} tick={{ fontSize: 11 }} tickFormatter={v => v.length > 22 ? v.slice(0, 22) + '…' : v} />
                  <Tooltip formatter={(v: number) => [omr(v), lang === 'ar' ? 'الإيرادات' : 'Revenue']} />
                  <Bar dataKey="revenue" radius={[0, 4, 4, 0]}>
                    {topProducts.slice(0, 7).map((_, i) => <Cell key={i} fill={CAT_COLORS[i % CAT_COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        ) : <div className="py-10 text-center text-gray-400 text-sm">{t('no_sales')}</div>}
      </div>

      {/* Inventory Status */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Package size={18} className="text-indigo-600" />
          <h2 className="font-semibold text-gray-900">{t('inventory_status_title')}</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="table-th">{t('category')}</th>
                <th className="table-th">{t('total_stock')}</th>
                <th className="table-th">{t('stock_value')}</th>
                <th className="table-th">{t('low_stock_col')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {invStatus.map((row, i) => (
                <tr key={i} className="hover:bg-gray-50 transition-colors">
                  <td className="table-td font-medium">{catLabel(row.category)}</td>
                  <td className="table-td">{row.totalItems}</td>
                  <td className="table-td">{omr(row.totalValue)}</td>
                  <td className="table-td">
                    {row.lowStock > 0 ? <span className="text-amber-600 font-medium">{row.lowStock} {lang === 'ar' ? 'عناصر' : 'items'}</span> : <span className="text-emerald-600">{t('all_good')}</span>}
                  </td>
                </tr>
              ))}
              {invStatus.length === 0 && (
                <tr><td colSpan={4} className="table-td text-center text-gray-400 py-6">{t('no_inventory')}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
