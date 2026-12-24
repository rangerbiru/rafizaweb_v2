/** Tombol WhatsApp melayang di mobile: sembunyi saat banner #kontak atau form kontak terlihat (IntersectionObserver) atau drawer terbuka (CSS). */
const bar = document.querySelector<HTMLElement>('[data-mobile-bar]');
const banner = document.querySelector<HTMLElement>('[data-cta-banner], [data-hide-fab]');

if (bar && banner && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    ([entry]) => {
      bar.toggleAttribute('data-hidden', !!entry?.isIntersecting);
    },
    { rootMargin: '0px 0px -40px 0px' },
  );
  io.observe(banner);
}

export {};
