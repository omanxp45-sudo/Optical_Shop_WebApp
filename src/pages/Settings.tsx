import { useState } from 'react';
import { Save, Building2, CheckCircle } from 'lucide-react';
import { loadSettings, saveSettings, defaultSettings, type ShopSettings } from '../utils/shopSettings';
import { useLanguage } from '../contexts/LanguageContext';

export default function Settings() {
  const { t } = useLanguage();
  const [form, setForm] = useState<ShopSettings>(() => loadSettings());
  const [saved, setSaved] = useState(false);

  function field(key: keyof ShopSettings) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm(f => ({ ...f, [key]: e.target.value }));
  }

  function handleSave() {
    saveSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  function handleReset() {
    if (!confirm('Reset all settings to default?')) return;
    setForm({ ...defaultSettings });
    saveSettings({ ...defaultSettings });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('settings_title')}</h1>
          <p className="text-sm text-gray-500 mt-1">{t('settings_subtitle')}</p>
        </div>
        {saved && (
          <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-2 rounded-xl text-sm font-semibold shadow-sm">
            <CheckCircle size={18} className="text-emerald-500" />
            {t('settings_saved')}
          </div>
        )}
      </div>

      <div className="card space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
          <div className="bg-indigo-100 rounded-lg p-2"><Building2 size={20} className="text-indigo-600" /></div>
          <h2 className="font-semibold text-gray-900">{t('settings_title')}</h2>
        </div>

        <div className="grid grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('shop_name')}</label>
            <input className="input-field" value={form.shopName} onChange={field('shopName')} placeholder="OptiShop" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('shop_arabic_name')}</label>
            <input className="input-field" dir="rtl" value={form.shopArabicName} onChange={field('shopArabicName')} placeholder="أوبتي شوب للبصريات" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('tagline')}</label>
            <input className="input-field" value={form.tagline} onChange={field('tagline')} placeholder="Your Vision, Our Mission" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('tagline_ar')}</label>
            <input className="input-field" dir="rtl" value={form.taglineAr} onChange={field('taglineAr')} placeholder="رؤيتك، مهمتنا" />
          </div>

          <div className="col-span-2 border-t border-gray-100 pt-5">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-4">{t('phone')} / {t('email')} / {t('website')}</p>
            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('phone')}</label>
                <input className="input-field" value={form.phone} onChange={field('phone')} placeholder="+968 XXXX XXXX" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('email')}</label>
                <input type="email" className="input-field" value={form.email} onChange={field('email')} placeholder="info@shop.om" />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('website')}</label>
                <input className="input-field" value={form.website} onChange={field('website')} placeholder="https://www.yourshop.om" />
              </div>
            </div>
          </div>

          <div className="col-span-2 border-t border-gray-100 pt-5">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-4">{t('address')}</p>
            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('address')} (EN)</label>
                <input className="input-field" value={form.address} onChange={field('address')} placeholder="Muscat, Sultanate of Oman" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('address')} (AR)</label>
                <input className="input-field" dir="rtl" value={form.addressAr} onChange={field('addressAr')} placeholder="مسقط، سلطنة عُمان" />
              </div>
            </div>
          </div>

          <div className="col-span-2 border-t border-gray-100 pt-5">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-4">{t('vat_number')} / {t('cr_number')}</p>
            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('vat_number')}</label>
                <input className="input-field" value={form.vatNumber} onChange={field('vatNumber')} placeholder="OM XXXXXXXXXXXXXXX" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('cr_number')}</label>
                <input className="input-field" value={form.crNumber} onChange={field('crNumber')} placeholder="1XXXXXXXX" />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center pt-2 border-t border-gray-100">
          <button className="text-sm text-gray-400 hover:text-red-500 transition-colors" onClick={handleReset}>
            Reset to defaults
          </button>
          <button className="btn-primary flex items-center gap-2 px-6" onClick={handleSave}>
            <Save size={15} /> {t('save_settings')}
          </button>
        </div>
      </div>
    </div>
  );
}
