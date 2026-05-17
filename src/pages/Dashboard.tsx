import { useEffect, useState } from 'react';
import { Users, ShoppingCart, DollarSign, AlertTriangle, TrendingUp, Clock } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { getSummary, getRevenue, getOrdersByStatus, getRecentOrders } from '../api';
import { useLanguage } from '../contexts/LanguageContext';
import { omr } from '../utils/currency';
import type { Summary, RevenueDataPoint, StatusCount, Order } from '../types';

const STATUS_COLORS: Record<string, string> = {
  pending: '#f59e0b', processing: '#3b82f6', ready: '#8b5cf6', delivered: '#10b981', cancelled: '#ef4444'
};

function StatCard({ icon: Icon, label, value, sub, color }: { icon: React.ElementType; label: string; value: string | number; sub?: string; color: string }) {
  return (
    <div className="card flex items-start gap-4">
      <div className={`${color} rounded-lg p-3 flex-shrink-0`}><Icon size={20} className="text-white" /></div>
      <div className="min-w-0">
        <p className="text-sm text-gray-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-gray-900 mt-0.5">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { t, lang } = useLanguage();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [revenue, setRevenue] = useState<RevenueDataPoint[]>([]);
  const [statusData, setStatusData] = useState<StatusCount[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getSummary(), getRevenue('daily', 14), getOrdersByStatus(), getRecentOrders()])
      .then(([s, r, sd, ro]) => { setSummary(s); setRevenue(r); setStatusData(sd); setRecentOrders(ro); })
      .finally(() => setLoading(false));
  }, []);

  const statusLabel = (s: string) => {
    const map: Record<string, string> = {
      pending: t('status_pending'), processing: t('status_processing'),
      ready: t('status_ready'), delivered: t('status_delivered'), cancelled: t('status_cancelled')
    };
    return map[s] || s;
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t('dashboard_title')}</h1>
        <p className="text-sm text-gray-500 mt-1">{t('dashboard_subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Users} label={t('stat_total_patients')} value={summary?.totalPatients ?? 0} color="bg-indigo-500" />
        <StatCard icon={ShoppingCart} label={t('stat_todays_orders')} value={summary?.todaysOrders ?? 0} color="bg-blue-500" />
        <StatCard icon={DollarSign} label={t('stat_monthly_revenue')} value={omr(summary?.monthRevenue ?? 0)} color="bg-emerald-500" />
        <StatCard icon={AlertTriangle} label={t('stat_low_stock')} value={summary?.lowStock ?? 0} sub={`${summary?.outOfStock ?? 0} ${t('stat_out_of_stock')}`} color="bg-amber-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={18} className="text-indigo-600" />
            <h2 className="font-semibold text-gray-900">{t('revenue_last_14')}</h2>
          </div>
          {revenue.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={revenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={d => d.slice(5)} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `OMR ${Number(v).toFixed(3)}`} />
                <Tooltip formatter={(v: number) => [omr(v), lang === 'ar' ? 'الإيرادات' : 'Revenue']} labelFormatter={l => `${lang === 'ar' ? 'التاريخ' : 'Date'}: ${l}`} />
                <Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[220px] flex items-center justify-center text-gray-400 text-sm">{t('no_revenue_data')}</div>
          )}
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">{t('orders_by_status')}</h2>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={statusData} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={75} label={({ percent }) => `${(percent * 100).toFixed(0)}%`}>
                  {statusData.map((entry) => <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || '#6366f1'} />)}
                </Pie>
                <Legend formatter={v => statusLabel(v)} />
                <Tooltip formatter={(v, n) => [v, statusLabel(n as string)]} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[220px] flex items-center justify-center text-gray-400 text-sm">{t('no_orders_yet')}</div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Clock size={18} className="text-indigo-600" />
          <h2 className="font-semibold text-gray-900">{t('recent_orders')}</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="table-th">{t('order_num')}</th>
                <th className="table-th">{t('patient_col')}</th>
                <th className="table-th">{t('amount_col')}</th>
                <th className="table-th">{t('status')}</th>
                <th className="table-th">{t('date_col')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {recentOrders.map(order => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="table-td font-medium text-indigo-600">#{order.id}</td>
                  <td className="table-td">{order.patientName}</td>
                  <td className="table-td font-medium">{omr(order.totalAmount)}</td>
                  <td className="table-td">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                      style={{ backgroundColor: STATUS_COLORS[order.status] + '20', color: STATUS_COLORS[order.status] }}>
                      {statusLabel(order.status)}
                    </span>
                  </td>
                  <td className="table-td text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {recentOrders.length === 0 && (
                <tr><td colSpan={5} className="table-td text-center text-gray-400 py-8">{t('no_orders_yet')}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
