(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const STORAGE = 'freedom.product-layer.analytics.workspace.1';
  const pages = {
    overview: {
      title: 'Обзор аналитики',
      nav: 'Обзор',
      icon: 'overview',
      intro: 'Подключения и отчёты мини-приложения Arbuz.'
    },
    reports: { title: 'Отчёты', nav: 'Отчёты', icon: 'reports', intro: '' },
    access: {
      title: 'Доступы команды',
      nav: 'Доступы',
      icon: 'key',
      intro: 'Запросите платформы для сотрудников и защищённое соединение с банком.'
    },
    transfer: {
      title: 'Передача данных',
      nav: 'Передача данных',
      icon: 'database',
      intro: 'Опишите таблицы для передачи в хранилище банка.'
    },
    taxonomy: {
      title: 'События Amplitude',
      nav: 'События Amplitude',
      icon: 'events',
      intro: 'Соберите события мини-приложения и передайте разметку на согласование.'
    }
  };
  const icons = {
    workspace: '<path d="m3 7 9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4"/>',
    overview:
      '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    reports: '<path d="M4 3v17h17M8 15v-4m5 4V6m5 9v-6"/>',
    key: '<path d="M13.8 14.5a6 6 0 1 0-4.3-4.3L3 16.7V21h4v-3h3l3.8-3.5Z"/><circle cx="16.5" cy="7.7" r="1"/>',
    database:
      '<ellipse cx="12" cy="5.5" rx="8" ry="3.5"/><path d="M4 5.5v12c0 2 3.6 3.5 8 3.5s8-1.5 8-3.5v-12M4 11.5c0 2 3.6 3.5 8 3.5s8-1.5 8-3.5"/>',
    events:
      '<rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="15" y="15" width="6" height="6" rx="1.5"/><rect x="3" y="15" width="6" height="6" rx="1.5"/><path d="M6 9v6m3-9h4a5 5 0 0 1 5 5v4"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    direction: '<circle cx="12" cy="12" r="9"/><path d="m8 16 2-6 6-2-2 6Z"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'
  };
  const icon = (name) =>
    '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + (icons[name] || '') + '</svg>';
  const nodes = ['access', 'transfer', 'taxonomy'];
  const tasks = {
    access: {
      name: 'Доступы команды',
      description: 'Туннель, Amplitude, AppsFlyer и Freedom Profile',
      next: 'Запросите доступы',
      hint: 'Выберите сервисы для команды. Всех сотрудников можно включить в одну заявку.',
      cta: 'Выбрать сервисы'
    },
    transfer: {
      name: 'Передача данных в DWH',
      description: 'Таблицы, поля и заявка на перенос в хранилище',
      next: 'Подготовьте таблицы',
      hint: 'Загрузите SQL-схему или опишите поля вручную. Эти данные откроют новые отчёты.',
      cta: 'Описать таблицы'
    },
    taxonomy: {
      name: 'События Amplitude',
      description: 'Экраны, свойства событий и согласование разметки',
      next: 'Разметьте события',
      hint: 'Добавьте экраны мини-приложения и укажите, какие действия клиентов нужно измерять.',
      cta: 'Открыть разметку'
    }
  };
  const cleanState = () => ({
    modules: { access: {}, transfer: {}, taxonomy: {}, reports: {} },
    progress: {},
    touched: {},
    changed: 0
  });
  let state = cleanState(),
    current,
    toastTimer,
    db,
    warningShown = false;
  const drafts = Object.keys(state.modules);
  const known = Object.create(null);
  const localKey = (id) => STORAGE + '.' + id;
  function readLocal(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch {
      return null;
    }
  }
  function notify(message) {
    const el = $('#toast');
    el.textContent = message;
    el.classList.add('open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('open'), 3600);
  }
  function storageWarning() {
    if (!warningShown) {
      warningShown = true;
      notify('Браузер ограничил сохранение. Скачайте документы перед закрытием вкладки.');
    }
  }
  function openDatabase() {
    return new Promise((resolve) => {
      try {
        const req = indexedDB.open(STORAGE, 1);
        req.onupgradeneeded = () => req.result.createObjectStore('snapshots');
        req.onblocked = () => resolve(null);
        req.onerror = () => resolve(null);
        req.onsuccess = () => resolve(req.result);
      } catch {
        resolve(null);
      }
    });
  }
  function loadStored(key) {
    if (!db) return Promise.resolve(null);
    return new Promise((resolve) => {
      try {
        const req = db.transaction('snapshots').objectStore('snapshots').get(key);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }
  function applyDraft(id, record) {
    if (!record?.data || record.revision <= (known[id] || 0)) return;
    state.modules[id] = record.data;
    state.progress[id] = !!record.complete;
    state.touched[id] = !!record.touched;
    known[id] = record.revision;
  }
  async function restore() {
    db = await openDatabase();
    const legacy = [readLocal(STORAGE), await loadStored('workspace')]
      .filter((x) => x?.modules)
      .sort((a, b) => b.changed - a.changed)[0];
    if (legacy) state = { ...state, ...legacy, modules: { ...state.modules, ...legacy.modules } };
    await Promise.all(
      drafts.map(async (id) => {
        const local = readLocal(localKey(id)),
          persistent = await loadStored(id);
        if (local) applyDraft(id, local);
        if (persistent) applyDraft(id, persistent);
      })
    );
  }
  function saveDraft(id) {
    const revision = Math.max((known[id] || 0) + 1, Date.now());
    const record = {
      revision,
      data: state.modules[id],
      touched: !!state.touched[id],
      complete: !!state.progress[id]
    };
    known[id] = revision;
    let localOK = false;
    try {
      localStorage.setItem(localKey(id), JSON.stringify(record));
      localOK = true;
    } catch {}
    if (!db) {
      if (!localOK) storageWarning();
      return;
    }
    try {
      const tx = db.transaction('snapshots', 'readwrite');
      tx.objectStore('snapshots').put(record, id);
      tx.onabort = tx.onerror = () => {
        if (!localOK) storageWarning();
      };
    } catch {
      if (!localOK) storageWarning();
    }
  }
  function save(page) {
    if (nodes.includes(page)) state.touched[page] = true;
    saveDraft(page);
  }
  function requestTables(report) {
    // Keep another tab's DWH draft when the report suggests an additional schema.
    applyDraft('transfer', readLocal(localKey('transfer')));
    state.modules.transfer.requestedReport = report;
    saveDraft('transfer');
    navigate('transfer');
  }
  function info(id) {
    const s = state.modules[id];
    if (id === 'transfer' && s.history?.length) return ['approved', 'Заявка готова'];
    if (state.progress[id] || s.status === 'approved') return ['approved', 'Согласовано'];
    if (s.status === 'review' || (id === 'taxonomy' && s.stage === 'approval')) return ['review', 'У банка'];
    if (s.returnReason && s.status === 'draft') return ['changes', 'Нужны правки'];
    if (state.touched[id]) return ['draft', 'Черновик'];
    return ['new', 'Не начато'];
  }
  function ring() {
    const count = 64,
      share = 36940 / 48200,
      r = 81;
    let marks = '';
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const inner = i % 4 === 0 ? 72 : 74;
      const x1 = 96 + Math.sin(a) * inner,
        y1 = 96 - Math.cos(a) * inner;
      const x2 = 96 + Math.sin(a) * (r + 8),
        y2 = 96 - Math.cos(a) * (r + 8);
      marks +=
        '<line x1="' +
        x1.toFixed(2) +
        '" y1="' +
        y1.toFixed(2) +
        '" x2="' +
        x2.toFixed(2) +
        '" y2="' +
        y2.toFixed(2) +
        '" stroke="' +
        (i / count < share ? '#cfed90' : '#5d7e65') +
        '" stroke-width="3.4" stroke-linecap="round"/>';
    }
    return (
      '<div class="match-chart" role="img" aria-label="Сопоставлено 76,6 процента пользователей"><svg viewBox="0 0 192 192" aria-hidden="true"><circle cx="96" cy="96" r="63" fill="none" stroke="#a2c68a" opacity=".19"/>' +
      marks +
      '</svg><div class="match-center" aria-hidden="true"><b>76,6%</b><small>сопоставлено</small></div></div>'
    );
  }
  function landing() {
    const pending = nodes.filter((id) => !['approved', 'review'].includes(info(id)[0]));
    const next =
      pending.find((id) => info(id)[0] === 'changes') ||
      pending.find((id) => info(id)[0] === 'draft') ||
      pending[0] ||
      nodes.find((id) => info(id)[0] === 'review');
    let target = 'reports/portrait',
      title = 'Откройте отчёт',
      body = 'Проверьте портрет аудитории и сравните клиентские сегменты.',
      action = 'Перейти к портрету';
    if (next) {
      const t = tasks[next];
      const status = info(next)[0];
      target = next;
      if (status === 'review') {
        title = 'Проверьте согласование';
        body = 'Заявка у банка. В карточке видны решения каждого согласующего.';
        action = 'Посмотреть статус';
      } else if (status === 'changes') {
        title = 'Исправьте замечание';
        body = t.name + '. Комментарий согласующего сохранён в заявке.';
        action = 'Открыть замечание';
      } else if (status === 'draft') {
        title = 'Продолжите с черновика';
        body = t.name + '. Введённые данные сохранены в этом браузере.';
        action = 'Продолжить работу';
      } else {
        title = t.next;
        body = t.hint;
        action = t.cta;
      }
    }
    const done = nodes.filter((id) => info(id)[0] === 'approved').length;
    return (
      '<div class="overview-top"><article class="report-feature"><span class="feature-mesh" aria-hidden="true"></span><div class="feature-details"><div class="report-kicker"><i class="demo-dot"></i>Демоотчёт · 5 декабря 2026</div><h2>Портрет клиента</h2><p><strong>36 940</strong> из <strong>48 200</strong> пользователей Arbuz найдены среди клиентов SuperApp.</p><a class="feature-link" href="#reports/portrait">Открыть отчёт ' +
      icon('arrow') +
      '</a></div>' +
      ring() +
      '</article><article class="panel next-card"><div class="task-kicker">' +
      icon('direction') +
      'Следующий шаг</div><div><h2>' +
      title +
      '</h2><p>' +
      body +
      '</p></div><a class="next-link" href="#' +
      target +
      '">' +
      action +
      ' ' +
      icon('arrow') +
      '</a></article></div>' +
      '<section class="journey-section" aria-labelledby="journey-title"><div class="journey-head"><h2 id="journey-title">Подключение аналитики</h2><span class="journey-progress"><span class="mini-progress" aria-hidden="true">' +
      nodes.map((id) => '<i class="' + (info(id)[0] === 'approved' ? 'done' : '') + '"></i>').join('') +
      '</span>Готово ' +
      done +
      ' из 3</span></div><div class="task-list">' +
      nodes
        .map((id, i) => {
          const [type, status] = info(id);
          return (
            '<a class="task-row" href="#' +
            id +
            '"><span class="row-no" aria-hidden="true">0' +
            (i + 1) +
            '</span><span class="task-icon ' +
            id +
            '">' +
            icon(pages[id].icon) +
            '</span><span><strong>' +
            tasks[id].name +
            '</strong><small>' +
            tasks[id].description +
            '</small></span><span class="state-pill ' +
            type +
            '"><i></i>' +
            status +
            '</span>' +
            icon('chevron') +
            '</a>'
          );
        })
        .join('') +
      '</div></section>'
    );
  }
  function setMenu(open) {
    const rail = $('#rail'),
      button = $('#mobile-menu');
    rail.classList.toggle('open', open);
    $('#close-nav').hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    rail.inert = matchMedia('(max-width:760px)').matches && !open;
    if (open) rail.querySelector('[aria-current=page]')?.focus();
    $('#main').inert = open;
    $('.toolbar').inert = open;
  }
  function drawNavigation() {
    const group = (label, ids) =>
      '<div class="nav-group"><div class="nav-label">' +
      label +
      '</div>' +
      ids
        .map(
          (id) =>
            '<a class="nav-link" ' +
            (id === current ? 'aria-current="page"' : '') +
            ' href="#' +
            id +
            '">' +
            icon(pages[id].icon) +
            pages[id].nav +
            '</a>'
        )
        .join('') +
      '</div>';
    $('#navigation').innerHTML =
      group('Рабочее пространство', ['overview', 'reports']) + group('Подключение', nodes);
  }
  function route() {
    const [page, detail] = location.hash.slice(1).split('/');
    const next = Object.hasOwn(pages, page) ? page : 'overview';
    const previously = current;
    current = next;
    if (next === 'reports') {
      const options = ['portrait', 'sales', 'finance'];
      const selected = options.includes(detail)
        ? detail
        : options.includes(state.modules.reports.report)
          ? state.modules.reports.report
          : 'portrait';
      if (state.modules.reports.report !== selected) {
        state.modules.reports.report = selected;
        saveDraft('reports');
      }
      if (detail !== selected) history.replaceState(null, '', '#reports/' + selected);
    }
    drawNavigation();
    setMenu(false);
    document.title = pages[next].title + ' · Product Layer';
    $('#bread-current').innerHTML =
      next === 'overview' ? '' : '<span class="bread-divider">/</span>' + pages[next].nav;
    $('.page-head').hidden = next === 'reports';
    $('#page-title').textContent = pages[next].title;
    $('#page-intro').textContent = pages[next].intro;
    const root = $('#module-root');
    root.replaceChildren();
    if (next === 'overview') root.innerHTML = landing();
    else
      window.AnalyticsModules[next].render({
        root,
        state: state.modules[next],
        appState: state,
        save: () => save(next),
        notify,
        navigate,
        requestTables,
        complete: (value) => {
          state.progress[next] = !!value;
          save(next);
        }
      });
    window.scrollTo(0, 0);
    if (previously) $('#main').focus({ preventScroll: true });
  }
  function navigate(target) {
    if (location.hash === '#' + target) route();
    else location.hash = target;
  }
  const searchEntries = [
    ['overview', 'Обзор аналитики', 'Подключения и следующий шаг'],
    ['access', 'Доступы команды', 'Туннель VPN, сотрудники, Amplitude, AppsFlyer, Freedom Profile'],
    ['transfer', 'Передача данных в DWH', 'Таблицы, поля, SQL, DDL и документы для FHO'],
    ['taxonomy', 'События Amplitude', 'Экраны из Figma, таксономия, свойства и разметка в Excel'],
    ['reports/portrait', 'Портрет клиента', 'Отчёты · аудитория Arbuz, фильтры и сегменты'],
    ['reports/sales', 'Продажи', 'Отчёты · данные о заказах'],
    ['reports/finance', 'Финансовая модель', 'Отчёты · данные о продажах и затратах']
  ];
  function search(query = '') {
    const terms = query.trim().toLocaleLowerCase('ru').split(/\s+/).filter(Boolean);
    const results = searchEntries.filter((e) =>
      terms.every((t) => e.slice(1).join(' ').toLocaleLowerCase('ru').includes(t))
    );
    $('#finder-results').innerHTML = results.length
      ? results
          .map(
            ([id, title, description]) =>
              '<a class="find-result" href="#' +
              id +
              '">' +
              icon(pages[id.split('/')[0]].icon) +
              '<span><b>' +
              title +
              '</b><small>' +
              description +
              '</small></span>' +
              icon('chevron') +
              '</a>'
          )
          .join('')
      : '<p class="finder-empty">Ничего не найдено. Попробуйте название платформы или отчёта.</p>';
  }
  function showFinder() {
    setMenu(false);
    const modal = $('#finder');
    if (modal.open) return;
    $('#finder-query').value = '';
    search();
    modal.showModal();
    $('#finder-query').focus();
  }
  function bind() {
    $('.skip-link').addEventListener('click', (e) => {
      e.preventDefault();
      $('#main').focus({ preventScroll: true });
      $('#main').scrollIntoView({ block: 'start' });
    });
    document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
    if (/Mac|iPad|iPhone/.test(navigator.platform)) $('#search-shortcut').textContent = '⌘ K';
    $('#mobile-menu').onclick = () => setMenu(!$('#rail').classList.contains('open'));
    $('#close-nav').onclick = () => {
      setMenu(false);
      $('#mobile-menu').focus();
    };
    $('#rail').addEventListener('click', (e) => {
      if (e.target.closest('a')) setMenu(false);
    });
    matchMedia('(max-width:760px)').addEventListener('change', () => setMenu(false));
    $('#search-button').onclick = showFinder;
    $('#finder-close').onclick = () => $('#finder').close();
    $('#finder-query').oninput = (e) => search(e.target.value);
    $('#finder').addEventListener('click', (e) => {
      if (e.target.closest('a') || e.target === $('#finder')) $('#finder').close();
    });
    $('#finder').addEventListener('keydown', (e) => {
      const matches = [...$('#finder-results').querySelectorAll('a')];
      const index = matches.indexOf(document.activeElement);
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && matches.length) {
        e.preventDefault();
        matches[(index + (e.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length].focus();
      }
      if (e.key === 'Enter' && e.target === $('#finder-query') && matches[0]) {
        e.preventDefault();
        matches[0].click();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (
        !$('#rail').classList.contains('open') &&
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === 'k' &&
        !document.querySelector('dialog[open]:not(#finder)')
      ) {
        e.preventDefault();
        showFinder();
      }
      if (e.key === 'Escape' && $('#rail').classList.contains('open')) {
        setMenu(false);
        $('#mobile-menu').focus();
      }
    });
    window.addEventListener('hashchange', route);
    window.addEventListener('storage', (event) => {
      const id = drafts.find((key) => event.key === localKey(key));
      if (id && id !== current && event.newValue) {
        applyDraft(id, readLocal(event.key));
        if (current === 'overview') $('#module-root').innerHTML = landing();
      }
    });
  }
  restore().then(() => {
    bind();
    route();
  });
})();
