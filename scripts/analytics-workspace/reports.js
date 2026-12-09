(() => {
  'use strict';

  const UPLOADED = 48200;
  const MATCHED = 36940;
  const MIN_GROUP = 50;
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
  const nf = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });
  const fmt = (value) => nf.format(value);
  const pct = (value, total) => fmt((100 * value) / total) + '%';
  const esc = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]
    );
  const reports = { portrait: 'Портрет клиента', sales: 'Продажи', finance: 'Финансовая модель' };
  const views = {
    audience: 'Аудитория',
    family: 'Семья и активы',
    products: 'Активность и продукты',
    segments: 'Сегменты'
  };
  const filterDefs = [
    [
      'gender',
      'Пол',
      [
        ['F', 'Женщины'],
        ['M', 'Мужчины']
      ]
    ],
    ['age', 'Возраст', ages.map((label, id) => [String(id), label])],
    ['city', 'Город', cities.map((label, id) => [String(id), label])],
    [
      'activity',
      'Активность',
      [
        ['mau', 'Заходили за 30 дней'],
        ['non', 'Не заходили более 30 дней']
      ]
    ]
  ];

  // Reproduce the supplied Arbuz demo dataset, including its seed and sampling order.
  function createUsers() {
    let seed = 20261205;
    function random() {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    function choose(weights) {
      const value = random();
      let sum = 0;
      for (let i = 0; i < weights.length; i++) {
        sum += weights[i];
        if (value < sum) return i;
      }
      return weights.length - 1;
    }
    const ageMin = [18, 25, 35, 45, 55],
      ageMax = [24, 34, 44, 54, 72];
    return Array.from({ length: MATCHED }, () => {
      const a = choose([0.14, 0.34, 0.27, 0.15, 0.1]);
      const g = random() < 0.58 ? 'F' : 'M';
      const age = ageMin[a] + Math.floor(random() * (ageMax[a] - ageMin[a] + 1));
      const c = choose([0.38, 0.27, 0.09, 0.06, 0.04, 0.03, 0.03, 0.1]);
      const kids = random() < [0.1, 0.55, 0.82, 0.85, 0.8][a] ? 1 + choose([0.42, 0.36, 0.15, 0.07]) : 0;
      const car = random() < [0.2, 0.35, 0.45, 0.48, 0.4][a] + (g === 'M' ? 0.1 : -0.05);
      const re = random() < [0.15, 0.35, 0.55, 0.62, 0.7][a] + (c < 2 ? 0.05 : 0);
      const last = random(),
        prem = random() < (c < 2 ? 0.05 : 0.012) + (a === 2 || a === 3 ? 0.04 : 0);
      const user = {
        a,
        g,
        age,
        c,
        kids,
        car,
        re,
        prem,
        mar: random() < [0.15, 0.55, 0.7, 0.72, 0.65][a],
        young: kids && random() < [0.9, 0.7, 0.4, 0.1, 0.03][a],
        school: kids && random() < [0, 0.25, 0.7, 0.5, 0.15][a],
        adult: kids && random() < [0, 0, 0.12, 0.6, 0.9][a],
        dl: random() < (car ? 0.92 : 0.28),
        act: last < 0.22 ? 0 : last < 0.48 ? 1 : last < 0.74 ? 2 : 3,
        ios: random() < (c < 2 ? 0.5 : 0.3),
        deb: random() < 0.81,
        cred: random() < [0.12, 0.27, 0.3, 0.26, 0.15][a],
        acc: random() < 0.37 + (a > 2 ? 0.1 : 0),
        child: kids && random() < 0.2,
        gov: random() < 0.05
      };
      const payment = Math.exp(10.35 + 0.85 * (random() + random() + random() - 1.5) * 1.4);
      user.pay =
        Math.round(
          (payment *
            (prem ? 2.3 : 1) *
            (car ? 1.35 : 1) *
            (kids ? 1.15 : 1) *
            (user.act === 3 ? 0.35 : user.act === 0 ? 1.3 : 1)) /
            100
        ) * 100;
      return user;
    });
  }

  let users;
  let lastSelection;
  const count = (rows, predicate) => rows.reduce((sum, row) => sum + (predicate(row) ? 1 : 0), 0);
  const meanAge = (rows) => fmt(rows.reduce((sum, row) => sum + row.age, 0) / rows.length);
  const medianPayment = (rows) =>
    fmt(rows.map((row) => row.pay).sort((a, b) => a - b)[Math.floor(rows.length / 2)]) + ' ₸';
  const numbers = (n, total) => (n > 0 && n < MIN_GROUP ? ['< 50', '—'] : [fmt(n), pct(n, total)]);
  const segmentDefs = [
    ['Молодые семьи', 'Есть ребёнок до 6 лет', (x) => x.young],
    ['Школьные семьи', 'Есть ребёнок 7–17 лет', (x) => x.school],
    ['Автовладельцы', 'Есть автомобиль', (x) => x.car],
    ['Владельцы недвижимости', 'Есть недвижимость', (x) => x.re],
    ['Премиальные клиенты', 'Есть премиальная карта Freedom', (x) => x.prem],
    ['Спящие', 'Не заходили в SuperApp более 30 дней', (x) => x.act === 3]
  ];

  function matchesFilters(row, filters) {
    return (
      (!filters.gender || filters.gender === row.g) &&
      (!filters.age || String(row.a) === filters.age) &&
      (!filters.city || String(row.c) === filters.city) &&
      (!filters.activity || (filters.activity === 'mau' ? row.act < 3 : row.act === 3))
    );
  }

  // A demo ID identifies one stable position in the synthetic dataset, across all filters.
  function selectDemoRows(predicate, includeIds = false, groupBy) {
    users ||= createUsers();
    const groups = {};
    const ids = [];
    let size = 0;
    users.forEach((row, index) => {
      if (!predicate(row, index)) return;
      if (groupBy) {
        const key = groupBy(row, index);
        groups[key] = (groups[key] || 0) + 1;
      }
      size++;
      if (includeIds) ids.push('DEMO-ARB-' + String(index + 1).padStart(5, '0'));
    });
    return { size, ids: size >= MIN_GROUP ? ids : [], groups };
  }

  function selectDemoSegment(filters, group, includeIds = false) {
    const definition = group ? segmentDefs.find(([title]) => title === group) : null;
    if (group && !definition) return { size: 0, ids: [] };
    const { size, ids } = selectDemoRows(
      (row) => matchesFilters(row, filters) && (!definition || definition[2](row)),
      includeIds
    );
    return { size, ids };
  }

  function analyze(rows) {
    const ageRows = ages.map((name, i) => [
      name,
      count(rows, (x) => x.a === i && x.g === 'M'),
      count(rows, (x) => x.a === i && x.g === 'F')
    ]);
    const chart = (title, description, items) => ({
      title,
      description,
      items: items.map(([label, test]) => [label, count(rows, test)])
    });
    const charts = {
      cities: chart(
        'Города',
        'По последнему входу в SuperApp',
        cities.map((name, i) => [name, (x) => x.c === i])
      ),
      family: chart('Состав семьи', 'Признаки могут пересекаться', [
        ['В браке', (x) => x.mar],
        ['Есть дети', (x) => x.kids > 0],
        ['Ребёнок до 6 лет', (x) => x.young],
        ['Ребёнок 7–17 лет', (x) => x.school]
      ]),
      children: chart('Количество детей', 'Данные госуслуг', [
        ['Нет детей', (x) => !x.kids],
        ['1 ребёнок', (x) => x.kids === 1],
        ['2 ребёнка', (x) => x.kids === 2],
        ['3 ребёнка', (x) => x.kids === 3],
        ['4 и больше', (x) => x.kids >= 4]
      ]),
      assets: chart('Активы и документы', 'Данные госуслуг', [
        ['Есть автомобиль', (x) => x.car],
        ['Есть недвижимость', (x) => x.re],
        ['Водительские права', (x) => x.dl]
      ]),
      combined: chart('Владение активами', 'Каждый клиент входит в одну группу', [
        ['Авто и недвижимость', (x) => x.car && x.re],
        ['Только авто', (x) => x.car && !x.re],
        ['Только недвижимость', (x) => !x.car && x.re],
        ['Нет данных об активах', (x) => !x.car && !x.re]
      ]),
      activity: chart('Активность в SuperApp', 'Даты последнего входа. Периоды пересекаются.', [
        ['Заходили вчера', (x) => x.act === 0],
        ['За 7 дней', (x) => x.act <= 1],
        ['За 30 дней', (x) => x.act <= 2],
        ['Более 30 дней назад', (x) => x.act === 3]
      ]),
      devices: chart('Устройства', 'Операционная система', [
        ['iOS', (x) => x.ios],
        ['Android', (x) => !x.ios]
      ]),
      bank: chart('Банковские продукты', 'У клиента может быть несколько продуктов', [
        ['Дебетовая карта', (x) => x.deb],
        ['Счёт или депозит', (x) => x.acc],
        ['Кредитная карта', (x) => x.cred],
        ['Детская карта', (x) => x.child],
        ['Премиальная карта', (x) => x.prem]
      ])
    };
    const segments = segmentDefs.map(([name, description, test]) => {
      const members = rows.filter(test);
      return [
        name,
        description,
        ...numbers(members.length, rows.length),
        ...(members.length >= MIN_GROUP ? [meanAge(members), medianPayment(members)] : ['—', '—'])
      ];
    });
    const most = (pairs) => pairs.reduce((lead, item) => (item[1] > lead[1] ? item : lead))[0];
    const women = count(rows, (x) => x.g === 'F');
    const typical = [
      women >= rows.length / 2 ? 'Женщина' : 'Мужчина',
      most(ageRows.map(([name, m, f]) => [name, m + f])),
      most(charts.cities.items)
    ].join(' · ');
    const family = [
      count(rows, (x) => x.mar) >= rows.length / 2 ? 'Состоит в браке' : 'Вне брака',
      count(rows, (x) => x.kids) >= rows.length / 2 ? 'есть дети' : 'без детей'
    ].join(', ');
    const returns =
      count(rows, (x) => x.act <= 1) >= rows.length / 2
        ? 'заходит в SuperApp еженедельно'
        : 'заходит в SuperApp реже раза в неделю';
    return {
      ageRows,
      charts,
      segments,
      women,
      age: meanAge(rows),
      money: medianPayment(rows),
      typical: typical + '. ' + family + ', ' + returns + '.'
    };
  }

  const icons = {
    portrait:
      '<circle cx="10" cy="8" r="3.2"/><path d="M3 19v-1a6 6 0 0 1 12 0v1M16 6a3 3 0 0 1 0 5m1 3a5 5 0 0 1 4 5"/>',
    sales: '<path d="M4 19h16M6 15v-3m5 3V8m5 7V4"/>',
    finance: '<rect x="4" y="3" width="15" height="18" rx="2"/><path d="M7 7h9M7 11h2m3 0h3m-8 4h2m3 0h3"/>',
    down: '<path d="M12 3v12m-4-4 4 4 4-4M5 15v4h14v-4"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/>',
    check: '<path d="m5 12 4 4 10-10"/>'
  };
  const icon = (key) =>
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    icons[key] +
    '</svg>';

  function dataTable(headers, rows) {
    return (
      '<div class="rp-table-wrap"><table><thead><tr>' +
      headers.map((x) => '<th scope="col">' + esc(x) + '</th>').join('') +
      '</tr></thead><tbody>' +
      rows
        .map(
          (row) =>
            '<tr>' +
            row
              .map((x, i) => (i ? '<td>' + esc(x) + '</td>' : '<th scope="row">' + esc(x) + '</th>'))
              .join('') +
            '</tr>'
        )
        .join('') +
      '</tbody></table></div>'
    );
  }

  function viz(id, title, description, tableMode, plot, table) {
    return (
      '<section class="panel rp-chart"><div class="rp-chart-head"><div><h3>' +
      title +
      '</h3><p>' +
      description +
      '</p></div><button class="rp-text-btn" type="button" data-rp-chart="' +
      id +
      '" aria-label="' +
      (tableMode ? 'Показать график' : 'Показать таблицу') +
      ' «' +
      title +
      '»">' +
      (tableMode ? 'График' : 'Таблица') +
      '</button></div>' +
      (tableMode ? table : plot) +
      '</section>'
    );
  }

  function drawChart(id, data, total, tableMode) {
    const config = data.charts[id];
    const rows = config.items.map(([label, n]) => [label, ...numbers(n, total)]);
    const bars =
      '<div class="rp-bars">' +
      config.items
        .map(([label, n], i) => {
          const suppressed = n > 0 && n < MIN_GROUP;
          const width = suppressed ? 0 : (100 * n) / total;
          return (
            '<div class="rp-bar" title="' +
            esc(label + ' · ' + rows[i][1] + ' чел.') +
            '"><div class="rp-bar-meta"><span>' +
            esc(label) +
            '</span><strong>' +
            (suppressed ? '&lt; 50 чел.' : rows[i][2]) +
            '</strong></div><span class="rp-track"><i style="width:' +
            width.toFixed(3) +
            '%"></i></span></div>'
          );
        })
        .join('') +
      '</div>';
    return viz(
      id,
      config.title,
      config.description,
      tableMode,
      bars,
      dataTable(['Группа', 'Клиенты', 'Доля'], rows)
    );
  }

  function ageChart(data, total, tableMode) {
    const rows = data.ageRows.map(([label, m, f]) => [
      label,
      numbers(m, total)[0],
      numbers(f, total)[0],
      numbers(m + f, total)[1]
    ]);
    const role = ['Мужчины', 'Женщины'];
    const max = Math.max(1, ...data.ageRows.flatMap((row) => row.slice(1)));
    const plot =
      '<div class="rp-age-chart"><div class="rp-age-legend"><span><i></i>Мужчины</span><span><i></i>Женщины</span></div>' +
      data.ageRows
        .map(([label, m, f]) => {
          const sides = [m, f].map((n, i) => {
            const suppressed = n > 0 && n < MIN_GROUP;
            return (
              '<span class="rp-age-side" title="' +
              esc(role[i] + ', ' + label + ' лет · ' + numbers(n, total)[0] + ' чел.') +
              '"><span class="rp-age-track"><i style="width:' +
              (suppressed ? 0 : ((100 * n) / max).toFixed(2)) +
              '%"></i></span><b>' +
              (suppressed ? '&lt; 50' : pct(n, total)) +
              '</b></span>'
            );
          });
          return '<div class="rp-age-row">' + sides[0] + '<span>' + label + '</span>' + sides[1] + '</div>';
        })
        .join('') +
      '</div>';
    return viz(
      'age',
      'Пол и возраст',
      'Доля от всей выборки',
      tableMode,
      plot,
      dataTable(['Возраст', 'Мужчины', 'Женщины', 'Доля'], rows)
    );
  }

  function filtersBar(filters) {
    const selects = filterDefs
      .map(
        ([key, label, options]) =>
          '<label><span>' +
          label +
          '</span><select data-rp-filter="' +
          key +
          '"><option value="">Все</option>' +
          options
            .map(
              ([value, text]) =>
                '<option value="' +
                value +
                '"' +
                (String(filters[key]) === value ? ' selected' : '') +
                '>' +
                text +
                '</option>'
            )
            .join('') +
          '</select></label>'
      )
      .join('');
    return (
      '<div class="rp-filters">' +
      selects +
      (Object.values(filters).some(Boolean)
        ? '<button type="button" data-rp-reset class="rp-text-btn">Сбросить фильтры</button>'
        : '') +
      '</div>'
    );
  }

  const requirements = {
    sales: {
      description: 'Выручка, заказы и повторные покупки по сегментам клиентов.',
      inputs: [
        ['Продажи', 'customer_id или phone_number, order_id, order_date, amount, category, city', 'sales']
      ],
      contents: [
        'Выручка, количество заказов и средний чек по дням и месяцам',
        'Повторные покупки по когортам месяца первой покупки',
        'Частота покупок и траты клиентов по сегментам портрета'
      ]
    },
    finance: {
      description: 'Юнит-экономика, окупаемость каналов и прогноз выручки.',
      inputs: [
        ['Продажи', 'customer_id или phone_number, order_id, order_date, amount, category, city', 'sales'],
        ['Затраты', 'period, channel, marketing_cost, cogs или margin_pct, commission, fixed_costs', 'costs']
      ],
      contents: [
        'Стоимость привлечения, выручка и маржа на клиента',
        'Окупаемость каналов привлечения',
        'Базовый, оптимистичный и консервативный прогнозы выручки'
      ]
    }
  };

  function waitingReport(id, documents) {
    const spec = requirements[id];
    const covered = new Set(documents.flatMap((doc) => doc.tables.map((table) => table.kind)));
    const missing = spec.inputs.filter(([, , kind]) => !covered.has(kind));
    const inputs = spec.inputs
      .map(([label, fields, kind]) => {
        const detail = covered.has(kind)
          ? '<p>Заявка подготовлена</p>'
          : '<p>Таблица не передана</p><code>' + fields + '</code>';
        return (
          '<div class="rp-input"><span class="rp-dot"></span><div><b>' +
          label +
          '</b>' +
          detail +
          '</div></div>'
        );
      })
      .join('');
    const files = documents
      .map((doc, index) => {
        const names = doc.tables
          .map((table) => table.name)
          .filter(Boolean)
          .join(', ');
        return (
          '<div class="rp-file"><div><strong>' +
          esc(names) +
          '</strong><small>' +
          esc(doc.date || '') +
          '</small></div><button type="button" class="btn subtle" data-rp-file="' +
          index +
          '" aria-label="Скачать DOCX с таблицами ' +
          esc(names) +
          '">' +
          icon('down') +
          ' Скачать DOCX</button></div>'
        );
      })
      .join('');
    let action = '';
    if (missing.length) {
      const label =
        documents.length && missing.length === 1
          ? missing[0][2] === 'costs'
            ? 'Подготовить таблицу затрат'
            : 'Подготовить таблицу продаж'
          : 'Подготовить передачу данных';
      action = '<button type="button" class="btn primary" data-rp-transfer>' + label + '</button>';
    }
    return (
      '<div class="rp-wait"><section class="panel rp-needed"><span class="rp-status">' +
      icon('lock') +
      ' Ожидает данных</span><h1>' +
      reports[id] +
      '</h1><p>' +
      spec.description +
      '</p><h3>Данные для отчёта</h3><div class="rp-input"><span class="rp-check">' +
      icon('check') +
      '</span><div><b>Пользователи</b><p>Перенос подтверждён 5 декабря 2026</p></div></div>' +
      inputs +
      (files
        ? '<div class="rp-delivery"><h3>' +
          (documents.length === 1 ? 'Заявка для DWH FHO' : 'Заявки для DWH FHO') +
          '</h3><p>Скачайте, подпишите и передайте ' +
          (documents.length === 1 ? 'документ' : 'документы') +
          ' команде DWH FHO.</p>' +
          files +
          '</div>'
        : '') +
      action +
      '<p class="rp-footnote">Отчёт откроется после подтверждения переноса командой DWH FHO.</p></section><section class="panel rp-includes"><h3>Что появится в отчёте</h3><ul>' +
      spec.contents.map((x) => '<li>' + x + '</li>').join('') +
      '</ul></section></div>'
    );
  }

  const sources =
    '<details class="rp-sources"><summary>Источники и условия расчёта</summary><p>Срез Arbuz за 5 декабря 2026. Вместе с таблицей партнёра <code>arbuz_users</code> используются витрины банка <code>dm_fprofile</code>, <code>dm_fprofile_activity</code>, <code>dm_fprofile_card_prd</code>, <code>dm_fprofile_trn</code> и <code>dm_sapp_govservice</code>. Витрины обновляются ежедневно.</p><p>В прототипе используются демонстрационные данные. Группы численностью меньше 50 человек скрыты. ИИН, ФИО и телефоны в отчёт и выгрузку не попадают.</p></details>';

  function reportCsv(data, rows, filters) {
    const out = [
      ['Портрет клиента', 'Arbuz', 'Демо-данные', '05.12.2026'],
      ['Передано', UPLOADED, 'Сопоставлено', MATCHED, 'В выборке', rows.length]
    ];
    filterDefs.forEach(([key, label, options]) =>
      out.push([label, options.find(([v]) => String(filters[key]) === v)?.[1] || 'Все'])
    );
    out.push(
      [],
      ['Показатель', 'Значение'],
      ['Средний возраст', data.age],
      ['Женщины', numbers(data.women, rows.length)[1]],
      ['Медиана платежей за 30 дней', data.money],
      [],
      ['Пол и возраст', 'Мужчины', 'Женщины', 'Доля']
    );
    data.ageRows.forEach(([age, m, f]) =>
      out.push([age, numbers(m, rows.length)[0], numbers(f, rows.length)[0], numbers(m + f, rows.length)[1]])
    );
    Object.values(data.charts).forEach((chart) => {
      out.push([], [chart.title, 'Клиенты', 'Доля']);
      chart.items.forEach(([name, n]) => out.push([name, ...numbers(n, rows.length)]));
    });
    out.push(
      [],
      ['Сегмент', 'Признак', 'Клиенты', 'Доля', 'Средний возраст', 'Медиана платежей за 30 дней'],
      ...data.segments,
      [],
      ['Типичный пользователь', data.typical]
    );
    const csv = out
      .map((row) => row.map((value) => '"' + String(value).replace(/"/g, '""') + '"').join(';'))
      .join('\r\n');
    const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }));
    const link = Object.assign(document.createElement('a'), {
      href: url,
      download: 'Портрет клиента — Arbuz.csv'
    });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }

  function render(ctx) {
    const state = ctx.state;
    const selected = Object.hasOwn(reports, state.report) ? state.report : 'portrait';
    const tab = Object.hasOwn(views, state.tab) ? state.tab : 'audience';
    const filters = state.filters || {};
    const tables = state.tables || {};
    const nav =
      '<nav class="rp-picker" aria-label="Выбрать отчёт">' +
      Object.entries(reports)
        .map(
          ([id, title]) =>
            '<button type="button" data-rp="' +
            id +
            '" aria-pressed="' +
            (selected === id) +
            '">' +
            icon(id) +
            '<span>' +
            title +
            '</span>' +
            (id === 'portrait' ? '' : icon('lock')) +
            '</button>'
        )
        .join('') +
      '<label class="rp-select-report"><span>Отчёт</span><select data-rp-select>' +
      Object.entries(reports)
        .map(
          ([id, title]) =>
            '<option value="' + id + '"' + (selected === id ? ' selected' : '') + '>' + title + '</option>'
        )
        .join('') +
      '</select></label></nav>';
    let rows, data, body, documents;
    if (selected === 'portrait') {
      users ||= createUsers();
      const key = JSON.stringify(filterDefs.map(([name]) => filters[name] || ''));
      if (lastSelection?.key !== key) {
        rows = users.filter((row) => matchesFilters(row, filters));
        lastSelection = { key, rows, data: rows.length >= MIN_GROUP ? analyze(rows) : null };
      }
      ({ rows, data } = lastSelection);
      const total = rows.length;
      body =
        '<div class="rp-heading"><div><div class="rp-meta"><span class="rp-status rp-ready">Демо-данные</span><span>5 декабря 2026</span></div><h1>Портрет клиента</h1><p>Аудитория Arbuz среди клиентов Freedom SuperApp.</p></div><button type="button" class="btn" data-rp-export' +
        (total < MIN_GROUP ? ' disabled' : '') +
        '>' +
        icon('down') +
        ' Скачать CSV</button></div>' +
        filtersBar(filters);
      if (total < MIN_GROUP) {
        body +=
          '<div class="panel rp-small"><h3>Недостаточно данных для этой выборки</h3><p>В группе меньше 50 клиентов. Выберите более широкий возраст, город или период активности.</p><button type="button" class="btn" data-rp-reset>Сбросить фильтры</button></div>';
      } else {
        const stats = [
          [
            'Клиенты в выборке',
            fmt(total),
            total === MATCHED
              ? pct(MATCHED, UPLOADED) + ' от ' + fmt(UPLOADED) + ' переданных'
              : 'из ' + fmt(MATCHED) + ' сопоставленных'
          ],
          ['Средний возраст', data.age, 'лет'],
          ['Женщины', numbers(data.women, total)[1], 'от выборки'],
          [
            'Активны в SuperApp',
            numbers(
              count(rows, (x) => x.act < 3),
              total
            )[1],
            'за последние 30 дней'
          ]
        ];
        const draw = (id) => drawChart(id, data, total, !!tables[id]);
        let charts;
        if (tab === 'audience')
          charts =
            ageChart(data, total, !!tables.age) +
            draw('cities') +
            '<section class="panel rp-profile"><h3>Типичный пользователь</h3><p>' +
            esc(data.typical) +
            '</p></section>';
        else if (tab === 'family')
          charts = draw('family') + draw('children') + draw('assets') + draw('combined');
        else if (tab === 'products')
          charts =
            draw('activity') +
            draw('bank') +
            draw('devices') +
            '<section class="panel rp-payment"><h3>Платежи в SuperApp</h3><p>Медиана за 30 дней на одного клиента</p><strong>' +
            data.money +
            '</strong></section>';
        else
          charts =
            '<section class="panel rp-segments"><h3>Готовые сегменты</h3><p>Один клиент может входить в несколько сегментов. Платежи указаны за 30 дней.</p>' +
            dataTable(
              ['Сегмент', 'Признак', 'Клиенты', 'Доля', 'Возраст, ср.', 'Платежи, медиана'],
              data.segments
            ) +
            '</section>';
        body +=
          '<div class="rp-kpis">' +
          stats
            .map(
              ([label, v, desc]) =>
                '<div><span>' + label + '</span><strong>' + v + '</strong><small>' + desc + '</small></div>'
            )
            .join('') +
          '</div>' +
          (total < MATCHED
            ? '<p class="rp-match">Сопоставлено ' +
              fmt(MATCHED) +
              ' из ' +
              fmt(UPLOADED) +
              ' переданных пользователей · ' +
              pct(MATCHED, UPLOADED) +
              '</p>'
            : '') +
          '<nav class="rp-views" aria-label="Разрез портрета">' +
          Object.entries(views)
            .map(
              ([id, t]) =>
                '<button type="button" data-rp-view="' +
                id +
                '" aria-pressed="' +
                (tab === id) +
                '">' +
                t +
                '</button>'
            )
            .join('') +
          '</nav><div class="rp-grid">' +
          charts +
          '</div>';
      }
      body += sources;
    } else {
      const requiredKinds = requirements[selected].inputs.map(([, , kind]) => kind);
      documents = (ctx.appState.modules.transfer?.history || []).filter(
        (doc) => Array.isArray(doc.tables) && doc.tables.some((table) => requiredKinds.includes(table.kind))
      );
      body = waitingReport(selected, documents);
    }
    ctx.root.innerHTML = '<div class="rp-page">' + nav + body + '</div>';
    const host = ctx.root.querySelector('.rp-page');
    function update(key) {
      ctx.save();
      render(ctx);
      ctx.root.querySelector(key)?.focus({ preventScroll: true });
    }
    function openReport(id) {
      state.report = id;
      ctx.save();
      ctx.navigate('reports/' + id);
    }
    host.onchange = (event) => {
      if (event.target.matches('[data-rp-select]')) {
        openReport(event.target.value);
        return;
      }
      const key = event.target.dataset.rpFilter;
      if (!key) return;
      state.filters = { ...filters, [key]: event.target.value };
      update('[data-rp-filter="' + key + '"]');
    };
    host.onclick = async (event) => {
      const target = event.target.closest('button');
      if (!target) return;
      const d = target.dataset;
      if (d.rp) {
        openReport(d.rp);
      } else if (d.rpView) {
        state.tab = d.rpView;
        update('[data-rp-view="' + d.rpView + '"]');
      } else if (d.rpChart) {
        state.tables = { ...tables, [d.rpChart]: !tables[d.rpChart] };
        update('[data-rp-chart="' + d.rpChart + '"]');
      } else if (d.rpReset !== undefined) {
        state.filters = {};
        update('[data-rp-filter]');
      } else if (d.rpExport !== undefined && data) {
        reportCsv(data, rows, filters);
        ctx.notify('CSV подготовлен');
      } else if (d.rpFile !== undefined) {
        target.disabled = true;
        try {
          await window.AnalyticsModules.transfer.downloadSnapshot(documents[Number(d.rpFile)]);
        } catch {
          ctx.notify('Не удалось скачать заявку. Попробуйте ещё раз.');
        } finally {
          target.disabled = false;
        }
      } else if (d.rpTransfer !== undefined) {
        ctx.requestTables(selected);
      }
    };
  }

  window.AnalyticsModules ||= {};
  window.AnalyticsModules.reports = {
    render,
    selectDemoSegment,
    selectDemoRows,
    matched: MATCHED,
    minGroup: MIN_GROUP
  };
})();
