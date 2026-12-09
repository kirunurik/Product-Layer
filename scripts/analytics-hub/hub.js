(() => {
  'use strict';
  const main = document.querySelector('#hub-main');
  const sections = {
    knowledge: {
      name: 'База знаний',
      icon: 'book',
      description: 'Курсы, инструкции и видеопримеры по работе с аналитикой.',
      measure: 'Тем пройдено'
    },
    integration: {
      name: 'Интеграция в аналитику',
      icon: 'nodes',
      description: 'Доступы команды, передача данных в DWH и разметка событий.',
      measure: 'Шагов выполнено'
    },
    analysis: {
      name: 'Анализ и развитие',
      icon: 'chart',
      description: 'Отчёты, сегменты, дашборды и практики других партнёров.',
      measure: 'Действий выполнено'
    }
  };
  const catalog = [
    [
      'knowledge/materials',
      'Материалы и инструкции',
      'Схемы VPN, AppsFlyer, DWH, Amplitude, Freedom Profile и дашборд eSIM'
    ],
    ['knowledge/access', 'Как получить доступы', 'VPN, AppsFlyer, Amplitude и Freedom Profile'],
    ['knowledge/transfer', 'Как передать данные', 'Инструкции по таблицам и хранилищу DWH'],
    ['knowledge/taxonomy', 'Как разметить события', 'Обучение разметке Amplitude'],
    ['knowledge/reports', 'Как работать с отчётами', 'Данные, интерпретация и приватность'],
    ['knowledge/videos', 'Видеопримеры Freedom Profile', 'Сбор выборки, календарь и сценарии кампаний'],
    ...window.AnalyticsAssets.profileVideos.map((clip) => [
      'knowledge/videos/' + clip.id, clip.title, 'Видео Freedom Profile · ' + clip.description
    ]),
    ['integration/access', 'Доступы команды', 'Заявка на платформы, VPN и согласование'],
    ['integration/transfer', 'Передача данных в DWH', 'Таблицы, шаблоны и согласование'],
    ['integration/taxonomy', 'События Amplitude', 'Подготовка и проверка разметки'],
    ['analysis/superapp', 'Отчёт по SuperApp', 'Аудитория и показатели платформы'],
    ['analysis/partner', 'Отчёт партнёра', 'Динамика Arbuz и отчёты мини-приложения'],
    ['analysis/portrait', 'Портрет клиента', 'Фильтры, характеристики и профиль аудитории'],
    ['analysis/sales', 'Продажи и удержание', 'Заказы и повторные покупки'],
    ['analysis/finance', 'Финансовая модель', 'Данные о выручке и затратах'],
    ['analysis/segments', 'Конструктор сегментов', 'Витрины Freedom Profile, группы условий, оценка аудитории и выгрузка CSV'],
    ['analysis/dashboard', 'Конструктор дашборда', 'Выбор показателей и сохранение дашборда'],
    ['analysis/requests', 'Запрос данных', 'Заявка аналитикам и статус запроса'],
    ['analysis/cases', 'Кейсы партнёров', 'Практики продвижения и развития']
  ];
  const icons = {
    book: '<path d="M3 5.5c3.1-1.2 6.1-.7 9 1.1 2.9-1.8 5.9-2.3 9-1.1v13c-3.1-1.2-6-.7-9 1.1-3-1.8-5.9-2.3-9-1.1zM12 6.6v13"/>',
    nodes:
      '<rect x="3" y="9" width="6" height="6" rx="1.6"/><rect x="15" y="3" width="6" height="6" rx="1.6"/><rect x="15" y="15" width="6" height="6" rx="1.6"/><path d="M9 12h2.5a2 2 0 0 0 2-2V8a2 2 0 0 1 1.5-2M11.5 12a2 2 0 0 1 2 2v2a2 2 0 0 0 1.5 2"/>',
    chart: '<path d="M3 3.5v16a1 1 0 0 0 1 1h17M7 15.5v-4m5 4v-7m5 7v-10"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-2.5 7-2.5 9H20.5c0-2-2.5-2-2.5-9ZM10 20a2.4 2.4 0 0 0 4 0"/>',
    sparkle:
      '<path d="m11 3 1.8 5.2L18 10l-5.2 1.8L11 17l-1.8-5.2L4 10l5.2-1.8zM19 14l.9 2.6 2.6.9-2.6.9L19 21l-.9-2.6-2.6-.9 2.6-.9z"/>',
    arrow: '<path d="M4 12h15m-5-5 5 5-5 5"/>',
    shortcut: '<path d="M6 17 18 5M8 5h10v10"/>',
    back: '<path d="M20 12H5m5-5-5 5 5 5"/>',
    slash: '<path d="m9 5 6 7-6 7"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    profile: '<circle cx="9" cy="8" r="3"/><path d="M3 19v-2a5 5 0 0 1 10 0v2M17 7h4m-4 4h4m-4 4h3"/>',
    dashboard: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M10 9v11"/>',
    request:
      '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M8.5 13h7M8.5 16h5"/>'
  };
  const svg = (key) =>
    '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true">' + (icons[key] || icons.arrow) + '</svg>';
  const escape = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]
    );
  const prefix = 'freedom.product-layer.analytics.hub.2.';
  const volatile = new Map();
  const renderedCards = new WeakMap();
  let pendingRefresh = 0,
    toastTimer,
    route = '',
    transition,
    routeRevision = 0;
  function read(key, fallback) {
    try {
      const data = localStorage.getItem(prefix + key);
      if (data !== null) return JSON.parse(data);
    } catch {}
    return volatile.has(key) ? volatile.get(key) : fallback;
  }
  function write(key, value) {
    volatile.set(key, value);
    try {
      localStorage.setItem(prefix + key, JSON.stringify(value));
    } catch {
      notify('Браузер ограничил сохранение. Изменения доступны в этой вкладке.');
    }
  }
  function notify(text) {
    const el = document.querySelector('#toast');
    el.textContent = text;
    el.classList.add('open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('open'), 3300);
  }
  function summary(id) {
    return id === 'analysis' ? window.HubInsights.summary(api) : window.HubConnect.summary(id, api);
  }
  function go(hash) {
    const target = String(hash || 'home').replace(/^#/, '');
    closeUtilities();
    if (location.hash.slice(1) === target) {
      if (target !== route) changeRoute();
      return;
    }
    location.hash = target;
  }
  function replaceRoute(next) {
    history.replaceState(history.state, '', '#' + next);
    route = next;
  }
  const api = {
    go,
    read,
    write,
    notify,
    summary,
    refresh,
    replaceRoute,
    progress: () => window.HubConnect.progress(api),
    legacy: (root, id, subroute) => window.HubConnect.legacy(root, id, subroute, api)
  };
  function notices() {
    const p = api.progress();
    const messages = p.steps
      .filter((s) => ['review', 'changes', 'working', 'done'].includes(s.status))
      .map((s) => ({
        id: 'integration-' + s.id + '-' + s.status + '-' + s.done,
        title: s.title + ' · ' + s.label,
        detail: s.hint,
        link: 'integration/' + s.id
      }));
    if (!messages.length)
      messages.push({
        id: 'setup-initial',
        title: 'Доступы команды ещё не подключены',
        detail: 'Выберите VPN и сервисы, которые нужны сотрудникам.',
        link: 'integration/access'
      });
    const k = summary('knowledge');
    if (k.done > 0 && k.done < k.total)
      messages.push({
        id: 'study-' + k.done,
        title: 'Обучение можно продолжить',
        detail: k.done + ' из ' + k.total + ' тем пройдено. Место сохранено.',
        link: k.next || 'knowledge'
      });
    const a = summary('analysis');
    if (a.done === 0)
      messages.push({
        id: 'portrait-ready',
        title: 'Доступен демоотчёт «Портрет клиента»',
        detail: 'Попробуйте фильтры на примере аудитории партнёра.',
        link: 'analysis/portrait'
      });
    for (const req of read('insights.requests', []).slice(0, 3)) {
      messages.unshift({
        id: 'data-' + req.id,
        title: 'Заявка на данные подготовлена',
        detail: req.title,
        link: 'analysis/requests'
      });
    }
    return messages;
  }
  function closeUtilities() {
    for (const d of document.querySelectorAll(
      '#hub-finder[open],#hub-notices[open],#hub-assistant-portal dialog[open]'
    ))
      d.close();
  }
  function openNotices() {
    renderNotices();
    const dlg = document.querySelector('#hub-notices');
    if (!dlg.open) dlg.showModal();
  }
  function renderNotices() {
    const list = notices(),
      seen = new Set(read('seenNotices', []));
    const count = list.filter((n) => !seen.has(n.id)).length;
    const bell = document.querySelector('.hub-bell');
    bell.querySelector('i').hidden = count === 0;
    bell.setAttribute('aria-label', count ? 'Уведомления, непрочитанных ' + count : 'Уведомления');
    document.querySelector('#hub-inbox').innerHTML =
      list
        .map(
          (n) =>
            '<a class="hub-inbox-item" href="#' +
            escape(n.link) +
            '" data-notice="' +
            escape(n.id) +
            '"><i class="new-dot ' +
            (seen.has(n.id) ? 'seen' : '') +
            '"></i><span><b>' +
            escape(n.title) +
            '</b><small>' +
            escape(n.detail) +
            '</small></span>' +
            svg('arrow') +
            '</a>'
        )
        .join('') +
      '<div class="hub-inbox-actions"><span>Непрочитанных: ' +
      count +
      '</span><button type="button" data-read-all ' +
      (count ? '' : 'disabled') +
      '>Прочитать все</button></div>';
  }
  function renderSearch() {
    const q = document
      .querySelector('#hub-query')
      .value.toLocaleLowerCase('ru')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    const rows = [...Object.entries(sections).map(([id, s]) => [id, s.name, s.description]), ...catalog];
    const found = rows.filter((row) => q.every((bit) => row.join(' ').toLocaleLowerCase('ru').includes(bit)));
    document.querySelector('#hub-search-results').innerHTML = found.length
      ? found
          .map(
            ([r, title, note]) =>
              '<a href="#' +
              r +
              '"><span><b>' +
              escape(title) +
              '</b><small>' +
              escape(note) +
              '</small></span>' +
              svg('arrow') +
              '</a>'
          )
          .join('')
      : '<p class="hub-empty">Совпадений нет. Попробуйте «сегмент», «доступы» или «отчёт».</p>';
  }
  function openFinder() {
    const d = document.querySelector('#hub-finder');
    document.querySelector('#hub-query').value = '';
    renderSearch();
    if (!d.open) d.showModal();
    document.querySelector('#hub-query').focus();
  }
  function badge(id, s) {
    if (id === 'analysis') return s.label;
    if (s.done === s.total) return id === 'knowledge' ? 'Курсы пройдены' : 'Завершена';
    if (id === 'knowledge') return s.done ? 'В процессе' : 'Можно начать';
    const steps = api.progress().steps;
    if (steps.some((v) => v.status === 'changes')) return 'Нужны правки';
    if (steps.some((v) => v.status === 'review')) return 'На согласовании';
    return steps.some((v) => v.status === 'working' || v.done) ? 'В процессе' : 'Не подключено';
  }
  function card(id, mini, current) {
    const d = sections[id],
      s = summary(id),
      done = s.done,
      total = s.total,
      percent = total ? Math.min(100, Math.round((100 * done) / total)) : 0;
    const state = badge(id, s);
    if (mini)
      return (
        '<a href="#' +
        id +
        '" class="hub-track hub-mini" data-track="' +
        id +
        '" ' +
        (current === id ? 'aria-current="page"' : '') +
        '>' +
        '<span class="hub-mini-ring" style="--p:' +
        percent +
        '%"><i>' +
        svg(d.icon) +
        '</i></span><span><b>' +
        d.name +
        '</b><small>' +
        escape(state) +
        ' · ' +
        done +
        '/' +
        total +
        '</small></span></a>'
      );
    const measure = d.measure;
    let action = s.note,
      next = s.next || id;
    if (id === 'integration') {
      const p = api.progress();
      action = p.steps.find((step) => step.id === p.next)?.cta || 'Перейти к отчётам';
    }
    if (id === 'knowledge' && !done) {
      action = 'Начать первый урок';
    }
    if (id === 'knowledge' && done === total) {
      action = 'Перейти к практике';
    }
    return (
      '<article class="hub-card hub-track" data-track="' +
      id +
      '"><a href="#' +
      id +
      '" class="hub-card-body" aria-label="' +
      d.name +
      '"><div class="hub-card-top"><span class="hub-card-icon">' +
      svg(d.icon) +
      '</span><span class="hub-tag" data-attention="' +
      (['Не подключено', 'Нужны правки'].includes(state) ? 'yes' : 'no') +
      '"><i></i>' +
      escape(state) +
      '</span></div>' +
      '<h3>' +
      d.name +
      '</h3><p>' +
      d.description +
      '</p><div class="hub-card-progress"><span>' +
      escape(measure) +
      '</span><strong>' +
      done +
      ' из ' +
      total +
      '</strong></div>' +
      '<div class="hub-track-bar" role="progressbar" aria-label="' +
      escape(measure) +
      '" aria-valuenow="' +
      done +
      '" aria-valuemax="' +
      total +
      '" aria-valuemin="0"><i style="width:' +
      percent +
      '%"></i></div></a><a class="hub-card-foot" href="#' +
      escape(next) +
      '"><span>' +
      escape(action) +
      '</span>' +
      svg('arrow') +
      '</a></article>'
    );
  }
  function refresh() {
    if (pendingRefresh) return;
    pendingRefresh = requestAnimationFrame(() => {
      pendingRefresh = 0;
      const area = route.split('/')[0];
      const home = document.querySelector('.hub-tiles'),
        rail = document.querySelector('.hub-rail-list');
      function sync(host, mini) {
        if (!host) return;
        Object.keys(sections).forEach((id) => {
          const old = host.querySelector('[data-track="' + id + '"]'),
            markup = card(id, mini, area);
          if (old && renderedCards.get(old) === markup) return;
          const node = document.createElement('template');
          node.innerHTML = markup;
          const el = node.content.firstElementChild;
          renderedCards.set(el, markup);
          const active = old && old.contains(document.activeElement);
          if (old) old.replaceWith(el);
          else host.appendChild(el);
          if (active) (el.matches('a') ? el : el.querySelector('a'))?.focus({ preventScroll: true });
        });
      }
      sync(home, false);
      sync(rail, true);
      renderNotices();
    });
  }
  function home() {
    main.innerHTML =
      '<div class="hub-welcome"><div><h1>Центр аналитики</h1><p>Рабочее пространство партнёра Arbuz в Freedom SuperApp</p></div><span class="hub-env"><i></i>Демо-кабинет</span></div>' +
      '<section class="hub-hero" aria-label="ИИ-ассистент аналитики"><div class="hub-assistant-label">' +
      svg('sparkle') +
      ' ИИ-ассистент</div><h2>Спросите у аналитика</h2><div class="hub-home-chat" id="hub-chat"></div></section>' +
      '<section aria-labelledby="hub-tracks-title"><div class="hub-section-line"><h2 id="hub-tracks-title">Направления работы</h2></div><div class="hub-tiles">' +
      Object.keys(sections)
        .map((id) => card(id, false))
        .join('') +
      '</div></section>' +
      '<section aria-labelledby="hub-quick-title"><div class="hub-next-head"><h2 id="hub-quick-title">Быстрый доступ</h2></div><div class="hub-quick">' +
      [
        ['analysis/portrait', 'profile', 'Портрет клиента'],
        ['analysis/dashboard', 'dashboard', 'Собрать дашборд'],
        ['analysis/requests', 'request', 'Запросить данные']
      ]
        .map(([r, i, t]) => '<a href="#' + r + '"><span>' + svg(i) + '</span>' + t + svg('shortcut') + '</a>')
        .join('') +
      '</div></section>';
    window.HubAssistant.mount(document.querySelector('#hub-chat'), api);
  }
  function inner(area, slug) {
    const name = sections[area].name,
      target = catalog.find((i) => i[0] === area + '/' + slug.split('/')[0]);
    main.innerHTML =
      '<div class="hub-inner"><aside class="hub-rail"><div class="hub-rail-top"><a class="hub-rail-home" href="#home">' +
      svg('back') +
      ' Центр аналитики</a></div><nav class="hub-rail-list" aria-label="Направления работы">' +
      Object.keys(sections)
        .map((id) => card(id, true, area))
        .join('') +
      '</nav><button type="button" class="hub-rail-ask" data-ask>' +
      svg('sparkle') +
      ' Спросить ассистента</button></aside>' +
      '<div class="hub-work"><nav class="hub-breadcrumb" aria-label="Хлебные крошки"><a href="#home">Центр аналитики</a>' +
      svg('slash') +
      (slug
        ? '<a href="#' +
          area +
          '">' +
          name +
          '</a>' +
          svg('slash') +
          '<span>' +
          escape(target?.[1] || 'Рабочая область') +
          '</span>'
        : '<span>' + name + '</span>') +
      '</nav><div id="hub-section" tabindex="-1"></div></div></div>';
    const root = document.querySelector('#hub-section');
    if (area === 'analysis') window.HubInsights.render(root, slug, api);
    else window.HubConnect.render(root, area, slug, api);
  }
  function readRoute() {
    let hash = location.hash.slice(1).replace(/^\/+|\/+$/g, '');
    if (!hash || hash === 'overview') return 'home';
    const root = hash.split('/')[0];
    if (root === 'reports') return 'analysis/' + (hash.split('/')[1] || 'partner');
    if (['access', 'transfer', 'taxonomy'].includes(root)) return 'integration/' + root;
    return hash === 'home' || Object.hasOwn(sections, root) ? hash : 'home';
  }
  function changeRoute(initial = false) {
    const next = readRoute(),
      oldArea = route.split('/')[0],
      [area, ...parts] = next.split('/');
    const revision = ++routeRevision;
    if (transition) transition.skipTransition();
    if (route === next) return;
    const update = () => {
      if (revision !== routeRevision) return;
      route = next;
      const slug = parts.join('/');
      closeUtilities();
      document.body.dataset.area = area;
      if (area === 'home') home();
      else inner(area, slug);
      const title =
        catalog.find((i) => i[0] === next || next.startsWith(i[0] + '/'))?.[1] ||
        sections[area]?.name ||
        'Центр аналитики';
      document.title = title + ' · Product Layer';
      window.scrollTo({ top: 0, behavior: 'instant' });
      if (!initial) main.focus({ preventScroll: true });
      renderNotices();
    };
    if (
      !initial &&
      oldArea !== area &&
      document.startViewTransition &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      const active = document.startViewTransition(update);
      transition = active;
      active.ready.catch(() => {
        /* Skipping an animation is expected during rapid navigation. */
      });
      const finish = () => {
        if (transition === active) transition = null;
      };
      active.finished.then(finish, finish);
    } else update();
  }
  document.addEventListener('click', (e) => {
    const utility = e.target.closest('[data-utility]')?.dataset.utility;
    if (utility === 'search') openFinder();
    if (utility === 'notices') openNotices();
    const dismiss = e.target.closest('[data-close]');
    if (dismiss) dismiss.closest('dialog')?.close();
    if (e.target.closest('[data-read-all]')) {
      write(
        'seenNotices',
        notices().map((n) => n.id)
      );
      renderNotices();
    }
    const note = e.target.closest('[data-notice]');
    if (note && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      const dest = note.hash.slice(1);
      write('seenNotices', [...new Set([...read('seenNotices', []), note.dataset.notice])]);
      renderNotices();
      go(dest);
    }
    if (e.target.closest('[data-ask]')) {
      const portal = document.querySelector('#hub-assistant-portal');
      window.HubAssistant.mount(portal, api).open();
    }
    if (e.target.closest('#skip-content')) {
      e.preventDefault();
      main.focus();
    }
    if (e.target.closest('#hub-inbox a,#hub-search-results a')) closeUtilities();
    if (e.target.matches('dialog.hub-dialog') && e.offsetX >= 0) {
      const b = e.target.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
        e.target.close();
    }
  });
  document.querySelector('#hub-query').addEventListener('input', renderSearch);
  document.querySelector('#hub-query').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') document.querySelector('#hub-search-results a')?.click();
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !e.isComposing) {
      e.preventDefault();
      if (document.querySelector('dialog[open]')) return;
      openFinder();
    }
  });
  document.querySelector('.hub-search-button kbd').textContent = /Mac|iPhone|iPad/.test(navigator.platform)
    ? '⌘ K'
    : 'Ctrl K';
  document.querySelectorAll('[data-ui-icon]').forEach((n) => (n.innerHTML = svg(n.dataset.uiIcon)));
  window.addEventListener('storage', refresh);
  async function start() {
    await window.HubConnect.ready?.(api);
    changeRoute(true);
    window.addEventListener('hashchange', () => changeRoute());
    window.addEventListener('pageshow', refresh);
  }
  start();
})();
