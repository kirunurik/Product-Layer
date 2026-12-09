(() => {
  'use strict';

  const storageKey = 'assistant.conversation.v1';
  const questions = ['Мой прогресс', 'Кто согласует заявку?', 'Как продвигать сервис?'];
  const sections = ['access', 'transfer', 'taxonomy'];
  const route = (label, path) => ({ label, path });
  const reply = (topic, text, links = [], prompts = []) => ({ topic, text, links, prompts });
  const compact = (text) =>
    String(text || '')
      .toLocaleLowerCase('ru')
      .replace(/ё/g, 'е')
      .replace(/[^a-zа-я0-9%]+/gi, ' ')
      .trim();
  const stepNames = { access: 'Доступы команды', transfer: 'Данные в DWH', taxonomy: 'События Amplitude' };
  const study = route('Открыть обучение', 'knowledge');
  const cases = route('Посмотреть кейсы', 'analysis/cases');
  const segments = route('Собрать сегмент', 'analysis/segments');
  const portrait = route('Открыть портрет', 'analysis/portrait');

  function status(api) {
    const progress = api.progress();
    const integration = api.summary('integration');
    const learning = api.summary('knowledge');
    const analysis = api.summary('analysis');
    const lines = [
      'Подключение: ' +
        progress.done +
        ' из ' +
        progress.total +
        ' действий. Обучение: ' +
        learning.done +
        ' из ' +
        learning.total +
        ' тем. В работе с аналитикой выполнено ' +
        analysis.done +
        ' из ' +
        analysis.total +
        ' действий.',
      ...progress.steps.map(
        (step) =>
          step.title + ' — ' + step.label.toLocaleLowerCase('ru') + ' (' + step.done + '/' + step.total + ').'
      )
    ];
    const next = progress.steps.find((step) => step.id === progress.next);
    if (next) lines.push('Следующий шаг. ' + next.hint);
    else lines.push('Этапы интеграции пройдены. Теперь можно изучать аудиторию и её покупки.');
    return reply(
      'status',
      lines.join('\n'),
      [route(next ? next.cta : 'К отчётам', integration.next || 'analysis/portrait'), study],
      ['Кто согласует заявку?', 'Что у меня подключено?']
    );
  }

  function platform(text) {
    if (/vpn|туннел|тоннел/.test(text)) return 'VPN';
    if (/appsflyer|аппсфлаер|апсфлаер/.test(text)) return 'AppsFlyer';
    if (/amplitude|амплитуд/.test(text)) return 'Amplitude';
    if (/freedom profile|фридом профайл|фридом профиль/.test(text)) return 'Freedom Profile';
    return '';
  }

  function currentStage(text, previousTopic) {
    if (/dwh|хранилищ|витрин|перенос|передач.*данн|таблиц|схем.*данн/.test(text)) return 'transfer';
    if (/событи|размет|таксоном|метк/.test(text)) return 'taxonomy';
    if (/доступ|платформ|сервис|vpn|ap(p|s)|profile|amplitude|туннел/.test(text)) return 'access';
    return sections.includes(previousTopic) ? previousTopic : 'access';
  }

  function guidance(api, scope) {
    const step = api.progress().steps.find((entry) => entry.id === scope);
    const links = [
      route(step ? step.cta : 'К интеграции', 'integration/' + scope),
      route('Порядок действий', 'knowledge/' + scope)
    ];
    const intro = {
      access:
        'Выберите сервисы и укажите сотрудников, которым нужен доступ. Для VPN понадобятся параметры сети от вашего инженера. Кабинет подготовит документы по вашему выбору.',
      transfer:
        'Опишите таблицы пользователей и заказов, ключи для сопоставления и значения полей. Для финансовой модели укажите также расходы. Команда DWH FHO проверит схему, а команда DWH банка подтвердит перенос.',
      taxonomy:
        'Начните с экранов и действий, которые нужно измерить. Для каждого события укажите название и параметры, затем передайте разметку на проверку. После согласования разработчик внедряет события в мини-приложение.'
    };
    const text = [intro[scope]];
    if (step) text.push('Сейчас — ' + step.label.toLocaleLowerCase('ru') + '. ' + step.hint);
    return reply(scope, text.join('\n\n'), links, ['Кто согласует?', 'Мой прогресс']);
  }

  function approvals(api, text, previousTopic) {
    const stage = currentStage(text, previousTopic);
    const step = api.progress().steps.find((entry) => entry.id === stage);
    const live = step ? '\n\nВ вашем кабинете: ' + step.label.toLocaleLowerCase('ru') + '. ' + step.hint : '';
    if (stage === 'transfer')
      return reply(
        stage,
        'Партнёр описывает структуру таблиц. Команда DWH FHO проверяет формат и организует передачу. Команда DWH банка переносит согласованные витрины и подтверждает их готовность.' +
          live,
        [
          route('Открыть передачу данных', 'integration/transfer'),
          route('Этапы передачи', 'knowledge/transfer/handoff')
        ]
      );
    const who =
      'В прототипе ' +
      (stage === 'taxonomy' ? 'версию разметки' : 'заявку на доступы') +
      ' согласуют Болат А.А., аналитик данных, и Лян И.Э., начальник Управления продуктовой аналитики SuperApp. Требуются обе подписи.';
    const roles = {
      VPN: ' После одобрения параметров сетевые инженеры обеих сторон настраивают соединение и проверяют его.',
      Amplitude: ' За платформу Amplitude отвечает продуктовая аналитика.',
      AppsFlyer:
        ' За AppsFlyer отвечает маркетинг-аналитика. При первом подключении куратор также согласует список сотрудников.',
      'Freedom Profile': ' За подключение к Freedom Profile отвечает владелец платформы.'
    };
    return reply(stage, who + (roles[platform(text)] || '') + live, [
      route('Открыть ' + (stage === 'taxonomy' ? 'разметку' : 'заявку'), 'integration/' + stage),
      route(
        'Кто участвует в процессе',
        'knowledge/' + stage + (stage === 'taxonomy' ? '/approve-and-implement' : '/approval')
      )
    ]);
  }

  const topics = [
    {
      id: 'promotion',
      match: /продвиж|продвиг|прореклам|рассыл|кампани|баннер|пуш|push|сторис|cvm|реклам|привлечь|анонс/,
      text: 'Начните с одного сценария и измеримого результата, например первой покупки или повторного заказа. Подберите аудиторию и исключите тех, кто уже выполнил действие.\n\nКоманда CVM согласует аудиторию, формат и время в календаре Freedom Profile. Для активного клиента подойдёт размещение в приложении, для напоминания — триггер по событию. Эффект оцените по доле покупателей в тестовой и контрольной группах за один период.',
      links: [segments, cases],
      prompts: ['Как оценить конверсию?', 'Есть пример кампании Arbuz?']
    },
    {
      id: 'campaign-case',
      match: /кейс|успешн.*пример|пример.*кампан|результат.*кампан|ticketon|тикетон/,
      text: 'Arbuz, 9 апреля — 7 июля 2026 года. В материале CVM указаны 37 кампаний и 6,5 млн push. За период у Arbuz было 132 445 уникальных покупателей. 62 127 человек впервые купили после коммуникации.\n\nСам факт покупки после контакта не измеряет дополнительный эффект. Для этого нужна сопоставимая контрольная группа.',
      links: [cases, route('Показатели Arbuz', 'analysis/partner')]
    },
    {
      id: 'metric',
      match:
        /конверси|uplift|контрольн|эффект|ctr|cvr|ретенш|retention|удержани|dau|mau|мау|дау|gmv|гмв|оборот|марж|окупаем|частот.*покуп/,
      text: 'Сначала выберите показатель и период. MAU — уникальные активные пользователи за месяц при согласованном определении активности. GMV — сумма покупок. Конверсия в первую покупку — доля покупателей среди пользователей, подходящих под условия выборки.',
      links: [route('Метрики партнёра', 'analysis/partner'), route('Создать дашборд', 'analysis/dashboard')]
    },
    {
      id: 'dashboard',
      match: /дашборд|dashboard|график|диаграмм|панел.*показател/,
      text: 'В конструкторе дашборда выберите показатели, настройте виджеты и сохраните набор. Для исходного размера базы используйте раздел SuperApp, для активности и покупок — раздел партнёра.',
      links: [
        route('Открыть конструктор', 'analysis/dashboard'),
        route('Показатели партнёра', 'analysis/partner')
      ]
    },
    {
      id: 'segments',
      match: /сегмент|выборк|групп.*услов|социально|фильтр|целев.*аудитор|csv|выгруз/,
      text: 'Откройте конструктор и выберите признак из витрины. Чтобы сузить аудиторию, добавьте условие через И. Чтобы включить клиентов, которые подходят хотя бы под одно условие, выберите ИЛИ. Через НЕ можно исключить группу целиком. Размер выборки меняется сразу.\n\nДля аудитории от 50 человек можно сохранить условия и скачать CSV с демо-ID или сводку по сегменту.',
      links: [segments, route('Посмотреть сборку выборки', 'knowledge/videos/audience')],
      prompts: ['Кого видит портрет?', 'Как продвигать сервис?']
    },
    {
      id: 'portrait',
      match: /портрет|сопостав|мои клиент|моих клиент|профил.*клиент|кто.*клиент|клиентск.*баз|моя аудитори/,
      text: 'В демопортрете Arbuz передал 48 200 пользователей. По ключам банк сопоставил 36 940 человек (76,6%). Эти клиенты составляют аудиторию портрета. Фильтры сужают выборку на всех вкладках. Данные показываются агрегированно.',
      links: [portrait, route('Как читать портрет', 'knowledge/reports/report-cohort')],
      prompts: ['Как собрать сегмент?']
    },
    {
      id: 'finance',
      match: /финанс|экономик|себестоимост|расход|окупаем|прибыл/,
      text: 'Для финансовой модели свяжите заказы с таблицей затрат за одинаковый период. Согласуйте состав затрат и трактовку выручки. Данные об обороте сами по себе не дают маржинальность или окупаемость.',
      links: [
        route('Финансовая модель', 'analysis/finance'),
        route('Передача таблиц', 'integration/transfer')
      ]
    },
    {
      id: 'sales',
      match: /продаж|заказ|покупател|покупк|партнер.*показател|показател.*партнер|arbuz|арбуз/,
      text: 'Динамика партнёра показывает активную аудиторию и покупателей. В отчёте продаж можно работать с переданными заказами: понадобятся ключ клиента, идентификатор заказа, дата, сумма и согласованный статус. Сравнивайте полные периоды с одинаковым набором условий.',
      links: [route('Показатели Arbuz', 'analysis/partner'), route('Отчёт о продажах', 'analysis/sales')]
    },
    {
      id: 'superapp',
      match: /супер.?апп|суперап|superapp|super app|регистраци.*банк/,
      text: 'На 18 ноября 2026 года в Freedom SuperApp — 7 005 621 зарегистрированный пользователь. Это накопленные регистрации, а не MAU или покупатели партнёра. В разделе SuperApp указаны даты и источник показателей.',
      links: [
        route('Открыть данные SuperApp', 'analysis/superapp'),
        route('Данные партнёра', 'analysis/partner')
      ]
    },
    {
      id: 'requests',
      match:
        /аналитику|задач.*аналитик|аналитик.*задач|запрос.*данн|заказа.*отчет|спец.*выгруз|нестандартн|нуж.*отчет|задач.*команд/,
      text: 'Для нового аналитического запроса укажите, какое решение вы хотите принять, по кому и за какой период нужны данные. Приложите примеры полей или желаемого результата. В кабинете можно оформить и сохранить заявку.',
      links: [route('Оформить запрос', 'analysis/requests')]
    },
    {
      id: 'reports',
      match: /отчет|аналитик|исследован|статистик/,
      text: 'Для состава аудитории откройте «Портрет клиента», для динамики и покупателей — показатели партнёра, а для собственных срезов — конструктор сегментов. Если нужен расчёт, которого здесь нет, оформите аналитический запрос.',
      links: [
        portrait,
        route('Показатели партнёра', 'analysis/partner'),
        route('Запрос аналитикам', 'analysis/requests')
      ]
    }
  ];

  function metric(text) {
    const base = topics.find((topic) => topic.id === 'metric');
    let answer = base.text;
    if (/контрольн|uplift|эффект/.test(text)) {
      answer =
        'Случайно разделите подходящую аудиторию на тест и контроль. Заранее задайте действие и окно наблюдения. Сравните долю клиентов, выполнивших действие. Разность долей в процентных пунктах показывает дополнительный эффект при сопоставимых группах.';
    } else if (/конверси|cvr|ctr/.test(text)) {
      answer =
        'Для конверсии выберите один этап и период. Если сравниваете переход в покупку, разделите число уникальных покупателей на число уникальных посетителей из той же выборки и умножьте на 100%. CTR для рассылки рассчитывают отдельно: клики делят на доставленные сообщения. Проверьте определение знаменателя у источника.';
    } else if (/retention|ретенш|удержани/.test(text)) {
      answer =
        'Выберите когорту по первому целевому действию, например первой покупке в июне. Удержание на следующий месяц — доля клиентов этой когорты, повторивших действие в июле. Для сравнения используйте одинаковое окно наблюдения.';
    } else if (/mau|dau|мау|дау/.test(text)) {
      answer =
        'MAU и DAU считают уникальных пользователей, совершивших выбранное активное действие за месяц и день соответственно. Зарегистрированные клиенты, посетители и покупатели — разные выборки. В показателях партнёра доступны определения и периоды.';
    } else if (/gmv|гмв|оборот/.test(text)) {
      answer =
        'GMV — оборот покупок за выбранный период. Для расчёта сложите суммы заказов в согласованном статусе, учитывая возвраты по правилам источника. Доход банка или маржа требуют отдельного расчёта.';
    }
    return reply('metric', answer, base.links);
  }

  function seriesAnswer(text) {
    const asksValue =
      /сколько|как мен|динамик|изменил|вырос|сравн|покажи|значени|показател|за месяц|какой mau|наш mau|наш мау/.test(
        text
      );
    if (!asksValue || /как счита|как рассчит|что такое|конверси/.test(text) || !window.HubInsights?.getSeries)
      return null;
    const isBank = /регистрац|суперап|superapp|super app/.test(text);
    const isPartner = /арбуз|arbuz|партнер/.test(text);
    if (isBank && /mau|dau|мау|дау|активн/.test(text) && !isPartner) {
      return reply(
        'superapp',
        'В отчёте по SuperApp есть график накопленных регистраций за 2026 год. Для текущего MAU или DAU всего приложения нужен отдельный источник. По Arbuz доступен ряд активных пользователей.',
        [route('Регистрации SuperApp', 'analysis/superapp'), route('Показатели Arbuz', 'analysis/partner')]
      );
    }
    let key;
    if (isBank && !isPartner) key = 'registrations';
    else if (/нов.*покупател|перв.*покуп/.test(text)) key = 'first';
    else if (/покупател/.test(text)) key = 'buyers';
    else if (/mau|мау|активн|аудитори/.test(text) && (isPartner || /mau|мау/.test(text))) key = 'active';
    if (!key) return null;
    const data = window.HubInsights.getSeries(key);
    if (!data) return null;
    const formatter = new Intl.NumberFormat('ru-RU');
    const points = data.periods.map((period, index) => period + ' — ' + formatter.format(data.values[index]));
    const source = 'Источник: ' + data.source;
    const bank = key === 'registrations';
    const unavailable = /202[0-57-9]|2026.*декабр|за вчера|за сегодня|сегодня|текущ.*месяц|декабр/.test(text);
    const intro = unavailable
      ? 'По запрошенной дате отдельного значения нет. Вот доступные периоды отчёта.\n\n'
      : '';
    const note = bank
      ? 'На 18 ноября отдельная карточка банка показывает 7 005 621 регистрацию. Ноябрьская точка графика — 6 797 185. Причина расхождения в источнике не поясняется.'
      : 'Это сопоставимые периоды по Arbuz за 2026 год. В соседних периодах могут учитываться одни и те же клиенты.';
    return reply(
      bank ? 'superapp' : 'sales',
      intro + data.title + ', ' + data.unit + ':\n' + points.join('\n') + '\n\n' + note + '\n' + source,
      [
        route('Открыть график', bank ? 'analysis/superapp' : 'analysis/partner'),
        route('В конструктор дашборда', 'analysis/dashboard')
      ]
    );
  }

  function savedWork(text, api) {
    if (!/мо[иеяйю]|сохран|список|готовые|оформлен|подготовлен/.test(text)) return null;
    if (/сегмент/.test(text)) {
      const list = api.read('insights.segments', []);
      const names = Array.isArray(list)
        ? list
            .slice(0, 3)
            .map((entry) => entry.name)
            .filter(Boolean)
        : [];
      return reply(
        'segments',
        names.length
          ? 'Сохранённых сегментов: ' +
              list.length +
              '. Последние: ' +
              names.join(', ') +
              '. Откройте конструктор, чтобы посмотреть условия.'
          : 'Сохранённых сегментов пока нет. В конструкторе выберите признаки, проверьте размер аудитории и сохраните сегмент под своим названием.',
        [segments]
      );
    }
    if (/дашборд|dashboard/.test(text)) {
      const board = api.read('insights.dashboard', null);
      return reply(
        'dashboard',
        board?.name
          ? 'В кабинете сохранён дашборд «' +
              board.name +
              '». Откройте его, чтобы посмотреть выбранные показатели или изменить набор.'
          : 'Вы пока не сохраняли свой дашборд. В конструкторе выберите показатели и нажмите «Сохранить».',
        [route('Открыть дашборд', 'analysis/dashboard')]
      );
    }
    if (/заявк|запрос/.test(text) && /данн|аналитик|расчет|выгруз/.test(text)) {
      const requests = api.read('insights.requests', []);
      const names = Array.isArray(requests)
        ? requests
            .slice(0, 3)
            .map((entry) => entry.title)
            .filter(Boolean)
        : [];
      return reply(
        'requests',
        names.length
          ? 'Подготовленных запросов на данные: ' +
              requests.length +
              '. Последние: ' +
              names.join(', ') +
              '. Их можно открыть и скачать для передачи аналитикам.'
          : 'В этом кабинете пока нет подготовленных запросов. Опишите нужный результат и период — в разделе можно сформировать файл для аналитиков.',
        [route('Мои запросы', 'analysis/requests')]
      );
    }
    return null;
  }

  function answer(question, api, previousTopic) {
    const text = compact(question);
    if (/видео|ролик|запись экрана|записи экрана/.test(text)) {
      const clips = window.AnalyticsAssets.profileVideos;
      const id = /календар/.test(text) ? 'calendar'
        : /сценари|шаг.*кампани/.test(text) ? 'scenario'
        : /сегмент|выборк|витрин/.test(text) ? 'audience' : '';
      const selected = clips.find((clip) => clip.id === id);
      return selected
        ? reply('videos', selected.description, [route(selected.title, 'knowledge/videos/' + selected.id)])
        : reply('videos', 'В базе знаний есть три записи экрана из Freedom Profile. Выберите, какой процесс хотите посмотреть.',
            clips.map((clip) => route(clip.title, 'knowledge/videos/' + clip.id)));
    }
    const p = platform(text);
    const clearTarget = currentStage(text, previousTopic);
    const specificWork = savedWork(text, api);
    if (specificWork) return specificWork;
    if (/собра|созда|объедини|исключи|сохран|выгруз|настро/.test(text) &&
        /сегмент|выборк|услови.*витрин|витрин.*услови/.test(text)) {
      const topic = topics.find((item) => item.id === 'segments');
      return reply(topic.id, topic.text, topic.links, topic.prompts);
    }
    const series = seriesAnswer(text);
    if (series) return series;
    if (/отчет/.test(text) && /доступ|закрыт|открыть|недоступ|открывается|замок/.test(text))
      return reply(
        'reports',
        'Портрет клиента работает на демонстрационной сопоставленной аудитории. Для отчёта о продажах нужны согласованные пользователи и заказы, для финансовой модели — ещё и расходы. В карточке отчёта перечислены условия доступа и есть переход к передаче нужных таблиц.',
        [
          portrait,
          route('Открыть продажи', 'analysis/sales'),
          route('Условия доступа', 'knowledge/reports/report-unlock')
        ]
      );
    if (
      /кто|кому|согласующ|чья|чего жд|у кого|ответственн|проверяет|подписыв/.test(text) &&
      /соглас|заяв|ответствен|провер|одобр|подпис|жд|кого/.test(text)
    )
      return approvals(api, text, previousTopic);
    if (
      /статус|ход|прогресс|этап|положени|дальше|с чего нач|что делат|следующ|готовност|где я|как дела|мо[еяй] ситуаци|что осталос/.test(
        text
      ) &&
      !/отчет.*статус|пол.*заказ/.test(text)
    ) {
      if (p || /событи|разметк|dwh|таксоном|доступ|хранилищ/.test(text)) return guidance(api, clearTarget);
      return status(api);
    }
    if (/что.*подключено|подключены.*сервис|какие.*подключ|доступные.*систем|открыты.*доступ/.test(text)) {
      const lines = api.progress().services.map((s) => s.name + ' — ' + s.label);
      return reply(
        'access',
        'Текущее состояние сервисов в вашем кабинете:\n' + lines.join('\n'),
        [route('Посмотреть доступы', 'integration/access')],
        ['Кто согласует заявку?']
      );
    }
    if (/обуч|урок|изуч|учеб|учить/.test(text)) {
      const knowledge = api.summary('knowledge');
      return reply(
        'learning',
        'Вы отметили ' +
          knowledge.done +
          ' из ' +
          knowledge.total +
          ' тем. В обучении есть доступы, передача таблиц, события Amplitude и отчёты. В каждой теме разобран пример и предлагается действие.',
        [route('Продолжить обучение', knowledge.next || 'knowledge'), study]
      );
    }
    if (/в чем разниц|чем отлич|зачем|для чего/.test(text) && p) {
      const descriptions = {
        Amplitude:
          'Amplitude показывает, что клиент делал в продукте: какие шаги проходил и где прервал сценарий. Для воронки согласуйте события, свойства и порядок шагов.',
        AppsFlyer:
          'AppsFlyer помогает определить источник привлечения и связать установки с кампаниями. Для анализа покупок сопоставьте привлечённых пользователей с заказами и согласуйте окно атрибуции.',
        'Freedom Profile':
          'Freedom Profile объединяет согласованные признаки и события клиента для анализа аудитории, сегментации и планирования коммуникаций.',
        VPN: 'VPN-туннель нужен для подключения защищённых сетей и согласованной передачи данных. Сетевые инженеры обеих сторон настраивают канал и проверяют разрешённые ресурсы.'
      };
      return reply('access', descriptions[p], [
        route('Подбор сервисов', 'knowledge/access/choose-services'),
        route('Запросить доступ', 'integration/access')
      ]);
    }
    if (/как|чем|что|метод/.test(text) && /конверси|удержани|ctr|retention|gmv|uplift/.test(text))
      return metric(text);
    if (/метод|воронк|когорт|атрибуц/.test(text)) {
      const source = /атрибуц/.test(text)
        ? 'Для привлечения используйте AppsFlyer. Согласуйте окно атрибуции и сопоставьте пользователей с заказами из DWH.'
        : /когорт/.test(text)
          ? 'Для сравнения возвратов соберите когорты по дате первой покупки. Сравнивайте пользователей на одинаковом расстоянии от этого события.'
          : 'Для поиска потерь используйте воронку событий в Amplitude. Для возвратов — когорты по первому действию. Для оценки эффекта коммуникации — сравнение тестовой и контрольной групп.';
      return reply(
        'method',
        source,
        [route('Методика разметки', 'knowledge/taxonomy'), route('Отчёты и метрики', 'knowledge/reports')],
        ['Как оценить конверсию?']
      );
    }
    if (
      /подключ|разметк|таксоном|событи|доступ|туннел|vpn|dwh|ddl|sql|схем.*таблиц|передач.*данн/.test(text) ||
      p
    )
      return guidance(api, clearTarget);
    if (/ticketon|тикетон/.test(text))
      return reply(
        'campaign-case',
        'В кейсе Ticketon за 24 июня — 6 июля 2026 года конверсия в тестовой группе с напоминанием о бронировании составила 23,22%, в контрольной группе — 21,75%. Разница равна 1,47 процентного пункта.',
        [cases]
      );
    if (/кейс|пример.*кампани|результат.*кампани/.test(text)) {
      const topic = topics.find((t) => t.id === 'campaign-case');
      return reply(topic.id, topic.text, topic.links);
    }
    if (/женщин/.test(text) && /25 34/.test(text))
      return reply(
        'portrait',
        'В демопортрете Arbuz фильтрам «Женщины» и «25–34» соответствуют 7 175 человек. Откройте портрет и примените эти два фильтра, чтобы сравнить остальные показатели этой аудитории.',
        [portrait]
      );
    if (/продвиж|продвиг|прореклам|как.*привле/.test(text)) {
      const topic = topics[0];
      return reply(topic.id, topic.text, topic.links, topic.prompts);
    }
    if (/данн.*сейчас|за вчера|за сегодня|сегодняш|живые данные|подключи.*прод|актуальн.*стоим/.test(text))
      return reply(
        'requests',
        'В чате доступны данные и состояние этого прототипа. Точное значение за новый период можно получить через запрос аналитикам. Укажите сервис, период и показатель.',
        [route('Создать запрос', 'analysis/requests')]
      );
    if (
      /метрик|показател/.test(text) &&
      /как|какие|счит/.test(text) &&
      !/партнер|супер|superapp|arbuz|арбуз/.test(text)
    )
      return metric(text);
    if (/привет|помоги|что умеешь|справк/.test(text))
      return reply(
        'help',
        'Помогу найти следующий шаг подключения, разобраться в аудитории или подготовить продвижение сервиса. Что хотите сделать?',
        [],
        questions
      );
    if (/продолж|подробн|поясни|расскаж.*еще/.test(text) && previousTopic) {
      if (sections.includes(previousTopic)) return guidance(api, previousTopic);
      if (previousTopic === 'status') return status(api);
      if (previousTopic === 'promotion')
        return reply(
          'promotion',
          'Перед заявкой в CVM запишите целевое действие, аудиторию, период, канал и ожидаемый результат. Для оценки результата оставьте контрольную группу. Исходные фильтры аудитории можно сохранить в конструкторе сегментов.',
          [segments, cases]
        );
    }
    const topic = topics.find((candidate) => candidate.match.test(text));
    if (topic)
      return topic.id === 'metric' ? metric(text) : reply(topic.id, topic.text, topic.links, topic.prompts);
    return reply(
      'clarify',
      'Помогите уточнить задачу. Вас интересуют подключение сервиса, анализ покупателей или продвижение в SuperApp? Для отдельного расчёта можно записать запрос аналитикам.',
      [route('Запрос аналитикам', 'analysis/requests')],
      ['Мой прогресс', 'Как собрать сегмент?', 'Как продвигать сервис?']
    );
  }

  function el(tag, cls, value) {
    const element = document.createElement(tag);
    if (cls) element.className = cls;
    if (value !== undefined) element.textContent = value;
    return element;
  }

  function button(cls, label, onClick) {
    const node = el('button', cls, label);
    node.type = 'button';
    node.addEventListener('click', onClick);
    return node;
  }

  function icon(path) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    const stroke = document.createElementNS(ns, 'path');
    stroke.setAttribute('d', path);
    svg.append(stroke);
    return svg;
  }

  function composer(inDialog, submit) {
    const form = el('form', 'hub-ai-composer');
    form.setAttribute('aria-label', inDialog ? 'Следующий вопрос аналитику' : 'Задать вопрос аналитику');
    const input = el('input', 'hub-ai-input');
    input.type = 'text';
    input.placeholder = inDialog
      ? 'Задайте следующий вопрос…'
      : 'Спросите о данных, доступах или продвижении…';
    input.maxLength = 600;
    input.setAttribute('aria-label', inDialog ? 'Следующий вопрос' : 'Ваш вопрос аналитику');
    input.autocomplete = 'off';
    const send = el('button', 'hub-ai-send');
    send.type = 'submit';
    send.title = 'Отправить вопрос';
    send.setAttribute('aria-label', 'Отправить вопрос');
    send.append(icon('M5 12h14m-6-6 6 6-6 6'));
    form.append(input, send);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = input.value.trim();
      if (!value) return input.focus();
      input.value = '';
      submit(value);
    });
    return { form, input };
  }

  function mount(root, api) {
    const saved = api.read(storageKey, []);
    let history = Array.isArray(saved)
      ? saved
          .filter(
            (pair) => pair && typeof pair.question === 'string' && typeof pair.answer?.text === 'string'
          )
          .slice(-20)
      : [];
    const wrap = el('div', 'hub-ai-widget');
    const dialog = el('dialog', 'hub-ai-dialog');
    dialog.setAttribute('aria-label', 'Диалог с ИИ-ассистентом');
    const top = el('div', 'hub-ai-dialog-head');
    const title = el('div', 'hub-ai-dialog-titles');
    title.append(el('span', 'hub-ai-eyebrow', 'ИИ-ассистент'), el('h2', '', 'Спросите у аналитика'));
    const close = button('hub-ai-close', '', () => dialog.close());
    close.setAttribute('aria-label', 'Закрыть диалог');
    close.append(icon('m6 6 12 12M18 6 6 18'));
    top.append(title, close);
    const thread = el('div', 'hub-ai-thread');
    thread.setAttribute('role', 'log');
    thread.setAttribute('aria-label', 'История вопросов и ответов');
    thread.setAttribute('aria-live', 'polite');
    thread.tabIndex = 0;
    const welcome = el(
      'p',
      'hub-ai-welcome',
      'Спросите о следующем шаге подключения, показателях партнёра или продвижении сервиса.'
    );
    if (!history.length) thread.append(welcome);
    const inside = composer(true, ask);
    const outside = composer(false, ask);
    const bottom = el('div', 'hub-ai-dialog-foot');
    const more = el('div', 'hub-ai-followups');
    const small = el('div', 'hub-ai-note', 'Демо · данные прототипа');
    bottom.append(more, inside.form, small);
    dialog.append(top, thread, bottom);
    const controls = el('div', 'hub-ai-quick');
    const historyButton = button('hub-ai-resume', 'Продолжить диалог', open);
    const note = el('div', 'hub-ai-caption');
    note.append(el('span', '', 'Демо · данные прототипа'), historyButton);
    for (const suggestion of questions)
      controls.append(button('hub-ai-chip', suggestion, () => ask(suggestion)));
    wrap.append(outside.form, controls, note, dialog);
    root.replaceChildren(wrap);

    function updatePromptList(prompts) {
      more.replaceChildren();
      for (const prompt of (Array.isArray(prompts) ? prompts : []).slice(0, 3)) {
        if (typeof prompt === 'string') more.append(button('hub-ai-dialog-chip', prompt, () => ask(prompt)));
      }
      more.hidden = !more.children.length;
    }

    function addPair(pair) {
      const group = el('div', 'hub-ai-pair');
      group.append(el('p', 'hub-ai-user', pair.question));
      const message = el('div', 'hub-ai-response');
      message.append(el('span', 'hub-ai-speaker', 'Аналитик'), el('p', '', pair.answer.text));
      const actions = el('div', 'hub-ai-links');
      if (Array.isArray(pair.answer.links))
        for (const action of pair.answer.links.slice(0, 3)) {
          if (
            typeof action?.label !== 'string' ||
            !/^(knowledge|integration|analysis)(\/[a-z][a-z-]*){0,2}$/.test(action.path)
          )
            continue;
          const a = el('a', 'hub-ai-link', action.label);
          a.href = '#' + action.path;
          a.append(icon('M7 17 17 7M7 7h10v10'));
          a.addEventListener('click', (event) => {
            if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            dialog.close();
            api.go(action.path);
          });
          actions.append(a);
        }
      if (actions.children.length) message.append(actions);
      group.append(message);
      thread.append(group);
    }

    function open() {
      if (!dialog.open) dialog.showModal();
      inside.input.focus({ preventScroll: true });
      thread.scrollTop = thread.scrollHeight;
    }

    function ask(value) {
      const question = String(value).trim().slice(0, 600);
      if (!question) return;
      const response = answer(question, api, history[history.length - 1]?.answer.topic);
      const pair = { question, answer: response };
      history = [...history.slice(-19), pair];
      api.write(storageKey, history);
      welcome.remove();
      if (thread.children.length >= 20) thread.firstElementChild.remove();
      addPair(pair);
      historyButton.hidden = false;
      updatePromptList(response.prompts);
      open();
      requestAnimationFrame(() => {
        thread.scrollTop = thread.scrollHeight;
      });
    }

    historyButton.hidden = history.length === 0;
    for (const pair of history) addPair(pair);
    updatePromptList(history.length ? history[history.length - 1].answer.prompts : questions);
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (
        event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom
      )
        dialog.close();
    });
    return { open, ask };
  }

  window.HubAssistant = { mount };
})();
