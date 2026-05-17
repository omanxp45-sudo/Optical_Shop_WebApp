import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, ClipboardList, Package, ShoppingCart, BarChart3, Eye, Globe, Settings, HardDrive, Info } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export default function Sidebar() {
  const { t, lang, setLang } = useLanguage();

  const links = [
    { to: '/dashboard', icon: LayoutDashboard, label: t('nav_dashboard') },
    { to: '/patients', icon: Users, label: t('nav_patients') },
    { to: '/prescriptions', icon: ClipboardList, label: t('nav_prescriptions') },
    { to: '/inventory', icon: Package, label: t('nav_inventory') },
    { to: '/orders', icon: ShoppingCart, label: t('nav_orders') },
    { to: '/reports', icon: BarChart3, label: t('nav_reports') },
    { to: '/settings', icon: Settings, label: t('nav_settings') },
    { to: '/backup', icon: HardDrive, label: t('nav_backup') },
    { to: '/about', icon: Info, label: t('nav_about') }
  ];

  return (
    <div className="w-64 bg-slate-900 flex flex-col flex-shrink-0 h-full">
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-700">
        <div className="bg-indigo-600 rounded-lg p-2">
          <Eye className="text-white" size={20} />
        </div>
        <div>
          <h1 className="text-white font-bold text-base leading-tight">{t('app_name')}</h1>
          <p className="text-slate-400 text-xs">{t('app_subtitle')}</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-thin">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-slate-700 space-y-3">
        {/* Language Toggle */}
        <button
          onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
          className="w-full flex items-center justify-between gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <div className="flex items-center gap-2">
            <Globe size={15} />
            <span>{lang === 'en' ? 'عربي' : 'English'}</span>
          </div>
          <span className="text-xs text-slate-500 uppercase">{lang === 'en' ? 'AR' : 'EN'}</span>
        </button>
        <p className="text-slate-500 text-xs text-center">{t('version')}</p>
      </div>
    </div>
  );
}
