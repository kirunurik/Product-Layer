(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const STORAGE = 'freedom.product-layer.analytics.workspace.1';
  const pages = {
    overview: {
      title: 'Подключение аналитики',
      nav: 'Подключение',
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
    down: '<path d="m6 9 6 6 6-6"/>',
    connections:
      '<rect x="3" y="4" width="7" height="6" rx="2"/><rect x="14" y="14" width="7" height="6" rx="2"/><path d="M10 7h3a4 4 0 014 4v3M7 10v6h4"/>',
    ...window.AnalyticsModules.access.serviceMarks,
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    direction: '<circle cx="12" cy="12" r="9"/><path d="m8 16 2-6 6-2-2 6Z"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'
  };
  const icon = (name) =>
    '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + (icons[name] || '') + '</svg>';
  const nodes = ['access', 'transfer', 'taxonomy'];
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
  const study = Object.create(null);
  let courseView;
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
        const lessonKey = 'study.' + id;
        study[id] =
          [readLocal(localKey(lessonKey)), await loadStored(lessonKey)]
            .filter((x) => x && Number.isFinite(x.revision))
            .sort((a, b) => b.revision - a.revision)[0] || {};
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
    writeSnapshot(id, record);
  }
  function writeSnapshot(id, record) {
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
  function saveStudy(id, patch) {
    const key = 'study.' + id;
    const local = readLocal(localKey(key));
    const before = local && local.revision > (study[id]?.revision || 0) ? local : study[id] || {};
    const completed = [...new Set([...(before.completed || []), ...(patch.completed || [])])];
    study[id] = {
      ...before,
      ...patch,
      completed,
      revision: Math.max(Date.now(), (before.revision || 0) + 1)
    };
    writeSnapshot(key, study[id]);
  }
  function save(page) {
    if (nodes.includes(page)) state.touched[page] = true;
    saveDraft(page);
    scheduleChrome();
  }
  function requestTables(report) {
    // Keep another tab's DWH draft when the report suggests an additional schema.
    applyDraft('transfer', readLocal(localKey('transfer')));
    state.modules.transfer.requestedReport = report;
    saveDraft('transfer');
    navigate('transfer');
  }
  const esc = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]
    );
  const readProgress = () => window.AnalyticsOnboarding.read(state);
  let pendingChrome = 0;
  const markup = new WeakMap();
  function updateHTML(el, html) {
    if (markup.get(el) !== html) {
      el.innerHTML = html;
      markup.set(el, html);
    }
  }
  function scheduleChrome() {
    if (!pendingChrome)
      pendingChrome = requestAnimationFrame(() => {
        pendingChrome = 0;
        drawChrome();
      });
  }
  function drawChrome() {
    const model = readProgress();
    const step = model.steps.find((item) => item.id === current);
    const inSetup = !!step;
    $('#setup-mode').toggleAttribute('data-active', inSetup);
    $('#reports-mode').toggleAttribute('data-active', !inSetup);
    $('#setup-mode').setAttribute('aria-current', inSetup ? 'page' : 'false');
    $('#reports-mode').setAttribute('aria-current', inSetup ? 'false' : 'page');
    $('#setup-hero').hidden = $('#work-side').hidden = $('#stepper').hidden = !inSetup;
    $('#work-grid').classList.toggle('report-layout', !inSetup);
    $('#mini-progress span').textContent = model.done + '/' + model.total;
    $('#mini-progress').style.setProperty('--sweep', model.percent + '%');
    $('#mini-progress').setAttribute(
      'aria-label',
      'Прогресс подключения: ' + model.done + ' из ' + model.total + ' действий'
    );
    const finished = model.done === model.total;
    if (inSetup)
      $('#hero-instruction').textContent =
        courseView?.mode() === 'learn'
          ? {
              access: 'Разберите, какие сервисы нужны команде и как получить к ним доступ.',
              transfer: 'Проследите путь от таблиц партнёра до данных, на которых строится отчёт.',
              taxonomy: 'Разберите событие на примере SuperApp и подготовьте разметку своего мини-приложения.'
            }[current]
          : finished
            ? 'Все действия в кабинете выполнены. Подготовленные документы доступны в своих разделах.'
            : step.hint;
    const nextStep = model.steps.find((item) => item.id === model.next);
    const resume = $('#hero-next');
    const canContinue =
      inSetup && (step.status === 'review' || step.status === 'done') && model.next !== current;
    resume.hidden = !canContinue;
    if (canContinue) {
      resume.href = '#' + model.next;
      resume.innerHTML = (nextStep ? esc(nextStep.cta) : 'К отчётам') + icon('arrow');
    }
    $('#progress-percent').textContent = model.percent + '%';
    const track = $('#progress-track');
    track.setAttribute('aria-valuenow', model.done);
    track.setAttribute(
      'aria-valuetext',
      model.percent + ' процентов, выполнено ' + model.done + ' из ' + model.total
    );
    track.firstElementChild.style.width = model.percent + '%';
    $('#progress-count').textContent = 'Выполнено ' + model.done + ' из ' + model.total + ' действий';
    updateHTML(
      $('#stepper'),
      model.steps
        .map((item, i) => {
          const active = item.id === current;
          const number = item.status === 'done' ? icon('check') : '0' + (i + 1);
          const title = {
            access: 'Доступы команды',
            transfer: 'Данные в DWH',
            taxonomy: 'События Amplitude'
          }[item.id];
          return (
            '<a class="journey-step" data-status="' +
            item.status +
            '" href="#' +
            item.id +
            '"' +
            (active ? ' aria-current="step"' : '') +
            '><span class="step-n">' +
            number +
            '</span><span class="step-copy"><strong>' +
            title +
            '</strong><small><i></i>' +
            esc(item.label) +
            (item.done && item.done < item.total ? ' · ' + item.done + '/' + item.total : '') +
            '</small></span></a>'
          );
        })
        .join('')
    );
    updateHTML(
      $('#services'),
      '<ul class="service-list">' +
        model.services
          .map(
            (service) =>
              '<li><span class="service-sign ' +
              service.id +
              '">' +
              icon(service.id) +
              '</span><span class="service-name">' +
              esc(service.name) +
              '</span><span class="service-state" data-status="' +
              service.status +
              '"><i></i>' +
              esc(service.label) +
              '</span></li>'
          )
          .join('') +
        '</ul>'
    );
    const agreed = model.services.filter((item) => item.status === 'done').length;
    $('#service-panel summary').setAttribute(
      'aria-label',
      'Статус сервисов. Согласовано ' + agreed + ' из ' + model.services.length
    );
    $('#service-mobile-count').textContent = agreed + ' из ' + model.services.length;
    $('#progress-summary').textContent = 'Выполнено ' + model.done + ' из ' + model.total + ' действий';
    updateHTML(
      $('#progress-list'),
      model.steps
        .map(
          (item) =>
            '<section class="detail-step"><a href="#' +
            item.id +
            '">' +
            esc(item.title) +
            icon('arrow') +
            '</a><ul>' +
            item.milestones
              .map(
                (m) =>
                  '<li class="' +
                  (m.done ? 'is-done' : '') +
                  '"><span class="milestone-dot">' +
                  (m.done ? icon('check') : '') +
                  '</span><span>' +
                  esc(m.label) +
                  '</span><span class="sr-only">' +
                  (m.done ? ' — выполнено' : ' — ещё не выполнено') +
                  '</span></li>'
              )
              .join('') +
            '</ul></section>'
        )
        .join('')
    );
  }
  function route() {
    const [page, detail] = location.hash.slice(1).split('/');
    const previous = current;
    const recommendation = readProgress().next;
    const next =
      page === 'reports' || nodes.includes(page)
        ? page
        : nodes.includes(recommendation)
          ? recommendation
          : 'access';
    current = next;
    const options = ['portrait', 'sales', 'finance'];
    const namedReport = next === 'reports' && options.includes(detail);
    const explicitMode = namedReport || detail === 'work' ? 'work' : detail === 'learn' ? 'learn' : null;
    const initialMode = explicitMode || study[next]?.mode || 'learn';
    if (explicitMode && study[next]?.mode !== initialMode) saveStudy(next, { mode: initialMode });
    if (namedReport && state.modules.reports.report !== detail) {
      state.modules.reports.report = detail;
      saveDraft('reports');
    }
    document.title =
      (next === 'reports' ? 'Отчёты' : pages[next].title + ' · Подключение') + ' · Product Layer';
    const fromStepper = $('#stepper').contains(document.activeElement);
    const stepperTop = $('#stepper').getBoundingClientRect().top;
    const root = $('#module-root');
    root.replaceChildren();
    let mounted = false;
    courseView = window.AnalyticsLearning.mount({
      page: next,
      initialMode,
      read: () => study[next] || {},
      write: (patch) => saveStudy(next, patch),
      onMode(mode, interactive) {
        $('#main').dataset.sectionMode = mode;
        if (next === 'reports') {
          const selected = options.includes(state.modules.reports.report)
            ? state.modules.reports.report
            : 'portrait';
          const hash = mode === 'work' ? '#reports/' + selected : '#reports/learn';
          if (location.hash !== hash) history[interactive ? 'pushState' : 'replaceState'](null, '', hash);
        }
        if (mode === 'work' && !mounted) {
          mounted = true;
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
        }
        scheduleChrome();
      }
    });
    drawChrome();
    if (previous) {
      const sameWindow = previous !== 'reports' && next !== 'reports';
      const focus =
        sameWindow && fromStepper
          ? $('#stepper [aria-current="step"]')
          : sameWindow
            ? courseView.mode() === 'learn'
              ? $('#course-root')
              : root
            : $('#main');
      focus?.focus({ preventScroll: true });
      if (!sameWindow || page === 'overview') window.scrollTo(0, 0);
      else if (!fromStepper || stepperTop < 0) $('#stepper').scrollIntoView({ block: 'start' });
    }
  }
  function navigate(target) {
    const [id, detail] = target.split('/');
    if (drafts.includes(id) && detail !== 'learn') saveStudy(id, { mode: 'work' });
    if (location.hash === '#' + target) route();
    else location.hash = target;
  }
  const searchEntries = [
    ['overview', 'Подключение аналитики', 'Прогресс настройки и статусы сервисов'],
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
    const hero = $('#setup-hero');
    const observer = new IntersectionObserver(
      ([entry]) => {
        $('#mini-progress').hidden = entry.isIntersecting;
      },
      { rootMargin: '-68px 0px 0px 0px' }
    );
    observer.observe(hero);
    $('#mini-progress').onclick = () => $('#progress-dialog').showModal();
    $('#progress-details').onclick = () => $('#progress-dialog').showModal();
    $('#search-button').onclick = showFinder;
    document.querySelectorAll('.workspace-dialog').forEach((dialog) => {
      dialog.addEventListener('click', (e) => {
        if (e.target === dialog || e.target.closest('[data-dismiss],a[href]')) dialog.close();
      });
    });
    $('#finder-query').oninput = (e) => search(e.target.value);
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
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === 'k' &&
        !document.querySelector('dialog[open]:not(#finder)')
      ) {
        e.preventDefault();
        showFinder();
      }
    });
    window.addEventListener('hashchange', route);
    window.addEventListener('storage', (event) => {
      const learning = drafts.find((id) => event.key === localKey('study.' + id));
      if (learning && event.newValue) {
        const update = readLocal(event.key);
        if (update && update.revision > (study[learning]?.revision || 0)) {
          study[learning] = update;
          if (current === learning) courseView?.refresh();
        }
        return;
      }
      const id = drafts.find((key) => event.key === localKey(key));
      if (id && id !== current && event.newValue) {
        applyDraft(id, readLocal(event.key));
        scheduleChrome();
      }
    });
  }
  restore().then(() => {
    bind();
    route();
  });
})();
