import { Eye, Mail, Phone, CheckCircle, Info } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const FEATURES_KEYS = [
  'about_f1', 'about_f2', 'about_f3',
  'about_f4', 'about_f5', 'about_f6',
] as const;

export default function About() {
  const { t } = useLanguage();

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t('nav_about')}</h1>
      </div>

      {/* App identity card */}
      <div className="card flex items-start gap-5">
        <div className="bg-indigo-600 rounded-2xl p-4 flex-shrink-0 shadow-lg">
          <Eye size={36} className="text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">{t('app_name')}</h2>
          <p className="text-sm text-indigo-600 font-medium mb-3">{t('app_subtitle')} — {t('version')}</p>
          <p className="text-sm text-gray-600 leading-relaxed">{t('about_description')}</p>
          <p className="text-xs text-gray-400 mt-3 italic">{t('about_built')}</p>
        </div>
      </div>

      {/* Key features */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Info size={18} className="text-indigo-600" />
          <h3 className="font-semibold text-gray-900">{t('about_features_title')}</h3>
        </div>
        <ul className="space-y-3">
          {FEATURES_KEYS.map(key => (
            <li key={key} className="flex items-start gap-3">
              <CheckCircle size={16} className="text-emerald-500 flex-shrink-0 mt-0.5" />
              <span className="text-sm text-gray-700">{t(key)}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Technical support */}
      <div className="card border-2 border-indigo-100">
        <div className="flex items-center gap-2 mb-5">
          <div className="bg-indigo-100 rounded-lg p-2">
            <Phone size={18} className="text-indigo-600" />
          </div>
          <h3 className="font-semibold text-gray-900">{t('about_support_title')}</h3>
        </div>

        <div className="space-y-4">
          <a
            href="mailto:Omanxp45@gmail.com"
            className="flex items-center gap-4 p-4 bg-gray-50 hover:bg-indigo-50 rounded-xl transition-colors group"
          >
            <div className="bg-white border border-gray-200 group-hover:border-indigo-200 rounded-lg p-2.5 flex-shrink-0">
              <Mail size={20} className="text-indigo-500" />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{t('about_support_email')}</p>
              <p className="text-base font-semibold text-gray-900 mt-0.5">Omanxp45@gmail.com</p>
            </div>
          </a>

          <a
            href="tel:+96894055999"
            className="flex items-center gap-4 p-4 bg-gray-50 hover:bg-indigo-50 rounded-xl transition-colors group"
          >
            <div className="bg-white border border-gray-200 group-hover:border-indigo-200 rounded-lg p-2.5 flex-shrink-0">
              <Phone size={20} className="text-indigo-500" />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{t('about_support_mobile')}</p>
              <p className="text-base font-semibold text-gray-900 mt-0.5" dir="ltr">+968-94055999</p>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}
