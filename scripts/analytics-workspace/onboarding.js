(() => {
  'use strict';

  const systems = [
    { id: 'tunnel', name: 'VPN-туннель', description: 'Защищённый канал к инфраструктуре банка' },
    { id: 'amplitude', name: 'Amplitude', description: 'События и воронки мини-приложения' },
    { id: 'appsflyer', name: 'AppsFlyer', description: 'Каналы привлечения и атрибуция' },
    { id: 'profile', name: 'Freedom Profile', description: 'Аудитории и данные о клиентах' }
  ];
  const reviewers = { bolat: 'Болат А.А.', lyan: 'Лян И.Э.' };
  const list = (value) => (Array.isArray(value) ? value : []);
  const text = (value) => (typeof value === 'string' ? value.trim() : '');
  const validServices = (ids) => systems.filter(({ id }) => list(ids).includes(id)).map(({ id }) => id);

  function approval(state, legacyComplete, date) {
    if (state.status === 'draft' && state.returnReason) return 'changes';
    if (state.status === 'approved') return 'done';
    if (state.status === 'review') return 'review';
    if (state.status === 'draft') return 'working';
    if (legacyComplete || Object.keys(reviewers).every((id) => state.approvals?.[id])) return 'done';
    if (date) return 'review';
    return 'working';
  }

  function waitingFor(state) {
    const waiting = Object.entries(reviewers).filter(([key]) => !state.approvals?.[key]);
    if (waiting.length === 1) return 'Осталось одно согласование. Заявку проверяет ' + waiting[0][1];
    return 'Следующий ход за банком. Заявку проверяют Болат А.А. и Лян И.Э.';
  }

  function makeStep(id, title, status, label, milestones, hint, cta) {
    return {
      id,
      title,
      status,
      label,
      done: milestones.filter(([, done]) => done).length,
      total: milestones.length,
      milestones: milestones.map(([label, done]) => ({ label, done: Boolean(done) })),
      hint,
      cta
    };
  }

  function accessProgress(state, legacyComplete) {
    const selected = validServices(state.platforms);
    const granted = validServices(state.grantedPlatforms);
    const decision = approval(state, legacyComplete, state.sentAt);
    const services = systems.map((system) => {
      const status = granted.includes(system.id) ? 'done' : selected.includes(system.id) ? decision : 'idle';
      const labels = {
        idle: system.id === 'tunnel' ? 'Не подключён' : 'Нет доступа',
        working: 'В черновике',
        review: 'На согласовании',
        changes: 'Нужны правки',
        done: system.id === 'tunnel' ? 'Анкета согласована' : 'Доступ согласован'
      };
      return { ...system, status, label: labels[status] };
    });

    let status = 'idle';
    if (selected.length || decision === 'changes') status = decision;
    else if (granted.length || (legacyComplete && !state.status)) status = 'done';
    const submitted = status === 'review' || status === 'done';
    const details = {
      idle: ['Не начато', 'Выберите сервисы и укажите, кому из команды нужен доступ.', 'Выбрать сервисы'],
      working: [
        'Черновик',
        'Заполните данные по выбранным сервисам и отправьте общую заявку.',
        'Продолжить заявку'
      ],
      review: ['На согласовании', waitingFor(state), 'Посмотреть согласование'],
      changes: [
        'Нужны правки',
        'Банк оставил замечание к заявке. Исправьте данные и отправьте её повторно.',
        'Исправить заявку'
      ],
      done: [
        'Согласовано',
        selected.includes('tunnel') || granted.includes('tunnel')
          ? 'Анкета VPN готова для сетевого инженера. Подключение туннеля проверяется отдельно.'
          : 'Откройте согласованные платформы или запросите другой сервис.',
        'Открыть доступы'
      ]
    };
    const [label, hint, cta] = details[status];
    const step = makeStep(
      'access',
      'Доступы команды',
      status,
      label,
      [
        ['Выбрать сервисы', selected.length > 0 || status === 'done'],
        ['Отправить заявку', submitted],
        ['Получить два согласования', status === 'done']
      ],
      hint,
      cta
    );
    return { step, services };
  }

  function schemaReady(tables) {
    const names = new Set();
    return (
      tables.length > 0 &&
      tables.every((table) => {
        const name = text(table.name).toLowerCase();
        if (!name || names.has(name)) return false;
        names.add(name);
        const fields = list(table.fields).filter((field) => text(field.name) || text(field.desc));
        const keys = new Set();
        return (
          fields.length > 0 &&
          fields.every((field) => {
            const key = text(field.name).toLowerCase();
            if (!key || !text(field.desc) || keys.has(key)) return false;
            keys.add(key);
            return true;
          })
        );
      })
    );
  }

  function transferProgress(state, applicant, legacyComplete) {
    const tables = list(state.tables);
    const documentReady = list(state.history).length > 0 || legacyComplete;
    const schema = documentReady || schemaReady(tables);
    // The form also reuses access contacts until the partner explicitly edits that field.
    const contact = (key) =>
      text(state.app?.[key]) || (!state.appEdited?.[key] ? text(applicant?.[key]) : '');
    const contacts =
      documentReady ||
      (['co', 'name', 'pos'].every((key) => contact(key)) &&
        contact('phone').replace(/\D/g, '').length >= 10);
    const active =
      tables.length > 0 ||
      Boolean(
        text(state.sql) || state.requestedReport || Object.keys(state.appEdited || {}).length || contacts
      );
    const status = documentReady ? 'done' : active ? 'working' : 'idle';
    let hint = 'Возьмите готовую схему или загрузите структуру таблиц из SQL.';
    let cta = 'Добавить таблицы';
    if (documentReady) {
      hint = 'Скачайте готовую заявку и передайте её команде DWH FHO для переноса данных.';
      cta = 'Открыть заявку';
    } else if (schema) {
      hint = contacts
        ? 'Проверьте цель передачи и сформируйте документ для DWH FHO.'
        : 'Укажите контакты заявителя, чтобы сформировать документ для DWH FHO.';
      cta = contacts ? 'Проверить заявку' : 'Заполнить контакты';
    } else if (tables.length) {
      hint = 'Проверьте названия таблиц и заполните описания полей.';
      cta = 'Продолжить описание';
    }
    return makeStep(
      'transfer',
      'Передача данных в DWH',
      status,
      documentReady ? 'Документ готов' : active ? 'В работе' : 'Не начато',
      [
        ['Описать таблицы и поля', schema],
        ['Указать контакты заявителя', contacts],
        ['Сформировать заявку в DWH', documentReady]
      ],
      hint,
      cta
    );
  }

  function taxonomyProgress(state, legacyComplete) {
    const decision = approval(state, legacyComplete, state.submittedAt);
    const submitted = decision === 'review' || decision === 'done';
    const screens = list(state.screens);
    const imported = list(state.imported).length > 0;
    const hasSources = screens.length > 0 || imported;
    const hasModel = submitted || (hasSources && window.AnalyticsModules.taxonomy.isReady(state));
    const active = hasSources || (text(state.prefix) && state.prefix !== 'arbuz');
    const status = decision === 'working' && !active ? 'idle' : decision;
    const details = {
      idle: [
        'Не начато',
        'Добавьте экраны мини-приложения или импортируйте готовую таксономию из Excel.',
        'Добавить экраны'
      ],
      working: [
        'Черновик',
        hasModel
          ? 'Проверьте имена событий и свойства перед отправкой в банк.'
          : 'Проверьте префикс, названия экранов и ключи событий в редакторе.',
        'Продолжить разметку'
      ],
      changes: [
        'Нужны правки',
        'Исправьте замечание банка в разметке и отправьте новую версию.',
        'Исправить разметку'
      ],
      review: ['На согласовании', waitingFor(state), 'Посмотреть согласование'],
      done: [
        'Разметка согласована',
        'Скачайте согласованный Excel и передайте события разработчику.',
        'Открыть разметку'
      ]
    };
    const [label, hint, cta] = details[status];
    return makeStep(
      'taxonomy',
      'События Amplitude',
      status,
      label,
      [
        ['Подготовить схему событий', hasModel],
        ['Отправить разметку', submitted],
        ['Получить два согласования', status === 'done']
      ],
      hint,
      cta
    );
  }

  function read(appState = {}) {
    const modules = appState.modules || {};
    const legacy = appState.progress || {};
    const access = accessProgress(modules.access || {}, Boolean(legacy.access));
    const steps = [
      access.step,
      transferProgress(modules.transfer || {}, modules.access?.applicant, Boolean(legacy.transfer)),
      taxonomyProgress(modules.taxonomy || {}, Boolean(legacy.taxonomy))
    ];
    const done = steps.reduce((sum, step) => sum + step.done, 0);
    const total = steps.reduce((sum, step) => sum + step.total, 0);
    const priority = ['changes', 'working', 'idle', 'review'];
    let next = 'reports/portrait';
    for (const status of priority) {
      const step = steps.find((candidate) => candidate.status === status);
      if (step) {
        next = step.id;
        break;
      }
    }
    return { steps, services: access.services, done, total, percent: Math.round((done / total) * 100), next };
  }

  window.AnalyticsOnboarding = { read };
})();
