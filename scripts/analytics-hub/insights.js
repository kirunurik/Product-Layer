(() => {
  'use strict';

  const format = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });
  const percent = (part, whole) => format.format((100 * part) / whole) + '%';
  const escape = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (c) =>
        ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;'
        })[c]
    );
  const read = (api, key, fallback) => api.read('insights.' + key, fallback) ?? fallback;
  const write = (api, key, value) => api.write('insights.' + key, value);
  const uid = () =>
    globalThis.crypto?.randomUUID?.() || String(Date.now()) + '-' + Math.random().toString(16).slice(2);
  const dateLabel = (value) => new Date(value).toLocaleDateString('ru-RU');

  // Historical report figures. Each series retains its original source and reporting period.
  const partnerPeriods = ['10.03–08.04', '09.04–08.05', '09.05–07.06', '08.06–07.07'];
  const partnerSource = 'Freedom Bank · CVM за I полугодие 2026, с. 11. Срезы за 2026 год, включая 1–7 июля.';
  const series = {
    registrations: {
      title: 'Регистрации SuperApp',
      unit: 'аккаунтов',
      periods: ['Янв', 'Апр', 'Июл', 'Окт', 'Ноя'],
      values: [4708814, 5391721, 5682308, 6343421, 6797185],
      source: '«О Банке», с. 20 · выбранные точки графика за 2026 год.'
    },
    active: {
      title: 'Активные пользователи Arbuz',
      unit: 'человек',
      periods: partnerPeriods,
      values: [158683, 237165, 212820, 256585],
      source: partnerSource
    },
    buyers: {
      title: 'Покупатели Arbuz',
      unit: 'человек',
      periods: partnerPeriods,
      values: [57682, 73070, 72369, 81941],
      source: partnerSource
    },
    first: {
      title: 'Новые покупатели Arbuz',
      unit: 'человек',
      periods: partnerPeriods,
      values: [9956, 21745, 18859, 21523],
      source: partnerSource
    }
  };
  const titles = {
    superapp: 'Отчёт по SuperApp',
    partner: 'Отчёт по Arbuz',
    portrait: 'Портрет клиента',
    sales: 'Продажи',
    finance: 'Финансовая модель',
    segments: 'Конструктор сегментов',
    dashboard: 'Мой дашборд',
    requests: 'Заявки на данные',
    cases: 'Кейсы партнёров'
  };
  const descriptions = {
    superapp: 'Как менялась база регистраций приложения в 2026 году.',
    partner: 'Активность и покупки в четырёх сопоставимых периодах 2026 года.',
    segments:
      'Подберите аудиторию в демонстрационной базе Arbuz. Размер выборки пересчитывается при смене условий.',
    dashboard: 'Соберите показатели в одном представлении и сохраните выбранный состав.',
    requests: 'Опишите задачу и подготовьте файл для передачи аналитикам. Заявки хранятся в этом браузере.',
    cases: 'Результаты реальных запусков и способы проверить похожую гипотезу у себя.'
  };
  const ages = ['18–24', '25–34', '35–44', '45–54', '55+'];
  const cities = [
    'Алматы',
    'Астана',
    'Шымкент',
    'Караганда',
    'Актобе',
    'Атырау',
    'Усть-Каменогорск',
    'Другие города'
  ];
  const criteria = {
    group: [
      'Все клиенты',
      'Молодые семьи',
      'Автовладельцы',
      'Премиальные клиенты',
      'Школьные семьи',
      'Владельцы недвижимости',
      'Спящие'
    ],
    gender: ['Женщины', 'Мужчины'],
    age: ages,
    city: cities,
    activity: ['Заходили за 30 дней', 'Не заходили более 30 дней']
  };
  const fieldTitles = {
    group: 'Признак клиента',
    gender: 'Пол',
    age: 'Возраст',
    city: 'Город',
    activity: 'Активность SuperApp'
  };
  const blankSegment = { name: '', group: '0', gender: '', age: '', city: '', activity: '' };
  function getDemoAudience(selection, withIds = false) {
    const group = Number(selection.group) ? criteria.group[Number(selection.group)] : '';
    return window.AnalyticsModules.reports.selectDemoSegment(
      {
        gender: selection.gender === '' ? '' : ['F', 'M'][Number(selection.gender)],
        age: selection.age,
        city: selection.city,
        activity: selection.activity === '' ? '' : ['mau', 'non'][Number(selection.activity)]
      },
      group,
      withIds
    );
  }
  const segmentSize = (selection) => getDemoAudience(selection).size;
  function describeSegment(data) {
    const parts = Object.keys(criteria).filter(
      (k) => data[k] !== '' && data[k] !== undefined && !(k === 'group' && data[k] === '0')
    );
    return parts.length
      ? parts.map((key) => criteria[key][Number(data[key])]).join(' · ')
      : 'Все сопоставленные клиенты';
  }
  const caseList = [
    {
      key: 'arbuz',
      partner: 'Arbuz',
      title: 'Вернуть покупателя к корзине',
      result: '33,6 тыс.',
      metric: 'покупок после триггера',
      period: '9 апреля — 7 июля 2026',
      text: 'Команда разделила коммуникации для новых и действующих клиентов. Для незавершённой корзины использовала поведенческий триггер. CR этой механики составил 68,09%.',
      method:
        'Для своего пилота сравните оплату после напоминания с оплатой без него. В отчёте число покупок после сообщения отражает атрибуцию, а величина дополнительного эффекта отдельно не указана.',
      source: 'CVM за I полугодие 2026, с. 11–12.',
      next: 'requests',
      cta: 'Подготовить запрос по корзинам'
    },
    {
      key: 'ticketon',
      partner: 'Ticketon',
      title: 'Проверить напоминание о брони',
      result: '+1,47 п. п.',
      metric: 'разница конверсий теста и контроля',
      period: '24 июня — 6 июля 2026',
      text: 'Через 10 минут после незавершённого бронирования отправляли напоминание. В тесте купили 1 287 из 5 543 клиентов (23,22%), в контроле — 1 177 из 5 412 (21,75%).',
      method:
        'Для проверки потребуются время бронирования, признак теста или контроля и итог оплаты. Сопоставьте группы за одинаковый период.',
      source: 'CVM за I полугодие 2026, с. 13.',
      next: 'requests',
      cta: 'Запросить сравнение групп'
    },
    {
      key: 'friends',
      partner: 'Arbuz / Friends',
      title: 'Изучить повторные покупки',
      result: '5,48',
      metric: 'заказа на покупателя с Friends',
      period: 'Январь — сентябрь 2026',
      text: 'У покупателей без подписки было 2,11 заказа в месяц. В следующем месяце вернулись 85,7% покупателей с Friends и 52,5% без подписки.',
      method:
        'Это наблюдение по группам. Чтобы оценить влияние подписки, сформируйте сопоставимые когорты и учтите частоту заказов до подключения.',
      source: 'Презентация Arbuz Friends · сравнение групп, с. 2.',
      next: 'requests',
      cta: 'Запросить когорты покупателей'
    }
  ];
  function summary(api) {
    const checkpoints = [
      [read(api, 'reportsRead', false), 'partner', 'Открыть отчёт по Arbuz'],
      [read(api, 'segments', []).length > 0, 'segments', 'Собрать первый сегмент'],
      [Boolean(read(api, 'dashboard', null)), 'dashboard', 'Сохранить свой дашборд']
    ];
    const done = checkpoints.filter((row) => row[0]).length;
    const remaining = checkpoints.find((row) => !row[0]);
    return {
      done,
      total: 3,
      label: done === 3 ? 'Настроено' : done ? 'В работе' : 'Можно начать',
      note: remaining ? remaining[2] : 'Отчёт, сегмент и дашборд готовы',
      next: 'analysis/' + (remaining?.[1] || 'dashboard')
    };
  }
  function download(name, text, type) {
    const url = URL.createObjectURL(new Blob(['\ufeff', text], { type }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  function csv(name, rows) {
    const escapeCell = (value) => {
      const input = String(value ?? '');
      return '"' + (/^[\s]*[=+@-]/.test(input) ? "'" : '') + input.replace(/"/g, '""') + '"';
    };
    download(
      name + '.csv',
      rows.map((row) => row.map(escapeCell).join(';')).join('\r\n'),
      'text/csv;charset=utf-8'
    );
  }
  function control(name, title, values, current, all) {
    return `<label class="hi-field"><span>${title}</span><select name="${name}">${all ? '<option value="">Все</option>' : ''}${values.map((label, i) => `<option value="${i}"${String(i) === String(current) ? ' selected' : ''}>${label}</option>`).join('')}</select></label>`;
  }
  function heading(title, description) {
    return `<header class="hi-head"><h1>${title}</h1>${description ? `<p>${description}</p>` : ''}</header>`;
  }
  function action(name, text, secondary = false) {
    return `<button type="button" class="hi-btn${secondary ? ' hi-secondary' : ''}" data-hi="${name}">${text}</button>`;
  }
  function note(text) {
    return `<p class="hi-note">${text}</p>`;
  }
  function table(headers, rows) {
    return `<div class="hi-table-box"><table><thead><tr>${headers.map((l) => `<th scope="col">${escape(l)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((v, i) => (i ? `<td>${escape(v)}</td>` : `<th scope="row">${escape(v)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  const lineIcons = {
    portrait: '<circle cx="9" cy="8" r="3"/><path d="M3 19a6 6 0 0 1 12 0m2-10h4m-4 4h4m-4 4h2"/>',
    segments: '<circle cx="8.5" cy="12" r="6"/><circle cx="15.5" cy="12" r="6"/>',
    dashboard: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M10 10v10"/>',
    requests: '<path d="M5 3h10l4 4v14H5zM14 3v5h5M8 12h8m-8 4h5"/>',
    cases:
      '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M3 12c5 3 13 3 18 0m-9 0v3"/>',
    sales: '<path d="M4 19h16M7 15v-3m5 3V8m5 7V5"/>',
    finance: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h3m2 0h3m-8 4h3m2 0h3"/>',
    arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    diagonal: '<path d="m6 18 12-12M8 6h10v10"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>'
  };
  function icon(key) {
    return `<svg class="hi-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${lineIcons[key]}</svg>`;
  }
  function toolCard(slug, title, text) {
    return `<a class="hi-tool" href="#analysis/${slug}"><span class="hi-tool-mark">${icon(slug)}</span><div><strong>${title}</strong><p>${text}</p></div><span class="hi-arr">${icon('diagonal')}</span></a>`;
  }
  function landing(api) {
    const progress = summary(api);
    return `${heading('Анализ и развитие', 'Изучайте аудиторию SuperApp и результаты Arbuz. Сохраняйте нужные сегменты и показатели для следующего анализа.')}
      <div class="hi-reports">
        <a class="hi-feature hi-feature-partner" href="#analysis/partner"><span class="hi-overline">Отчёт партнёра</span><h2>Arbuz</h2><p>Активная аудитория, покупатели и первые покупки по периодам.</p><strong>Открыть отчёт <span>${icon('arrow')}</span></strong></a>
        <a class="hi-feature hi-feature-bank" href="#analysis/superapp"><span class="hi-overline">Отчёт платформы</span><h2>Freedom SuperApp</h2><p>Динамика регистраций и масштаб аудитории приложения.</p><strong>Открыть отчёт <span>${icon('arrow')}</span></strong></a>
      </div>
      <div class="hi-title-row"><h2>Инструменты анализа</h2><small>Освоено ${progress.done} из ${progress.total} действий</small></div>
      <div class="hi-tools">
        ${toolCard('portrait', 'Портрет клиента', 'География, семья, активы и продукты вашей аудитории.')}
        ${toolCard('segments', 'Конструктор сегментов', 'Выберите аудиторию и выгрузите демо-ID для проверки.')}
        ${toolCard('dashboard', 'Мой дашборд', 'Соберите нужные показатели на одном экране.')}
        ${toolCard('requests', 'Заявка на данные', 'Подготовьте вопрос и параметры среза для аналитиков.')}
        ${toolCard('cases', 'Кейсы партнёров', 'Сравните механики реальных запусков и результаты.')}
      </div>`;
  }
  function periodSelector(metric, selected) {
    const s = series[metric];
    return control('period', 'Период', s.periods, selected, false);
  }
  function plot(metric, chosen, tableView) {
    const item = series[metric],
      max = Math.max(...item.values),
      selected = Number(chosen);
    if (tableView)
      return table(
        ['Период 2026', item.title],
        item.periods.map((p, i) => [p, format.format(item.values[i])])
      );
    return `<div class="hi-chart" aria-label="${item.title}: выбрать период">${item.periods
      .map(
        (p, i) =>
          `<button type="button" class="hi-bar" data-point="${i}" aria-pressed="${i === selected}" aria-label="${p}: ${format.format(item.values[i])} ${item.unit}">
        <span class="hi-barplot"><i style="height:${Math.round((100 * item.values[i]) / max)}%"></i></span><span>${p}</span></button>`
      )
      .join('')}</div>`;
  }
  function report(slug, ui) {
    const isBank = slug === 'superapp',
      keys = isBank ? ['registrations'] : ['active', 'buyers', 'first'];
    const key = keys.includes(ui.metric) ? ui.metric : keys[0],
      s = series[key];
    const period =
      ui.period === undefined ? s.periods.length - 1 : Math.min(s.periods.length - 1, +ui.period);
    return `${heading(titles[slug], descriptions[slug])}
      <div class="hi-report-shell"><div class="hi-mainpanel"><div class="hi-topline"><span class="hi-overline">${isBank ? 'Регистрации' : 'Динамика · Arbuz'}</span>${periodSelector(key, period)}</div>
      ${isBank ? '' : `<div class="hi-tabs" aria-label="Показатель">${keys.map((k) => `<button type="button" data-metric="${k}" aria-pressed="${key === k}">${{ active: 'MAU', buyers: 'Покупатели', first: 'Новые покупатели' }[k]}</button>`).join('')}</div>`}
      <p class="hi-current"><strong>${format.format(s.values[period])}</strong> <span>${s.unit}</span></p>
      <p class="hi-measure">${s.title} · ${s.periods[period]} 2026</p>
      ${plot(key, period, ui.table)}
      <div class="hi-action-row">${action('data-view', ui.table ? 'Показать график' : 'Показать таблицу', true)}${action('metric-csv', 'Скачать CSV', true)}</div>${note(s.source)}</div>
      <aside class="hi-aside">${isBank ? `<h2>На 18 ноября 2026</h2><div class="hi-stat">7 005 621</div><p>зарегистрированный пользователь в карточке банка.</p>${note('Ноябрьская точка графика и карточка в источнике различаются. Регистрации не измеряют месячную активность.')}` : `<h2>За три периода</h2><div class="hi-stat">132 445</div><p>уникальных покупателей за 9 апреля — 7 июля.</p>${note('62 127 впервые купили после коммуникации CVM. Итоги с дедупликацией взяты из презентации.')}`}</aside></div>
      ${
        isBank
          ? ''
          : `<div class="hi-title-row"><h2>Подробные отчёты Arbuz</h2></div><div class="hi-tools">
      ${toolCard('portrait', 'Портрет клиента', 'Демовыборка Freedom Profile.')}
      ${toolCard('sales', 'Продажи', 'Доступность отчёта и требуемые таблицы.')}
      ${toolCard('finance', 'Финансовая модель', 'Затраты, комиссия и маржа.')}</div>`
      }`;
  }
  function segmentPage(api) {
    const data = { ...blankSegment, ...read(api, 'segmentDraft', {}) },
      n = segmentSize(data),
      eligible = n >= 50;
    const saved = read(api, 'segments', []);
    return `${heading(titles.segments, descriptions.segments)}<div class="hi-report-shell"><form class="hi-mainpanel" data-form="segment">
      <div class="hi-title-row"><h2>Условия отбора</h2><span class="hi-chip">Демоданные</span></div>
      <div class="hi-fields">${Object.keys(criteria)
        .map((k) => control(k, fieldTitles[k], criteria[k], data[k], k !== 'group'))
        .join('')}</div>
      <label class="hi-field hi-name"><span>Название сегмента</span><input name="name" type="text" maxlength="80" value="${escape(data.name)}" placeholder="Например, семьи в Алматы"></label>
      <div class="hi-action-row"><button class="hi-btn" type="submit"${eligible ? '' : ' disabled'}>Сохранить сегмент</button>${action('segment-reset', 'Сбросить условия', true)}</div>
      ${note('Выгрузка содержит только синтетические ID из демобазы. Сводка содержит условия отбора и число клиентов. Оба файла доступны для выборки от 50 человек.')}</form>
      <aside class="hi-aside" aria-live="polite"><h2>Размер сегмента</h2><div class="hi-stat">${eligible ? format.format(n) : 'Менее 50'}</div>
      <p>${eligible ? `${percent(n, 36940)} от 36 940 сопоставленных профилей` : 'Расширьте условия для просмотра показателей и выгрузки.'}</p><p class="hi-filters">${escape(describeSegment(data))}</p>
      <div class="hi-action-row"><button type="button" class="hi-btn" data-hi="segment-members"${eligible ? '' : ' disabled'}>Выгрузить сегмент</button><button type="button" class="hi-btn hi-secondary" data-hi="segment-csv"${eligible ? '' : ' disabled'}>Сводка CSV</button></div></aside></div>
      ${saved.length ? `<div class="hi-title-row"><h2>Сохранённые сегменты</h2><small>${saved.length}</small></div><div class="hi-list">${saved.map((seg) => `<div class="hi-list-line"><div><strong>${escape(seg.name)}</strong><p>${escape(describeSegment(seg))} · ${format.format(segmentSize(seg))} чел.</p></div><button class="hi-btn hi-secondary" data-load-segment="${escape(seg.id)}" type="button">Открыть</button></div>`).join('')}</div>` : ''}`;
  }
  const defaultDashboard = { name: 'Показатели Arbuz', metrics: ['active', 'buyers'], view: 'chart' };
  function dashboardPage(api) {
    const saved = read(api, 'dashboard', null),
      data = read(api, 'dashDraft', saved || defaultDashboard);
    const chosen = data.metrics.filter((key) => Object.hasOwn(series, key));
    return `${heading(titles.dashboard, descriptions.dashboard)}
      <form class="hi-mainpanel" data-form="dashboard"><div class="hi-title-row"><h2>Настройка дашборда</h2><span class="hi-chip">${saved && JSON.stringify(data) === JSON.stringify(saved) ? 'Сохранён в браузере' : 'Черновик'}</span></div>
      <div class="hi-fields"><label class="hi-field"><span>Название</span><input type="text" name="name" maxlength="80" value="${escape(data.name)}" required></label>
      <label class="hi-field"><span>Представление</span><select name="view"><option value="chart"${data.view === 'chart' ? ' selected' : ''}>Графики</option><option value="table"${data.view === 'table' ? ' selected' : ''}>Таблицы</option></select></label></div>
      <fieldset class="hi-checks"><legend>Показатели</legend>${Object.entries(series)
        .map(
          ([k, m]) =>
            `<label><input type="checkbox" name="metrics" value="${k}"${chosen.includes(k) ? ' checked' : ''}>${m.title}</label>`
        )
        .join('')}</fieldset>
      <div class="hi-action-row"><button class="hi-btn" type="submit"${chosen.length ? '' : ' disabled'}>Сохранить дашборд</button><button type="button" class="hi-btn hi-secondary" data-hi="dash-csv"${chosen.length ? '' : ' disabled'}>Скачать показатели</button></div></form>
      <div class="hi-title-row"><h2>Предпросмотр</h2></div>
      <div class="hi-widgets">${
        chosen
          .map((key) => {
            const s = series[key],
              p = Math.max(
                0,
                Math.min(Number(data.positions?.[key] ?? s.values.length - 1), s.values.length - 1)
              );
            return `<article class="hi-widget" data-widget="${key}"><h3>${s.title}</h3><strong class="hi-widget-value">${format.format(s.values[p])}</strong><p class="hi-measure">${s.periods[p]} 2026 · ${s.unit}</p>
          ${data.view === 'table' ? periodSelector(key, p) : ''}${plot(key, p, data.view === 'table')}${note(s.source)}</article>`;
          })
          .join('') || '<p class="hi-empty">Выберите показатель, чтобы добавить виджет.</p>'
      }</div>`;
  }
  const emptyRequest = { title: '', topic: 'Аудитория', period: '', question: '' };
  function requestPage(api) {
    const data = { ...emptyRequest, ...read(api, 'requestDraft', {}) },
      list = read(api, 'requests', []);
    return `${heading(titles.requests, descriptions.requests)}<div class="hi-report-shell">
      <form class="hi-mainpanel" data-form="request"><h2>Новая заявка</h2><label class="hi-field"><span>Название</span><input required name="title" maxlength="100" value="${escape(data.title)}" placeholder="Например, повторная покупка за 30 дней"></label>
      <div class="hi-fields"><label class="hi-field"><span>Тема</span><select name="topic">${['Аудитория', 'Продажи', 'Расходы и маржа', 'Кампании'].map((t) => `<option${t === data.topic ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <label class="hi-field"><span>Период</span><input required type="text" maxlength="90" name="period" value="${escape(data.period)}" placeholder="Например, апрель — июнь 2026"></label></div>
      <label class="hi-field"><span>Какой вопрос хотите проверить?</span><textarea required name="question" maxlength="2000" rows="4" placeholder="Укажите аудиторию, показатели и нужную разбивку.">${escape(data.question)}</textarea></label>
      <button type="submit" class="hi-btn">Подготовить заявку</button></form>
      <aside class="hi-aside"><h2>Что произойдёт дальше</h2><p>Сохраните описание, скачайте файл и передайте его своей команде аналитики.</p>${note('В прототипе заявка остаётся у вас. Для оформления схемы таблиц в DWH откройте рабочий модуль передачи данных.')}
      <button type="button" class="hi-btn hi-secondary" data-hi="dwh">Передача данных в DWH</button></aside></div>
      ${list.length ? `<div class="hi-title-row"><h2>Подготовленные заявки</h2><small>${list.length}</small></div><div class="hi-list">${list.map((req) => `<details class="hi-request"><summary><span>${escape(req.title)}</span><small>${escape(dateLabel(req.date))} · Подготовлена</small>${icon('chevron')}</summary><div><p>${escape(req.topic)} · ${escape(req.period)}</p><p>${escape(req.question)}</p><button class="hi-btn hi-secondary" type="button" data-download-request="${escape(req.id)}">Скачать заявку</button></div></details>`).join('')}</div>` : ''}`;
  }
  function casePage() {
    return `${heading(titles.cases, descriptions.cases)}<div class="hi-case-list">${caseList.map((c) => `<article class="hi-case"><div class="hi-case-number"><span class="hi-overline">${c.partner}</span><strong>${c.result}</strong><p>${c.metric}</p></div><div><small>${c.period}</small><h2>${c.title}</h2><p>${c.text}</p><details><summary>Как проверить у себя</summary><p>${c.method}</p><button type="button" data-case-req="${c.key}" class="hi-btn hi-secondary">${c.cta}</button></details>${note(c.source)}</div></article>`).join('')}</div>`;
  }
  function render(root, slug, api) {
    slug = String(slug || '').replace(/^\/+|\/+$/g, '');
    if (!Object.hasOwn(titles, slug)) slug = '';
    const legacy = ['portrait', 'sales', 'finance'].includes(slug);
    const ui = read(api, 'reportSettings.' + slug, {});
    function paint(focusName) {
      let body;
      if (!slug) body = landing(api);
      else if (legacy) body = '<div class="hi-legacy"></div>';
      else if (slug === 'partner' || slug === 'superapp') body = report(slug, ui);
      else if (slug === 'segments') body = segmentPage(api);
      else if (slug === 'dashboard') body = dashboardPage(api);
      else if (slug === 'requests') body = requestPage(api);
      else body = casePage();
      root.innerHTML = `<div class="hub-insights">${body}</div>`;
      if (legacy) {
        api.legacy(root.querySelector('.hi-legacy'), 'reports', slug);
        return;
      }
      bind(root.querySelector('.hub-insights'));
      if (focusName) root.querySelector(focusName)?.focus({ preventScroll: true });
    }
    function getReport() {
      const allowed = slug === 'partner' ? ['active', 'buyers', 'first'] : ['registrations'];
      return allowed.includes(ui.metric) ? ui.metric : allowed[0];
    }
    function persistReport() {
      write(api, 'reportSettings.' + slug, ui);
    }
    function formValues(form) {
      return Object.fromEntries(new FormData(form));
    }
    function draftDashboard(form) {
      const values = new FormData(form),
        prev = read(api, 'dashDraft', read(api, 'dashboard', defaultDashboard));
      return {
        ...prev,
        name: values.get('name'),
        view: values.get('view'),
        metrics: values.getAll('metrics')
      };
    }
    function saveDraft(form) {
      const kind = form.dataset.form;
      if (kind === 'segment') write(api, 'segmentDraft', formValues(form));
      if (kind === 'dashboard') write(api, 'dashDraft', draftDashboard(form));
      if (kind === 'request') write(api, 'requestDraft', formValues(form));
    }
    function notify(message) {
      api.refresh();
      api.notify(message);
    }
    function bind(page) {
      page.addEventListener('input', (ev) => {
        const field = ev.target,
          form = field.form;
        if (form && (field.matches('input[type=text]') || field.matches('textarea'))) {
          saveDraft(form);
          if (form.dataset.form === 'dashboard') form.querySelector('.hi-chip').textContent = 'Черновик';
        }
      });
      page.addEventListener('change', (ev) => {
        const field = ev.target,
          form = field.form;
        if (form) {
          saveDraft(form);
          if (!field.matches('select,input[type=checkbox]') || form.dataset.form === 'request') return;
          paint(
            `[data-form="${form.dataset.form}"] [name="${field.name}"]${field.type === 'checkbox' ? `[value="${field.value}"]` : ''}`
          );
          return;
        }
        if (field.name === 'period') {
          const widget = field.closest('[data-widget]');
          if (widget) {
            setWidgetPoint(
              widget.dataset.widget,
              field.value,
              `[data-widget="${widget.dataset.widget}"] select`
            );
            return;
          }
          ui.period = Number(field.value);
          persistReport();
          paint('[name=period]');
        }
      });
      function setWidgetPoint(key, value, focus) {
        const draft = read(api, 'dashDraft', read(api, 'dashboard', defaultDashboard));
        write(api, 'dashDraft', { ...draft, positions: { ...draft.positions, [key]: Number(value) } });
        paint(focus);
      }
      page.addEventListener('submit', (ev) => {
        const form = ev.target;
        ev.preventDefault();
        if (!form.reportValidity()) return;
        const kind = form.dataset.form;
        if (kind === 'segment') {
          const data = formValues(form);
          const size = segmentSize(data);
          if (size < 50) return;
          data.name = data.name.trim() || describeSegment(data);
          const saved = read(api, 'segments', []),
            match = saved.find((seg) => seg.name === data.name);
          const segment = { ...data, id: match?.id || uid() };
          write(api, 'segments', [segment, ...saved.filter((seg) => seg.id !== segment.id)]);
          write(api, 'segmentDraft', data);
          paint();
          notify('Сегмент сохранён');
        }
        if (kind === 'dashboard') {
          const config = draftDashboard(form);
          if (!config.name.trim() || !config.metrics.length) {
            api.notify('Введите название и выберите показатель');
            return;
          }
          config.name = config.name.trim();
          write(api, 'dashDraft', config);
          write(api, 'dashboard', config);
          paint();
          notify('Дашборд сохранён');
        }
        if (kind === 'request') {
          const data = formValues(form);
          if (!data.title.trim() || !data.period.trim() || !data.question.trim()) {
            api.notify('Заполните название, период и вопрос');
            return;
          }
          write(api, 'requests', [
            { ...data, id: uid(), date: new Date().toISOString() },
            ...read(api, 'requests', [])
          ]);
          write(api, 'requestDraft', {});
          paint();
          notify('Заявка подготовлена. Файл доступен в списке ниже.');
          page = root.querySelector('.hub-insights');
          const first = page.querySelector('.hi-request');
          first.open = true;
          first.querySelector('summary').focus();
        }
      });
      page.addEventListener('click', (ev) => {
        const target = ev.target.closest('button');
        if (!target || target.disabled) return;
        const d = target.dataset;
        if (d.metric) {
          ui.metric = d.metric;
          persistReport();
          paint(`[data-metric="${d.metric}"]`);
          return;
        }
        if (d.point !== undefined) {
          const widget = target.closest('[data-widget]');
          if (widget) {
            setWidgetPoint(
              widget.dataset.widget,
              d.point,
              `[data-widget="${widget.dataset.widget}"] [data-point="${d.point}"]`
            );
            return;
          }
          ui.period = Number(d.point);
          persistReport();
          paint(`[data-point="${d.point}"]`);
          return;
        }
        if (d.loadSegment) {
          const stored = read(api, 'segments', []).find((s) => s.id === d.loadSegment);
          if (stored) {
            write(api, 'segmentDraft', stored);
            paint('[name=group]');
            api.notify('Условия сегмента загружены');
          }
          return;
        }
        if (d.downloadRequest) {
          const r = read(api, 'requests', []).find((x) => x.id === d.downloadRequest);
          if (r)
            download(
              'Заявка Arbuz — ' + r.title + '.txt',
              `Заявка на данные · Arbuz\n${r.title}\n\nДата: ${dateLabel(r.date)}\nТема: ${r.topic}\nПериод: ${r.period}\n\n${r.question}\n`,
              'text/plain;charset=utf-8'
            );
          return;
        }
        if (d.caseReq) {
          const c = caseList.find((x) => x.key === d.caseReq);
          if (!c) return;
          const existing = read(api, 'requestDraft', {});
          const example = {
            title: c.title,
            topic: c.key === 'friends' ? 'Продажи' : 'Кампании',
            question: c.method,
            period: ''
          };
          if (existing.title || existing.question || existing.period)
            api.notify('Открыт ваш текущий черновик заявки.');
          else write(api, 'requestDraft', example);
          api.go('analysis/requests');
          return;
        }
        if (d.hi === 'data-view') {
          ui.table = !ui.table;
          persistReport();
          paint('[data-hi=data-view]');
        }
        if (d.hi === 'metric-csv') {
          const s = series[getReport()];
          csv(s.title, [
            ['Период 2026', s.title, 'Единица', 'Источник'],
            ...s.periods.map((p, i) => [p, s.values[i], s.unit, s.source])
          ]);
        }
        if (d.hi === 'dash-csv') {
          const x = read(api, 'dashDraft', read(api, 'dashboard', defaultDashboard));
          csv('Дашборд — ' + x.name, [
            ['Показатель', 'Период 2026', 'Значение', 'Единица', 'Источник'],
            ...x.metrics.flatMap((k) => {
              const s = series[k];
              return s.periods.map((p, i) => [s.title, p, s.values[i], s.unit, s.source]);
            })
          ]);
        }
        if (d.hi === 'segment-reset') {
          write(api, 'segmentDraft', { ...blankSegment });
          paint('[name=group]');
        }
        if (d.hi === 'segment-members') {
          const selection = { ...blankSegment, ...read(api, 'segmentDraft', {}) };
          const { ids } = getDemoAudience(selection, true);
          if (ids.length)
            csv('Аудитория Arbuz — ' + (selection.name || describeSegment(selection)), [
              ['demo_profile_id'],
              ...ids.map((id) => [id])
            ]);
        }
        if (d.hi === 'segment-csv') {
          const x = { ...blankSegment, ...read(api, 'segmentDraft', {}) },
            n = segmentSize(x);
          if (n >= 50)
            csv('Сегмент Arbuz — ' + (x.name || describeSegment(x)), [
              ['Источник', 'Портрет Arbuz · демовыборка'],
              ['Размер базы', 36940],
              ['Сегмент', x.name || describeSegment(x)],
              ...Object.entries(criteria).map(([k, v]) => [
                fieldTitles[k],
                x[k] === '' ? 'Все' : v[Number(x[k])]
              ]),
              ['Клиенты', n],
              ['Доля базы', percent(n, 36940)]
            ]);
        }
        if (d.hi === 'dwh') api.go('integration/transfer');
      });
    }
    if (
      (slug === 'portrait' || slug === 'partner' || slug === 'superapp') &&
      !read(api, 'reportsRead', false)
    ) {
      write(api, 'reportsRead', true);
      api.refresh();
    }
    paint();
  }
  window.HubInsights = {
    render,
    summary,
    getSeries: (key) => (Object.hasOwn(series, key) ? series[key] : null)
  };
})();
