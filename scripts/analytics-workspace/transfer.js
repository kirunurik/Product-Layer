(() => {
  'use strict';

  const escape = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (char) =>
        ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;'
        })[char]
    );
  const frequencies = ['Ежедневно', 'Еженедельно', 'Ежемесячно', 'Разовая выгрузка'];
  const defaultPurpose =
    'Данные нужны для построения отчётности и аналитики продукта в рамках интеграции с Freedom SuperApp: витрин базовой отчётности, дашбордов и сопоставления данных партнёра и банка.';
  const uid = () =>
    window.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
  const field = (name = '', desc = '', source = '') => ({ id: uid(), name, desc, source });
  const table = () => ({
    id: uid(),
    name: '',
    about: '',
    freq: frequencies[0],
    kind: 'custom',
    fields: [field()],
    ddl: ''
  });
  const fieldsUsed = (t) => t.fields.filter((f) => f.name.trim() || f.desc.trim());
  const number = (n) => n.toLocaleString('ru-RU');
  const plural = (n, forms) =>
    n % 100 >= 11 && n % 100 <= 14 ? forms[2] : forms[n % 10 === 1 ? 0 : n % 10 >= 2 && n % 10 <= 4 ? 1 : 2];
  const counts = (n, forms) => number(n) + ' ' + plural(n, forms);
  const fieldCount = (n) => counts(n, ['поле', 'поля', 'полей']);
  const tableCount = (n) => counts(n, ['таблица', 'таблицы', 'таблиц']);
  const signatures = {
    users: [
      'Пользователи',
      'users',
      'Регистрация пользователей',
      [
        ['user_id', 'Идентификатор пользователя у партнёра'],
        ['phone_number', 'Номер телефона для сопоставления с клиентом банка'],
        ['registered_at', 'Дата и время регистрации']
      ]
    ],
    sales: [
      'Продажи',
      'orders',
      'Заказы и оплаты клиентов',
      [
        ['order_id', 'Идентификатор заказа'],
        ['customer_id', 'Идентификатор клиента у партнёра; вместо него можно указать phone_number'],
        ['order_date', 'Дата заказа'],
        ['amount', 'Сумма заказа; укажите валюту'],
        ['category', 'Категория товара или услуги'],
        ['city', 'Город заказа']
      ]
    ],
    costs: [
      'Затраты',
      'costs',
      'Затраты по периоду и каналу',
      [
        ['period', 'Отчётный период'],
        ['channel', 'Канал привлечения клиента'],
        ['marketing_cost', 'Расходы на маркетинг за период'],
        ['cogs', 'Себестоимость; вместо неё можно указать маржу в margin_pct'],
        ['commission', 'Комиссии за период'],
        ['fixed_costs', 'Постоянные затраты за период']
      ]
    ]
  };
  const requests = {
    sales: { title: 'Продажи', kinds: ['sales'] },
    portrait: { title: 'Портрет клиента', kinds: ['users'] },
    finance: { title: 'Финансовая модель', kinds: ['sales', 'costs'] }
  };
  // Расшифровки типов, ключей и полей из исходного прототипа.
  const DDL = {
    unq: (s) => String(s || '').replace(/^[`"\[]|[`"\]]$/g, ''),
    typeText(t) {
      const x = t
        .toLowerCase()
        .replace(/nullable\(|lowcardinality\(|\)+$/g, (m) => (m.startsWith(')') ? ')' : ''));
      const n = /\((\d+)(?:\s*,\s*(\d+))?\)/.exec(t) || [];
      if (/bool|bit\b|tinyint\(1\)/.test(x)) return 'логический (true/false)';
      if (/uuid|uniqueidentifier/.test(x)) return 'UUID';
      if (/jsonb?|variant|object|map\(/.test(x)) return 'JSON';
      if (/array|\[\]/.test(x)) return 'массив';
      if (/timestamp|datetime/.test(x)) return 'дата и время';
      if (/^date\b|^date32/.test(x)) return 'дата';
      if (/^time\b/.test(x)) return 'время';
      if (/decimal|numeric|money/.test(x))
        return 'число' + (n[2] ? ' с ' + n[2] + ' знаками после запятой' : '');
      if (/float|double|real/.test(x)) return 'дробное число';
      if (/int|serial|long|number/.test(x)) return 'целое число';
      if (/char|text|string|clob|enum/.test(x))
        return 'строка' + (n[1] && /char/.test(x) ? ' до ' + n[1] + ' символов' : '');
      return t ? t.trim() : '';
    },
    ENT: {
      user: 'пользователя',
      client: 'клиента',
      customer: 'клиента',
      order: 'заказа',
      product: 'товара',
      item: 'позиции',
      sku: 'товара',
      partner: 'партнёра',
      transaction: 'транзакции',
      tx: 'транзакции',
      payment: 'платежа',
      session: 'сессии',
      campaign: 'кампании',
      store: 'магазина',
      shop: 'магазина',
      merchant: 'мерчанта',
      city: 'города',
      category: 'категории',
      device: 'устройства',
      account: 'счёта',
      card: 'карты',
      event: 'события',
      promo: 'промокода',
      courier: 'курьера',
      ticket: 'билета',
      booking: 'бронирования'
    },
    WD: {
      reg: 'регистрации',
      registration: 'регистрации',
      birth: 'рождения',
      order: 'заказа',
      payment: 'оплаты',
      pay: 'оплаты',
      first_order: 'первого заказа',
      last_order: 'последнего заказа',
      event: 'события',
      start: 'начала',
      end: 'окончания',
      login: 'входа',
      last_login: 'последнего входа',
      delivery: 'доставки',
      install: 'установки',
      purchase: 'покупки',
      expire: 'окончания действия',
      expiry: 'окончания действия',
      report: 'отчёта',
      visit: 'визита',
      last_visit: 'последнего визита'
    },
    wd(k) {
      return this.WD[k] ? this.WD[k] : '«' + k + '»';
    },
    guess(c) {
      const n = c.name.toLowerCase(),
        t = this.typeText(c.type),
        ent = (k) => {
          for (const [a, b] of Object.entries(this.ENT)) if (k.includes(a)) return b;
          return 'связанной записи «' + k + '»';
        };
      let g;
      if (n === 'id') g = 'Уникальный идентификатор записи';
      else if (/_id$|^id_/.test(n)) g = 'Идентификатор ' + ent(n.replace(/_id$|^id_/, ''));
      else if (/^(created|create|inserted|insert)(_at|_date|_dt|_time|_ts)?$/.test(n))
        g = 'Дата и время создания записи';
      else if (/^(updated|update|modified)(_at|_date|_dt|_time|_ts)?$/.test(n))
        g = 'Дата и время последнего изменения записи';
      else if (/^deleted(_at)?$/.test(n)) g = 'Дата и время удаления записи';
      else if (/^(is|has|can|flag)_|_flag$/.test(n) || /логический/.test(t))
        g = 'Признак «' + n.replace(/^(is|has|can)_/, '') + '»: true — да, false — нет';
      else if (/(status|state)/.test(n)) g = 'Статус — перечислите возможные значения и их смысл';
      else if (/(^|_)(type|kind)$/.test(n)) g = 'Тип — перечислите возможные значения';
      else if (/(amount|sum|total|price|cost|revenue|gmv|fee|commission|discount|cashback|balance)/.test(n))
        g =
          'Сумма' +
          (/discount/.test(n)
            ? ' скидки'
            : /fee|commission/.test(n)
              ? ' комиссии'
              : /cashback/.test(n)
                ? ' кэшбэка'
                : '') +
          ', укажите валюту';
      else if (/(qty|quantity|count|cnt|number_of|num_)/.test(n)) g = 'Количество';
      else if (/currency/.test(n)) g = 'Код валюты (например, KZT)';
      else if (/email/.test(n)) g = 'Email';
      else if (/phone|msisdn/.test(n)) g = 'Номер телефона';
      else if (/^(first_name|last_name|middle_name|full_name|name|fio)$/.test(n))
        g = n === 'name' ? 'Название / наименование' : 'ФИО или его часть';
      else if (/city|region|country|address/.test(n)) g = 'Географический атрибут: ' + n.replace(/_/g, ' ');
      else if (/(channel|source|utm|medium|referrer)/.test(n))
        g = 'Канал / источник привлечения — перечислите значения';
      else if (/category|segment|group/.test(n)) g = 'Категория / сегмент — перечислите значения';
      else if (/(lat|latitude|lon|lng|longitude)$/.test(n))
        g = 'Координата (' + (/lat/.test(n) ? 'широта' : 'долгота') + ')';
      else if (/(_at|_ts|_time|_datetime)$/.test(n))
        g = 'Дата и время ' + this.wd(n.replace(/(_at|_ts|_time|_datetime)$/, ''));
      else if (/(_date|_dt|_day)$|^date$/.test(n))
        g = n === 'date' ? 'Дата' : 'Дата ' + this.wd(n.replace(/(_date|_dt|_day)$/, ''));
      else if (/(comment|description|desc|note|text)/.test(n)) g = 'Текстовое описание / комментарий';
      else if (/promo|coupon|voucher/.test(n)) g = 'Промокод';
      else if (/(url|link)/.test(n)) g = 'Ссылка (URL)';
      else g = 'Опишите значения поля';
      return g;
    },
    describe(c) {
      const t = this.typeText(c.type),
        bits = [];
      if (t) bits.push(t);
      if (c.pk) bits.push('первичный ключ');
      else if (c.notNull) bits.push('обязательное');
      if (c.ref) bits.push('ссылка на ' + this.unq(c.ref));
      return (c.comment || this.guess(c)) + (bits.length ? '; ' + bits.join(', ') : '');
    }
  };

  // SQL читается как текст. Сохраняем выражения CREATE TABLE для приложения к DOCX.
  const identifier = '(?:"(?:[^"]|"")+"|`[^`]+`|\\[[^\\]]+\\]|[\\p{L}_][\\p{L}\\w$]*)';
  const qualified = identifier + '(?:\\s*\\.\\s*' + identifier + ')*';
  const normalizeName = (name) =>
    Array.from(name.matchAll(new RegExp(identifier, 'gu')), (x) => DDL.unq(x[0])).join('.');

  function splitSQL(text, delimiter) {
    const pieces = [];
    let quote = '',
      depth = 0,
      start = 0,
      comment = '',
      clean = '';
    const push = (end) => {
      const sql = clean.trim();
      if (sql) pieces.push({ sql, raw: text.slice(start, end).trim() });
      clean = '';
    };
    for (let i = 0; i < text.length; i++) {
      const c = text[i],
        next = text[i + 1];
      if (comment) {
        if (comment === 'line' && c === '\n') {
          comment = '';
          clean += '\n';
        }
        if (comment === 'block' && c === '*' && next === '/') {
          comment = '';
          i++;
        }
        continue;
      }
      if (quote) {
        clean += c;
        if (c === quote) {
          if (next === quote) clean += text[++i];
          else quote = '';
        }
        continue;
      }
      if ((c === '-' && next === '-') || (c === '/' && next === '*')) {
        comment = c === '-' ? 'line' : 'block';
        clean += ' ';
        i++;
        continue;
      }
      if (c === '"' || c === "'" || c === '`' || c === '[') quote = c === '[' ? ']' : c;
      else if (c === '(') depth++;
      else if (c === ')') depth--;
      else if (c === delimiter && depth === 0) {
        push(i);
        start = i + 1;
        continue;
      }
      if (depth < 0) throw new Error('В DDL есть лишняя закрывающая скобка.');
      clean += c;
    }
    if (quote || depth || comment === 'block')
      throw new Error('Проверьте кавычки, комментарии и скобки в DDL.');
    push(text.length);
    return pieces;
  }

  function parseDDL(source) {
    const statements = splitSQL(source, ';');
    const tables = [];
    const notes = [];
    const create = new RegExp(
      '^CREATE\\s+(?:OR\\s+REPLACE\\s+)?(?:(?:GLOBAL|LOCAL)\\s+)?(?:(?:TEMPORARY|TEMP|EXTERNAL|UNLOGGED)\\s+)?TABLE\\s+(?:IF\\s+NOT\\s+EXISTS\\s+)?(' +
        qualified +
        ')\\s*\\(',
      'iu'
    );
    const column = new RegExp('^(' + identifier + ')\\s+([\\s\\S]+)$', 'u');
    const annotation = new RegExp(
      '^COMMENT\\s+ON\\s+(TABLE|COLUMN)\\s+(' + qualified + ")\\s+IS\\s+'((?:[^']|'')*)'",
      'iu'
    );
    for (const { sql, raw } of statements) {
      const match = create.exec(sql);
      if (!match) {
        const note = annotation.exec(sql);
        if (note) notes.push(note);
        continue;
      }
      let depth = 1,
        quote = '',
        i = match[0].length;
      for (; i < sql.length && depth; i++) {
        const c = sql[i];
        if (quote) {
          if (c === quote && sql[i + 1] === quote) i++;
          else if (c === quote) quote = '';
        } else if ("'\u0022\u0060[".includes(c)) quote = c === '[' ? ']' : c;
        else if (c === '(') depth++;
        else if (c === ')') depth--;
      }
      const keys = new Set(),
        columns = [];
      const original = table();
      original.name = normalizeName(match[1]);
      original.ddl = raw + ';';
      original.about = (/\bcomment\s*=?\s*'((?:[^']|'')*)'/i.exec(sql.slice(i))?.[1] || '').replace(
        /''/g,
        "'"
      );
      for (const part of splitSQL(sql.slice(match[0].length, i - 1), ',').map((x) => x.sql)) {
        const primary = /^(?:CONSTRAINT\s+\S+\s+)?PRIMARY\s+KEY\s*\(([^)]*)\)/i.exec(part);
        if (primary) {
          primary[1].split(',').forEach((k) => keys.add(normalizeName(k).toLowerCase()));
          continue;
        }
        if (
          /^(constraint|unique|key|index|foreign|check|fulltext|spatial|period|partition|primary|exclude|like)\b/i.test(
            part
          )
        )
          continue;
        const value = column.exec(part);
        if (!value) continue;
        const rest = value[2].trim();
        const words =
          /\s+(?:not\s+null|null|default|primary|references|comment|constraint|unique|check|auto_increment|autoincrement|generated|identity|collate|codec|ttl|materialized|alias|on\s+update)\b/i;
        columns.push({
          name: DDL.unq(value[1]),
          type: rest.split(words)[0],
          pk: /primary\s+key/i.test(rest),
          notNull: /not\s+null/i.test(rest),
          ref: /references\s+([^\s(]+)/i.exec(rest)?.[1],
          comment: (/\bcomment\s+'((?:[^']|'')*)'/i.exec(rest)?.[1] || '').replace(/''/g, "'")
        });
      }
      columns.forEach((c) => {
        if (keys.has(c.name.toLowerCase())) c.pk = true;
      });
      if (columns.length) tables.push({ original, columns });
    }
    for (const [, type, path, note] of notes) {
      const parts = normalizeName(path).split('.');
      const col = type.toLowerCase() === 'column' ? parts.pop().toLowerCase() : '';
      const full = parts.join('.').toLowerCase();
      const matches = tables.filter(
        ({ original: t }) =>
          t.name.toLowerCase() === full ||
          (parts.length === 1 && t.name.toLowerCase().split('.').pop() === full)
      );
      if (matches.length !== 1) continue;
      const value = note.replace(/''/g, "'");
      if (col) {
        const c = matches[0].columns.find((c) => c.name.toLowerCase() === col);
        if (c) c.comment = value;
      } else matches[0].original.about = value;
    }
    return tables.map(({ original, columns }) => {
      original.fields = columns.map((c) => field(c.name, DDL.describe(c), c.comment ? 'comment' : 'guess'));
      const names = columns.map((c) => c.name.toLowerCase());
      if (names.includes('order_id') && names.includes('amount')) original.kind = 'sales';
      else if (names.includes('marketing_cost') || names.includes('fixed_costs')) original.kind = 'costs';
      else if (names.includes('registered_at') && names.includes('phone_number')) original.kind = 'users';
      return original;
    });
  }

  function fromTemplate(kind) {
    const [, name, about, fields] = signatures[kind];
    return {
      ...table(),
      name,
      about,
      kind,
      fields: fields.map(([name, desc]) => field(name, desc, 'template'))
    };
  }

  function parseList(txt) {
    return txt
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        let cells = line.split('\t');
        if (cells.length < 2) cells = line.split(/\s+[—–-]\s+/);
        if (cells.length < 2) {
          const split = line.indexOf(':');
          cells = split > 0 ? [line.slice(0, split), line.slice(split + 1)] : [line, ''];
        }
        return field(cells[0].trim(), cells.slice(1).join(' ').trim());
      })
      .filter((f) => f.name && !/^(поле|field|название)$/i.test(f.name));
  }

  function memo(data) {
    const author = [data.app.name, data.app.pos, data.app.co]
      .map((x) => x.trim())
      .filter(Boolean)
      .join(', ');
    const topic =
      'Запрос на перенос данных ' + (data.app.co.trim() ? data.app.co.trim() + ' ' : '') + 'в DWH';
    const intro =
      'Прошу организовать перенос данных ' +
      (data.app.co.trim() ? 'компании ' + data.app.co.trim() : 'партнёра') +
      ' в DWH FHO с последующим переносом согласованных витрин в DWH Банка. Ниже приведён перечень таблиц (' +
      data.tables.length +
      '), их полей и описание значений.';
    const heading = (t, i) =>
      'Таблица ' + (i + 1) + '. ' + (t.name.trim() || '…') + (t.about.trim() ? ' — ' + t.about.trim() : '');
    const meta = (t) =>
      'Периодичность обновления: ' +
      t.freq.toLowerCase() +
      '. Количество полей: ' +
      fieldsUsed(t).length +
      '.';
    return { author, topic, intro, heading, meta };
  }

  function preview(data) {
    const m = memo(data);
    return `<article class="tr-paper" aria-label="Предпросмотр документа">
      <p class="tr-paper-ref">Приложение 4 к Правилам предоставления доступов к информационным системам</p>
      <p>АО «Фридом Банк Казахстан»</p><h3>Служебная записка</h3>
      <dl><dt>Кому</dt><dd>Команда DWH FHO</dd><dt>От кого</dt><dd>${escape(m.author || '…')}</dd>
      <dt>Дата</dt><dd>${escape(data.date)}</dd><dt>Тема</dt><dd>${escape(m.topic)}</dd></dl>
      <h4>Описание передаваемых данных</h4><p>${escape(m.intro)}</p><p>${escape(data.just)}</p>
      ${data.tables
        .map(
          (t, i) =>
            `<h4>${escape(m.heading(t, i))}</h4><p>${escape(m.meta(t))}</p><table><thead><tr><th>№</th><th>Поле</th><th>Значения поля</th></tr></thead><tbody>${fieldsUsed(
              t
            )
              .map((f, n) => `<tr><td>${n + 1}</td><td>${escape(f.name)}</td><td>${escape(f.desc)}</td></tr>`)
              .join('')}</tbody></table>`
        )
        .join('')}
      <p>Исполнитель: ${escape(data.app.name || '…')} · ${escape(data.app.phone || '…')}</p>
      ${
        data.tables.some((t) => t.ddl)
          ? '<h4>Приложение. DDL таблиц</h4>' +
            data.tables
              .filter((t) => t.ddl)
              .map((t) => '<pre>' + escape(t.ddl) + '</pre>')
              .join('')
          : ''
      }
    </article>`;
  }

  // Заполняем исходный шаблон банка с сохранением его фирменного оформления.
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
    XS = 'http://www.w3.org/XML/1998/namespace';
  const kids = (el, n) =>
    Array.from(el.childNodes).filter((x) => x.nodeType === 1 && x.localName === n && x.namespaceURI === W);
  const el = (doc, n, attrs) => {
    const e = doc.createElementNS(W, 'w:' + n);
    Object.entries(attrs || {}).forEach(([k, v]) => e.setAttributeNS(W, 'w:' + k, v));
    return e;
  };
  function mkRun(doc, text, o) {
    o = o || {};
    const r = el(doc, 'r'),
      rp = el(doc, 'rPr');
    if (o.b) rp.appendChild(el(doc, 'b'));
    if (o.i) rp.appendChild(el(doc, 'i'));
    rp.appendChild(el(doc, 'sz', { val: o.sz || '24' }));
    r.appendChild(rp);
    const t = el(doc, 't');
    t.setAttributeNS(XS, 'xml:space', 'preserve');
    t.textContent = text;
    r.appendChild(t);
    return r;
  }
  function setPText(p, text, o) {
    Array.from(p.childNodes).forEach((n) => {
      if (n.nodeType === 1 && n.localName !== 'pPr') p.removeChild(n);
    });
    p.appendChild(mkRun(p.ownerDocument, text, o));
  }
  function setCell(tc, text) {
    setPText(kids(tc, 'p')[0], text);
  }
  const pText = (p) =>
    Array.from(p.getElementsByTagNameNS(W, 't'))
      .map((t) => t.textContent)
      .join('');
  function para(doc, text, o) {
    const p = el(doc, 'p'),
      pp = el(doc, 'pPr');
    pp.appendChild(el(doc, 'spacing', { before: o.before || '0', after: o.after || '0' }));
    if (o.keep) pp.appendChild(el(doc, 'keepNext'));
    p.appendChild(pp);
    p.appendChild(mkRun(doc, text, o));
    return p;
  }
  function cell(doc, w, text, o) {
    const tc = el(doc, 'tc'),
      pr = el(doc, 'tcPr');
    pr.appendChild(el(doc, 'tcW', { w: String(w), type: 'dxa' }));
    if (o && o.shade) pr.appendChild(el(doc, 'shd', { val: 'clear', color: 'auto', fill: 'F2F2F2' }));
    tc.appendChild(pr);
    const p = el(doc, 'p'),
      pp = el(doc, 'pPr');
    pp.appendChild(el(doc, 'spacing', { before: '40', after: '40' }));
    pp.appendChild(el(doc, 'ind', { left: '98', right: '98' }));
    if (o && o.center) pp.appendChild(el(doc, 'jc', { val: 'center' }));
    p.appendChild(pp);
    p.appendChild(mkRun(doc, text, { b: o && o.b, sz: '22' }));
    tc.appendChild(p);
    return tc;
  }
  function fieldTable(doc, tplTbl, t) {
    const tbl = el(doc, 'tbl');
    tbl.appendChild(kids(tplTbl, 'tblPr')[0].cloneNode(true));
    const Wd = [620, 2900, 5506],
      g = el(doc, 'tblGrid');
    Wd.forEach((w) => g.appendChild(el(doc, 'gridCol', { w: String(w) })));
    tbl.appendChild(g);
    const row = (vals, o) => {
      const tr = el(doc, 'tr');
      if (o.h) {
        const trPr = el(doc, 'trPr');
        trPr.appendChild(el(doc, 'tblHeader'));
        tr.appendChild(trPr);
      }
      vals.forEach((v, i) =>
        tr.appendChild(cell(doc, Wd[i], v, { b: o.h || i === 1, shade: o.h, center: i === 0 }))
      );
      tbl.appendChild(tr);
    };
    row(['№', 'Поле', 'Значения поля'], { h: true });
    fieldsUsed(t).forEach((f, j) => row([String(j + 1), f.name.trim(), f.desc.trim()], {}));
    return tbl;
  }
  async function buildDocx(S) {
    const m = memo(S);
    const bin = atob(window.AnalyticsAssets.tpl),
      u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    const zip = await JSZip.loadAsync(u),
      doc = new DOMParser().parseFromString(
        await zip.file('word/document.xml').async('string'),
        'application/xml'
      );
    const body = doc.getElementsByTagNameNS(W, 'body')[0],
      tbls = kids(body, 'tbl'),
      head = tbls[0],
      emp = tbls[1],
      rows = kids(head, 'tr');
    const r1 = rows[1],
      trPr = kids(r1, 'trPr')[0];
    if (trPr)
      kids(trPr, 'gridAfter')
        .concat(kids(trPr, 'wAfter'))
        .forEach((n) => trPr.removeChild(n));
    if (kids(r1, 'tc').length < 2) r1.appendChild(kids(rows[2], 'tc')[1].cloneNode(true));
    setCell(kids(rows[0], 'tc')[1], 'Команда DWH FHO');
    setCell(kids(r1, 'tc')[1], m.author);
    setCell(kids(rows[2], 'tc')[1], S.date);
    setCell(kids(rows[3], 'tc')[1], m.topic);
    const ps = kids(body, 'p');
    const hi = ps.findIndex((p) => pText(p).startsWith('Подробное обоснование'));
    if (hi >= 0) setPText(ps[hi], 'Описание передаваемых данных', { b: true });
    const pi = ps.findIndex((p) => pText(p).includes('прошу предоставить доступ'));
    setPText(ps[pi], m.intro);
    setPText(ps[pi + 1], S.just.trim());
    const anchor = emp.nextSibling;
    S.tables.forEach((t, i) => {
      body.insertBefore(
        para(doc, m.heading(t, i), { b: true, before: i ? '280' : '160', after: '40', keep: true }),
        anchor
      );
      body.insertBefore(para(doc, m.meta(t), { i: true, sz: '22', after: '80', keep: true }), anchor);
      body.insertBefore(fieldTable(doc, emp, t), anchor);
    });
    body.removeChild(emp);
    const ex = kids(body, 'p').find((p) => pText(p).startsWith('Исполнитель'));
    if (ex) {
      const pp = kids(ex, 'pPr')[0];
      if (pp) {
        kids(pp, 'ind').forEach((n) => pp.removeChild(n));
        pp.appendChild(el(doc, 'spacing', { before: '240' }));
      }
      setPText(ex, 'Исполнитель: ' + S.app.name.trim() + '   тел. ' + S.app.phone.trim());
    }

    const withDDL = S.tables.filter((t) => t.ddl);
    if (withDDL.length) {
      const sect = kids(body, 'sectPr')[0];
      const pb = el(doc, 'p');
      const r = el(doc, 'r');
      r.appendChild(el(doc, 'br', { type: 'page' }));
      pb.appendChild(r);
      body.insertBefore(pb, sect);
      body.insertBefore(para(doc, 'Приложение. DDL таблиц', { b: true, after: '120' }), sect);
      withDDL.forEach((t) => {
        body.insertBefore(para(doc, t.name, { b: true, before: '160', after: '60', keep: true }), sect);
        t.ddl.split(/\r?\n/).forEach((line) => {
          const p = para(doc, line || ' ', { sz: '18' });
          const rp = p.getElementsByTagNameNS(W, 'rPr')[0];
          const rf = el(doc, 'rFonts', { ascii: 'Courier New', hAnsi: 'Courier New', cs: 'Courier New' });
          rp.insertBefore(rf, rp.firstChild);
          body.insertBefore(p, sect);
        });
      });
    }
    zip.file('word/document.xml', new XMLSerializer().serializeToString(doc));
    return zip.generateAsync({
      type: 'blob',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    });
  }

  async function downloadSnapshot(snap) {
    const blob = await buildDocx(snap);
    const anchor = document.createElement('a');
    const objectURL = URL.createObjectURL(blob);
    anchor.href = objectURL;
    anchor.download =
      'Заявка на перенос данных в DWH — ' +
      snap.app.co.trim().replace(/[\\/:*?"<>|]/g, ' ') +
      ' — ' +
      snap.date +
      '.docx';
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(objectURL), 30000);
  }

  function init(ctx) {
    const s = ctx.state;
    s.tables ||= [];
    s.history ||= [];
    s.just ??= defaultPurpose;
    s.app ||= {};
    const contact = ctx.appState?.modules?.access?.applicant || {};
    for (const key of ['name', 'pos', 'co', 'phone']) {
      if (!(key in s.app)) s.app[key] = contact[key] || '';
      else if (!s.app[key] && !s.appEdited?.[key] && contact[key]) s.app[key] = contact[key];
    }
  }

  function render(ctx) {
    init(ctx);
    const s = ctx.state,
      root = document.createElement('div');
    root.className = 'tr-host';
    ctx.root.replaceChildren(root);
    const ui = {
      mode: '',
      error: '',
      paste: false,
      menu: false,
      contacts: false,
      purpose: false,
      preview: false,
      busy: false,
      expandedFields: new Set()
    };
    let request = requests[s.requestedReport];
    if (request && s.showReceipt) {
      // Сформированный документ остаётся в истории. Отдельный черновик не очищаем.
      const latest = s.history[0];
      if (latest && JSON.stringify(s.tables) === JSON.stringify(latest.tables)) {
        s.tables = [];
        s.active = '';
      }
      s.showReceipt = false;
      ctx.save();
    }
    const current = () => s.tables.find((t) => t.id === s.active) || s.tables[0];
    const today = () =>
      new Intl.DateTimeFormat('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        timeZone: 'Asia/Almaty'
      }).format(new Date());
    const data = () => ({ app: s.app, just: s.just, tables: s.tables, date: today() });
    const has = (kind) => s.tables.some((t) => t.kind === kind);
    const allContacts = () =>
      Object.values(s.app).every((v) => String(v).trim()) && s.app.phone.replace(/\D/g, '').length >= 10;
    ui.contacts = !allContacts();
    const schema = (name) => {
      const t = fromTemplate(name);
      s.tables.push(t);
      s.active = t.id;
      s.showReceipt = false;
      return t;
    };
    const b = (action, label, cls = '', attrs = '') =>
      `<button type="button" class="btn ${cls}" data-action="${action}" ${attrs}>${label}</button>`;
    const chevron = '<span class="tr-chevron" aria-hidden="true">›</span>';
    const names = ['name', 'pos', 'co', 'phone'];
    const contactLabels = ['ФИО', 'Должность', 'Компания', 'Мобильный телефон'];
    const reviewCount = (t) => t.fields.filter((f) => f.source === 'guess').length;

    function check() {
      if (!s.tables.length) return { error: 'Укажите хотя бы одну таблицу.' };
      const seen = new Set();
      for (const t of s.tables) {
        if (!t.name.trim())
          return { table: t, target: '[data-table-field="name"]', error: 'Укажите название таблицы.' };
        if (seen.has(t.name.trim().toLowerCase()))
          return {
            table: t,
            target: '[data-table-field="name"]',
            error: 'Имя таблицы уже используется в заявке.'
          };
        seen.add(t.name.trim().toLowerCase());
        const used = fieldsUsed(t);
        if (!used.length)
          return {
            table: t,
            target: '[data-col="name"]',
            error: 'Добавьте хотя бы одно поле и опишите его значения.'
          };
        const fields = new Set();
        for (const f of used) {
          const duplicate = fields.has(f.name.trim().toLowerCase());
          if (!f.name.trim() || !f.desc.trim() || duplicate)
            return {
              table: t,
              target: `[data-fid="${f.id}"][data-col="${!f.name.trim() || duplicate ? 'name' : 'desc'}"]`,
              error: duplicate
                ? 'Имя поля повторяется в таблице.'
                : !f.name.trim()
                  ? 'Укажите название поля.'
                  : 'Опишите значения поля.'
            };
          fields.add(f.name.trim().toLowerCase());
        }
      }
      for (const key of names) {
        if (!s.app[key].trim() || (key === 'phone' && s.app.phone.replace(/\D/g, '').length < 10)) {
          return {
            contacts: true,
            target: `[data-contact="${key}"]`,
            error:
              key === 'phone'
                ? 'Введите номер телефона с кодом страны.'
                : 'Заполните поле «' + contactLabels[names.indexOf(key)] + '».'
          };
        }
      }
      if (!s.just.trim())
        return { purpose: true, target: '[data-purpose]', error: 'Опишите цель передачи данных.' };
    }

    function preparedData() {
      const docs = new Map();
      const missing = [];
      for (const kind of request?.kinds || []) {
        const index = s.history.findIndex((snapshot) => snapshot.tables.some((t) => t.kind === kind));
        if (index >= 0) {
          if (!docs.has(index)) docs.set(index, []);
          docs.get(index).push(kind);
        } else if (!has(kind)) missing.push(kind);
      }
      return { docs, missing };
    }

    function reportContext() {
      if (!request) return '';
      const { docs, missing } = preparedData();
      const covered = [...docs.values()].flat().length === request.kinds.length;
      const prompt = missing.length
        ? 'Добавьте ' +
          missing.map((k) => signatures[k][0].toLowerCase()).join(' и ') +
          ' в заявку на перенос.'
        : covered
          ? 'Документы подготовлены. Отчёт откроется после подтверждения переноса.'
          : 'Схемы добавлены в черновик. Проверьте поля и сформируйте документ.';
      return `<div class="tr-report-context"><div class="tr-request"><div><strong>Для отчёта «${escape(request.title)}»</strong><p>${escape(prompt)}</p></div>
        ${missing.length ? b('requested', missing.length > 1 ? 'Добавить обе схемы' : 'Взять схему', 'subtle') : ''}</div>
        ${[...docs]
          .map(
            ([
              index,
              kinds
            ]) => `<div class="tr-prev-doc"><div><strong>${escape(kinds.map((k) => signatures[k][0]).join(' и '))}</strong><small>Заявка от ${escape(s.history[index].date)}</small></div>
        ${b('archive-preview', ui.historicalPreview === index ? 'Скрыть' : 'Просмотр', 'subtle', 'data-index="' + index + '" aria-expanded="' + (ui.historicalPreview === index) + '"')}
        ${b('download', 'Скачать DOCX', 'subtle', 'data-index="' + index + '"')}</div>
        ${ui.historicalPreview === index ? preview(s.history[index]) : ''}`
          )
          .join('')}</div>`;
    }

    function controls() {
      return `${reportContext()}
        <div class="tr-command">
          <input data-file type="file" accept=".sql,.ddl,.txt,text/plain,application/sql" hidden>
          ${b('upload', 'Загрузить DDL', s.tables.length ? 'subtle' : 'primary')}
          ${b('sql', 'Вставить SQL', 'subtle', 'aria-expanded="' + (ui.mode === 'sql') + '"')}
          ${b('manual', 'Добавить вручную', 'subtle')}
          ${s.tables.length ? b('templates', 'Из шаблона', 'subtle', 'aria-expanded="' + ui.menu + '"') : ''}
        </div>
        ${
          ui.menu
            ? `<div class="tr-templates" aria-label="Готовые схемы">${Object.entries(signatures)
                .map(([k, v]) =>
                  b('template', escape(v[0]), 'subtle', 'data-kind="' + k + '"' + (has(k) ? ' disabled' : ''))
                )
                .join('')}</div>`
            : ''
        }
        ${ui.mode === 'sql' ? `<div class="tr-import"><label class="field"><span>SQL с описанием таблиц</span><textarea data-sql rows="4" spellcheck="false" placeholder="CREATE TABLE orders (order_id BIGINT PRIMARY KEY, amount DECIMAL(12,2));">${escape(s.sql || '')}</textarea></label><div class="actions">${b('apply-sql', 'Разобрать DDL', 'primary')}${b('sql', 'Закрыть', 'subtle')}</div></div>` : ''}
      `;
    }

    function editor(t) {
      const guessed = reviewCount(t);
      const fieldRows = t.fields.map(
        (f, i) => `<div class="tr-grid-row">
          <input aria-label="Название поля ${i + 1}" data-fid="${f.id}" data-col="name" value="${escape(f.name)}" placeholder="order_id" spellcheck="false">
          <div class="tr-desc"><textarea aria-label="Значения поля ${i + 1}" rows="1" data-fid="${f.id}" data-col="desc" placeholder="Идентификатор заказа">${escape(f.desc)}</textarea>${f.source === 'guess' ? '<small>Проверьте описание из DDL</small>' : f.source === 'comment' ? '<small>Комментарий из DDL</small>' : ''}</div>
          ${b('remove-field', '×', 'tr-icon', 'data-fid="' + f.id + '" aria-label="Удалить поле ' + (i + 1) + '"')}
        </div>`
      );
      const rows =
        fieldRows.length <= 8
          ? fieldRows.join('')
          : fieldRows.slice(0, 5).join('') +
            `<details class="tr-extra-fields" data-extra="${t.id}" ${ui.expandedFields.has(t.id) ? 'open' : ''}>
        <summary>Остальные поля (${fieldRows.length - 5})</summary><div class="tr-grid-rows">${fieldRows.slice(5).join('')}</div></details>`;
      return `<div class="tr-editor">
        <div class="tr-fields">
          <label class="field"><span>Название таблицы</span><input spellcheck="false" data-table-field="name" value="${escape(t.name)}" placeholder="orders" required></label>
          <label class="field"><span>Обновление</span><select data-table-field="freq">${frequencies.map((f) => '<option' + (t.freq === f ? ' selected' : '') + '>' + f + '</option>').join('')}</select></label>
        </div>
        <label class="field"><span>Содержимое <small>по желанию</small></span><input data-table-field="about" value="${escape(t.about)}" placeholder="Например, заказы и их статусы"></label>
        <div class="tr-list-title"><strong>Поля таблицы</strong>${b('paste', 'Вставить из Excel', 'subtle', 'aria-expanded="' + ui.paste + '"')}</div>
        ${ui.paste ? `<div class="tr-import"><label class="field"><span>Название и описание поля, по одному полю в строке</span><textarea data-paste rows="3" placeholder="order_id — Идентификатор заказа&#10;amount — Сумма в тенге">${escape(t.pasteDraft || '')}</textarea></label><p class="muted">Подойдут два столбца из Excel или строки с тире и двоеточием.</p>${b('apply-paste', 'Добавить поля', 'primary')}</div>` : ''}
        <div class="tr-grid-headers" aria-hidden="true"><span>Название</span><span>Значения поля</span></div>
        <div class="tr-grid-rows">${rows}</div>
        <div class="tr-command tr-editor-end">${b('field', '+ Добавить поле', 'subtle')}${guessed ? b('review', 'Описания проверены', 'subtle', 'data-review') : ''}${b('remove-table', 'Удалить таблицу', 'subtle tr-danger')}</div>
      </div>`;
    }

    function tablePanel() {
      const count = s.tables.reduce((sum, t) => sum + fieldsUsed(t).length, 0);
      return `<section class="panel tr-section"><div class="tr-heading"><div><h2>Таблицы для передачи</h2><p>${s.tables.length ? escape(tableCount(s.tables.length) + ' · ' + fieldCount(count)) : 'Добавьте структуру своей базы из SQL-файла или выберите готовую схему ниже.'}</p></div>${s.tables.length ? b('to-request', 'К заявке ↓', 'subtle') : ''}</div>
        ${controls()}
        ${ui.undo ? `<div class="tr-undo">Удалено: ${escape(ui.undo.label)} ${b('undo', 'Отменить', 'subtle')}</div>` : ''}
        ${s.tables.length ? `<div class="tr-switch" aria-label="Таблицы в заявке">${s.tables.map((t, i) => b('switch', escape(t.name || 'Таблица ' + (i + 1)), t.id === current().id ? 'tr-selected' : 'subtle', 'data-tid="' + t.id + '" aria-pressed="' + (t.id === current().id) + '"')).join('')}</div>${editor(current())}` : ''}</section>`;
    }

    function starters() {
      const descriptions = {
        users: 'Портрет клиента',
        sales: 'Продажи и повторные покупки',
        costs: 'Финансовая модель вместе с продажами'
      };
      const symbols = {
        users:
          '<circle cx="9" cy="8" r="3"/><path d="M3 18c0-3 2.4-5 6-5s6 2 6 5m1-13c3 1 3 5 0 6m1 3c2 .5 3 2 3 4"/>',
        sales: '<path d="M4 8h16l-2 11H6L4 8Zm4 0a4 4 0 0 1 8 0"/>',
        costs: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 9h16m-5 4h5"/>'
      };
      return `<section class="panel tr-section"><div class="tr-heading"><div><h2>Готовые схемы</h2><p>Выберите схему, чтобы добавить таблицу с заполненными полями.</p></div></div>
        <div class="tr-starters">${['users', 'sales', 'costs']
          .map((k) => {
            const [label, sqlName, , rows] = signatures[k];
            return `<button type="button" class="tr-starter" data-action="template" data-kind="${k}" aria-label="Взять схему: ${escape(label)}">
          <span class="tr-card-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65">${symbols[k]}</svg></span>
          <span class="tr-card-name"><strong>${escape(label)}</strong><small>${escape(descriptions[k])}</small></span>
          <span class="tr-starter-cols"><code>${escape(sqlName)}</code><small>${fieldCount(rows.length)}</small></span><span class="tr-card-arrow" aria-hidden="true">+</span>
          </button>`;
          })
          .join('')}</div></section>`;
    }

    function details() {
      const display = [s.app.name, s.app.co].filter(Boolean).join(' · ');
      return `<section class="panel tr-section tr-details">
        <div class="tr-heading"><div><h2>Заявка в DWH FHO</h2><p>Одна служебная записка на все выбранные таблицы.</p></div></div>
        <button class="tr-disclose" data-action="contacts" aria-expanded="${ui.contacts}"><span><strong>Заявитель</strong><small>${escape(display || 'ФИО, должность, компания и телефон')}</small></span>${chevron}</button>
        ${ui.contacts ? `<div class="tr-fields tr-contact">${names.map((k, i) => `<label class="field"><span>${contactLabels[i]}</span><input required type="${k === 'phone' ? 'tel' : 'text'}" data-contact="${k}" value="${escape(s.app[k])}" autocomplete="${['name', 'organization-title', 'organization', 'tel'][i]}"></label>`).join('')}</div>` : ''}
        <button class="tr-disclose" data-action="purpose" aria-expanded="${ui.purpose}"><span><strong>Цель передачи</strong><small>${escape(s.just === defaultPurpose ? 'Продуктовая отчётность и сопоставление данных' : s.just || 'Опишите назначение данных')}</small></span>${chevron}</button>
        ${ui.purpose ? '<label class="field tr-contact"><span>Для чего нужны данные</span><textarea data-purpose rows="3" required>' + escape(s.just) + '</textarea></label>' : ''}
        <button class="tr-disclose" data-action="preview" aria-expanded="${ui.preview}"><span><strong>Предпросмотр документа</strong><small>Приложение 4 · DOCX</small></span>${chevron}</button>
        ${ui.preview ? '<div data-preview>' + preview(data()) + '</div>' : ''}
        <div class="tr-footer">${b('generate', ui.busy ? 'Формируем…' : 'Сформировать DOCX', 'primary', ui.busy ? 'disabled' : '')}</div>
      </section>`;
    }

    function history() {
      if (!s.history.length) return '';
      return `<section class="panel tr-section"><div class="tr-heading"><h2>Сформированные заявки</h2></div>
        ${s.history
          .map(
            (
              h,
              i
            ) => `<div class="tr-history"><div><strong>${escape(h.tables.map((t) => t.name).join(', '))}</strong><small>${escape(h.date)} · ${escape(tableCount(h.tables.length))} · ${escape(fieldCount(h.tables.reduce((n, t) => n + fieldsUsed(t).length, 0)))}</small></div>
        ${b('download', 'Скачать DOCX', 'subtle', 'data-index="' + i + '"')}</div>`
          )
          .join('')}</section>`;
    }

    function receipt() {
      const latest = s.history[0];
      return `<section class="panel tr-section"><div class="tr-receipt"><span aria-hidden="true">✓</span><div><h2>Заявка сформирована</h2><p>Подпишите документ и направьте его команде DWH FHO. После подтверждения переноса соответствующие отчёты станут доступны.</p></div></div>
      <div class="tr-file"><strong>${escape(latest.tables.map((t) => t.name).join(', '))}</strong><small>${escape(latest.date)} · ${escape(tableCount(latest.tables.length))} · DOCX</small></div>
      <div class="tr-command">${b('download', 'Скачать ещё раз', 'primary', 'data-index="0"')}${b('reports', requests[latest.reportOrigin] ? 'К отчёту «' + escape(requests[latest.reportOrigin].title) + '»' : 'К отчётам', 'subtle')}${b('edit', 'Изменить заявку', 'subtle')}${b('new', 'Новая заявка', 'subtle')}</div></section>`;
    }

    function paint(focusSel) {
      const receiptView = s.showReceipt && s.history.length;
      const archived = !receiptView && request && !s.tables.length && !preparedData().missing.length;
      const documents = archived
        ? `<section class="panel tr-section"><div class="tr-heading"><h2>Документы для передачи</h2></div>${reportContext()}<div class="tr-command">${b('reports', 'К отчёту «' + escape(request.title) + '»', 'subtle')}${b('new', 'Новая заявка', 'subtle')}</div></section>`
        : '';
      const content = receiptView
        ? receipt()
        : archived
          ? documents
          : tablePanel() + (s.tables.length ? details() : starters());
      root.innerHTML = `<div class="tr-work">${content}
        ${ui.error ? '<div class="tr-error" role="alert">' + escape(ui.error) + '</div>' : ''}
        ${s.history.length && !archived && (!receiptView || s.history.length > 1) ? history() : ''}</div>`;
      if (focusSel) {
        const target = root.querySelector(focusSel);
        const fold = target?.closest('details[data-extra]');
        if (fold) {
          fold.open = true;
          ui.expandedFields.add(fold.dataset.extra);
        }
        target?.focus();
      }
    }

    function change() {
      ctx.save();
    }
    function refresh(focusSel) {
      change();
      paint(focusSel);
    }
    function showError(msg, target) {
      ui.error = msg;
      paint(target);
      const input = target && root.querySelector(target);
      if (input) {
        input.setAttribute('aria-invalid', 'true');
        const warning = root.querySelector('.tr-error');
        if (warning) {
          warning.id = 'tr-error-detail';
          input.setAttribute('aria-describedby', warning.id);
          input.closest('.field, .tr-grid-row')?.after(warning);
        }
      } else root.querySelector('.tr-error')?.scrollIntoView({ block: 'nearest' });
    }
    function applySQL(sql) {
      const parsed = parseDDL(sql);
      if (!parsed.length) throw new Error('В DDL не найдено CREATE TABLE с полями. Проверьте структуру SQL.');
      const unique = new Set(s.tables.map((t) => t.name.toLowerCase()));
      const duplicate = parsed.find((t) => {
        const key = t.name.toLowerCase();
        if (unique.has(key)) return true;
        unique.add(key);
        return false;
      });
      if (duplicate)
        throw new Error(
          'Таблица «' + duplicate.name + '» уже есть в заявке или повторяется в SQL. Проверьте имена таблиц.'
        );
      s.tables.push(...parsed);
      s.active = parsed[0].id;
      s.sql = '';
      ui.mode = '';
      ui.error = '';
      ui.menu = false;
      s.showReceipt = false;
      refresh('[data-table-field="name"]');
      ctx.notify('Структура импортирована. Проверьте описания полей.');
    }

    paint();
    root.addEventListener(
      'toggle',
      ({ target }) => {
        if (!target.matches?.('details[data-extra]')) return;
        if (target.open) ui.expandedFields.add(target.dataset.extra);
        else ui.expandedFields.delete(target.dataset.extra);
      },
      true
    );
    root.addEventListener('input', (event) => {
      const el = event.target,
        t = current();
      if (el.matches('[data-table-field]')) {
        t[el.dataset.tableField] = el.value;
        if (el.dataset.tableField === 'name') {
          const button = root.querySelector('[data-action="switch"][aria-pressed="true"]');
          if (button) button.textContent = el.value || 'Таблица ' + (s.tables.indexOf(t) + 1);
        }
      } else if (el.matches('[data-col]')) {
        const f = t.fields.find((row) => row.id === el.dataset.fid);
        f[el.dataset.col] = el.value;
        if (el.dataset.col === 'desc' && f.source) {
          f.source = '';
          el.nextElementSibling?.remove();
          if (!reviewCount(t)) root.querySelector('[data-review]')?.remove();
        }
      } else if (el.matches('[data-contact]')) {
        const k = el.dataset.contact;
        s.app[k] = el.value;
        (s.appEdited ||= {})[k] = true;
        const summary = root.querySelector('[data-action="contacts"] small');
        if (summary)
          summary.textContent =
            [s.app.name, s.app.co].filter(Boolean).join(' · ') || 'ФИО, должность, компания и телефон';
      } else if (el.matches('[data-purpose]')) {
        s.just = el.value;
        const summary = root.querySelector('[data-action="purpose"] small');
        if (summary) summary.textContent = el.value || 'Опишите назначение данных';
      } else if (el.matches('[data-sql]')) s.sql = el.value;
      else if (el.matches('[data-paste]')) t.pasteDraft = el.value;
      else return;
      ui.error = '';
      root.querySelector('.tr-error')?.remove();
      el.removeAttribute('aria-invalid');
      el.removeAttribute('aria-describedby');
      if (ui.preview) root.querySelector('[data-preview]').innerHTML = preview(data());
      change();
    });

    async function file(input) {
      if (!input) return;
      try {
        if (input.size > 2e6)
          throw new Error('Файл больше 2 МБ. Загрузите файл со схемой или вставьте нужные CREATE TABLE.');
        const text = await input.text();
        applySQL(text);
      } catch (e) {
        showError(e.message);
      }
    }
    root.addEventListener('change', (event) => {
      if (event.target.matches('[data-file]')) file(event.target.files[0]);
    });
    root.addEventListener('dragover', (event) => {
      if (event.dataTransfer.types.includes('Files') && !s.showReceipt) event.preventDefault();
    });
    root.addEventListener('drop', (event) => {
      if (event.dataTransfer.files.length && !s.showReceipt) {
        event.preventDefault();
        file(event.dataTransfer.files[0]);
      }
    });

    root.addEventListener('click', async (event) => {
      const button = event.target.closest('[data-action]');
      if (!button || button.disabled) return;
      const action = button.dataset.action,
        t = current();
      ui.error = '';
      let focus;
      try {
        switch (action) {
          case 'to-request': {
            const next = root.querySelector(
              ui.contacts && !allContacts() ? '[data-contact="name"]' : '[data-action="generate"]'
            );
            next?.focus({ preventScroll: true });
            root.querySelector('.tr-details')?.scrollIntoView({ block: 'start' });
            return;
          }
          case 'upload':
            root.querySelector('[data-file]').click();
            return;
          case 'sql':
            ui.mode = ui.mode === 'sql' ? '' : 'sql';
            if (ui.mode) {
              ui.menu = false;
              focus = '[data-sql]';
            }
            break;
          case 'apply-sql':
            applySQL(s.sql || '');
            return;
          case 'templates':
            ui.menu = !ui.menu;
            if (ui.menu) ui.mode = '';
            break;
          case 'template':
            if (button.dataset.kind in signatures && !has(button.dataset.kind)) schema(button.dataset.kind);
            ui.menu = false;
            ui.mode = '';
            focus = '[data-table-field="name"]';
            break;
          case 'requested': {
            const added = preparedData().missing.map((k) => schema(k));
            if (added.length) s.active = added[0].id;
            focus = '[data-table-field="name"]';
            break;
          }
          case 'manual': {
            const added = table();
            s.tables.push(added);
            s.active = added.id;
            ui.menu = false;
            ui.mode = '';
            focus = '[data-table-field="name"]';
            break;
          }
          case 'switch':
            s.active = button.dataset.tid;
            ui.paste = false;
            break;
          case 'field': {
            const f = field();
            t.fields.push(f);
            focus = `[data-fid="${f.id}"][data-col="name"]`;
            break;
          }
          case 'remove-field': {
            const index = t.fields.findIndex((row) => row.id === button.dataset.fid);
            const [removed] = t.fields.splice(index, 1);
            if (!t.fields.length) t.fields.push(field());
            ui.undo = {
              label: removed.name || 'поле',
              restore() {
                if (!fieldsUsed(t).length) t.fields = [];
                t.fields.splice(index, 0, removed);
                s.active = t.id;
              }
            };
            break;
          }
          case 'remove-table': {
            const index = s.tables.indexOf(t);
            s.tables.splice(index, 1);
            s.active = s.tables[Math.min(index, s.tables.length - 1)]?.id;
            ui.undo = {
              label: t.name || 'таблица',
              restore() {
                s.tables.splice(index, 0, t);
                s.active = t.id;
              }
            };
            break;
          }
          case 'undo':
            ui.undo.restore();
            ui.undo = null;
            break;
          case 'paste':
            ui.paste = !ui.paste;
            if (ui.paste) focus = '[data-paste]';
            break;
          case 'apply-paste': {
            const added = parseList(t.pasteDraft || '');
            if (!added.length) {
              showError('Вставьте хотя бы одну строку с названием поля.', '[data-paste]');
              return;
            }
            t.fields = fieldsUsed(t).concat(added);
            ui.paste = false;
            t.pasteDraft = '';
            ctx.notify('Добавлено: ' + fieldCount(added.length));
            break;
          }
          case 'review':
            t.fields.forEach((f) => {
              if (f.source === 'guess') f.source = '';
            });
            ctx.notify('Проверка описаний отмечена');
            break;
          case 'contacts':
            ui.contacts = !ui.contacts;
            if (ui.contacts) focus = '[data-contact="name"]';
            break;
          case 'purpose':
            ui.purpose = !ui.purpose;
            if (ui.purpose) focus = '[data-purpose]';
            break;
          case 'preview':
            ui.preview = !ui.preview;
            break;
          case 'generate': {
            if (ui.busy) return;
            const missing = check();
            if (missing) {
              if (missing.table) s.active = missing.table.id;
              if (missing.contacts) ui.contacts = true;
              if (missing.purpose) ui.purpose = true;
              showError(missing.error, missing.target);
              return;
            }
            ui.busy = true;
            button.disabled = true;
            button.textContent = 'Формируем…';
            const snapshot = JSON.parse(JSON.stringify(data()));
            snapshot.reportOrigin = s.requestedReport || s.draftOrigin || null;
            await downloadSnapshot(snapshot);
            s.history.unshift(snapshot);
            s.showReceipt = true;
            request = null;
            s.requestedReport = '';
            ui.busy = false;
            change();
            ctx.complete(true);
            ctx.notify('Документ сформирован');
            break;
          }
          case 'archive-preview': {
            const index = Number(button.dataset.index);
            ui.historicalPreview = ui.historicalPreview === index ? -1 : index;
            break;
          }
          case 'download':
            await downloadSnapshot(s.history[Number(button.dataset.index)]);
            return;
          case 'new':
            s.draftOrigin = null;
            s.tables = [];
            s.active = '';
            s.sql = '';
            request = null;
            s.requestedReport = '';
            s.just = defaultPurpose;
            s.showReceipt = false;
            ui.preview = false;
            ui.menu = false;
            ui.undo = null;
            ui.contacts = !allContacts();
            break;
          case 'edit':
            s.draftOrigin = s.history[0]?.reportOrigin || null;
            s.showReceipt = false;
            break;
          case 'reports': {
            const origin = s.requestedReport || s.history[0]?.reportOrigin;
            ctx.navigate(requests[origin] ? 'reports/' + origin : 'reports');
            return;
          }
          default:
            return;
        }
        refresh(focus);
      } catch (error) {
        ui.busy = false;
        showError(
          action === 'download' || action === 'generate'
            ? 'Не удалось сформировать DOCX. Проверьте доступность сохранения и повторите.'
            : error.message,
          action === 'apply-sql' ? '[data-sql]' : ''
        );
        if (action === 'download' || action === 'generate') console.error('DWH DOCX', error);
      }
    });
  }

  (window.AnalyticsModules ||= {}).transfer = { render, downloadSnapshot };
})();
