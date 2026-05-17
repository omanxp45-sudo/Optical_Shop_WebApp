const KEY = 'opti_shop_settings';

export interface ShopSettings {
  shopName: string; shopArabicName: string;
  tagline: string; taglineAr: string;
  phone: string; email: string;
  address: string; addressAr: string;
  vatNumber: string; crNumber: string; website: string;
}

export const defaultSettings: ShopSettings = {
  shopName: 'OptiShop',
  shopArabicName: 'أوبتي شوب للبصريات',
  tagline: 'Your Vision, Our Mission',
  taglineAr: 'رؤيتك، مهمتنا',
  phone: '+968 XXXX XXXX',
  email: 'info@optishop.om',
  address: 'Muscat, Sultanate of Oman',
  addressAr: 'مسقط، سلطنة عُمان',
  vatNumber: '', crNumber: '', website: ''
};

export function loadSettings(): ShopSettings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...defaultSettings };
    return { ...defaultSettings, ...JSON.parse(raw) };
  } catch {
    return { ...defaultSettings };
  }
}

export function saveSettings(s: ShopSettings): void {
  localStorage.setItem(KEY, JSON.stringify(s));
}
