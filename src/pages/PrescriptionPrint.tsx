import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Printer, Eye } from 'lucide-react';
import { getPrescription } from '../api';
import { useLanguage } from '../contexts/LanguageContext';
import { loadSettings } from '../utils/shopSettings';
import type { Prescription, Patient } from '../types';
import axios from 'axios';

function fmt(v: number | null) {
  if (v === null || v === undefined) return '—';
  return v >= 0 ? `+${v.toFixed(2)}` : v.toFixed(2);
}

export default function PrescriptionPrint() {
  const { id } = useParams<{ id: string }>();
  const { t, lang, dir } = useLanguage();
  const shop = loadSettings();
  const [prescription, setPrescription] = useState<Prescription | null>(null);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPrescription(parseInt(id!))
      .then(rx => {
        setPrescription(rx);
        return axios.get<Patient>(`/api/patients/${rx.patientId}`).then(r => r.data);
      })
      .then(setPatient)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" /></div>;
  if (!prescription) return <div className="flex items-center justify-center h-screen"><p className="text-gray-500">Prescription not found.</p></div>;

  const shopName = lang === 'ar' ? (shop.shopArabicName || shop.shopName) : shop.shopName;
  const shopTagline = lang === 'ar' ? (shop.taglineAr || shop.tagline) : shop.tagline;
  const shopAddress = lang === 'ar' ? (shop.addressAr || shop.address) : shop.address;

  return (
    <div dir={dir} className="min-h-screen bg-white">
      {/* Toolbar */}
      <div className="no-print bg-slate-900 text-white px-6 py-3 flex items-center gap-3">
        <button onClick={() => window.close()} className="flex items-center gap-2 text-slate-300 hover:text-white text-sm transition-colors">
          ✕ {t('close')}
        </button>
        <span className="text-slate-600">|</span>
        <span className="text-sm text-slate-300">{t('optical_prescription')}</span>
        <div className="flex-1" />
        <button onClick={() => window.print()} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-4 py-1.5 rounded-lg text-sm font-medium transition-colors">
          <Printer size={15} /> {t('print')}
        </button>
      </div>

      {/* A5-ish prescription card */}
      <div className="max-w-2xl mx-auto p-8 print:p-6 print:max-w-none">
        {/* Shop Header */}
        <div className="flex items-start justify-between border-b-2 border-indigo-600 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 rounded-lg p-2 print:hidden"><Eye size={20} className="text-white" /></div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">{shopName || t('app_name')}</h1>
              {shopTagline && <p className="text-slate-500 text-xs">{shopTagline}</p>}
            </div>
          </div>
          <div className={`text-${lang === 'ar' ? 'left' : 'right'} text-xs text-slate-500 space-y-0.5`}>
            {shop?.phone && <p>📞 {shop.phone}</p>}
            {shopAddress && <p>📍 {shopAddress}</p>}
            {shop?.vatNumber && <p>{t('vat_number')}: {shop.vatNumber}</p>}
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-indigo-700 uppercase tracking-widest">{t('optical_prescription')}</h2>
        </div>

        {/* Patient + Date */}
        <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
          <div className="bg-slate-50 rounded-lg p-3">
            <span className="text-slate-500 text-xs font-medium uppercase">{t('patient_col')}: </span>
            <span className="font-semibold text-slate-900 text-base">{patient?.name || '—'}</span>
            {patient?.dob && <p className="text-xs text-slate-400 mt-1">{t('dob')}: {new Date(patient.dob).toLocaleDateString()}</p>}
          </div>
          <div className="bg-slate-50 rounded-lg p-3">
            <span className="text-slate-500 text-xs font-medium uppercase">{t('exam_date')}: </span>
            <span className="font-semibold text-slate-900 text-base">{new Date(prescription.date).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            {patient?.phone && <p className="text-xs text-slate-400 mt-1">📞 {patient.phone}</p>}
          </div>
        </div>

        {/* Prescription Table */}
        <div className="border-2 border-slate-200 rounded-xl overflow-hidden mb-5">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-indigo-600 text-white">
                <th className="px-4 py-3 text-center font-semibold uppercase tracking-wide w-20">Eye</th>
                <th className="px-4 py-3 text-center font-semibold">{t('sphere')} (Sph)</th>
                <th className="px-4 py-3 text-center font-semibold">{t('cylinder')} (Cyl)</th>
                <th className="px-4 py-3 text-center font-semibold">{t('axis')}</th>
                <th className="px-4 py-3 text-center font-semibold">{t('add_power')} (Add)</th>
                <th className="px-4 py-3 text-center font-semibold">{t('va')}</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-200">
                <td className="px-4 py-4 text-center">
                  <span className="bg-blue-100 text-blue-800 font-bold text-base px-3 py-1 rounded">OD</span>
                  <p className="text-xs text-slate-400 mt-1">{lang === 'ar' ? 'يمين' : 'Right'}</p>
                </td>
                <td className="px-4 py-4 text-center font-mono text-lg font-semibold">{fmt(prescription.odSphere)}</td>
                <td className="px-4 py-4 text-center font-mono text-lg font-semibold">{fmt(prescription.odCylinder)}</td>
                <td className="px-4 py-4 text-center font-mono text-lg">{prescription.odAxis ?? '—'}°</td>
                <td className="px-4 py-4 text-center font-mono text-lg">{fmt(prescription.odAdd)}</td>
                <td className="px-4 py-4 text-center font-semibold text-slate-600">{prescription.odVa || '—'}</td>
              </tr>
              <tr>
                <td className="px-4 py-4 text-center">
                  <span className="bg-emerald-100 text-emerald-800 font-bold text-base px-3 py-1 rounded">OS</span>
                  <p className="text-xs text-slate-400 mt-1">{lang === 'ar' ? 'يسار' : 'Left'}</p>
                </td>
                <td className="px-4 py-4 text-center font-mono text-lg font-semibold">{fmt(prescription.osSphere)}</td>
                <td className="px-4 py-4 text-center font-mono text-lg font-semibold">{fmt(prescription.osCylinder)}</td>
                <td className="px-4 py-4 text-center font-mono text-lg">{prescription.osAxis ?? '—'}°</td>
                <td className="px-4 py-4 text-center font-mono text-lg">{fmt(prescription.osAdd)}</td>
                <td className="px-4 py-4 text-center font-semibold text-slate-600">{prescription.osVa || '—'}</td>
              </tr>
            </tbody>
          </table>
          {prescription.pd && (
            <div className="bg-slate-50 px-4 py-2 flex items-center gap-3 border-t border-slate-200">
              <span className="text-slate-500 text-sm font-medium">{t('pd_label')}:</span>
              <span className="font-bold text-slate-900 text-lg">{prescription.pd} mm</span>
            </div>
          )}
        </div>

        {prescription.notes && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-5 text-sm">
            <span className="font-medium text-amber-800">{t('notes')}: </span>
            <span className="text-amber-700">{prescription.notes}</span>
          </div>
        )}

        {/* Signature Area */}
        <div className="grid grid-cols-2 gap-8 mb-6 mt-8">
          <div className="text-center">
            <div className="border-b-2 border-slate-300 mb-2 h-12"></div>
            <p className="text-xs text-slate-500 uppercase tracking-wide">{t('doctor_signature')}</p>
            <p className="text-sm font-medium text-slate-700">{t('prescribing_doctor')}</p>
          </div>
          <div className="text-center">
            <div className="border-b-2 border-slate-300 mb-2 h-12 flex items-center justify-center">
              <div className="w-16 h-10 border-2 border-dashed border-slate-200 rounded-full"></div>
            </div>
            <p className="text-xs text-slate-500 uppercase tracking-wide">{t('doctor_stamp')}</p>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 pt-3 text-center">
          <p className="text-xs text-slate-400 italic">{t('valid_one_year')}</p>
          <p className="text-xs text-slate-300 mt-1">{t('generated_on')}: {new Date().toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US')}</p>
        </div>
      </div>
    </div>
  );
}
