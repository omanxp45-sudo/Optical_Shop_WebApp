import { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2, User, Printer } from 'lucide-react';
import Modal from '../components/Modal';
import { getPatients, createPatient, updatePatient, deletePatient } from '../api';
import { useLanguage } from '../contexts/LanguageContext';
import type { Patient } from '../types';

const emptyForm = { name: '', phone: '', email: '', dob: '', address: '', notes: '' };

export default function Patients() {
  const { t } = useLanguage();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { getPatients().then(setPatients).finally(() => setLoading(false)); }, []);

  const filtered = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.phone.includes(search) ||
    p.email.toLowerCase().includes(search.toLowerCase())
  );

  function openCreate() { setEditing(null); setForm(emptyForm); setError(''); setShowModal(true); }
  function openEdit(p: Patient) { setEditing(p); setForm({ name: p.name, phone: p.phone, email: p.email, dob: p.dob, address: p.address, notes: p.notes }); setError(''); setShowModal(true); }

  async function handleSave() {
    if (!form.name.trim()) { setError(t('name_required')); return; }
    const nameDup = patients.find(p => p.name?.trim().toLowerCase() === form.name.trim().toLowerCase() && p.id !== editing?.id);
    if (nameDup) { setError(`${t('patient_name_exists')}: ${nameDup.name}`); return; }
    if (form.phone.trim()) {
      const dup = patients.find(p => p.phone?.trim() === form.phone.trim() && p.id !== editing?.id);
      if (dup) { setError(`${t('patient_phone_exists')}: ${dup.name}`); return; }
    }
    setSaving(true); setError('');
    try {
      if (editing) {
        const updated = await updatePatient(editing.id, form);
        setPatients(ps => ps.map(p => p.id === updated.id ? updated : p));
      } else {
        const created = await createPatient(form);
        setPatients(ps => [created, ...ps]);
      }
      setShowModal(false);
    } catch (err: any) {
      setError(err?.response?.data?.error || err?.message || 'Failed to save patient. Please try again.');
    } finally { setSaving(false); }
  }

  async function handleDelete(p: Patient) {
    if (!confirm(`Delete patient "${p.name}"?`)) return;
    await deletePatient(p.id);
    setPatients(ps => ps.filter(x => x.id !== p.id));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('patients_title')}</h1>
          <p className="text-sm text-gray-500 mt-1">{patients.length} {t('total_patients_sub')}</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={openCreate}>
          <Plus size={16} /> {t('add_patient')}
        </button>
      </div>

      <div className="card">
        <div className="flex items-center gap-3 mb-5">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input className="input-field ps-9" placeholder={t('search_patients')} value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="table-th">{t('name')}</th>
                  <th className="table-th">{t('phone')}</th>
                  <th className="table-th">{t('email')}</th>
                  <th className="table-th">{t('dob')}</th>
                  <th className="table-th">{t('registered')}</th>
                  <th className="table-th">{t('actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="table-td">
                      <div className="flex items-center gap-3">
                        <div className="bg-indigo-100 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0">
                          <User size={14} className="text-indigo-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{p.name}</p>
                          {p.notes && <p className="text-xs text-gray-400 truncate max-w-[200px]">{p.notes}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="table-td">{p.phone || '—'}</td>
                    <td className="table-td">{p.email || '—'}</td>
                    <td className="table-td">{p.dob ? new Date(p.dob).toLocaleDateString() : '—'}</td>
                    <td className="table-td text-gray-400">{new Date(p.createdAt).toLocaleDateString()}</td>
                    <td className="table-td">
                      <div className="flex items-center gap-2">
                        <button title={t('print_patient_report')} onClick={() => window.open(`/print/patient/${p.id}`, '_blank')} className="text-gray-400 hover:text-indigo-600 transition-colors"><Printer size={15} /></button>
                        <button onClick={() => openEdit(p)} className="text-gray-400 hover:text-indigo-600 transition-colors"><Edit2 size={15} /></button>
                        <button onClick={() => handleDelete(p)} className="text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={6} className="table-td text-center text-gray-400 py-10">{t('no_patients')}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <Modal title={editing ? t('edit_patient') : t('add_patient')} onClose={() => setShowModal(false)}>
          <div className="p-6 space-y-4">
            {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">{error}</div>}
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('full_name')} *</label>
                <input className="input-field" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder={t('full_name_ph')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('phone')}</label>
                <input className="input-field" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="555-0100" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('email')}</label>
                <input type="email" className="input-field" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="name@email.com" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('dob')}</label>
                <input type="date" className="input-field" value={form.dob} onChange={e => setForm(f => ({ ...f, dob: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('address')}</label>
                <input className="input-field" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder={t('address_ph')} />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('notes')}</label>
                <textarea className="input-field resize-none" rows={2} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder={t('notes_ph')} />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button className="btn-secondary" onClick={() => setShowModal(false)}>{t('cancel')}</button>
              <button className="btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? t('saving') : (editing ? t('update') : t('add_patient'))}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
