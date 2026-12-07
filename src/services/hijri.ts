/**
 * Date hégirienne. On utilise Intl (calendrier Umm al-Qura) quand le moteur JS le connaît,
 * sinon le calendrier tabulaire (civil). L'ajustement manuel (±2 jours) suit l'annonce officielle
 * du pays (Mufti de la République en Tunisie, voir docs/SPEC.md §3.6).
 */
export interface HijriDate { day: number; month: number; year: number }

export const MONTHS = {
  ar: ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'],
  fr: ['mouharram', 'safar', 'rabia al-awal', 'rabia ath-thani', 'joumada al-oula', 'joumada ath-thania', 'rajab', 'chaabane', 'ramadan', 'chawwal', 'dhou al-qi‘da', 'dhou al-hijja'],
  en: ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhu al-Qadah', 'Dhu al-Hijjah'],
} as const;

/** Calendrier hégirien tabulaire (cycle de 30 ans). Peut différer d'un jour d'Umm al-Qura. */
export function tabularHijri(y: number, m: number, d: number): HijriDate {
  // Jour julien (midi) de la date grégorienne
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  const jd = d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  const days = jd - 1948440 + 10632;
  const n = Math.floor((days - 1) / 10631);
  const r = days - 10631 * n + 354;
  const j = Math.floor((10985 - r) / 5316) * Math.floor((50 * r) / 17719) + Math.floor(r / 5670) * Math.floor((43 * r) / 15238);
  const rr = r - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
  const month = Math.floor((24 * rr) / 709);
  const day = rr - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return { day, month, year };
}

function intlHijri(date: Date, tz: string): HijriDate | null {
  try {
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { timeZone: tz, day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(date);
    const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
    const res = { day: get('day'), month: get('month'), year: get('year') };
    // Si le calendrier n'est pas pris en charge, on obtient une date grégorienne : on la rejette.
    return res.year > 1300 && res.year < 1600 && res.month >= 1 && res.month <= 12 ? res : null;
  } catch {
    return null;
  }
}

/** Date hégirienne d'un instant, dans un fuseau, avec un ajustement en jours. */
export function hijriDate(date: Date, tz: string, offsetDays = 0): HijriDate {
  const shifted = new Date(date.getTime() + offsetDays * 86_400_000);
  const viaIntl = intlHijri(shifted, tz);
  if (viaIntl) return viaIntl;
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(shifted).split('-').map(Number);
  return tabularHijri(y, m, d);
}

export function formatHijri(h: HijriDate, lang: 'ar' | 'fr' | 'en'): string {
  const month = MONTHS[lang][h.month - 1];
  return lang === 'ar' ? `${h.day} ${month} ${h.year} هـ` : `${h.day} ${month} ${h.year}`;
}
