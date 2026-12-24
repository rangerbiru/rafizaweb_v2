import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import type { Locale } from '../i18n/routes';
import { ALLOW_DUMMY, type NicheKey } from './site';

export * from './site';

export async function getPortfolio() {
  const items = await getCollection('portfolio', (p) => ALLOW_DUMMY || !p.data.isDummy);
  /** Urutan: proyek klien lebih dulu, lalu website contoh; di dalamnya `order` naik, lalu terbaru dulu. */
  const rank = (s: string) => (s === 'contoh' ? 1 : 0);
  return items.sort(
    (a, b) =>
      rank(a.data.status) - rank(b.data.status) ||
      a.data.order - b.data.order ||
      b.data.addedAt.localeCompare(a.data.addedAt),
  );
}

/** Proyek klien nyata saja (tanpa website contoh). */
export async function getClientProjects() {
  return (await getPortfolio()).filter((p) => p.data.status === 'klien');
}

/** Jumlah website klien yang tampil di portofolio (ber-screenshot), dihitung dari data. */
export async function getClientCount() {
  return (await getClientProjects()).filter((p) => p.data.screenshotDesktop).length;
}

/** Proyek yang punya tampilan (screenshot) untuk galeri & halaman studi kasus. Klien tanpa screenshot tetap muncul di daftar nama klien. */
export async function getPortfolioProjects() {
  return (await getPortfolio()).filter((p) => p.data.screenshotDesktop);
}

export async function getFaq(scope: string, locale: Locale) {
  const items = await getCollection('faq', (f) => f.data.locale === locale && f.data.scope.includes(scope));
  return items.sort((a, b) => a.data.order - b.data.order).map((f) => f.data);
}

export async function getStoreProducts() {
  const items = await getCollection('storeProducts');
  return items.sort((a, b) => a.data.order - b.data.order);
}

export type Article = CollectionEntry<'articles'>;

export async function getArticles() {
  const items = await getCollection('articles', (a) => import.meta.env.DEV || !a.data.draft);
  return items.sort((a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf());
}

/** Bidang (halaman paket khusus) yang dibahas artikel, dibaca dari slug. */
export function articleNiche(a: Article): NicheKey | undefined {
  if (/umroh|haji/.test(a.id)) return 'umroh';
  if (/sekolah|pesantren/.test(a.id)) return 'sekolah';
  if (/toko-online/.test(a.id)) return 'toko';
  return undefined;
}

/** Artikel terkait: bidang sama, lalu layanan sama, lalu kategori sama; seri diurutkan dari yang terbaru. */
export function relatedArticles(article: Article, all: Article[], max = 3): Article[] {
  const score = (a: Article) =>
    (articleNiche(a) === articleNiche(article) ? 4 : 0) +
    (a.data.relatedService && a.data.relatedService === article.data.relatedService ? 2 : 0) +
    (a.data.category.id === article.data.category.id ? 1 : 0);
  return all
    .filter((a) => a.id !== article.id)
    .sort((a, b) => score(b) - score(a) || b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf())
    .slice(0, max);
}

export async function getCategories() {
  return getCollection('categories');
}

export async function getCategory(id: string) {
  return getEntry('categories', id);
}
