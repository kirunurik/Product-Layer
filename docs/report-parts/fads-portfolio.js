(() => {
  const dialog = document.getElementById('fads-case-viewer');
  if (!dialog) return;
  const viewport = dialog.querySelector('.fads-book-viewport');
  const pages = Array.from(viewport.querySelectorAll('.fads-book-page'));
  const select = dialog.querySelector('.fads-book-choose select');
  const previous = dialog.querySelector('.fads-book-prev');
  const next = dialog.querySelector('.fads-book-next');
  const zoom = dialog.querySelector('.fads-book-zoom');
  let opener;

  pages.forEach((page, index) => {
    const title = page.querySelector('figcaption b').textContent;
    select.add(new Option(`${index + 1} из ${pages.length} · ${title}`, String(index)));
  });

  const syncControls = () => {
    if (!dialog.open) return;
    const last = pages.length - 1;
    const line = viewport.scrollTop + Math.min(viewport.clientHeight, pages[0].offsetHeight) / 2;
    const following = pages.findIndex(page => page.offsetTop > line);
    select.selectedIndex = following < 0 ? last : Math.max(0, following - 1);
    previous.disabled = select.selectedIndex === 0;
    next.disabled = select.selectedIndex === last;
  };
  const showPage = index => {
    if (!pages[index]) return;
    viewport.scrollTop = pages[index].offsetTop;
    syncControls();
  };

  for (const trigger of document.querySelectorAll('#fads [data-fads-page]')) {
    trigger.addEventListener('click', () => {
      opener = trigger;
      viewport.classList.remove('is-enlarged');
      zoom.setAttribute('aria-pressed', 'false');
      document.documentElement.classList.add('fads-viewer-open');
      dialog.showModal();
      viewport.scrollLeft = 0;
      showPage(Number(trigger.dataset.fadsPage) - 1);
      viewport.focus({ preventScroll: true });
    });
  }
  dialog.querySelector('.fads-book-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    document.documentElement.classList.remove('fads-viewer-open');
    opener?.focus({ preventScroll: true });
  });
  const onBackdrop = event => {
    const bounds = dialog.getBoundingClientRect();
    return event.target === dialog && (event.clientX < bounds.left || event.clientX >= bounds.right || event.clientY < bounds.top || event.clientY >= bounds.bottom);
  };
  let backdropPress = false;
  dialog.addEventListener('pointerdown', event => { backdropPress = onBackdrop(event); });
  dialog.addEventListener('click', event => {
    if (backdropPress && onBackdrop(event)) dialog.close();
    backdropPress = false;
  });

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
  let ticking = false;
  viewport.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { syncControls(); ticking = false; });
  }, { passive: true });
  if (window.ResizeObserver) new ResizeObserver(syncControls).observe(viewport);
})();
