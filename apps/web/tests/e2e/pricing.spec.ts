import { expect, test } from '@playwright/test';

const PLANS = [
  { key: 'umkm', price: 300000, id: 'Rp300.000', renewal: 300000 },
  { key: 'starter', price: 899000, id: 'Rp899.000', renewal: 500000 },
  { key: 'bisnis', price: 1499000, id: 'Rp1.499.000', renewal: 500000 },
];

const jsonLd = (html: string) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((m) => JSON.parse(m[1]!))
    .flatMap((b) => b['@graph'] ?? [b]) as Record<string, unknown>[];

test.describe('Harga', () => {
  test('/harga/ menampilkan 4 paket, tab bidang, dan tabel perbandingan lengkap', async ({ page }) => {
    await page.goto('/harga/');
    await expect(page.locator('[data-plan-card]')).toHaveCount(3);
    for (const key of ['umkm', 'starter', 'bisnis'])
      await expect(page.locator(`[data-plan-card="${key}"]`)).toHaveCount(1);
    await expect(page.locator('[data-plan-card="prime"]')).toHaveCount(0);
    const strip = page.locator('[data-plan-strip="prime"]');
    await expect(strip).toContainText('Prime');
    await expect(strip).not.toContainText(/Rp\s?\d/);
    await expect(strip.getByRole('link')).toHaveAttribute('href', /wa\.me\/6281317435630/);
    await expect(page.locator('[data-plan-card="umkm"]')).toContainText('Promo');
    await expect(page.locator('[data-plan-card="toko"]')).toHaveCount(0);
    await expect(page.getByRole('tab')).toHaveText([
      'Paket Umum',
      'Toko Online',
      'Sekolah/Pesantren',
      'Travel Umroh & Haji',
    ]);
    await expect(page.locator('main')).toContainText('Harga lewat konsultasi gratis');
    await expect(page.locator('main')).toContainText('Rp150.000');
    const table = page.locator('#perbandingan table');
    await expect(table.locator('thead th')).toHaveText(['Fitur', 'UMKM', 'Starter', 'Bisnis', 'Prime']);
    const labels = await table.locator('tbody th[scope="row"]').allTextContents();
    expect(labels).toEqual([
      'Harga',
      'Perpanjangan per tahun',
      'Domain tahun pertama (termasuk hosting)',
      'Halaman',
      'Artikel blog SEO',
      'SEO',
      'Email bisnis',
      'Tombol WhatsApp, sosmed, Google Maps',
      'Desain responsif',
      'Revisi desain',
      'Pengerjaan',
      'Garansi dan support',
    ]);
    const row = (n: number) => table.locator('tbody tr').nth(n).locator('td');
    await expect(row(0)).toHaveText([...PLANS.map((p) => p.id), 'Harga lewat konsultasi gratis']);
    await expect(row(9)).toHaveText(['1×', '2×', '3×', '3×']);
    await expect(row(10)).toHaveText([
      '2–3 hari kerja',
      '4–7 hari kerja',
      '5–9 hari kerja',
      'sekitar 15 hari kerja',
    ]);
    await expect(row(11)).toHaveText(['14 hari', '2 bulan', '3 bulan', '3 bulan']);
    await expect(page.locator('main')).not.toContainText(/template/i);
    await expect(page.locator('main')).toContainText('KTP');
    await expect(page.locator('main')).toContainText('Bisa naik paket kapan saja');
  });

  test('kartu paket umum setinggi sama dan tanpa rincian yang dibuka-tutup', async ({ page }, info) => {
    test.skip(info.project.name === 'mobile', 'Kartu bersusun satu kolom di mobile.');
    await page.goto('/harga/');
    const cards = page.locator('#ppanel-umum [data-plan-card]');
    const heights = await cards.evaluateAll((els) =>
      els.map((e) => Math.round(e.getBoundingClientRect().height)),
    );
    expect(new Set(heights).size).toBe(1);
    await expect(page.getByText('Lihat rincian paket')).toHaveCount(0);
    await expect(page.locator('[data-plan-card="starter"]')).toContainText('2 artikel blog untuk SEO');
  });

  test('tab Toko Online, Sekolah/Pesantren, dan Travel Umroh & Haji', async ({ page }) => {
    await page.goto('/harga/');
    await page.getByRole('tab', { name: 'Toko Online' }).click();
    await expect(page.locator('#ppanel-toko')).toBeVisible();
    await expect(page.locator('#ppanel-umum')).toBeHidden();
    await expect(page.locator('#perbandingan')).toBeHidden();
    await expect(page.locator('#ppanel-toko [data-niche-plan]')).toHaveCount(3);
    await expect(page.locator('#ppanel-toko')).toContainText('Rp4.499.000');
    await expect(page.locator('#ppanel-toko').getByRole('link', { name: /Etnik Jaya/ })).toHaveAttribute(
      'href',
      '/portofolio/etnikjaya/',
    );
    await page.getByRole('tab', { name: 'Sekolah/Pesantren' }).click();
    await expect(page.locator('#ppanel-sekolah [data-niche-plan]')).toHaveCount(3);
    await expect(page.locator('#ppanel-sekolah')).toContainText('Rp2.999.000');
    await page.getByRole('tab', { name: 'Travel Umroh & Haji' }).click();
    await expect(page.locator('#ppanel-umroh [data-niche-plan]')).toHaveCount(3);
    await expect(page.locator('#ppanel-umroh')).toContainText('Rp3.499.000');
    await page.getByRole('tab', { name: 'Paket Umum' }).click();
    await expect(page.locator('#perbandingan')).toBeVisible();
  });

  test('kartu rekomendasi berborder kuning di setiap tab', async ({ page }) => {
    await page.goto('/harga/');
    for (const [tab, panel] of [
      ['Paket Umum', '#ppanel-umum'],
      ['Toko Online', '#ppanel-toko'],
      ['Sekolah/Pesantren', '#ppanel-sekolah'],
      ['Travel Umroh & Haji', '#ppanel-umroh'],
    ] as const) {
      await page.getByRole('tab', { name: tab }).click();
      const rec = page.locator(`${panel} [data-rec]`);
      await expect(rec).toHaveCount(1);
      await expect(rec).toHaveCSS('border-top-color', 'rgb(245, 184, 61)');
      await expect(rec).toContainText('Rekomendasi');
    }
  });

  test('hero halaman bidang memuat laptop dan HP utuh', async ({ page }) => {
    await page.goto('/website-travel-umroh/');
    const dev = page.locator('.rz-dev').first();
    await expect(dev.locator('img')).toHaveCount(2);
    await expect(page.locator('h1')).toHaveCount(1);
  });

  test('hash #umroh membuka tab Travel Umroh & Haji', async ({ page }) => {
    await page.goto('/harga/#umroh');
    await expect(page.locator('#ppanel-umroh')).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Travel Umroh & Haji' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  test('portofolio memuat proyek travel, sekolah, sertifikasi, dan Nusa Jaya Makmur', async ({ page }) => {
    await page.goto('/portofolio/');
    const cards = page.locator('[data-industry]');
    for (const name of ['Sahla Safar', 'SD Lentera Sawo', 'Tameng Karya Nusantara', 'CV. Nusa Jaya Makmur']) {
      await expect(cards.filter({ hasText: name })).toHaveCount(1);
    }
    await expect(page.getByText('Karya Rafizaweb')).toHaveCount(0);
    // Tiga website contoh berlabel jelas dan tampil setelah semua proyek klien.
    const statuses = await cards.evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.status));
    expect(statuses.filter((s) => s === 'contoh')).toHaveLength(3);
    expect(statuses.lastIndexOf('klien')).toBeLessThan(statuses.indexOf('contoh'));
    await expect(page.locator('[data-status="contoh"]').getByText('Contoh website')).toHaveCount(3);
  });

  test('halaman bidang: H1 tunggal, WhatsApp, catatan data, JSON-LD Service', async ({ page, request }) => {
    for (const [url, wa] of [
      ['/website-sekolah/', /text=Halo%20Rafizaweb.*sekolah/],
      ['/website-travel-umroh/', /text=Halo%20Rafizaweb.*travel%20umroh/],
      ['/website-toko-online/', /text=Halo%20Rafizaweb.*toko%20online/],
    ] as const) {
      await page.goto(url);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('main')).toContainText('Catatan data');
      await expect(page.getByRole('link', { name: /Kunjungi website/ })).toBeVisible();
      await expect(page.locator('main table')).toHaveCount(1);
      await expect(page.locator('main a[href*="wa.me/6281317435630"]').first()).toHaveAttribute('href', wa);
      const types = jsonLd(await (await request.get(url)).text()).map((n) => n['@type']);
      expect(types).toContain('Service');
      expect(types).toContain('FAQPage');
    }
  });

  test('klaim hosting dan domain hanya di tab Paket Umum', async ({ page }) => {
    await page.goto('/harga/');
    await expect(page.locator('#ppanel-umum')).toContainText(
      'sudah termasuk hosting dan domain tahun pertama',
    );
    for (const panel of ['#ppanel-toko', '#ppanel-sekolah', '#ppanel-umroh']) {
      await expect(page.locator(panel)).not.toContainText('termasuk hosting');
    }
  });

  test('urutan portofolio di Home: klien dulu (Etnik Jaya persis sebelum Sahabat Prima), lalu website contoh', async ({
    page,
  }) => {
    await page.goto('/');
    const ids = await page
      .locator('#portofolio [data-proj-thumb]')
      .evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.projThumb));
    expect(ids).toEqual([
      'garasiaki',
      'almumtaz',
      'blesscom',
      'ecoplus',
      'nusa-jaya-makmur',
      'bimbel-ar-rahman',
      'hanafi-kiki',
      'etnikjaya',
      'sahabat-prima',
      'sahla-safar',
      'sd-lentera-sawo',
      'tameng-k3',
    ]);
  });

  test('Tentang: kartu proyek berfoto dan section kedua tidak menempel hero', async ({ page }) => {
    await page.goto('/tentang/');
    await expect(page.locator('section[aria-labelledby="about-projects"] img').first()).toBeVisible();
    const gap = await page.evaluate(() => {
      const h1 = document.querySelector('h1')!.getBoundingClientRect();
      const story = document.querySelector('#story')!.getBoundingClientRect();
      return story.top - h1.bottom;
    });
    expect(gap).toBeGreaterThan(150);
  });

  test('Blog: tanpa artikel unggulan, semua artikel dalam grid', async ({ page }) => {
    await page.goto('/blog/');
    await expect(page.getByText('Artikel unggulan')).toHaveCount(0);
    await expect(page.locator('main article').first()).toBeVisible();
  });

  test('tab harga: animasi masuk dipakai saat tab dibuka', async ({ page }) => {
    await page.goto('/harga/');
    await page.getByRole('tab', { name: 'Toko Online' }).click();
    await expect(page.locator('#ppanel-toko')).toHaveClass(/rz-enter/);
    const name = await page
      .locator('#ppanel-toko [data-niche-plan]')
      .first()
      .evaluate((e) => getComputedStyle(e).animationName);
    expect(name).toBe('rz-tab-in');
  });

  test('tautan breadcrumb punya target sentuh 44px di mobile', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'khusus mobile');
    await page.goto('/harga/');
    const box = await page.locator('nav[aria-label] ol a').first().boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
  });

  test('nama paket lama tidak tampil di halaman publik', async ({ request }) => {
    for (const url of ['/', '/harga/', '/layanan/', '/en/pricing/', '/ar/pricing/', '/llms.txt']) {
      const html = await (await request.get(url)).text();
      expect(html, url).not.toMatch(/Starter UMKM|Bisnis Growth|Bisnis Prime|Business Growth|Rp699|699,000/);
    }
  });

  for (const url of ['/harga/', '/en/pricing/', '/ar/pricing/']) {
    test(`JSON-LD harga benar: ${url}`, async ({ request }) => {
      const nodes = jsonLd(await (await request.get(url)).text());
      const catalog = nodes.find((n) => n['@type'] === 'OfferCatalog')!;
      const offers = catalog.itemListElement as { price: number; priceCurrency: string }[];
      expect(offers.map((o) => o.price)).toEqual(PLANS.map((p) => p.price));
      expect(offers.every((o) => o.priceCurrency === 'IDR')).toBe(true);
      const org = nodes.find((n) => String(n['@type']).includes('ProfessionalService'))!;
      expect(org.priceRange).toBe('Rp300.000+');
      expect(JSON.stringify(nodes)).not.toMatch(/AggregateRating|"Review"/);
    });
  }

  test('FAQPage /harga/ memuat jawaban baru dan FAQ naik paket', async ({ request }) => {
    const nodes = jsonLd(await (await request.get('/harga/')).text());
    const faq = nodes.find((n) => n['@type'] === 'FAQPage')!;
    const text = JSON.stringify(faq);
    expect(text).toContain('Mulai Rp300.000 untuk Paket UMKM, Rp899.000 untuk Starter');
    expect(text).toContain('Bisakah saya naik paket nanti?');
    expect(text).toContain('membayar selisih harga paket');
  });

  test('llms.txt membaca paket baru', async ({ request }) => {
    const txt = await (await request.get('/llms.txt')).text();
    for (const p of PLANS) expect(txt).toContain(p.id);
    expect(txt).toContain('Harga mulai Rp300.000');
  });

  test('Home: hero, layanan, dan meta memakai harga baru', async ({ request }) => {
    const html = await (await request.get('/')).text();
    expect(html).toContain('Mulai Rp300.000, sudah termasuk hosting dan domain tahun pertama.');
    expect(html).toContain('Mulai Rp300rb');
    expect(html).toContain('Selesai 2–3 hari kerja');
    expect(html).toContain('Mulai Rp899.000');
  });
});
