(() => {
  'use strict';
  const figures = {
    tunnel: 'Настройка и проверка VPN-туннеля',
    appsflyer: 'Подключение сотрудников к AppsFlyer',
    dwh: 'Передача таблиц в хранилище банка',
    amplitude: 'Согласование разметки Amplitude',
    profile: 'Выбор аудитории в Freedom Profile'
  };
  const checks = {
    access: {
      question: 'Банк согласовал анкету VPN. Когда можно передавать данные?',
      options: ['Сразу после получения второй подписи', 'После настройки и совместной проверки туннеля'],
      correct: 1,
      why: 'Подписи подтверждают параметры заявки. После согласования сетевые инженеры обеих сторон настраивают соединение и проверяют его.'
    },
    transfer: {
      question: 'Пользователи и заказы уже переданы. Чего не хватает для финансовой модели?',
      options: ['Таблицы затрат и подтверждения её переноса', 'Ещё одной копии таблицы пользователей'],
      correct: 0,
      why: 'Продажи показывают выручку. Для расчёта маржи и окупаемости нужны затраты. Отчёт становится доступен после подтверждения переноса.'
    },
    taxonomy: {
      question: 'В строке сервисов появилась «Аптека». Что позволит сравнить её с «Продуктами»?',
      options: [
        'Создать отдельную метку на каждый сервис',
        'Оставить общее событие и передать выбранный сервис в параметре'
      ],
      correct: 1,
      why: 'В примере на главной событие miniapp_button_clicked общее. Значение miniapp_name показывает, какой сервис выбрал пользователь.'
    },
    reports: {
      question: 'После выбора фильтров в группе осталось 37 клиентов. Как посмотреть результаты?',
      options: ['Расширить выборку, например снять фильтр города', 'Скачать CSV с данными этих 37 клиентов'],
      correct: 0,
      why: 'В кабинете видны агрегаты для групп от 50 человек. При меньшей группе скрыты и графики, и выгрузка.'
    }
  };
  const $ = (selector) => document.querySelector(selector);
  const glyph = {
    book: '<path d="M12 6c-2-2-6-2.8-10-1.4v14c4-1.4 8-.6 10 1.4 2-2 6-2.8 10-1.4v-14C18 3.2 14 4 12 6Zm0 0v14"/>',
    pen: '<path d="m15 5 4 4M4 20l4-1 12-12a2.8 2.8 0 0 0-4-4L4.8 15Z"/>',
    check: '<path d="m4.5 12 4.5 4.5L19.5 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    next: '<path d="M4 12h15m-6-6 6 6-6 6"/>'
  };
  const icon = (name) => '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24">' + glyph[name] + '</svg>';
  const esc = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    );

  function figureList(keys = []) {
    return keys
      .map(
        (key) => `
      <details class="lesson-source">
        <summary>${figures[key]} · посмотреть пример</summary>
        <figure><button type="button" data-view-figure="${key}" aria-label="Увеличить изображение: ${figures[key]}">
          <img loading="lazy" src="${window.AnalyticsAssets['lesson-' + key]}" alt="${figures[key]}"><span>Увеличить</span>
        </button></figure>
      </details>`
      )
      .join('');
  }
  function exercise(page) {
    const check = checks[page];
    const choices = check.options
      .map((option, index) => `<button type="button" class="btn" data-answer="${index}">${option}</button>`)
      .join('');
    return `<details class="lesson-exercise"><summary>Проверить себя</summary><p>${check.question}</p>
      <div class="lesson-choices">${choices}</div><p class="lesson-answer" aria-live="polite"></p></details>`;
  }
  function dashboardExample() {
    return `<details><summary>Пример готового продуктового дашборда</summary>
      <p>Посмотрите, как команда eSIM отслеживает продажи и сравнивает тарифы.</p>
      <button type="button" class="btn" data-view-figure="esim">Открыть пример eSIM</button></details>`;
  }
  function openExample(key) {
    const dialog = $('#lesson-viewer');
    const target = $('#lesson-view-content');
    target.replaceChildren();
    if (key === 'esim') {
      $('#lesson-view-title').textContent = 'Дашборд eSIM · пример из справки';
      const frame = document.createElement('iframe');
      frame.setAttribute('sandbox', 'allow-scripts');
      frame.title = 'Пример продуктового дашборда eSIM';
      frame.srcdoc = new TextDecoder().decode(
        Uint8Array.from(atob(window.AnalyticsAssets['lesson-esim']), (c) => c.charCodeAt(0))
      );
      target.append(frame);
    } else if (figures[key]) {
      $('#lesson-view-title').textContent = figures[key];
      const image = new Image();
      image.alt = figures[key];
      image.src = window.AnalyticsAssets['lesson-' + key];
      target.append(image);
    } else return;
    dialog.showModal();
    dialog.addEventListener('close', () => target.replaceChildren(), { once: true });
  }

  function mount({ page, read, write, initialMode, onMode }) {
    const course = window.AnalyticsLessons[page],
      topics = course.lessons;
    const toolbar = $('#study-toolbar'),
      root = $('#course-root');
    const form = $('#module-root');
    let mode = initialMode;
    function snapshot() {
      const record = read();
      const completed = topics.filter((t) => record.completed?.includes(t.id)).map((t) => t.id);
      const active =
        topics.find((t) => t.id === record.active) ||
        topics.find((t) => !completed.includes(t.id)) ||
        topics[0];
      return { completed, active, collapsed: record.collapsed === true };
    }
    function showBar(s) {
      toolbar.innerHTML = `<div class="study-modes" role="group" aria-label="Режим раздела">
        <button type="button" data-learning-mode="learn" aria-pressed="${mode === 'learn'}">${icon('book')}Обучение</button>
        <button type="button" data-learning-mode="work" aria-pressed="${mode === 'work'}">${icon('pen')}Практика</button></div>
        <span data-learning-count>Изучено ${s.completed.length} из ${topics.length} тем</span>`;
    }
    function topicPanel(topic, index, s, done) {
      const more = topics.some((t) => t.id !== topic.id && !s.completed.includes(t.id));
      const next = more
        ? done
          ? 'К следующей теме'
          : 'Изучено, дальше'
        : done
          ? 'Перейти к практике'
          : 'Завершить обучение и перейти к практике';
      const practice = more
        ? `<button type="button" class="btn subtle" data-practice-link>${esc(topic.action || course.practiceLabel)}</button>`
        : '';
      return `<div class="lesson-prose">
        ${topic.body}${figureList(topic.figures)}
        ${page === 'transfer' && topic.id === 'reports' ? dashboardExample() : ''}
        ${index === topics.length - 1 ? exercise(page) : ''}</div>
        <div class="lesson-controls"><button class="btn primary" type="button" data-learning-next>${next} ${icon('next')}</button>${practice}</div>`;
    }
    function topicRow(topic, index, s) {
      const opened = !s.collapsed && topic.id === s.active.id;
      const done = s.completed.includes(topic.id);
      const panel = 'lesson-panel-' + page + '-' + topic.id;
      const trigger = 'lesson-trigger-' + page + '-' + topic.id;
      const number = done ? icon('check') : String(index + 1).padStart(2, '0');
      return `<section class="lesson-item" data-open="${opened}" data-read="${done}">
        <h3><button id="${trigger}" class="lesson-heading" type="button" data-lesson-id="${topic.id}" aria-expanded="${opened}" aria-controls="${panel}">
          <span class="lesson-number" aria-hidden="true">${number}</span>
          <span>${esc(topic.title)}${done ? '<span class="sr-only"> · Изучено</span>' : ''}</span>${icon('down')}
        </button></h3>
        <div id="${panel}" role="region" aria-labelledby="${trigger}" class="lesson-body"${opened ? '' : ' hidden'}>
          ${opened ? topicPanel(topic, index, s, done) : ''}
        </div></section>`;
    }
    function paint(focusId, scroll = false) {
      const s = snapshot();
      showBar(s);
      root.hidden = mode !== 'learn';
      form.hidden = mode !== 'work';
      if (mode !== 'learn') return;
      const heading = page === 'reports' ? 'h1' : 'h2';
      root.innerHTML = `<section class="lesson-course" aria-labelledby="course-title"><div class="lesson-course-head">
        <${heading} id="course-title">${esc(course.title)}</${heading}></div>
        <div class="lesson-outline">${topics.map((topic, index) => topicRow(topic, index, s)).join('')}</div></section>`;
      if (focusId) {
        const head = document.getElementById('lesson-trigger-' + page + '-' + focusId);
        head.focus({ preventScroll: true });
        const bounds = head.getBoundingClientRect();
        if (
          scroll ||
          bounds.top < parseFloat(getComputedStyle(head).scrollMarginTop) ||
          bounds.bottom > innerHeight
        ) {
          head.scrollIntoView({ block: 'start' });
        }
      }
    }
    function setMode(next, focus = true) {
      if (next !== mode) {
        mode = next;
        write({ mode });
        paint();
        onMode(mode, true);
      }
      if (focus) {
        const target =
          next === 'learn'
            ? root.querySelector('[aria-expanded="true"]') || root.querySelector('[data-lesson-id]')
            : form;
        target?.focus({ preventScroll: true });
        toolbar.scrollIntoView({ block: 'nearest' });
      }
    }
    toolbar.onclick = (e) => {
      const button = e.target.closest('[data-learning-mode]');
      if (button) setMode(button.dataset.learningMode);
    };
    root.onclick = (e) => {
      const button = e.target.closest('button');
      if (!button) return;
      const s = snapshot();
      if (button.hasAttribute('data-lesson-id')) {
        const id = button.dataset.lessonId;
        write({ active: id, collapsed: id === s.active.id && !s.collapsed });
        paint(id);
      } else if (button.hasAttribute('data-learning-next')) {
        const completed = [...new Set([...s.completed, s.active.id])];
        const idx = topics.indexOf(s.active);
        const ordered = [...topics.slice(idx + 1), ...topics.slice(0, idx)];
        const next = ordered.find((t) => !completed.includes(t.id));
        write({ completed, active: next?.id || s.active.id, collapsed: false });
        if (next) paint(next.id, true);
        else setMode('work');
      } else if (button.hasAttribute('data-practice-link')) {
        setMode('work');
      } else if (button.hasAttribute('data-view-figure')) {
        openExample(button.dataset.viewFigure);
      } else if (button.hasAttribute('data-answer')) {
        const check = checks[page],
          valid = Number(button.dataset.answer) === check.correct;
        const block = button.closest('.lesson-exercise');
        block.querySelectorAll('[data-answer]').forEach((b) => b.removeAttribute('data-result'));
        button.setAttribute('data-result', valid ? 'right' : 'retry');
        block.querySelector('.lesson-answer').textContent =
          (valid ? 'Верно. ' : 'Попробуйте ещё раз. ') + check.why;
      }
    };
    paint();
    onMode(mode, false);
    return {
      refresh: () => {
        if (mode === 'learn') paint();
        else showBar(snapshot());
      },
      mode: () => mode
    };
  }
  window.AnalyticsLearning = { mount };
})();
