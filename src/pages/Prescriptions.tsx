import { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2, Printer } from 'lucide-react';
import Modal from '../components/Modal';
import { getPrescriptions, getPatients, createPrescription, updatePrescription, deletePrescription } from '../api';
import { useLanguage } from '../contexts/LanguageContext';
import type { Prescription, Patient } from '../types';

const emptyForm = {
  patientId: '', date: '', notes: '',
  odSphere: '', odCylinder: '', odAxis: '', odAdd: '', odVa: '',
  osSphere: '', osCylinder: '', osAxis: '', osAdd: '', osVa: '',
  pd: ''
};

function fmt(v: number | null) {
  if (v === null || v === undefined) return '—';
  return v >= 0 ? `+${v.toFixed(2)}` : v.toFixed(2);
}

export default function Prescriptions() {
  const { t } = useLanguage();
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Prescription | null>(null);
  const [form, setForm] = useState<typeof emptyForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getPrescriptions(), getPatients()])
      .then(([rxs, pts]) => { setPrescriptions(rxs); setPatients(pts); })
      .finally(() => setLoading(false));
  }, []);

  const filtered = prescriptions.filter(r =>
    (r.patientName || '').toLowerCase().includes(search.toLowerCase()) ||
    r.date.includes(search)
  );

  const field = (key: keyof typeof emptyForm) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [key]: e.target.value }));

  function openCreate() { setEditing(null); setForm(emptyForm); setError(''); setShowModal(true); }

  function openEdit(rx: Prescription) {
    setEditing(rx);
    setForm({
      patientId: String(rx.patientId), date: rx.date, notes: rx.notes,
      odSphere: rx.odSphere !== null ? String(rx.odSphere) : '',
      odCylinder: rx.odCylinder !== null ? String(rx.odCylinder) : '',
      odAxis: rx.odAxis !== null ? String(rx.odAxis) : '',
      odAdd: rx.odAdd !== null ? String(rx.odAdd) : '', odVa: rx.odVa,
      osSphere: rx.osSphere !== null ? String(rx.osSphere) : '',
      osCylinder: rx.osCylinder !== null ? String(rx.osCylinder) : '',
      osAxis: rx.osAxis !== null ? String(rx.osAxis) : '',
      osAdd: rx.osAdd !== null ? String(rx.osAdd) : '', osVa: rx.osVa,
      pd: rx.pd !== null ? String(rx.pd) : ''
    });
    setError(''); setShowModal(true);
  }

  async function handleSave() {
    if (!form.patientId || !form.date) { setError(t('rx_required')); return; }
    setSaving(true); setError('');
    try {
      const parseN = (v: string) => v === '' ? null : parseFloat(v);
      const payload: Partial<import('../types').Prescription> = {
        patientId: Number(form.patientId), date: form.date, notes: form.notes,
        odSphere: parseN(form.odSphere), odCylinder: parseN(form.odCylinder), odAxis: parseN(form.odAxis), odAdd: parseN(form.odAdd), odVa: form.odVa,
        osSphere: parseN(form.osSphere), osCylinder: parseN(form.osCylinder), osAxis: parseN(form.osAxis), osAdd: parseN(form.osAdd), osVa: form.osVa,
        pd: parseN(form.pd)
      };
      if (editing) {
        const updated = await updatePrescription(editing.id, payload);
        setPrescriptions(ps => ps.map(p => p.id === updated.id ? { ...updated, patientName: patients.find(pt => pt.id === updated.patientId)?.name } : p));
      } else {
        const created = await createPrescription(payload);
        setPrescriptions(ps => [{ ...created, patientName: patients.find(pt => pt.id === created.patientId)?.name }, ...ps]);
      }
      setShowModal(false);
    } catch { setError('Failed to save prescription.'); }
    finally { setSaving(false); }
  }

  async function handleDelete(rx: Prescription) {
    if (!confirm(`Delete this prescription for ${rx.patientName}?`)) return;
    await deletePrescription(rx.id);
    setPrescriptions(ps => ps.filter(p => p.id !== rx.id));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('prescriptions_title')}</h1>
          <p className="text-sm text-gray-500 mt-1">{prescriptions.length} {t('total_records_sub')}</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={openCreate}>
          <Plus size={16} /> {t('new_prescription')}
        </button>
      </div>

      <div className="card">
        <div className="mb-5">
          <div className="relative max-w-sm">
            <Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input className="input-field ps-9" placeholder={t('search_prescriptions')} value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="table-th">{t('patient_col')}</th>
                  <th className="table-th">{t('date_col')}</th>
                  <th className="table-th">OD ({t('right_eye').split('—')[0].trim()})</th>
                  <th className="table-th">OS ({t('left_eye').split('—')[0].trim()})</th>
                  <th className="table-th">PD</th>
                  <th className="table-th">{t('notes')}</th>
                  <th className="table-th">{t('actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(rx => (
                  <tr key={rx.id} className="hover:bg-gray-50 transition-colors">
                    <td className="table-td font-medium">{rx.patientName}</td>
                    <td className="table-td">{new Date(rx.date).toLocaleDateString()}</td>
                    <td className="table-td font-mono text-xs">
                      {fmt(rx.odSphere)} / {fmt(rx.odCylinder)} × {rx.odAxis ?? '—'}
                      {rx.odAdd !== null && <span className="text-indigo-600 ms-1">Add:{fmt(rx.odAdd)}</span>}
                    </td>
                    <td className="table-td font-mono text-xs">
                      {fmt(rx.osSphere)} / {fmt(rx.osCylinder)} × {rx.osAxis ?? '—'}
                      {rx.osAdd !== null && <span className="text-indigo-600 ms-1">Add:{fmt(rx.osAdd)}</span>}
                    </td>
                    <td className="table-td">{rx.pd ?? '—'}</td>
                    <td className="table-td text-gray-400 max-w-[150px] truncate">{rx.notes || '—'}</td>
                    <td className="table-td">
                      <div className="flex gap-2">
                        <button title={t('print_prescription')} onClick={() => window.open(`/print/prescription/${rx.id}`, '_blank')} className="text-gray-400 hover:text-indigo-600 transition-colors"><Printer size={15} /></button>
                        <button onClick={() => openEdit(rx)} className="text-gray-400 hover:text-indigo-600 transition-colors"><Edit2 size={15} /></button>
                        <button onClick={() => handleDelete(rx)} className="text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={7} className="table-td text-center text-gray-400 py-10">{t('no_prescriptions')}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <Modal title={editing ? t('new_prescription') : t('new_prescription')} onClose={() => setShowModal(false)} size="lg">
          <div className="p-6 space-y-5">
            {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">{error}</div>}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('patient_col')} *</label>
                <select className="input-field" value={form.patientId} onChange={field('patientId')}>
                  <option value="">{t('select_patient')}</option>
                  {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('exam_date')} *</label>
                <input type="date" className="input-field" value={form.date} onChange={field('date')} />
              </div>
            </div>

            {[{ label: t('right_eye'), keys: ['odSphere', 'odCylinder', 'odAxis', 'odAdd', 'odVa'] as const },
              { label: t('left_eye'), keys: ['osSphere', 'osCylinder', 'osAxis', 'osAdd', 'osVa'] as const }
            ].map(eye => (
              <div key={eye.label} className="border border-gray-100 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">{eye.label}</h3>
                <div className="grid grid-cols-5 gap-3">
                  {([t('sphere'), t('cylinder'), t('axis'), t('add_power'), t('va')] as const).map((label, i) => (
                    <div key={i}>
                      <label className="block text-xs text-gray-500 mb-1">{label}</label>
                      <input className="input-field" placeholder={label === t('va') ? '20/20' : '0.00'} value={form[eye.keys[i]]} onChange={field(eye.keys[i])} />
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('pd_label')}</label>
                <input className="input-field" placeholder="63.0" value={form.pd} onChange={field('pd')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('notes')}</label>
                <input className="input-field" placeholder={t('recommendations')} value={form.notes} onChange={field('notes')} />
              </div>
            </div>

            <div className="flex justify-between items-center pt-2">
              {editing && (
                <button className="btn-secondary flex items-center gap-2" onClick={() => window.open(`/print/prescription/${editing.id}`, '_blank')}>
                  <Printer size={15} /> {t('print_prescription')}
                </button>
              )}
              <div className="flex gap-3 ms-auto">
                <button className="btn-secondary" onClick={() => setShowModal(false)}>{t('cancel')}</button>
                <button className="btn-primary" onClick={handleSave} disabled={saving}>
                  {saving ? t('saving') : (editing ? t('update') : t('save_prescription'))}
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
