(() => {
  'use strict';

  const platforms = [
    { id: 'tunnel', title: 'VPN-туннель', detail: 'Защищённая передача данных в DWH и Freedom Profile' },
    {
      id: 'amplitude',
      title: 'Amplitude',
      detail: 'События и поведение в мини-приложении',
      url: 'https://app.amplitude.com/'
    },
    {
      id: 'appsflyer',
      title: 'AppsFlyer',
      detail: 'Источники трафика и атрибуция',
      url: 'https://hq1.appsflyer.com/'
    },
    {
      id: 'profile',
      title: 'Freedom Profile',
      detail: 'Портрет клиента и выборки аудиторий',
      url: 'https://profile-admin-test.freedombank.kz/'
    }
  ];
  const reviewers = [
    { id: 'bolat', name: 'Болат А.А.', role: 'Аналитик данных УПА ДЦП' },
    { id: 'lyan', name: 'Лян И.Э.', role: 'Начальник Управления продуктовой аналитики SuperApp' }
  ];
  const employeeKeys = ['name', 'pos', 'co', 'dep', 'phone', 'email'];
  const labels = {
    name: 'ФИО',
    pos: 'Должность',
    co: 'Компания',
    dep: 'Подразделение',
    phone: 'Телефон',
    email: 'Рабочая почта'
  };
  const hints = {
    name: 'Фамилия, имя, отчество',
    co: 'Юридическое наименование',
    pos: 'Например, продуктовый аналитик',
    phone: '+7 700 000 00 00',
    email: 'name@company.kz'
  };
  const defaultPurpose =
    'Доступ необходим для работы с аналитикой продукта в рамках интеграции с Freedom SuperApp.';
  const escape = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    );
  const today = (date) =>
    new Date(date || Date.now()).toLocaleDateString('ru-RU', { timeZone: 'Asia/Almaty' });
  const identifier = () =>
    globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const blankEmployee = (co) => ({ id: identifier(), name: '', pos: '', co, dep: '', phone: '', email: '' });
  const services = (s) => platforms.filter((platform) => s.platforms.includes(platform.id));
  const systems = (s) => services(s).filter((platform) => platform.url);
  const needsTunnel = (s) => s.platforms.includes('tunnel');
  const recipients = (s) => (s.includeApplicant ? [s.applicant, ...s.employees] : s.employees);

  function initialize(s) {
    s.status ??= 'draft';
    s.platforms ??= [];
    s.applicant ??= { name: '', pos: '', co: '', dep: '', phone: '', email: '' };
    s.employees ??= [];
    s.includeApplicant ??= true;
    s.purpose ??= defaultPurpose;
    s.network ??= { vpn: '', peer: '', nets: '', destinations: '' };
    s.approvals ??= {};
    s.grantedPlatforms ??= [];
    s.approvedRequests ??= [];
  }

  const granted = (s) => new Set([...s.grantedPlatforms, ...(s.status === 'approved' ? s.platforms : [])]);
  const serviceNames = (s) =>
    services(s)
      .map((p) => p.title)
      .join(', ');
  const serviceMarks = {
    tunnel: '<path d="M12 3 4 6v5c0 5 3.3 8 8 10 4.7-2 8-5 8-10V6z"/><path d="m8.5 12 2.4 2.5 4.6-5"/>',
    amplitude: '<path d="M2 15h3.5C7 15 8 4 10 4c2.6 0 2.6 15.5 5.5 15.5 1.5 0 2-4.5 3.5-4.5H22"/>',
    appsflyer: '<path d="M3 8.5 21 3l-6.2 18-4.4-7.9L3 8.5ZM10.4 13.1 21 3"/>',
    profile: '<circle cx="12" cy="8" r="3.3"/><path d="M5.5 19c0-3.4 2.6-5.5 6.5-5.5s6.5 2.1 6.5 5.5"/>'
  };

  function serviceIcon(p) {
    return (
      '<span class="ac-service-icon service-sign ' +
      p.id +
      '" aria-hidden="true"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' +
      serviceMarks[p.id] +
      '</svg></span>'
    );
  }

  function archiveApproved(s) {
    if (s.status !== 'approved') return;
    s.grantedPlatforms = Array.from(granted(s));
    const snapshot = {};
    for (const prop of [
      'platforms',
      'applicant',
      'employees',
      'includeApplicant',
      'purpose',
      'network',
      'sentAt',
      'approvals'
    ]) {
      snapshot[prop] = s[prop];
    }
    s.approvedRequests.push(JSON.parse(JSON.stringify(snapshot)));
  }

  function archiveList(s) {
    if (!s.approvedRequests.length) return '';
    const rows = s.approvedRequests
      .map((item, index) => {
        const docs =
          (systems(item).length
            ? '<button class="btn subtle" type="button" data-archive="' +
              index +
              '" data-file="letter">Заявка · DOCX</button>'
            : '') +
          (needsTunnel(item)
            ? '<button class="btn subtle" type="button" data-archive="' +
              index +
              '" data-file="vpn">Анкета VPN · XLSX</button>'
            : '');
        return (
          '<div class="ac-archive-row"><div><b>' +
          escape(serviceNames(item)) +
          '</b><small>' +
          today(item.sentAt) +
          '</small></div><div class="actions">' +
          docs +
          '</div></div>'
        );
      })
      .reverse()
      .join('');
    return (
      '<details class="panel ac-panel ac-disclosure"><summary>Ранее согласованные заявки <span class="ac-count">' +
      s.approvedRequests.length +
      '</span></summary>' +
      rows +
      '</details>'
    );
  }

  function resourceList(s) {
    const active = platforms.filter((p) => granted(s).has(p.id));
    if (!active.length) return '';
    const collapsed = s.status !== 'approved';
    const start = collapsed
      ? '<details class="panel ac-panel ac-resources ac-disclosure"><summary>Открыть согласованные сервисы</summary>'
      : '<section class="panel ac-panel ac-resources"><h3>Согласованные сервисы</h3>';
    return (
      start +
      '<div class="ac-links">' +
      active
        .map((p) => {
          const inner =
            serviceIcon(p) +
            '<span class="ac-resource-copy"><b>' +
            p.title +
            '</b><small>' +
            (p.url ? 'Доступ выдан' : 'Анкета согласована. Настройку завершают сетевые инженеры.') +
            '</small></span>';
          return p.url
            ? '<a href="' +
                p.url +
                '" target="_blank" rel="noopener noreferrer">' +
                inner +
                '<span class="ac-external">Открыть ↗</span></a>'
            : '<div class="ac-tunnel-active">' + inner + '</div>';
        })
        .join('') +
      (collapsed ? '</div></details>' : '</div></section>')
    );
  }

  function field(scope, key, value, options = {}) {
    const id = 'acc-' + scope.replace(/[^a-z0-9-]/gi, '') + '-' + key;
    const label = options.label || labels[key];
    const type = { phone: 'tel', email: 'email' }[key] || 'text';
    const attrs =
      'id="' +
      id +
      '" data-group="' +
      escape(scope) +
      '" data-key="' +
      key +
      '" aria-describedby="' +
      id +
      '-error"' +
      (options.required !== false ? ' required' : '') +
      (options.placeholder || hints[key]
        ? ' placeholder="' + escape(options.placeholder || hints[key]) + '"'
        : '');
    const control = options.multiline
      ? '<textarea ' + attrs + ' rows="' + (options.rows || 2) + '">' + escape(value) + '</textarea>'
      : '<input ' +
        attrs +
        ' type="' +
        type +
        '" value="' +
        escape(value) +
        '"' +
        (scope === 'applicant'
          ? ' autocomplete="' +
            ({ name: 'name', co: 'organization', pos: 'organization-title', phone: 'tel', email: 'email' }[
              key
            ] || 'off') +
            '"'
          : '') +
        '>';
    return (
      '<div class="field' +
      (options.wide ? ' ac-wide' : '') +
      '"><label for="' +
      id +
      '">' +
      escape(label) +
      '</label>' +
      control +
      '<small class="ac-error" id="' +
      id +
      '-error"></small></div>'
    );
  }

  function baseDetails(s, isStaff) {
    const keys = ['name', 'co', 'pos', 'phone'];
    if (needsTunnel(s) || (isStaff && s.includeApplicant)) keys.push('email');
    if (isStaff && s.includeApplicant) keys.push('dep');
    return keys.map((key) => field('applicant', key, s.applicant[key])).join('');
  }

  function team(s) {
    const rows = s.employees
      .map(
        (person, index) =>
          '<section class="ac-person"><div class="ac-row"><h4>Сотрудник ' +
          (index + (s.includeApplicant ? 2 : 1)) +
          '</h4>' +
          '<button class="btn subtle ac-small" type="button" data-remove="' +
          escape(person.id) +
          '" aria-label="Удалить сотрудника ' +
          escape(person.name || index + 1) +
          '">Удалить</button></div>' +
          '<div class="fields ac-fields">' +
          employeeKeys.map((key) => field(person.id, key, person[key])).join('') +
          '</div></section>'
      )
      .join('');
    return (
      '<label class="ac-check"><input type="checkbox" data-self ' +
      (s.includeApplicant ? 'checked' : '') +
      '> Включить заявителя в список сотрудников</label>' +
      rows +
      '<button class="btn subtle ac-add" type="button" data-add>+ Добавить сотрудника</button>' +
      '<div data-team-error class="ac-error" role="alert"></div>'
    );
  }

  function network(s) {
    return (
      '<p class="muted ac-description">Эти параметры укажет сетевой инженер вашей компании. Мы перенесём их в банковскую анкету Excel.</p>' +
      '<div class="fields ac-fields">' +
      field('network', 'vpn', s.network.vpn, {
        label: 'Модель VPN-шлюза',
        placeholder: 'Например, FortiGate 100F'
      }) +
      field('network', 'peer', s.network.peer, {
        label: 'Внешний IP-адрес шлюза',
        placeholder: '203.0.113.10'
      }) +
      field('network', 'nets', s.network.nets, {
        label: 'Защищённые подсети',
        placeholder: '10.10.20.0/24',
        multiline: true
      }) +
      field('network', 'destinations', s.network.destinations, {
        label: 'Адреса для правил firewall',
        placeholder: '10.10.20.15:443',
        multiline: true
      }) +
      '</div><p class="muted ac-footnote">Каждую подсеть и адрес укажите с новой строки. Параметры шифрования уже есть в шаблоне банка.</p>'
    );
  }

  function preview(s) {
    return (
      '<dl class="ac-dl"><dt>Сервисы</dt><dd>' +
      services(s)
        .map((item) => escape(item.title))
        .join(', ') +
      '</dd>' +
      '<dt>Заявитель</dt><dd>' +
      escape(
        [s.applicant.name, s.applicant.pos, s.applicant.co, s.applicant.phone, s.applicant.email]
          .filter(Boolean)
          .join(' · ') || 'Пока не указан'
      ) +
      '</dd>' +
      (systems(s).length
        ? '<dt>Получатели</dt><dd>' +
          (recipients(s)
            .map((r) => escape([r.name, r.email].filter(Boolean).join(' · ')))
            .filter(Boolean)
            .join('<br>') || 'Пока не указаны') +
          '</dd><dt>Обоснование</dt><dd>' +
          escape(s.purpose || 'Пока не указано') +
          '</dd>'
        : '') +
      (needsTunnel(s)
        ? '<dt>VPN-шлюз</dt><dd>' +
          escape([s.network.vpn, s.network.peer].filter(Boolean).join(' · ') || 'Пока не указан') +
          '</dd><dt>Защищённые подсети</dt><dd>' +
          escape(s.network.nets || 'Пока не указаны') +
          '</dd><dt>Правила firewall</dt><dd>' +
          escape(s.network.destinations || 'Пока не указаны') +
          '</dd>'
        : '') +
      '<dt>Согласующие</dt><dd>Болат А.А. и Лян И.Э.</dd></dl>'
    );
  }

  function formSections(s) {
    const staff = systems(s).length > 0;
    const sections = [
      {
        id: 'contact',
        title: 'Заявитель',
        hint: 'Контакты для заявки',
        body: '<div class="fields ac-fields">' + baseDetails(s, staff) + '</div>'
      }
    ];
    if (staff)
      sections.push({
        id: 'team',
        title: 'Кому нужен доступ',
        hint: 'Получатели выбранных платформ',
        body: team(s)
      });
    if (needsTunnel(s))
      sections.push({
        id: 'network',
        title: 'Настройка VPN-туннеля',
        hint: 'Параметры для сетевых инженеров',
        body: network(s)
      });
    const reason = staff
      ? '<details class="ac-disclosure ac-purpose"><summary>Обоснование доступа</summary>' +
        field('request', 'purpose', s.purpose, {
          label: 'Для чего нужен доступ',
          multiline: true,
          wide: true,
          rows: 3
        }) +
        '</details>'
      : '';
    sections.push({
      id: 'check',
      title: 'Проверьте заявку',
      hint: staff ? 'Получатели и обоснование' : 'Контакты и параметры соединения',
      body: reason + '<div data-preview>' + preview(s) + '</div>'
    });
    return sections;
  }

  function sectionFlow(s) {
    const sections = formSections(s);
    const current = sections.some((x) => x.id === s.formSection) ? s.formSection : 'contact';
    return (
      '<div class="panel ac-section-list">' +
      sections
        .map((item, i) => {
          const next = sections[i + 1];
          return (
            '<details class="ac-form-section" data-form-step="' +
            item.id +
            '" ' +
            (current === item.id ? 'open' : '') +
            '>' +
            '<summary><span class="ac-step-number" aria-hidden="true">' +
            (i + 1) +
            '</span><span><b>' +
            item.title +
            '</b><small>' +
            item.hint +
            '</small></span><span class="ac-step-feedback" aria-hidden="true"></span></summary><div class="ac-step-content">' +
            item.body +
            (next
              ? '<button type="button" class="btn subtle ac-step-next" data-next-group="' +
                next.id +
                '">Далее · ' +
                next.title +
                ' →</button>'
              : '') +
            '</div></details>'
          );
        })
        .join('') +
      '</div>'
    );
  }

  function revealField(el) {
    if (!el) return;
    const details = [];
    for (let parent = el.parentElement; parent; parent = parent.parentElement) {
      if (parent.tagName === 'DETAILS') details.unshift(parent);
    }
    for (const group of details) group.open = true;
    el.focus();
  }

  function draft(s) {
    const active = granted(s);
    const options = platforms
      .map((p) => {
        const selected = s.platforms.includes(p.id);
        const alreadyGranted = active.has(p.id);
        const disabled = alreadyGranted && s.requestMode === 'additional';
        const state = alreadyGranted
          ? p.id === 'tunnel'
            ? 'Анкета согласована'
            : 'Доступ выдан'
          : selected
            ? 'В заявке'
            : '';
        return (
          '<label class="ac-option' +
          (disabled ? ' ac-locked' : '') +
          '">' +
          serviceIcon(p) +
          '<span class="ac-option-copy"><b>' +
          p.title +
          '</b><small>' +
          p.detail +
          '</small>' +
          (state ? '<span class="ac-platform-state">' + state + '</span>' : '') +
          '</span>' +
          '<input type="checkbox" data-platform="' +
          p.id +
          '" ' +
          (selected ? 'checked ' : '') +
          (disabled ? 'disabled ' : '') +
          '></label>'
        );
      })
      .join('');
    const returned = s.returnReason
      ? '<aside class="ac-return-note" role="note"><b>Нужны правки</b><p>' +
        escape(s.returnReason) +
        '</p><small>Исправьте заявку и отправьте её повторно. Данные сохранены.</small></aside>'
      : '';
    let html =
      '<form class="ac-flow" novalidate>' +
      returned +
      '<section class="panel ac-panel ac-picker"><h3>' +
      (s.requestMode === 'additional' ? 'Какие сервисы добавить?' : 'Какие сервисы нужны команде?') +
      '</h3>' +
      '<p class="muted ac-description">' +
      (s.requestMode === 'additional'
        ? 'Контакты команды перенесены из предыдущей заявки.'
        : 'Одной заявкой можно запросить несколько сервисов для всей команды.') +
      '</p>' +
      '<div class="ac-options">' +
      options +
      '</div></section>';
    if (!s.platforms.length)
      return html + (s.grantedPlatforms.length ? resourceList(s) + archiveList(s) : '') + '</form>';
    html += sectionFlow(s);
    html +=
      '<div class="ac-send ac-submit"><p class="muted" data-submit-note role="status"><b>' +
      escape(serviceNames(s)) +
      '</b><small>Заявку получит команда продуктовой аналитики банка.</small></p><button class="btn primary" type="submit">' +
      (s.returnReason ? 'Отправить повторно' : 'Отправить на согласование') +
      '</button></div>' +
      resourceList(s) +
      archiveList(s) +
      '</form>';
    return html;
  }

  function review(s) {
    const approved = s.status === 'approved';
    const reviewersHtml = reviewers
      .map(
        (r) =>
          '<li class="' +
          (s.approvals[r.id] ? 'ac-voted' : '') +
          '"><span class="ac-vote-dot" aria-hidden="true"></span><div><b>' +
          r.name +
          '</b><small>' +
          r.role +
          '</small></div><span class="ac-review-status">' +
          (s.approvals[r.id] ? 'Согласовано · ' + today(s.approvals[r.id]) : 'Ожидает') +
          '</span></li>'
      )
      .join('');
    const actions = reviewers
      .filter((r) => !s.approvals[r.id])
      .map(
        (r) =>
          '<button type="button" class="btn subtle" data-approve="' +
          r.id +
          '">Согласовать за ' +
          r.name +
          '</button>'
      )
      .join('');
    const returnForm = approved
      ? ''
      : '<div class="ac-return"><label for="acc-return-reason">Причина возврата</label>' +
        '<textarea id="acc-return-reason" rows="2" placeholder="Например, укажите корпоративную почту второго сотрудника" aria-describedby="acc-return-error"></textarea>' +
        '<small id="acc-return-error" class="ac-error"></small><button class="btn subtle" type="button" data-return>Вернуть на доработку</button></div>';
    const docs =
      (systems(s).length
        ? '<button type="button" class="btn subtle" data-file="letter">Скачать заявку · DOCX</button>'
        : '') +
      (needsTunnel(s)
        ? '<button type="button" class="btn subtle" data-file="vpn">Скачать анкету туннеля · XLSX</button>'
        : '');
    const waiting = reviewers.filter((r) => !s.approvals[r.id]);
    const summary = approved ? 'Банк согласовал заявку' : 'Заявка у банка';
    const status = approved ? 'Согласовано' : 'На согласовании';
    const nextDetail = approved
      ? systems(s).length
        ? 'Команда может войти в согласованные сервисы.'
        : 'Передайте заполненную анкету сетевому инженеру.'
      : 'Следующее действие за ' +
        (waiting.length > 1 ? 'согласующими банка.' : waiting[0]?.name + '.') +
        ' Решения появятся здесь.';
    const remaining = platforms.filter((p) => !granted(s).has(p.id));
    let html =
      '<div class="ac-flow"><section class="panel ac-panel ac-review-card"><div class="ac-row"><h3>' +
      summary +
      '</h3>' +
      '<span class="ac-status' +
      (approved ? ' ac-ok' : '') +
      '">' +
      status +
      '</span></div>' +
      '<p class="muted ac-description">' +
      nextDetail +
      '</p>' +
      '<dl class="ac-requests-meta"><div><dt>Сервисы в заявке</dt><dd>' +
      serviceNames(s) +
      '</dd></div><div><dt>Отправлена</dt><dd>' +
      today(s.sentAt) +
      '</dd></div></dl>' +
      '<ul class="ac-reviewers">' +
      reviewersHtml +
      '</ul>' +
      '<details class="ac-demo"><summary>Действия согласующих в деморежиме</summary><div class="actions">' +
      actions +
      (Object.keys(s.approvals).length
        ? '<button type="button" class="btn subtle" data-reset-review>Сбросить решения</button>'
        : '') +
      '</div>' +
      returnForm +
      '</details></section>';
    html += resourceList(s);
    html +=
      '<section class="panel ac-panel"><h3>Документы заявки</h3>' +
      (needsTunnel(s)
        ? '<p class="muted ac-description">Передайте заполненную анкету сетевому инженеру вашей компании для настройки VPN с банком.</p>'
        : '') +
      '<div class="actions">' +
      docs +
      '</div></section><details class="panel ac-panel ac-disclosure"><summary>Состав заявки</summary>' +
      preview(s) +
      '</details>';
    html += archiveList(s);
    const active = granted(s);
    const next = active.has('tunnel') ? 'transfer' : active.has('amplitude') ? 'taxonomy' : 'tunnel';
    const title = {
      transfer: 'Перейти к передаче данных →',
      taxonomy: 'Перейти к разметке событий →',
      tunnel: 'Запросить VPN-туннель'
    }[next];
    html +=
      '<div class="ac-send"><div class="actions">' +
      (approved && remaining.length
        ? '<button type="button" class="btn subtle" data-add-services>Запросить ещё сервисы</button>'
        : '') +
      '<button type="button" class="btn subtle" data-edit>Изменить заявку</button></div>' +
      (approved
        ? '<button type="button" class="btn primary" data-next="' + next + '">' + title + '</button>'
        : '') +
      '</div></div>';
    return html;
  }

  const ip = (value) =>
    /^(?:\d{1,3}\.){3}\d{1,3}$/.test(value) && value.split('.').every((n) => Number(n) <= 255);
  function invalidNetwork(value) {
    const [addr, n, ...rest] = value.split('/');
    return !ip(addr) || rest.length || (n !== undefined && (!/^\d{1,2}$/.test(n) || Number(n) > 32));
  }
  function invalidAddress(value) {
    if (!/^(?:https?:\/\/)?[\w.-]+(?::\d{1,5})?(?:\/[^\s]*)?$/i.test(value)) return true;
    const match = /^(?:https?:\/\/)?([\w.-]+)(?::(\d+))?/i.exec(value);
    if (/^[.\d]+$/.test(match[1]) && !ip(match[1])) return true;
    return match[2] && (Number(match[2]) < 1 || Number(match[2]) > 65535);
  }
  function fieldError(el) {
    const v = el.value.trim(),
      key = el.dataset.key;
    if (!v && el.required) return 'Заполните поле.';
    if (key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Проверьте адрес почты.';
    if (key === 'phone' && (!/^[+\d()\s-]+$/.test(v) || !/^\d{10,15}$/.test(v.replace(/\D/g, ''))))
      return 'Укажите номер с кодом страны.';
    if (key === 'peer' && !ip(v)) return 'Укажите IPv4-адрес, например 203.0.113.10.';
    const lines = v
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (key === 'nets' && lines.some(invalidNetwork))
      return 'Укажите IP или подсеть, например 10.10.20.0/24.';
    if (key === 'destinations' && lines.some(invalidAddress))
      return 'Проверьте адрес и порт, например 10.10.20.15:443.';
    return '';
  }

  function mark(el) {
    const error = fieldError(el);
    el.setAttribute('aria-invalid', String(Boolean(error)));
    el.parentElement.querySelector('.ac-error').textContent = error;
    return error;
  }

  function updateSubmitNote(root) {
    const note = root.querySelector('[data-submit-note]');
    if (!note || !root.hasAttribute('data-attempted')) return;
    const parts = [...root.querySelectorAll('[aria-invalid="true"]')];
    const missingTeam = Boolean(root.querySelector('[data-team-error]')?.textContent);
    const total = parts.length + Number(missingTeam);
    const text = total ? 'Исправьте отмеченные поля · ' + total : 'Все обязательные поля заполнены.';
    if (note.textContent !== text) note.textContent = text;
  }

  function updateSectionErrors(section) {
    if (!section) return;
    const count =
      section.querySelectorAll('[aria-invalid="true"]').length +
      Number(Boolean(section.querySelector('[data-team-error]')?.textContent));
    section.querySelector('.ac-step-feedback').textContent = count ? 'Ошибок: ' + count : '';
  }

  function errorsIn(section, s) {
    let first = null;
    for (const el of section.querySelectorAll('[data-group]')) {
      if (mark(el) && !first) first = el;
    }
    const teamError = section.querySelector('[data-team-error]');
    if (teamError) {
      const missing = recipients(s).length === 0;
      teamError.textContent = missing ? 'Добавьте получателя доступа или включите заявителя.' : '';
      if (missing) first ||= section.querySelector('[data-self]');
    }
    updateSectionErrors(section);
    return first;
  }

  function validateSection(section, s) {
    const first = errorsIn(section, s);
    if (first) revealField(first);
    return !first;
  }

  function validate(root, s) {
    root.dataset.attempted = 'true';
    let first = null;
    for (const section of root.querySelectorAll('[data-form-step]')) {
      const invalid = errorsIn(section, s);
      if (!first && invalid) first = invalid;
    }
    updateSubmitNote(root);
    if (first) revealField(first);
    return !first;
  }

  function updateField(s, el) {
    const { group, key } = el.dataset;
    if (group === 'applicant') {
      if (key === 'co') {
        const old = s.applicant.co;
        s.employees.forEach((person) => {
          if (!person.co || person.co === old) {
            person.co = el.value;
            const input = el.closest('form').querySelector('[data-group="' + person.id + '"][data-key="co"]');
            if (input) input.value = el.value;
          }
        });
      }
      s.applicant[key] = el.value;
    } else if (group === 'network') s.network[key] = el.value;
    else if (group === 'request') s[key] = el.value;
    else {
      const person = s.employees.find((person) => person.id === group);
      if (person) person[key] = el.value;
    }
  }

  const wordNS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const sheetNS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const xmlNS = 'http://www.w3.org/XML/1998/namespace';
  const children = (element, name, ns) =>
    Array.from(element.children).filter((el) => el.localName === name && el.namespaceURI === ns);
  const wordChildren = (el, key) => children(el, key, wordNS);
  const parseXml = (xml) => new DOMParser().parseFromString(xml, 'application/xml');
  const textOf = (paragraph) =>
    Array.from(paragraph.getElementsByTagNameNS(wordNS, 't'), (el) => el.textContent).join('');
  function replaceParagraph(p, text) {
    const doc = p.ownerDocument;
    const existing = wordChildren(p, 'r')[0];
    const style = existing && wordChildren(existing, 'rPr')[0];
    const run = doc.createElementNS(wordNS, 'w:r');
    if (style) run.append(style.cloneNode(true));
    const txt = doc.createElementNS(wordNS, 'w:t');
    txt.setAttributeNS(xmlNS, 'xml:space', 'preserve');
    txt.textContent = text;
    run.append(txt);
    Array.from(p.children)
      .filter((el) => el.localName !== 'pPr')
      .forEach((el) => el.remove());
    p.append(run);
  }
  async function makeLetter(s) {
    const zip = await JSZip.loadAsync(window.AnalyticsAssets.tpl, { base64: true });
    const path = 'word/document.xml';
    const doc = parseXml(await zip.file(path).async('string'));
    const body = doc.getElementsByTagNameNS(wordNS, 'body')[0];
    const [heading, table] = wordChildren(body, 'tbl');
    const header = wordChildren(heading, 'tr');
    const cell = (row, i) => wordChildren(row, 'tc')[i];
    const setCell = (cell, value) => replaceParagraph(wordChildren(cell, 'p')[0], value);
    const unmerged = wordChildren(header[1], 'trPr')[0];
    if (unmerged)
      Array.from(unmerged.children)
        .filter((el) => ['gridAfter', 'wAfter'].includes(el.localName))
        .forEach((el) => el.remove());
    if (!cell(header[1], 1)) header[1].append(cell(header[2], 1).cloneNode(true));
    const names = systems(s)
      .map((p) => p.title)
      .join(', ');
    setCell(cell(header[1], 1), [s.applicant.name, s.applicant.pos, s.applicant.co].join(', '));
    setCell(cell(header[2], 1), today(s.sentAt));
    setCell(cell(header[3], 1), 'Запрос на предоставление доступа к ' + names);
    const paragraphs = wordChildren(body, 'p');
    const bodyIndex = paragraphs.findIndex((p) => textOf(p).includes('прошу предоставить доступ'));
    replaceParagraph(
      paragraphs[bodyIndex],
      'Прошу предоставить доступ к ' + names + ' сотрудникам, указанным ниже.'
    );
    replaceParagraph(paragraphs[bodyIndex + 1], s.purpose.trim());
    const template = table.cloneNode(true);
    const anchor = table.nextSibling;
    recipients(s).forEach((person, index) => {
      const sheet = index === 0 ? table : template.cloneNode(true);
      wordChildren(sheet, 'tr').forEach((row, i) => setCell(cell(row, 1), person[employeeKeys[i]].trim()));
      if (index > 0) body.insertBefore(sheet, anchor);
      if (recipients(s).length > 1) {
        const title = doc.createElementNS(wordNS, 'w:p');
        replaceParagraph(title, 'Сотрудник ' + (index + 1));
        body.insertBefore(title, sheet);
      }
    });
    const footer = paragraphs.find((p) => textOf(p).trim().startsWith('Исполнитель'));
    if (footer)
      replaceParagraph(
        footer,
        'Исполнитель: ' + s.applicant.name.trim() + '   тел. ' + s.applicant.phone.trim()
      );
    zip.file(path, new XMLSerializer().serializeToString(doc));
    return zip.generateAsync({
      type: 'blob',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    });
  }

  async function makeTunnel(s) {
    const zip = await JSZip.loadAsync(window.AnalyticsAssets['tpl-tun'], { base64: true });
    const path = 'xl/worksheets/sheet1.xml';
    const doc = parseXml(await zip.file(path).async('string'));
    const data = doc.getElementsByTagNameNS(sheetNS, 'sheetData')[0];
    const rows = () => children(data, 'row', sheetNS);
    const rowAt = (n) => rows().find((r) => Number(r.getAttribute('r')) === n);
    const set = (col, row, value) => {
      const r = rowAt(row),
        id = col + row;
      const cells = children(r, 'c', sheetNS);
      let cell = cells.find((c) => c.getAttribute('r') === id);
      if (!cell) {
        cell = doc.createElementNS(sheetNS, 'c');
        cell.setAttribute('r', id);
        r.insertBefore(cell, cells.find((c) => c.getAttribute('r')[0] > col) || null);
      }
      const inline = doc.createElementNS(sheetNS, 'is'),
        text = doc.createElementNS(sheetNS, 't');
      text.setAttributeNS(xmlNS, 'xml:space', 'preserve');
      text.textContent = value;
      inline.append(text);
      cell.replaceChildren(inline);
      cell.setAttribute('t', 'inlineStr');
    };
    const lines = (text) =>
      text
        .split(/\r?\n/)
        .map((x) => x.trim())
        .filter(Boolean);
    const a = s.applicant,
      n = s.network;
    const nets = lines(n.nets),
      addrs = lines(n.destinations);
    const values = {
      2: a.co,
      3: a.name,
      4: a.email,
      5: a.phone,
      6: a.phone,
      20: n.vpn,
      23: n.peer,
      25: nets.join('\n')
    };
    Object.entries(values).forEach(([row, v]) => set('C', +row, v.trim()));
    if (nets.length > 1) {
      rowAt(25).setAttribute('ht', String(nets.length * 16));
      rowAt(25).setAttribute('customHeight', '1');
    }
    const base = 48,
      extra = addrs.length - 1;
    if (extra > 0) {
      const renumber = (r, num) => {
        r.setAttribute('r', String(num));
        children(r, 'c', sheetNS).forEach((c) =>
          c.setAttribute('r', c.getAttribute('r').replace(/\d+$/, String(num)))
        );
      };
      rows()
        .filter((r) => +r.getAttribute('r') > base)
        .reverse()
        .forEach((r) => renumber(r, +r.getAttribute('r') + extra));
      const sample = rowAt(base),
        after = sample.nextSibling;
      for (let i = 1; i <= extra; i++) {
        const clone = sample.cloneNode(true);
        renumber(clone, base + i);
        data.insertBefore(clone, after);
      }
      const dimension = doc.getElementsByTagNameNS(sheetNS, 'dimension')[0];
      if (dimension)
        dimension.setAttribute(
          'ref',
          dimension.getAttribute('ref').replace(/\d+$/, (v) => String(+v + extra))
        );
    }
    addrs.forEach((addr, i) => {
      set('A', base + i, 'Доступ во Freedom Profile');
      set('C', base + i, addr);
    });
    zip.file(path, new XMLSerializer().serializeToString(doc));
    return zip.generateAsync({
      type: 'blob',
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
  }

  async function download(state, kind) {
    const s = JSON.parse(JSON.stringify(state));
    const tunnel = kind === 'vpn';
    const blob = await (tunnel ? makeTunnel(s) : makeLetter(s));
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download =
      (tunnel ? 'Анкета туннеля' : 'Заявка на доступы') +
      ' — ' +
      s.applicant.co.trim().replace(/[\\/:*?"<>|]/g, '-') +
      ' — ' +
      today(s.sentAt) +
      (tunnel ? '.xlsx' : '.docx');
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  function render(ctx) {
    const { root, state: s } = ctx;
    initialize(s);
    const draw = () => {
      root.innerHTML = s.status === 'draft' ? draft(s) : review(s);
      const host = root.firstElementChild;
      const groups = host.querySelectorAll('[data-form-step]');
      for (const group of groups) {
        group.addEventListener('toggle', () => {
          if (!group.open || !host.isConnected) return;
          for (const other of groups) if (other !== group && other.open) other.open = false;
          const key = group.dataset.formStep;
          if (s.formSection !== key) {
            s.formSection = key;
            ctx.save();
          }
          if (key === 'check') group.querySelector('[data-preview]').innerHTML = preview(s);
        });
      }
      host.addEventListener('input', (event) => {
        const el = event.target;
        if (el.id === 'acc-return-reason' && el.value.trim()) {
          el.removeAttribute('aria-invalid');
          host.querySelector('#acc-return-error').textContent = '';
        }
        if (!el.matches('[data-group]')) return;
        updateField(s, el);
        if (el.hasAttribute('aria-invalid')) {
          mark(el);
          updateSectionErrors(el.closest('[data-form-step]'));
          updateSubmitNote(host);
        }
        const paper = host.querySelector('[data-preview]');
        if (paper?.closest('details')?.open) paper.innerHTML = preview(s);
        ctx.save();
      });
      const paper = host.querySelector('[data-preview]');
      if (paper)
        paper.closest('details').addEventListener('toggle', () => {
          if (paper.closest('details').open) paper.innerHTML = preview(s);
        });
      host.addEventListener('change', (event) => {
        const el = event.target;
        if (el.matches('[data-platform]')) {
          const id = el.dataset.platform;
          s.platforms = el.checked ? [...new Set([...s.platforms, id])] : s.platforms.filter((x) => x !== id);
          ctx.save();
          draw();
          root.querySelector('[data-platform="' + id + '"]').focus({ preventScroll: true });
        } else if (el.matches('[data-self]')) {
          s.includeApplicant = el.checked;
          if (!el.checked && !s.employees.length) s.employees.push(blankEmployee(s.applicant.co));
          ctx.save();
          draw();
          revealField(root.querySelector('[data-self]'));
        }
      });
      host.addEventListener('click', async (event) => {
        const button = event.target.closest('button');
        if (!button) return;
        if (button.hasAttribute('data-next-group')) {
          const section = button.closest('[data-form-step]');
          if (!validateSection(section, s)) return;
          const next = host.querySelector('[data-form-step="' + button.dataset.nextGroup + '"]');
          next.open = true;
          section.open = false;
          next.querySelector('summary').focus();
        } else if (button.hasAttribute('data-add')) {
          const person = blankEmployee(s.applicant.co);
          s.employees.push(person);
          ctx.save();
          draw();
          revealField(root.querySelector('[data-group="' + person.id + '"]'));
        } else if (button.hasAttribute('data-remove')) {
          s.employees = s.employees.filter((p) => p.id !== button.dataset.remove);
          ctx.save();
          draw();
          revealField(root.querySelector('[data-add]'));
        } else if (button.hasAttribute('data-approve')) {
          const id = button.dataset.approve;
          if (!reviewers.some((reviewer) => reviewer.id === id)) return;
          s.approvals[id] = new Date().toISOString();
          const approved = reviewers.every((reviewer) => s.approvals[reviewer.id]);
          if (approved) s.status = 'approved';
          ctx.save();
          ctx.complete(approved);
          draw();
          if (!approved) {
            const box = root.querySelector('.ac-demo');
            box.open = true;
            box.querySelector('[data-approve]')?.focus({ preventScroll: true });
          }
          ctx.notify(approved ? 'Оба согласования получены.' : 'Решение сохранено.');
        } else if (button.hasAttribute('data-return')) {
          const input = host.querySelector('#acc-return-reason');
          const reason = input.value.trim();
          if (!reason) {
            input.setAttribute('aria-invalid', 'true');
            host.querySelector('#acc-return-error').textContent = 'Укажите, что нужно исправить.';
            input.focus();
            return;
          }
          s.returnReason = reason;
          s.status = 'draft';
          ctx.save();
          ctx.complete(false);
          draw();
          root.scrollIntoView({ block: 'start' });
          ctx.notify('Заявка возвращена с комментарием.');
        } else if (button.hasAttribute('data-reset-review')) {
          s.approvals = {};
          s.status = 'review';
          ctx.save();
          ctx.complete(false);
          draw();
          root.querySelector('.ac-demo').open = true;
          ctx.notify('Решения сброшены.');
        } else if (
          button.hasAttribute('data-edit') ||
          button.hasAttribute('data-add-services') ||
          button.dataset.next === 'tunnel'
        ) {
          const extra = button.hasAttribute('data-add-services') || button.dataset.next === 'tunnel';
          archiveApproved(s);
          if (extra) s.platforms = button.dataset.next === 'tunnel' ? ['tunnel'] : [];
          if (extra || s.grantedPlatforms.length) s.requestMode = extra ? 'additional' : 'amend';
          s.approvals = {};
          s.status = 'draft';
          delete s.sentAt;
          ctx.save();
          ctx.complete(false);
          draw();
          root.querySelector('[data-platform]:not(:disabled)')?.focus();
        } else if (button.hasAttribute('data-next')) {
          ctx.navigate(button.dataset.next);
        } else if (button.hasAttribute('data-file')) {
          button.disabled = true;
          try {
            const entry = button.hasAttribute('data-archive')
              ? s.approvedRequests[Number(button.dataset.archive)]
              : s;
            if (entry) await download(entry, button.dataset.file);
          } catch (error) {
            console.error('access export', error);
            ctx.notify('Не удалось собрать документ. Повторите загрузку.');
          } finally {
            button.disabled = false;
          }
        }
      });
      host.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (s.status !== 'draft' || !s.platforms.length || !validate(host, s)) return;
        s.sentAt = new Date().toISOString();
        s.approvals = {};
        s.status = 'review';
        delete s.returnReason;
        ctx.save();
        ctx.complete(false);
        draw();
        root.scrollIntoView({ block: 'start' });
        if (needsTunnel(s)) {
          try {
            await download(s, 'vpn');
          } catch (error) {
            console.error('tunnel export', error);
            ctx.notify('Заявка сохранена. Скачайте анкету в блоке документов.');
            return;
          }
        }
        ctx.notify('Заявка передана на согласование в деморежиме.');
      });
    };
    draw();
  }
  window.AnalyticsModules ||= {};
  window.AnalyticsModules.access = { render, serviceMarks };
})();
