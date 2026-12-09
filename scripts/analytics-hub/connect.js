(() => {
  'use strict';

  const modules = ['access', 'transfer', 'taxonomy', 'reports'];
  const reportIds = ['portrait', 'sales', 'finance'];
  const originalStore = 'freedom.product-layer.analytics.workspace.1';
  const ownKey = (key) => 'connect.' + key;
  const state = { modules: Object.fromEntries(modules.map((id) => [id, {}])), progress: {}, touched: {} };
  const study = {};
  const versions = new Map();
  const keys = modules.flatMap((id) => [id, 'study.' + id]);
  const courses = {
    access: {
      title: 'Доступы команды',
      description: 'Выберите сервисы, подготовьте параметры VPN и разберите путь заявки до согласования.',
      action: 'Открыть заявку'
    },
    transfer: {
      title: 'Передача данных в DWH',
      description: 'Выберите таблицы для нужного отчёта, опишите поля и проверьте документы для передачи.',
      action: 'Описать таблицы'
    },
    taxonomy: {
      title: 'События Amplitude',
      description:
        'Разберите событие и его свойства, подготовьте таксономию и передайте разметку на проверку.',
      action: 'Открыть редактор'
    },
    reports: {
      title: 'Работа с отчётами',
      description:
        'Определите аудиторию, сравните сегменты и узнайте, от каких данных зависят продажи и финансовая модель.',
      action: 'Открыть отчёты'
    }
  };
  const materials = [
    { key: 'tunnel', path: 'access/vpn', name: 'Настройка и проверка VPN-туннеля' },
    { key: 'appsflyer', path: 'access/people', name: 'Подключение сотрудников к AppsFlyer' },
    { key: 'dwh', path: 'transfer/handoff', name: 'Передача таблиц в хранилище DWH' },
    { key: 'amplitude', path: 'taxonomy/map-screens', name: 'Согласование разметки Amplitude' },
    { key: 'profile', path: 'reports/report-segments', name: 'Выбор аудитории в Freedom Profile' },
    { key: 'esim', path: 'transfer/reports', name: 'Пример продуктового дашборда eSIM' }
  ];
  const symbols = {
    access: '<circle cx="15.5" cy="8" r="4.5"/><path d="m12 11-8 8v2h4v-3h3l4-5"/>',
    transfer:
      '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v12c0 4.5 16 4.5 16 0v-12M4 11c0 4.5 16 4.5 16 0"/>',
    taxonomy:
      '<rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="15" y="15" width="6" height="6" rx="1.5"/><rect x="3" y="15" width="6" height="6" rx="1.5"/><path d="M6 9v6m3-9h4a5 5 0 0 1 5 5v4"/>',
    reports: '<path d="M4 3v17h17M8 15v-4m5 4V6m5 9v-6"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    play: '<rect x="2.5" y="4.5" width="19" height="15" rx="3"/><path d="m10 8.5 5.5 3.5-5.5 3.5z"/>',
    book: '<path d="M12 6c-2-2-6-3-10-1v14c4-2 8-1 10 1 2-2 6-3 10-1V5c-4-2-8-1-10 1zm0 0v14"/>'
  };
  const icon = (id) =>
    '<svg class="hc-icon" aria-hidden="true" viewBox="0 0 24 24">' + (symbols[id] || '') + '</svg>';
  const escape = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]
    );
  const topics = (id) => window.AnalyticsLessons[id].lessons;
  let initialized = false,
    hydration,
    hydrated = false,
    db,
    shellApi,
    currentView,
    refreshFrame = 0;

  function queueRefresh() {
    if (refreshFrame || !shellApi) return;
    refreshFrame = requestAnimationFrame(() => {
      refreshFrame = 0;
      shellApi.refresh();
    });
  }

  function getLocal(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch {
      return null;
    }
  }

  function apply(key, record, owned = false) {
    if (!record || !Number.isFinite(record.revision)) return false;
    const previous = versions.get(key);
    if (
      previous &&
      ((previous.owned && !owned) || (previous.owned === owned && previous.revision >= record.revision))
    )
      return false;
    if (key.startsWith('study.')) {
      study[key.slice(6)] = record;
    } else {
      if (!record.data || typeof record.data !== 'object') return false;
      state.modules[key] = record.data;
      state.progress[key] = Boolean(record.complete);
      state.touched[key] = Boolean(record.touched);
    }
    versions.set(key, { owned, revision: record.revision });
    return true;
  }

  function applyOldWorkspace(record) {
    if (!record?.modules) return;
    modules.forEach((id) => {
      if (!record.modules[id]) return;
      apply(id, {
        data: record.modules[id],
        complete: record.progress?.[id],
        touched: record.touched?.[id],
        revision: Number(record.changed) || 0
      });
    });
  }

  function readDB(key) {
    return new Promise((resolve) => {
      try {
        const request = db.transaction('snapshots').objectStore('snapshots').get(key);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  function hydrate() {
    return new Promise((resolve) => {
      try {
        const req = indexedDB.open(originalStore, 1);
        req.onupgradeneeded = () => {
          if (!req.result.objectStoreNames.contains('snapshots')) req.result.createObjectStore('snapshots');
        };
        req.onblocked = req.onerror = () => resolve();
        req.onsuccess = () => {
          db = req.result;
          db.onversionchange = () => {
            db.close();
            db = null;
          };
          resolve();
        };
      } catch {
        resolve();
      }
    }).then(async () => {
      if (db) {
        applyOldWorkspace(await readDB('workspace'));
        await Promise.all(
          keys.map(async (key) => {
            apply(key, await readDB(key));
            apply(key, await readDB(ownKey(key)), true);
          })
        );
      }
      hydrated = true;
      queueRefresh();
    });
  }

  function ready(api) {
    shellApi = api;
    if (!initialized) {
      initialized = true;
      applyOldWorkspace(getLocal(originalStore));
      for (const key of keys) {
        apply(key, getLocal(originalStore + '.' + key));
        apply(key, api.read(ownKey(key), null), true);
      }
      hydration = hydrate();
      window.addEventListener('storage', () => {
        let updated = false;
        for (const key of keys) {
          // Keep the form's live state reference while the partner is typing in another tab.
          if (currentView?.root.isConnected && currentView.id === key && !currentView.learn) continue;
          if (apply(key, api.read(ownKey(key), null), true)) updated = true;
        }
        if (updated) {
          if (currentView?.root.isConnected && currentView.learn) currentView.course?.refresh();
          queueRefresh();
        }
      });
    }
    return hydration;
  }

  function saveRecord(api, key, data) {
    const revision = Math.max(Date.now(), (versions.get(key)?.revision || 0) + 1);
    const record = { ...data, revision };
    versions.set(key, { owned: true, revision });
    if (key.startsWith('study.')) study[key.slice(6)] = record;
    api.write(ownKey(key), record);
    if (db) {
      try {
        const tx = db.transaction('snapshots', 'readwrite');
        tx.objectStore('snapshots').put(record, ownKey(key));
        tx.onerror = () => {
          if (api.read(ownKey(key), null)?.revision !== revision)
            api.notify('Сохранение ограничено. Скачайте подготовленные документы.');
        };
      } catch {
        /* The shell also keeps a browser snapshot. */
      }
    }
    queueRefresh();
  }

  function saveStudy(api, id, patch) {
    const previous = study[id] || {};
    const otherTab = api.read(ownKey('study.' + id), null) || {};
    const latest = otherTab.revision > (previous.revision || 0) ? otherTab : previous;
    const done = new Set([
      ...(previous.completed || []),
      ...(otherTab.completed || []),
      ...(patch.completed || [])
    ]);
    saveRecord(api, 'study.' + id, {
      ...latest,
      ...patch,
      completed: topics(id)
        .filter((t) => done.has(t.id))
        .map((t) => t.id)
    });
  }

  function saveDraft(api, id, touched = true) {
    if (touched && id !== 'reports') state.touched[id] = true;
    saveRecord(api, id, {
      data: state.modules[id],
      touched: state.touched[id],
      complete: state.progress[id]
    });
  }

  function progress(api) {
    ready(api);
    return window.AnalyticsOnboarding.read(state);
  }

  function syllabus(api) {
    ready(api);
    return modules.map((id) => {
      const lessons = topics(id);
      const completed = new Set(study[id]?.completed || []);
      const done = lessons.filter((t) => completed.has(t.id)).length;
      const selected = lessons.find((t) => t.id === study[id]?.active && !completed.has(t.id));
      const next = selected || lessons.find((t) => !completed.has(t.id));
      return { ...courses[id], id, lessons, done, total: lessons.length, completed, next };
    });
  }

  function practiceRoute(id) {
    const [page, detail] = id.split('/');
    if (page === 'reports') return 'analysis/' + (reportIds.includes(detail) ? detail : 'portrait');
    return 'integration/' + (modules.includes(page) ? page : 'access');
  }

  function summary(section, api) {
    if (section === 'knowledge') {
      const list = syllabus(api);
      const done = list.reduce((sum, c) => sum + c.done, 0);
      const total = list.reduce((sum, c) => sum + c.total, 0);
      const next = list.find((c) => c.done && c.next) || list.find((c) => c.next);
      return {
        done,
        total,
        label: 'Изучено тем',
        note: next?.next.title || 'Все темы изучены',
        next: next ? 'knowledge/' + next.id + '/' + next.next.id : 'integration'
      };
    }
    const data = progress(api);
    const step = data.steps.find((s) => s.id === data.next);
    return {
      done: data.done,
      total: data.total,
      label: 'Выполнено действий',
      note: step?.hint || 'Все действия по подключению выполнены',
      next: practiceRoute(data.next)
    };
  }

  function link(path, text, className = 'hc-link') {
    return `<a class="${className}" href="#${escape(path)}">${escape(text)}${icon('arrow')}</a>`;
  }

  function status(text, value) {
    return `<span class="hc-status" data-status="${escape(value)}"><i></i>${escape(text)}</span>`;
  }

  function header(title, description) {
    return `<header class="hc-header"><h1>${escape(title)}</h1><p>${escape(description)}</p></header>`;
  }

  function meter(done, total, unit) {
    return `<div class="hc-meter"><progress max="${total}" value="${done}" aria-label="${escape(unit)}"></progress><span>${done} из ${total} · ${escape(unit)}</span></div>`;
  }

  function timecode(seconds) {
    const duration = Math.round(seconds);
    return Math.floor(duration / 60) + ':' + String(duration % 60).padStart(2, '0');
  }

  function videoFeature(videos) {
    if (!videos.length) return '';
    const thumbnail = videos[0].poster
      ? `<img src="${escape(videos[0].poster)}" alt="" width="160" height="90">`
      : '';
    return `<a class="hc-video-feature" href="#knowledge/videos">
      <span class="hc-video-preview">${thumbnail}<span>${icon('play')}</span></span>
      <span class="hc-video-feature-copy"><strong>Видеопримеры Freedom Profile</strong>
        <span>${videos.map((video) => escape(video.title)).join(' · ')}</span>
      </span>${icon('arrow')}</a>`;
  }

  function videoLibrary(root, selectedId, api) {
    const videos = window.AnalyticsAssets.profileVideos || [];
    root.innerHTML = `<div class="hc-view hc-videos">
      ${header('Видеопримеры Freedom Profile', 'Записи экрана из презентации Freedom Profile с пояснениями в кадре.')}
      <div class="hc-video-grid">
        <figure class="hc-video-stage">
          <video controls playsinline preload="metadata" aria-labelledby="hc-clip-title"></video>
          <figcaption><h2 id="hc-clip-title"></h2><p class="hc-clip-description"></p>
          <a class="hc-link hc-video-practice" href="#analysis/segments/example">Повторить пример в конструкторе${icon('arrow')}</a></figcaption>
        </figure>
        <nav class="hc-playlist" aria-label="Видеопримеры">
          ${videos
            .map(
              (
                clip
              ) => `<a href="#knowledge/videos/${encodeURIComponent(clip.id)}" data-clip="${escape(clip.id)}">
            <span class="hc-playlist-icon">${icon('play')}</span><span>${escape(clip.title)}</span>
            <small aria-label="Длительность ${Math.round(clip.duration)} секунд">${timecode(clip.duration)}</small></a>`
            )
            .join('')}
        </nav>
      </div></div>`;
    const player = root.querySelector('video');
    if (!videos.length) {
      root.querySelector('.hc-video-grid').textContent = 'Видеозаписи недоступны в этой сборке.';
      return;
    }
    const links = [...root.querySelectorAll('[data-clip]')];
    function select(clip) {
      player.pause();
      if (clip.poster) player.poster = clip.poster;
      else player.removeAttribute('poster');
      player.src = clip.src;
      root.querySelector('#hc-clip-title').textContent = clip.title;
      root.querySelector('.hc-clip-description').textContent = clip.description;
      root.querySelector('.hc-video-practice').hidden = clip.id !== 'audience';
      links.forEach((link) => {
        if (link.dataset.clip === clip.id) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    }
    select(videos.find((clip) => clip.id === selectedId) || videos[0]);
    root.querySelector('.hc-playlist').addEventListener('click', (event) => {
      const link = event.target.closest('[data-clip]');
      if (!link || event.button !== 0 || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey)
        return;
      event.preventDefault();
      if (!link.hasAttribute('aria-current')) {
        select(videos.find((clip) => clip.id === link.dataset.clip));
        api.replaceRoute(link.hash.slice(1));
      }
      player.focus({ preventScroll: true });
      player.scrollIntoView({ block: 'nearest' });
    });
    // Release the active media decoder when the shell replaces this route.
    window.addEventListener(
      'hashchange',
      () => {
        player.pause();
        player.removeAttribute('src');
        player.load();
      },
      { once: true }
    );
  }

  function learnOverview(root, api, openLibrary) {
    const list = syllabus(api),
      s = summary('knowledge', api);
    root.innerHTML = `<div class="hc-view hc-knowledge">
      ${header('База знаний', 'Разберите подключение и работу с отчётами. В каждой теме есть объяснения и примеры из материалов команды.')}
      ${videoFeature(window.AnalyticsAssets.profileVideos || [])}
      <div class="hc-overview-head"><h2>Обучение</h2>${meter(s.done, s.total, 'изучено тем')}</div>
      <div class="hc-courses">${list
        .map((c) => {
          const go = 'knowledge/' + c.id + (c.next ? '/' + c.next.id : '');
          const verb = c.done === c.total ? 'Повторить' : c.done ? 'Продолжить' : 'Начать';
          return `<article class="hc-card">
          <div class="hc-card-label"><span class="hc-symbol">${icon(c.id)}</span><span class="hc-count">${c.done} / ${c.total} тем</span></div>
          <h3><a href="#${go}">${escape(c.title)}</a></h3><p>${escape(c.description)}</p>
          <div class="hc-card-action">${link(go, verb)}</div>
          <details class="hc-topics"><summary>Все темы курса</summary><ol>${c.lessons.map((t) => `<li><a href="#knowledge/${c.id}/${t.id}">${escape(t.title)}${c.completed.has(t.id) ? '<span class="hc-read" aria-label="Изучено">✓</span>' : ''}</a></li>`).join('')}</ol></details>
        </article>`;
        })
        .join('')}</div>
      <details class="hc-library"${openLibrary ? ' open' : ''}>
        <summary><span class="hc-symbol">${icon('book')}</span><h2>Материалы и инструкции</h2>${icon('chevron')}</summary>
        <ul>${materials.map((m) => `<li>${link('knowledge/' + m.path + '/material/' + m.key, m.name)}</li>`).join('')}</ul>
      </details></div>`;
    if (openLibrary)
      requestAnimationFrame(() => root.querySelector('.hc-library')?.scrollIntoView({ block: 'nearest' }));
  }

  function integrationOverview(root, api) {
    const model = progress(api);
    root.innerHTML = `<div class="hc-view hc-integration">
      ${header('Интеграция в аналитику', 'Запросите доступы, подготовьте данные для хранилища и согласуйте разметку событий приложения.')}
      <div class="hc-overview-head"><h2>Этапы подключения</h2>${meter(model.done, model.total, 'выполнено действий')}</div>
      <div class="hc-stages">${model.steps
        .map(
          (s) => `<article class="hc-stage">
        <span class="hc-symbol">${icon(s.id)}</span><div class="hc-stage-body">
        <div class="hc-stage-title"><h3><a href="#integration/${s.id}">${escape(s.title)}</a></h3>${status(s.label, s.status)}</div>
        <p>${escape(s.hint)}</p><details class="hc-checklist"><summary>Действия этапа · ${s.done} из ${s.total}</summary><ul>${s.milestones.map((m) => `<li data-done="${m.done}"><i aria-hidden="true">${m.done ? icon('check') : ''}</i>${escape(m.label)}${m.done ? '<span class="sr-only"> · выполнено</span>' : ''}</li>`).join('')}</ul></details>
        </div>${link('integration/' + s.id, s.cta, 'hc-stage-link')}</article>`
        )
        .join('')}</div>
      <h2 class="hc-services-title">Статус сервисов</h2><div class="hc-services">${model.services.map((s) => `<div><strong>${escape(s.name)}</strong>${status(s.label, s.status)}</div>`).join('')}</div>
    </div>`;
  }

  function navigate(api, target) {
    api.go(practiceRoute(target));
  }

  function legacy(root, id, subroute, api) {
    ready(api);
    if (!modules.includes(id)) return;
    const node = document.createElement('div');
    node.className = 'hc-legacy';
    root.replaceChildren(node);
    currentView = { root: node, id };
    const mount = () => {
      if (!root.contains(node) || !node.isConnected) return;
      // Preserve saved filters and report tables even on a direct link before IndexedDB finishes opening.
      apply(id, api.read(ownKey(id), null), true);
      if (id === 'reports' && reportIds.includes(subroute) && state.modules.reports.report !== subroute) {
        state.modules.reports.report = subroute;
        saveDraft(api, id, false);
      }
      const context = {
        root: node,
        state: state.modules[id],
        appState: state,
        save: () => saveDraft(api, id),
        notify: (text) => api.notify(text),
        navigate: (target) => navigate(api, target),
        complete(value) {
          state.progress[id] = Boolean(value);
          saveDraft(api, id);
        },
        requestTables(report) {
          apply('transfer', api.read(ownKey('transfer'), null), true);
          state.modules.transfer.requestedReport = report;
          saveDraft(api, 'transfer', false);
          api.go('integration/transfer');
        }
      };
      window.AnalyticsModules[id].render(context);
    };
    if (hydrated) mount();
    else hydration.then(mount);
  }

  function renderCourse(root, id, topicId, api, material) {
    const course = courses[id];
    if (
      topicId &&
      topics(id).some((t) => t.id === topicId) &&
      (study[id]?.active !== topicId || study[id]?.collapsed)
    ) {
      saveStudy(api, id, { active: topicId, collapsed: false });
    }
    const practice = practiceRoute(id);
    root.innerHTML = `<div class="hc-view hc-knowledge hc-course"><nav class="hc-utility" aria-label="Курс">
        <a href="#knowledge">Все курсы</a>${link(practice, course.action)}</nav>
      <h1 class="hc-course-title">${escape(course.title)}</h1>
      <div id="study-toolbar"></div><div id="course-root" tabindex="-1"></div><div id="module-root" tabindex="-1" hidden></div>
    </div>`;
    const section = root.firstElementChild;
    const instance = window.AnalyticsLearning.mount({
      page: id,
      initialMode: 'learn',
      read: () => study[id] || {},
      write(patch) {
        saveStudy(api, id, patch);
        if (!patch.active) return;
        const path = 'knowledge/' + id + (patch.collapsed ? '' : '/' + patch.active);
        if (api.replaceRoute) api.replaceRoute(path);
        else history.replaceState(history.state, '', '#' + path);
      },
      onMode(mode, interactive) {
        if (interactive && mode === 'work') api.go(practice);
      }
    });
    currentView = { root: section, id, course: instance, learn: true };
    if (material && materials.some((m) => m.key === material && m.path === id + '/' + topicId)) {
      const trigger = section.querySelector('[data-view-figure="' + material + '"]');
      if (!trigger) return;
      trigger.closest('details').open = true;
      trigger.click();
      const dialog = document.getElementById('lesson-viewer');
      const originalHash = location.hash;
      dialog.addEventListener(
        'close',
        () => {
          if (!section.isConnected || location.hash !== originalHash) return;
          const path = 'knowledge/' + id + '/' + topicId;
          if (api.replaceRoute) api.replaceRoute(path);
          else history.replaceState(history.state, '', '#' + path);
          trigger.focus({ preventScroll: true });
        },
        { once: true }
      );
      const onRoute = () => {
        if (dialog.open) dialog.close();
        window.removeEventListener('hashchange', onRoute);
      };
      window.addEventListener('hashchange', onRoute);
      dialog.addEventListener('close', () => window.removeEventListener('hashchange', onRoute), {
        once: true
      });
    }
  }

  function renderForm(root, id, api) {
    root.innerHTML = `<div class="hc-view hc-integration hc-form">
      <nav class="hc-utility" aria-label="Интеграция"><a href="#integration">Все подключения</a>${link('knowledge/' + id, 'Уроки по теме')}</nav>
      <h1 class="hc-form-title">${escape(courses[id].title)}</h1>
      <div data-hc-form></div></div>`;
    legacy(root.querySelector('[data-hc-form]'), id, '', api);
  }

  function render(root, section, slug, api) {
    ready(api);
    const node = document.createElement('div');
    root.replaceChildren(node);
    const paint = () => {
      if (!root.contains(node) || !node.isConnected) return;
      currentView = null;
      const [id, topic, kind, material] = (slug || '').split('/');
      if (section === 'knowledge') {
        if (id === 'videos') videoLibrary(node, topic, api);
        else if (modules.includes(id))
          renderCourse(node, id, topic, api, kind === 'material' ? material : '');
        else learnOverview(node, api, id === 'materials');
      } else if (modules.includes(id) && id !== 'reports') {
        renderForm(node, id, api);
      } else integrationOverview(node, api);
    };
    if (hydrated) paint();
    else hydration.then(paint);
  }

  window.HubConnect = { render, summary, legacy, progress, ready, courses: syllabus };
})();
