(() => {
  const reader = document.querySelector('#fads-portfolio');
  if (!reader) return;
  const viewport = reader.querySelector('.fads-book-viewport');
  const pages = Array.from(viewport.querySelectorAll('.fads-book-page'));
  const select = reader.querySelector('.fads-book-choose select');
  const previous = reader.querySelector('.fads-book-prev');
  const next = reader.querySelector('.fads-book-next');
  const zoom = reader.querySelector('.fads-book-zoom');

  pages.forEach((page, index) => {
    const title = page.querySelector('figcaption b').textContent;
    select.add(new Option(`${index + 1} из ${pages.length} · ${title}`, String(index)));
  });

  const syncControls = () => {
    const last = pages.length - 1;
    const readingLine = viewport.scrollTop + Math.min(viewport.clientHeight, pages[0].offsetHeight) / 2;
    const following = pages.findIndex(page => page.offsetTop > readingLine);
    select.selectedIndex = following < 0 ? last : Math.max(0, following - 1);
    previous.disabled = select.selectedIndex === 0;
    next.disabled = select.selectedIndex === last;
  };
  const showPage = index => {
    if (!pages[index]) return;
    viewport.scrollTop = pages[index].offsetTop;
    syncControls();
  };

  select.addEventListener('change', () => showPage(select.selectedIndex));
  previous.addEventListener('click', () => showPage(select.selectedIndex - 1));
  next.addEventListener('click', () => showPage(select.selectedIndex + 1));
  zoom.addEventListener('click', () => {
    const index = select.selectedIndex;
    const enlarged = viewport.classList.toggle('is-enlarged');
    zoom.setAttribute('aria-pressed', String(enlarged));
    viewport.scrollLeft = 0;
    showPage(index);
  });
  const alignLinkedPage = () => {
    const index = pages.findIndex(page => `#${page.id}` === location.hash);
    if (index < 0) return;
    showPage(index);
    reader.querySelector('.fads-book-shell').scrollIntoView({ block: 'start', inline: 'nearest' });
  };
  window.addEventListener('hashchange', alignLinkedPage);
  window.addEventListener('load', alignLinkedPage, { once: true });
  document.querySelector('#fads').addEventListener('click', event => {
    const link = event.target.closest('a[href^="#fads-page-"]');
    if (link && link.hash === location.hash) requestAnimationFrame(alignLinkedPage);
  });

  let ticking = false;
  viewport.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { syncControls(); ticking = false; });
  }, { passive: true });
  reader.querySelector('.fads-book-tools').hidden = false;
  if (window.ResizeObserver) new ResizeObserver(syncControls).observe(viewport);
  syncControls();
})();
