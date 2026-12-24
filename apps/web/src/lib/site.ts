/** Data situs murni (tanpa astro:content) agar bisa dipakai di test unit dan modul server. */
import type { Locale } from '../i18n/routes';
import plansJson from '../content/plans.json';
import nicheJson from '../content/niche-plans.json';
import processJson from '../content/process.json';
import servicesJson from '../content/services.json';
import settingsJson from '../content/settings.json';
import googleReviewsJson from '../content/google-reviews.json';

/** true bila data dummy/placeholder boleh tayang (dev, atau preview dengan ALLOW_DUMMY=true). */
export const ALLOW_DUMMY = import.meta.env.DEV || process.env.ALLOW_DUMMY === 'true';

/** Ulasan Google asli, disalin apa adanya. Tambah ulasan baru di content/google-reviews.json. */
export const googleReviews = googleReviewsJson;

export type Settings = typeof settingsJson;
export const settings: Settings = settingsJson;

type L10n<T> = { id: T; en: T; ar: T };
type ServiceText = {
  name: string;
  tagline: string;
  priceShort: string;
  price: string;
  desc: string;
  points: string[];
  problems: string[];
  /** Judul H1 khusus. Default: templat "Jasa … di Bekasi". */
  h1?: string;
  /** Paragraf pembuka di hero halaman detail. Default: desc. */
  lead?: string;
  /** Isi bagian "Untuk siapa". Default: desc. */
  who?: string;
  /** Langkah kerja khusus layanan. Default: proses umum. */
  steps?: { t: string; d: string }[];
  /** Judul ajakan penutup. */
  closeTitle?: string;
  /** Kalimat pembuka tambahan di halaman detail (opsional). */
  intro?: string;
  /** Contoh kebutuhan (opsional). */
  casesTitle?: string;
  cases?: { title: string; text: string }[];
  /** Judul dan catatan khusus untuk bagian contoh proyek (opsional). */
  examplesTitle?: string;
  examplesNote?: string;
};
export type ServiceRaw = (typeof servicesJson.items)[number] & L10n<ServiceText>;
export type Service = Omit<ServiceRaw, 'id' | 'en' | 'ar'> & ServiceText;

export function getServices(locale: Locale): Service[] {
  return (servicesJson.items as ServiceRaw[]).map((s) => {
    const { id, en, ar, ...rest } = s;
    const text = { id, en, ar }[locale];
    return { ...rest, ...text };
  });
}
export const getService = (key: string, locale: Locale) => getServices(locale).find((s) => s.key === key);

export type PlanSpec = {
  domain: string;
  pages: string;
  articles: string;
  seo: string;
  email: string;
  contact: string;
  responsive: string;
  revisions: string;
  time: string;
  support: string;
};
type PlanText = {
  name: string;
  desc: string;
  time: string;
  tag?: string;
  badge?: string;
  spec?: PlanSpec;
  features: string[];
};
type PlanRaw = {
  key: string;
  /** null = harga lewat konsultasi gratis (Toko Online, Aplikasi Web & Mobile). */
  price: number | null;
  renewal: number | null;
  custom: boolean;
  id: PlanText;
  en: PlanText;
  ar: PlanText;
};
export type Plan = Omit<PlanRaw, 'id' | 'en' | 'ar'> & PlanText;
/** Paket berharga tetap: untuk tabel perbandingan, JSON-LD Offer, dan llms.txt. */
export type PricedPlan = Plan & { price: number; renewal: number; spec: PlanSpec };
export type Stage = { key: string; plan: string; label: string };

export function getPlans(locale: Locale): Plan[] {
  return (plansJson.plans as PlanRaw[]).map((p) => {
    const { id, en, ar, ...rest } = p;
    return { ...rest, ...{ id, en, ar }[locale] };
  });
}
export const getPricedPlans = (locale: Locale) =>
  getPlans(locale).filter((p): p is PricedPlan => p.price !== null);
/** Paket umum untuk tabel perbandingan: termasuk Prime, yang harganya lewat konsultasi (price null). */
export const getSpecPlans = (locale: Locale) =>
  getPlans(locale).filter((p): p is Plan & { spec: PlanSpec } => !p.custom && !!p.spec);
export function getStages(locale: Locale): Stage[] {
  return plansJson.stages.map((s) => ({ key: s.key, plan: s.plan, label: s[locale] }));
}
export const defaultStage = plansJson.defaultStage;
export const recommendedPlan =
  plansJson.stages.find((s) => s.key === plansJson.defaultStage)?.plan ?? 'starter';

/** Paket khusus sekolah dan travel umroh (hanya Bahasa Indonesia). Sumber: content/niche-plans.json. */
export type Niche = (typeof nicheJson.niches)[number];
export type NicheKey = 'sekolah' | 'umroh' | 'toko';
export type NichePackage = Niche['packages'][number] & { recommended?: boolean };
/** Semua bidang yang punya halaman sendiri (sekolah, umroh, toko). `niches` hanya sekolah dan umroh (tab terpisah di harga). */
export const allNiches = nicheJson.niches as Niche[];
export const getNiche = (key: NicheKey) => allNiches.find((n) => n.key === key)!;
export const niches = allNiches.filter((n) => n.key !== 'toko');
export const addons = nicheJson.addons;
export const store = getNiche('toko');

export function getProcess(locale: Locale) {
  return processJson.steps.map((s, i) => ({ n: i + 1, day: s.day, ...s[locale] }));
}

/** Pola placeholder sesuai PRD §14. */
export const PLACEHOLDER_RE = /\[[A-Z][^\]]*\]/;
export const isPlaceholder = (v: unknown) => typeof v === 'string' && (v === '' || PLACEHOLDER_RE.test(v));

/** Tint thumbnail/avatar (desain: #E6EDFD, #F5F8FF, rgba(245,184,61,.2)). */
export const TINT: Record<string, string> = {
  brand: 'var(--color-brand-50)',
  surface: 'var(--color-surface)',
  amber: 'rgba(245, 184, 61, 0.2)',
};

/** Estimasi waktu baca (menit) dari teks mentah. */
export function readingTime(body: string | undefined): number {
  const words = (body ?? '').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
