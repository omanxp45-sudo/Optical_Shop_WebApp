import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Printer, ArrowLeft, Eye } from 'lucide-react';
import { getPatient, getPrescriptionsByPatient, getOrders } from '../api';
import { useLanguage } from '../contexts/LanguageContext';
import { omr } from '../utils/currency';
import { loadSettings, type ShopSettings } from '../utils/shopSettings';
import type { Patient, Prescription, Order } from '../types';

function fmt(v: number | null) {
  if (v === null || v === undefined) return '—';
  return v >= 0 ? `+${v.toFixed(2)}` : v.toFixed(2);
}

const STATUS_AR: Record<string, string> = {
  pending: 'معلق', processing: 'قيد المعالجة', ready: 'جاهز', delivered: 'تم التسليم', cancelled: 'ملغى'
};

export default function PatientReport() {
  const { id } = useParams<{ id: string }>();
  const { t, lang, dir } = useLanguage();
  const shop: ShopSettings = loadSettings();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const patId = parseInt(id!);
    Promise.all([getPatient(patId), getPrescriptionsByPatient(patId), getOrders()])
      .then(([p, rxs, allOrders]) => {
        setPatient(p);
        setPrescriptions(rxs);
        setOrders(allOrders.filter(o => o.patientId === patId));
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
    </div>
  );

  if (!patient) return (
    <div className="flex items-center justify-center h-screen">
      <p className="text-gray-500">Patient not found.</p>
    </div>
  );

  const totalSpent = orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.totalAmount, 0);

  return (
    <div dir={dir} className="min-h-screen bg-white">
      {/* Toolbar — hidden when printing */}
      <div className="no-print bg-slate-900 text-white px-6 py-3 flex items-center gap-3">
        <button onClick={() => window.close()} className="flex items-center gap-2 text-slate-300 hover:text-white text-sm transition-colors">
          <ArrowLeft size={16} /> {t('close')}
        </button>
        <span className="text-slate-600">|</span>
        <span className="text-sm text-slate-300">{t('patient_report')}: {patient.name}</span>
        <div className="flex-1" />
        <button onClick={() => window.print()} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-4 py-1.5 rounded-lg text-sm font-medium transition-colors">
          <Printer size={15} /> {t('print')}
        </button>
      </div>

      {/* Report Content */}
      <div className="max-w-4xl mx-auto p-8 print:p-6 print:max-w-none">
        {/* Header */}
        <div className="flex items-start justify-between border-b-2 border-indigo-600 pb-5 mb-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="bg-indigo-600 rounded-lg p-2 print:hidden">
                <Eye size={20} className="text-white" />
              </div>
              <h1 className="text-2xl font-bold text-slate-900">{t('app_name')}</h1>
            </div>
            <p className="text-slate-500 text-sm">{t('optical_shop')}</p>
          </div>
          <div className={`text-${lang === 'ar' ? 'left' : 'right'}`}>
            <h2 className="text-xl font-bold text-indigo-600">{t('patient_report')}</h2>
            <p className="text-sm text-slate-500 mt-1">{t('generated_on')}: {new Date().toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
        </div>

        {/* Patient Info */}
        <section className="mb-7">
          <h3 className="text-base font-semibold text-slate-800 border-b border-slate-200 pb-2 mb-4">{t('patient_info')}</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-slate-50 rounded-lg p-4">
              <p className="text-slate-500 text-xs font-medium uppercase tracking-wide mb-3">{t('name')}</p>
              <p className="font-semibold text-slate-900 text-lg">{patient.name}</p>
            </div>
            <div className="bg-slate-50 rounded-lg p-4">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide">{t('phone')}</p>
                  <p className="font-medium">{patient.phone || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide">{t('email')}</p>
                  <p className="font-medium truncate">{patient.email || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide">{t('dob')}</p>
                  <p className="font-medium">{patient.dob ? new Date(patient.dob).toLocaleDateString() : '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide">{t('registered')}</p>
                  <p className="font-medium">{new Date(patient.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
            {patient.address && (
              <div className="col-span-2 bg-slate-50 rounded-lg p-3 text-sm">
                <span className="text-slate-500 text-xs uppercase tracking-wide">{t('address')}: </span>
                <span>{patient.address}</span>
              </div>
            )}
            {patient.notes && (
              <div className="col-span-2 bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm">
                <span className="text-amber-700 font-medium text-xs uppercase">{t('notes')}: </span>
                <span className="text-amber-800">{patient.notes}</span>
              </div>
            )}
          </div>
        </section>

        {/* Prescriptions */}
        <section className="mb-7">
          <h3 className="text-base font-semibold text-slate-800 border-b border-slate-200 pb-2 mb-4">
            {t('prescription_history')} <span className="text-slate-400 font-normal text-sm">({prescriptions.length})</span>
          </h3>
          {prescriptions.length === 0 ? (
            <p className="text-slate-400 text-sm italic text-center py-4">{t('no_rx_recorded')}</p>
          ) : (
            <div className="space-y-4">
              {prescriptions.sort((a, b) => b.date.localeCompare(a.date)).map(rx => (
                <div key={rx.id} className="border border-slate-200 rounded-lg overflow-hidden">
                  <div className="bg-indigo-50 px-4 py-2 flex justify-between items-center">
                    <span className="font-medium text-indigo-800 text-sm">{t('exam_date')}: {new Date(rx.date).toLocaleDateString()}</span>
                    {rx.pd && <span className="text-indigo-600 text-sm">PD: {rx.pd} mm</span>}
                  </div>
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-semibold text-slate-600 uppercase">Eye</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold text-slate-600 uppercase">{t('sphere')}</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold text-slate-600 uppercase">{t('cylinder')}</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold text-slate-600 uppercase">{t('axis')}</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold text-slate-600 uppercase">{t('add_power')}</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold text-slate-600 uppercase">{t('va')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="px-4 py-2 font-medium text-slate-700">OD ({lang === 'ar' ? 'يمين' : 'Right'})</td>
                        <td className="px-4 py-2 font-mono">{fmt(rx.odSphere)}</td>
                        <td className="px-4 py-2 font-mono">{fmt(rx.odCylinder)}</td>
                        <td className="px-4 py-2 font-mono">{rx.odAxis ?? '—'}</td>
                        <td className="px-4 py-2 font-mono">{fmt(rx.odAdd)}</td>
                        <td className="px-4 py-2">{rx.odVa || '—'}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-2 font-medium text-slate-700">OS ({lang === 'ar' ? 'يسار' : 'Left'})</td>
                        <td className="px-4 py-2 font-mono">{fmt(rx.osSphere)}</td>
                        <td className="px-4 py-2 font-mono">{fmt(rx.osCylinder)}</td>
                        <td className="px-4 py-2 font-mono">{rx.osAxis ?? '—'}</td>
                        <td className="px-4 py-2 font-mono">{fmt(rx.osAdd)}</td>
                        <td className="px-4 py-2">{rx.osVa || '—'}</td>
                      </tr>
                    </tbody>
                  </table>
                  {rx.notes && <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 text-xs text-slate-500">{t('notes')}: {rx.notes}</div>}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Orders */}
        <section className="mb-7">
          <h3 className="text-base font-semibold text-slate-800 border-b border-slate-200 pb-2 mb-4">
            {t('order_history')} <span className="text-slate-400 font-normal text-sm">({orders.length})</span>
          </h3>
          {orders.length === 0 ? (
            <p className="text-slate-400 text-sm italic text-center py-4">{t('no_orders_recorded')}</p>
          ) : (
            <>
              <table className="w-full text-sm border border-slate-200 rounded-lg overflow-hidden mb-4">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">{t('order_col')}</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">{t('date_col')}</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">{t('items_col')}</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">{t('amount_col')}</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">{t('paid_col')}</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">{t('status')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(o => (
                    <tr key={o.id}>
                      <td className="px-4 py-3 font-medium text-indigo-600">#{o.id}</td>
                      <td className="px-4 py-3">{new Date(o.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">{o.items.map(i => i.itemName).join(', ') || '—'}</td>
                      <td className="px-4 py-3 font-medium">{omr(o.totalAmount)}</td>
                      <td className="px-4 py-3">{omr(o.paidAmount)}</td>
                      <td className="px-4 py-3">
                        <span className="text-xs">{lang === 'ar' ? (STATUS_AR[o.status] || o.status) : o.status.charAt(0).toUpperCase() + o.status.slice(1)}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex justify-end">
                <div className="bg-indigo-50 border border-indigo-100 rounded-lg px-5 py-3 text-sm">
                  <span className="text-slate-600">{t('total')} {lang === 'ar' ? 'المبالغ' : 'Spent'}:</span>
                  <span className="font-bold text-indigo-700 ms-2 text-base">{omr(totalSpent)}</span>
                </div>
              </div>
            </>
          )}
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
