(() => {
  'use strict';

  const esc = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    );
  const number = (value) => value.toLocaleString('ru-RU', { maximumFractionDigits: 1 });
  const uid = () =>
    globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
  const group = (mode = 'all', items = [], exclude = false) => ({ id: uid(), mode, items, exclude });
  const rule = (field, value, op = 'eq', upper = '') => ({
    id: uid(),
    field,
    value: String(value),
    op,
    upper: String(upper)
  });
  const source = () => window.AnalyticsModules.reports;
  const yesNo = [
    ['1', 'Да'],
    ['0', 'Нет']
  ];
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
  const choices = (list) => list.map((label, i) => [String(i), label]);
  const numeric = { eq: 'равно', gte: 'от', lte: 'до', between: 'между' };
  const categorical = { eq: 'равно', ne: 'кроме' };
  const marts = {
    profile: 'Соцдемография',
    family: 'Семья и имущество',
    bank: 'Продукты Freedom',
    app: 'Активность SuperApp',
    ticketon: 'Тикетон',
    arbuz: 'Arbuz'
  };

  // Partner purchase flags are illustrative, deterministic examples. They do not change
  // the original demographic or activity fields in the common Arbuz sample.
  const demoFlag = (i, salt, rate) => {
    let x = Math.imul(i + salt, 0x45d9f3b);
    x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
    return ((x ^ (x >>> 16)) >>> 0) / 4294967296 < rate;
  };
  const fields = {};
  const add = (id, mart, label, get, values, initial = values?.[0]?.[0] || '0') => {
    fields[id] = { mart, label, get, values, initial };
  };
  const flag = (id, mart, label, get) =>
    add(id, mart, label, (r, index) => (get(r, index) ? '1' : '0'), yesNo);
  add('age', 'profile', 'Возраст, лет', (r) => r.age, null, '25');
  add('ageBand', 'profile', 'Возрастная группа', (r) => String(r.a), choices(ages));
  add('gender', 'profile', 'Пол', (r) => r.g, [
    ['F', 'Женщины'],
    ['M', 'Мужчины']
  ]);
  add('city', 'profile', 'Город', (r) => String(r.c), choices(cities));
  add('children', 'family', 'Количество детей', (r) => r.kids);
  flag('young', 'family', 'Есть ребёнок до 6 лет', (r) => r.young);
  flag('school', 'family', 'Есть ребёнок 7–17 лет', (r) => r.school);
  flag('car', 'family', 'Есть автомобиль', (r) => r.car);
  flag('property', 'family', 'Есть недвижимость', (r) => r.re);
  flag('premium', 'bank', 'Премиальная карта', (r) => r.prem);
  flag('debit', 'bank', 'Дебетовая карта', (r) => r.deb);
  flag('credit', 'bank', 'Кредитная карта', (r) => r.cred);
  add('payment', 'bank', 'Сумма платежа, ₸', (r) => r.pay, null, '30000');
  add('activity', 'app', 'Вход за последние 30 дней', (r) => (r.act < 3 ? '1' : '0'), yesNo);
  add('os', 'app', 'Платформа устройства', (r) => (r.ios ? 'iOS' : 'Android'), [
    ['iOS', 'iOS'],
    ['Android', 'Android']
  ]);
  flag('ticketOrder', 'ticketon', 'Покупал билеты за 30 дней', (r, i) =>
    demoFlag(i, 1719, r.act < 3 ? 0.24 : 0.08)
  );
  flag('arbuzOrder', 'arbuz', 'Заказывал продукты за 30 дней', (r, i) =>
    demoFlag(i, 19737, r.act < 3 ? 0.44 : 0.13)
  );

  function normalise(value = {}) {
    if (value.tree && Array.isArray(value.tree.items)) return { ...value, tree: structuredCopy(value.tree) };
    const tree = group();
    const oldGroups = ['', 'young', 'car', 'premium', 'school', 'property', 'activity'];
    const field = oldGroups[Number(value.group) || 0];
    if (field) tree.items.push(rule(field, field === 'activity' ? '0' : '1'));
    for (const [legacy, key, options] of [
      ['gender', 'gender', ['F', 'M']],
      ['age', 'ageBand', ages.map((_, i) => String(i))],
      ['city', 'city', cities.map((_, i) => String(i))],
      ['activity', 'activity', ['1', '0']]
    ]) {
      if (value[legacy] !== '' && value[legacy] != null && options[Number(value[legacy])] != null)
        tree.items.push(rule(key, options[Number(value[legacy])]));
    }
    return { id: value.id || '', name: value.name || '', tree, version: 2, breakdown: '' };
  }
  function structuredCopy(value) {
    return JSON.parse(JSON.stringify(value));
  }
  function preset(key) {
    if (key === 'families')
      return {
        name: 'Семьи в Алматы и Астане',
        tree: group('all', [rule('young', '1'), group('any', [rule('city', '0'), rule('city', '1')])])
      };
    return {
      name: 'Аудитория без покупок у партнёров',
      tree: group('all', [
        rule('age', '25', 'gte'),
        group('any', [rule('ticketOrder', '1'), rule('arbuzOrder', '1')], true)
      ])
    };
  }
  function walk(node, visitor, parent) {
    if (visitor(node, parent)) return node;
    for (const child of node.items || []) {
      const result = walk(child, visitor, node);
      if (result) return result;
    }
  }
  function valueText(n) {
    const f = fields[n.field];
    if (!f) return '';
    if (f.values) return f.values.find(([key]) => key === String(n.value))?.[1] || '';
    const bound = n.op === 'between' ? ' и ' + n.upper : '';
    return n.value + bound;
  }
  function expression(n, inner = false) {
    if (!n.items) {
      const f = fields[n.field];
      return f
        ? marts[f.mart] +
            ' · ' +
            f.label +
            ' ' +
            (f.values ? categorical : numeric)[n.op] +
            ' ' +
            valueText(n)
        : '';
    }
    const parts = n.items.map((c) => expression(c, true)).filter(Boolean);
    if (!parts.length) return inner ? '' : 'Вся сопоставленная аудитория';
    const joined = parts.join(n.mode === 'any' ? ' ИЛИ ' : ' И ');
    return n.exclude ? 'НЕ (' + joined + ')' : inner && parts.length > 1 ? '(' + joined + ')' : joined;
  }
  function validRule(n) {
    const f = fields[n.field];
    if (!f) return false;
    if (f.values)
      return Object.hasOwn(categorical, n.op) && f.values.some(([key]) => key === String(n.value));
    const valid = (v) => v !== '' && v != null && Number.isSafeInteger(Number(v)) && Number(v) >= 0;
    return (
      Object.hasOwn(numeric, n.op) &&
      valid(n.value) &&
      (n.op !== 'between' || (valid(n.upper) && Number(n.upper) >= Number(n.value)))
    );
  }
  function compile(n) {
    if (n.items) {
      const tests = n.items.map(compile).filter(Boolean);
      if (!tests.length) return null;
      return (row, index) => {
        const match =
          n.mode === 'any' ? tests.some((test) => test(row, index)) : tests.every((test) => test(row, index));
        return n.exclude ? !match : match;
      };
    }
    const field = fields[n.field];
    if (field.values) return (row, i) => (field.get(row, i) === String(n.value)) === (n.op === 'eq');
    const min = Number(n.value),
      max = Number(n.upper);
    return (row, i) => {
      const v = field.get(row, i);
      switch (n.op) {
        case 'between':
          return v >= min && v <= max;
        case 'gte':
          return v >= min;
        case 'lte':
          return v <= min;
        default:
          return v === min;
      }
    };
  }
  function options(values, selected) {
    return values
      .map(
        ([v, label]) =>
          '<option value="' +
          esc(v) +
          '"' +
          (String(v) === String(selected) ? ' selected' : '') +
          '>' +
          esc(label) +
          '</option>'
      )
      .join('');
  }
  function button(label, action, id = '', cls = '') {
    return (
      '<button type="button" class="ps-btn ' +
      cls +
      '" data-ps-action="' +
      action +
      '" data-node="' +
      esc(id) +
      '">' +
      label +
      '</button>'
    );
  }
  function download(name, rows) {
    const cell = (value) => {
      let str = String(value);
      if (/^\s*[=+@-]/.test(str)) str = "'" + str;
      return '"' + str.replace(/"/g, '""') + '"';
    };
    const text = '\uFEFF' + rows.map((row) => row.map(cell).join(';')).join('\r\n');
    const href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), {
      href,
      download: name.replace(/[\\/:*?"<>|]/g, ' ').slice(0, 140) + '.csv'
    });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  }

  function render(root, api, example = false) {
    const read = (key, fallback) => api.read('insights.' + key, fallback) ?? fallback;
    const write = (key, value) => api.write('insights.' + key, value);
    const saved = () => read('segments', []);
    const draftKey = example ? 'segmentExampleDraft' : 'segmentDraft';
    const stored = read(draftKey, example ? preset('partners') : {});
    let draft = normalise(stored);
    // Older drafts stored a name and filters without the ID of the opened template.
    if (!stored.tree && !draft.id && draft.name)
      draft.id = saved().find((s) => s.name === draft.name)?.id || '';
    const saveDraft = () => write(draftKey, draft);
    const find = (id) => walk(draft.tree, (n) => n.id === id);
    const parentOf = (id) => walk(draft.tree, (n) => n.items?.some((child) => child.id === id));
    const minimum = source().minGroup,
      total = source().matched;
    const matches = (ids = false) => {
      if (walk(draft.tree, (n) => !n.items && !validRule(n))) return null;
      const breakdown = fields[draft.breakdown];
      return source().selectDemoRows(compile(draft.tree) || (() => true), ids, breakdown?.get);
    };
    const notify = (message) => api.notify?.(message);
    let picker = null;
    let dragged = '';
    let movingRule = '';
    root.innerHTML = '<div class="ps-builder"></div>';
    const app = root.firstElementChild;
    function ruleHTML(n) {
      const f = fields[n.field];
      const attr = ' data-node="' + esc(n.id) + '"';
      const op = f.values ? categorical : numeric;
      const fieldLabel =
        '<button type="button" class="ps-rule-tag" data-ps-action="replace" data-node="' +
        esc(n.id) +
        '" title="Изменить признак"><small>' +
        marts[f.mart] +
        '</small><strong>' +
        f.label +
        ' <span aria-hidden="true">⌄</span></strong></button>';
      const numberInput = (key, v, label) =>
        '<input aria-label="' +
        label +
        '" data-edit="' +
        key +
        '"' +
        attr +
        ' type="number" inputmode="numeric" min="0" step="1" value="' +
        esc(v) +
        '">';
      const value = f.values
        ? '<select aria-label="Значение условия" data-edit="value"' +
          attr +
          '>' +
          options(f.values, n.value) +
          '</select>'
        : numberInput('value', n.value, 'Значение условия');
      return (
        '<div class="ps-rule" data-rule="' +
        esc(n.id) +
        '"><button type="button" class="ps-grip" draggable="true" data-drag="' +
        esc(n.id) +
        '" data-ps-action="move" data-node="' +
        esc(n.id) +
        '" title="Переместить условие" aria-label="Переместить условие ' +
        f.label +
        '">⠿</button>' +
        fieldLabel +
        '<div class="ps-values"><select aria-label="Сравнение" data-edit="op"' +
        attr +
        '>' +
        options(Object.entries(op), n.op) +
        '</select>' +
        value +
        (n.op === 'between' ? '<span>и</span>' + numberInput('upper', n.upper, 'Верхняя граница') : '') +
        '</div><button class="ps-remove" type="button" data-ps-action="remove" data-node="' +
        esc(n.id) +
        '" aria-label="Удалить условие ' +
        f.label +
        '">×</button></div>'
      );
    }
    function groupHTML(n, depth = 0) {
      const id = esc(n.id),
        parent = parentOf(n.id);
      const canFlatten =
        depth && !n.exclude && (n.mode === parent.mode || n.items.length <= 1 || parent.items.length === 1);
      const nested = depth
        ? '<span class="ps-group-label">Группа условий</span>'
        : '<span class="ps-group-label">Отбирать по</span>';
      const head =
        '<div class="ps-group-head">' +
        nested +
        '<select aria-label="Связка условий" data-node="' +
        id +
        '" data-edit="mode">' +
        options(
          [
            ['all', 'всем условиям · И'],
            ['any', 'любому условию · ИЛИ']
          ],
          n.mode
        ) +
        '</select><label class="ps-negate"><input type="checkbox" data-node="' +
        id +
        '" data-edit="exclude"' +
        (n.exclude ? ' checked' : '') +
        '> Исключить <b>НЕ</b></label>' +
        (depth
          ? '<div class="ps-group-actions">' +
            (canFlatten ? button('Разгруппировать', 'flatten', id, 'ps-text') : '') +
            button('Удалить группу', 'remove', id, 'ps-text') +
            '</div>'
          : '') +
        '</div>';
      const items = n.items.map((c) => (c.items ? groupHTML(c, depth + 1) : ruleHTML(c))).join('');
      return (
        '<div class="ps-group' +
        (depth ? ' ps-nested' : '') +
        (n.exclude ? ' ps-exclusion' : '') +
        '" data-group="' +
        id +
        '">' +
        head +
        (items ||
          '<p class="ps-empty">' +
            (depth
              ? 'Добавьте условие или перетащите его в эту группу.'
              : 'Добавьте первый признак или откройте готовый шаблон.') +
            '</p>') +
        '<div class="ps-tools">' +
        button('+ Условие', 'pick', id) +
        button('+ Группа', 'group', id, 'ps-text') +
        '</div></div>'
      );
    }
    function templateRows() {
      const personal = saved();
      return (
        '<div class="ps-template-list">' +
        personal
          .map(
            (s) =>
              '<button type="button" data-ps-action="load" data-node="' +
              esc(s.id) +
              '"><span><strong>' +
              esc(s.name) +
              '</strong><small>' +
              esc(expression(normalise(s).tree)) +
              '</small></span><b>Открыть →</b></button>'
          )
          .join('') +
        [
          ['families', 'Семьи в Алматы и Астане', 'Вложенная группа с выбором города'],
          [
            'partners',
            'Аудитория без покупок у партнёров',
            'Исключение двух витрин по примеру Freedom Profile'
          ]
        ]
          .map(
            ([key, name, detail]) =>
              '<button type="button" data-ps-action="preset" data-node="' +
              key +
              '"><span><strong>' +
              name +
              '</strong><small>' +
              detail +
              '</small></span><b>Пример →</b></button>'
          )
          .join('') +
        '</div>'
      );
    }
    function paint() {
      app.innerHTML =
        '<header class="ps-heading"><div><h1>Конструктор сегментов</h1><p>Выберите признаки аудитории, объедините условия и выгрузите результат.</p></div><a class="ps-video" href="#knowledge/videos/audience">Видео о сборе выборки →</a></header>' +
        '<div class="ps-layout"><section class="ps-editor"><div class="ps-editor-top"><div><span class="ps-kicker">Freedom Profile</span><h2>Условия отбора</h2></div>' +
        button('Новая выборка', 'new', '', 'ps-outline') +
        '</div><details class="ps-templates"><summary>Шаблоны сегментов <span>' +
        (saved().length + 2) +
        '</span></summary>' +
        templateRows() +
        '</details>' +
        groupHTML(draft.tree) +
        '<div class="ps-save"><label><span>Название сегмента</span><input type="text" placeholder="Например, семьи в Алматы" maxlength="100" name="segmentName" value="' +
        esc(draft.name) +
        '"></label>' +
        button(draft.id ? 'Сохранить изменения' : 'Сохранить как шаблон', 'save', '', 'ps-primary') +
        '</div></section><aside class="ps-result" aria-label="Результат выборки"></aside></div><dialog class="ps-dialog"></dialog>';
      preview();
    }
    function preview() {
      const result = matches(),
        eligible = result && result.size >= minimum;
      const display = !result ? '—' : eligible ? number(result.size) : 'Менее ' + minimum;
      const share = eligible ? (result.size * 100) / total : 0;
      const aside = app.querySelector('.ps-result');
      const breakdown = fields[draft.breakdown];
      let bars = '';
      if (eligible && breakdown) {
        bars =
          '<div class="ps-bars">' +
          breakdown.values
            .map(([id, label]) => {
              const count = result.groups[id] || 0;
              const suppressed = count > 0 && count < minimum;
              return (
                '<div><span>' +
                label +
                '</span><strong>' +
                (suppressed ? '&lt; ' + minimum : number(count)) +
                '</strong><i><b style="width:' +
                (suppressed ? 0 : (100 * count) / result.size) +
                '%"></b></i></div>'
              );
            })
            .join('') +
          '</div>';
      }
      const openFormula = aside.querySelector('.ps-formula')?.open;
      aside.innerHTML =
        '<div class="ps-result-head"><span class="ps-kicker">Размер сегмента</span><span class="ps-status">Демоданные</span></div><strong class="ps-total" aria-live="polite">' +
        display +
        '</strong><p class="ps-share">' +
        (eligible
          ? number(share) + '% от ' + number(total) + ' сопоставленных клиентов Arbuz'
          : result
            ? 'Расширьте отбор до ' + minimum + ' клиентов для сохранения и выгрузки.'
            : 'Проверьте числовые границы условий.') +
        '</p><div class="ps-meter" aria-hidden="true"><i style="width:' +
        share +
        '%"></i></div>' +
        '<label class="ps-breakdown"><span>Группировка результата</span><select data-edit="breakdown">' +
        options(
          [
            ['', 'Без группировки'],
            ['city', 'По городу'],
            ['ageBand', 'По возрасту'],
            ['gender', 'По полу']
          ],
          draft.breakdown
        ) +
        '</select></label>' +
        bars +
        '<details class="ps-formula"' +
        (openFormula ? ' open' : '') +
        '><summary>Формула выборки</summary><p>' +
        esc(expression(draft.tree)) +
        '</p></details><div class="ps-exports">' +
        button('Выгрузить сегмент · CSV', 'ids', '', 'ps-primary') +
        button('Сводка CSV', 'summary', '', 'ps-outline') +
        button('Подготовить кампанию', 'campaign', '', 'ps-outline') +
        '</div><small class="ps-output-note">В выгрузке только демонстрационные ID. Порог выгрузки — ' +
        minimum +
        ' клиентов.</small>';
      for (const el of app.querySelectorAll(
        '[data-ps-action="save"],[data-ps-action="ids"],[data-ps-action="summary"],[data-ps-action="campaign"]'
      ))
        el.disabled = !eligible;
      app
        .querySelectorAll('[data-rule]')
        .forEach((el) => el.classList.toggle('ps-invalid', !validRule(find(el.dataset.rule))));
    }
    function dialog(title, body) {
      const dialogEl = app.querySelector('dialog');
      dialogEl.innerHTML =
        '<div class="ps-dialog-heading"><h2 id="ps-dialog-title">' +
        title +
        '</h2><button type="button" aria-label="Закрыть окно" data-ps-action="close" class="ps-remove">×</button></div>' +
        body;
      dialogEl.setAttribute('aria-labelledby', 'ps-dialog-title');
      dialogEl.showModal();
      return dialogEl;
    }
    function showPicker(id, replace) {
      picker = { id, replace };
      const el = dialog(
        replace ? 'Изменить признак' : 'Добавить условие',
        '<input type="search" data-search placeholder="Найти признак или витрину" aria-label="Поиск признака"><div class="ps-catalog"></div><p class="ps-output-note">Признаки покупок Тикетон и Arbuz смоделированы для примера с двумя партнёрами.</p>'
      );
      listFields('');
      el.querySelector('input').focus();
    }
    function listFields(query) {
      const catalog = app.querySelector('.ps-catalog');
      const rows = Object.entries(marts)
        .map(([mart, title]) => {
          const found = Object.entries(fields).filter(
            ([, f]) =>
              f.mart === mart &&
              (title + ' ' + f.label).toLocaleLowerCase('ru').includes(query.trim().toLocaleLowerCase('ru'))
          );
          return found.length
            ? '<section><h3>' +
                title +
                '</h3>' +
                found.map(([key, f]) => button(f.label, 'choose', key, 'ps-catalog-tag')).join('') +
                '</section>'
            : '';
        })
        .join('');
      catalog.innerHTML = rows || '<p>Признаков по этому запросу нет.</p>';
    }
    function applyChoice(key) {
      const f = fields[key];
      const target = picker && find(picker.id);
      if (!target || !f) return;
      const next = rule(key, f.initial);
      if (picker.replace) Object.assign(target, next, { id: target.id });
      else target.items.push(next);
      app.querySelector('dialog').close();
      picker = null;
      saveDraft();
      paint();
      app
        .querySelector('[data-ps-action="replace"][data-node="' + (target.items ? next.id : target.id) + '"]')
        ?.focus({ preventScroll: true });
    }
    function openCampaign() {
      const result = matches();
      if (!result || result.size < minimum) return;
      const name = draft.name.trim() || 'Кампания по сегменту';
      dialog(
        'Черновик кампании',
        '<form class="ps-campaign"><p>Аудитория для передачи команде CVM — <strong>' +
          number(result.size) +
          ' клиентов</strong>.</p><label>Название кампании<input name="name" required maxlength="120" value="' +
          esc(name) +
          '"></label><label>Канал<select name="channel">' +
          options(
            [
              ['Push', 'Push'],
              ['Баннер', 'Баннер'],
              ['Stories', 'Stories']
            ],
            ''
          ) +
          '</select></label><label>Цель кампании<textarea name="goal" required placeholder="Какое действие ожидаете от аудитории?" maxlength="700"></textarea></label><button type="submit" class="ps-btn ps-primary">Скачать бриф для CVM</button><small class="ps-output-note">Бриф содержит параметры сегмента. Отправку согласует ваша команда.</small></form>'
      );
    }
    function currentName() {
      return (
        draft.name.trim() ||
        (draft.tree.items.length ? expression(draft.tree).slice(0, 100) : 'Все клиенты Arbuz')
      );
    }
    function moveRule(id, destination) {
      const old = parentOf(id),
        node = find(id),
        next = find(destination);
      if (!node || node.items || !old || !next?.items || next === old) return;
      old.items.splice(old.items.indexOf(node), 1);
      next.items.push(node);
      saveDraft();
      paint();
      app.querySelector('[data-drag="' + id + '"]')?.focus({ preventScroll: true });
    }
    function chooseGroup(id) {
      movingRule = id;
      const old = parentOf(id),
        targets = [];
      function visit(n, path) {
        if (n !== old)
          targets.push(button(path ? 'Группа ' + path : 'Основные условия', 'move-to', n.id, 'ps-outline'));
        n.items
          .filter((child) => child.items)
          .forEach((child, i) => visit(child, path ? path + '.' + (i + 1) : String(i + 1)));
      }
      visit(draft.tree, '');
      targets.push(button('+ В новую группу', 'move-to', 'new', 'ps-primary'));
      dialog('Куда переместить условие?', '<div class="ps-move-list">' + targets.join('') + '</div>');
    }
    function handle(action, id) {
      if (action === 'pick' || action === 'replace') return showPicker(id, action === 'replace');
      if (action === 'choose') return applyChoice(id);
      if (action === 'move') return chooseGroup(id);
      if (action === 'move-to') {
        const old = parentOf(movingRule);
        if (!old) return;
        let target = find(id);
        if (id === 'new') {
          target = group();
          old.items.push(target);
        }
        app.querySelector('dialog').close();
        if (target) moveRule(movingRule, target.id);
        movingRule = '';
        return;
      }
      if (action === 'close') return app.querySelector('dialog').close();
      if (action === 'campaign') return openCampaign();
      if (action === 'group') {
        const node = group();
        find(id)?.items.push(node);
        saveDraft();
        paint();
        app
          .querySelector('[data-ps-action="pick"][data-node="' + node.id + '"]')
          ?.focus({ preventScroll: true });
        return;
      }
      if (action === 'remove') {
        const parent = parentOf(id);
        if (!parent) return;
        parent.items = parent.items.filter((n) => n.id !== id);
      } else if (action === 'flatten') {
        const parent = parentOf(id),
          node = find(id);
        if (!parent || !node || node.exclude) return;
        if (parent.items.length === 1) parent.mode = node.mode;
        else if (node.items.length > 1 && node.mode !== parent.mode) return;
        parent.items.splice(parent.items.indexOf(node), 1, ...node.items);
      } else if (action === 'load') {
        const record = saved().find((s) => s.id === id);
        if (!record) return;
        draft = normalise(record);
      } else if (action === 'preset') draft = normalise(preset(id));
      else if (action === 'new') draft = normalise();
      else {
        const result = matches(action === 'ids');
        if (!result || result.size < minimum) return;
        const name = currentName();
        if (action === 'save') {
          const record = { ...draft, id: draft.id || uid(), name, version: 2, size: result.size };
          write('segments', [record, ...saved().filter((s) => s.id !== record.id)]);
          draft = normalise(record);
          notify('Шаблон сохранён');
          api.refresh?.();
        } else if (action === 'ids') {
          download('Аудитория Arbuz — ' + name, [['demo_profile_id'], ...result.ids.map((x) => [x])]);
          return;
        } else if (action === 'summary') {
          const rows = [
            ['Источник', 'Портрет Arbuz · демовыборка'],
            ['Размер базы', total],
            ['Сегмент', name],
            ['Условия', expression(draft.tree)],
            ['Клиенты', result.size],
            ['Доля базы', number((100 * result.size) / total) + '%']
          ];
          const by = fields[draft.breakdown];
          if (by)
            for (const [key, label] of by.values) {
              const n = result.groups[key] || 0;
              rows.push([by.label + ' · ' + label, n > 0 && n < minimum ? '< ' + minimum : n]);
            }
          download('Сегмент Arbuz — ' + name, rows);
          return;
        } else return;
      }
      saveDraft();
      paint();
    }
    app.addEventListener('click', (event) => {
      const control = event.target.closest('[data-ps-action]');
      if (control && !control.disabled) handle(control.dataset.psAction, control.dataset.node);
      else if (event.target.matches('dialog')) event.target.close();
    });
    app.addEventListener('input', (event) => {
      const el = event.target;
      if (el.hasAttribute('data-search')) return listFields(el.value);
      if (el.name === 'segmentName') {
        draft.name = el.value;
        saveDraft();
        return;
      }
      if (el.type === 'number' && el.dataset.edit) {
        const n = find(el.dataset.node);
        if (!n) return;
        n[el.dataset.edit] = el.value;
        saveDraft();
        preview();
      }
    });
    app.addEventListener('change', (event) => {
      const el = event.target,
        key = el.dataset.edit;
      if (!key || el.type === 'number') return;
      if (key === 'breakdown') {
        draft.breakdown = el.value;
        saveDraft();
        preview();
        app.querySelector('[data-edit="breakdown"]').focus({ preventScroll: true });
        return;
      }
      const n = find(el.dataset.node);
      if (!n) return;
      n[key] = key === 'exclude' ? el.checked : el.value;
      if (key === 'op' && n.op === 'between' && !n.upper) n.upper = n.value;
      saveDraft();
      paint();
      app
        .querySelector('[data-node="' + n.id + '"][data-edit="' + key + '"]')
        ?.focus({ preventScroll: true });
    });
    app.addEventListener('submit', (event) => {
      if (!event.target.matches('.ps-campaign')) return;
      event.preventDefault();
      const form = event.target;
      const value = (key) => form.elements[key].value.trim();
      if (!value('goal') || !value('name')) {
        notify('Введите название и цель кампании');
        return;
      }
      const result = matches();
      if (!result || result.size < minimum) return;
      download('Бриф CVM — ' + value('name'), [
        ['Кампания', value('name')],
        ['Канал', value('channel')],
        ['Цель', value('goal')],
        ['Сегмент', currentName()],
        ['Условия', expression(draft.tree)],
        ['Клиентов в демовыборке', result.size]
      ]);
      app.querySelector('dialog').close();
      notify('Бриф подготовлен');
    });
    app.addEventListener('dragstart', (evt) => {
      dragged = evt.target.closest('[data-drag]')?.dataset.drag || '';
      if (dragged) {
        evt.dataTransfer.effectAllowed = 'move';
        evt.dataTransfer.setData('text/plain', dragged);
      }
    });
    app.addEventListener('dragover', (evt) => {
      const target = evt.target.closest('[data-group]');
      app.querySelector('.ps-drag-target')?.classList.remove('ps-drag-target');
      if (dragged && target) {
        evt.preventDefault();
        target.classList.add('ps-drag-target');
      }
    });
    app.addEventListener('drop', (evt) => {
      const target = evt.target.closest('[data-group]');
      if (!target || !dragged) return;
      evt.preventDefault();
      app.querySelector('.ps-drag-target')?.classList.remove('ps-drag-target');
      moveRule(dragged, target.dataset.group);
      dragged = '';
    });
    app.addEventListener('dragend', () => {
      dragged = '';
      app.querySelector('.ps-drag-target')?.classList.remove('ps-drag-target');
    });
    paint();
  }
  window.HubProfileSegments = { render };
})();
