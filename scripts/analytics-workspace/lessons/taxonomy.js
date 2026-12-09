(() => {
  'use strict';

  const serviceIcons = {
    Продукты:
      '<path d="M2.5 4h2l2 9.5h9l2-6.7H5.3"/><circle cx="8" cy="17" r="1"/><circle cx="15" cy="17" r="1"/>',
    Аптека: '<path d="m5 10 5-5a4 4 0 0 1 5.7 5.7l-5 5A4 4 0 1 1 5 10Zm2.6-2.6 5.7 5.7"/>',
    Афиша: '<path d="M3 5h14v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4V5Zm9 1v1m0 2v2m0 2v1"/>',
    Электроника:
      '<path d="M3 12V9a7 7 0 0 1 14 0v3"/><rect x="2" y="10" width="4" height="6" rx="1.5"/><rect x="14" y="10" width="4" height="6" rx="1.5"/>'
  };
  const marker = (n) => `<span class="tx-lesson-marker" aria-hidden="true">${n}</span>`;
  const serviceStrip = `
    <figure class="tx-lesson-strip" aria-label="Схема экрана SuperApp. 1 — Главная. 2 — строка сервисов. 3 — выбранные Продукты.">
      <div class="tx-lesson-device">
        <div class="tx-lesson-phone-title">${marker(1)}<b>Главная</b><span aria-hidden="true">☰</span></div>
        <div class="tx-lesson-balance">Баланс<strong>•••••• ₸</strong></div>
        <div class="tx-lesson-services"><b>Сервисы</b><span>Все</span></div>
        <div class="tx-lesson-row">${marker(2)}<ul>
          ${Object.entries(serviceIcons)
            .map(
              (
                [label, lines],
                index
              ) => `<li${index === 0 ? ' class="tx-lesson-chosen"' : ''}>${index === 0 ? marker(3) : ''}
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${lines}</svg>
            <span>${label}</span></li>`
            )
            .join('')}
        </ul></div>
        <div class="tx-lesson-homebar" aria-hidden="true"></div>
      </div>
      <figcaption>Главная SuperApp</figcaption>
    </figure>`;

  const audienceChart = `
    <figure class="tx-lesson-chart">
      <figcaption><strong>Уникальные пользователи по месяцам</strong><span>Учебный пример SuperApp</span></figcaption>
      <svg viewBox="0 0 510 155" role="img" aria-label="Август — 0, разметка ещё не установлена. Сентябрь — 41 тысяча, октябрь — 63 тысячи, ноябрь — 59,3 тысячи. Декабрь неполный.">
        <g fill="none" stroke="#e1ddeb" stroke-width="1">
          <path d="M45 29H491 M45 73H491 M45 117H491"/>
        </g>
        <g fill="#655e70" font-size="11" font-family="Inter,system-ui,sans-serif">
          <text x="38" y="33" text-anchor="end">60 тыс.</text>
          <text x="38" y="77" text-anchor="end">30 тыс.</text>
          <text x="38" y="121" text-anchor="end">0</text>
          <text x="71" y="140" text-anchor="middle">Авг</text><text x="168" y="140" text-anchor="middle">Сен</text>
          <text x="265" y="140" text-anchor="middle">Окт</text><text x="362" y="140" text-anchor="middle">Ноя</text>
          <text x="459" y="140" text-anchor="middle">Дек*</text>
        </g>
        <path d="M71 117 168 56.9 265 24.6 362 30" fill="none" stroke="#654bc4" stroke-width="2.7" stroke-linejoin="round"/>
        <path d="M362 30 459 44.5" fill="none" stroke="#7c67c7" stroke-width="2" stroke-dasharray="3 5"/>
        <g fill="#654bc4" stroke="#fff" stroke-width="2">
          <circle cx="71" cy="117" r="4"><title>Август · 0</title></circle><circle cx="168" cy="56.9" r="4"><title>Сентябрь · 41 тыс.</title></circle>
          <circle cx="265" cy="24.6" r="4"><title>Октябрь · 63 тыс.</title></circle><circle cx="362" cy="30" r="4.8"><title>Ноябрь · 59,3 тыс.</title></circle>
        </g>
        <g fill="#47358b" font-size="11" font-weight="620" font-family="Inter,system-ui,sans-serif" text-anchor="middle">
          <text x="168" y="47">41 тыс.</text><text x="265" y="15">63 тыс.</text><text x="362" y="18">59,3 тыс.</text>
        </g>
      </svg>
      <p>* Пунктиром показан неполный декабрь. Итог за месяц пока неизвестен.</p>
    </figure>`;

  window.AnalyticsLessons = window.AnalyticsLessons || {};
  window.AnalyticsLessons.taxonomy = {
    title: 'События Amplitude',
    practiceLabel: 'Открыть редактор событий',
    lessons: [
      {
        id: 'event-and-properties',
        title: 'Что попадает в событие',
        body: `
          <p>Пользователь открыл главную SuperApp и нажал «Продукты» в строке сервисов. В Amplitude такой переход записывается под именем <code>miniapp_button_clicked</code>. Это метка одного действия. Параметры сохраняют его контекст.</p>
          <div class="tx-lesson-example">${serviceStrip}
          <dl class="tx-lesson-defs tx-lesson-legend">
            <div><dt>${marker(1)}<code>source_screen = home</code></dt><dd>Где был пользователь перед переходом? На главной странице SuperApp.</dd></div>
            <div><dt>${marker(2)}<code>source_element = main_page_service_row</code></dt><dd>На что он нажал? На элемент в строке сервисов на главной.</dd></div>
            <div><dt>${marker(3)}<code>miniapp_name = groceries</code></dt><dd>Какой сервис открыл? «Продукты». У «Аптеки» и «Афиши» свои значения этого параметра.</dd></div>
          </dl></div>
          <p>У строки сервисов одна метка. Чтобы сравнить переходы в разные мини-приложения, сгруппируйте события по значению <code>miniapp_name</code>.</p>`
      },
      {
        id: 'read-event-chart',
        title: 'Как посчитать аудиторию',
        body: `
          <p><strong>Сколько человек за месяц перешли в «Продукты» с главной через строку сервисов?</strong> Возьмите событие <code>miniapp_button_clicked</code> и три значения из примера — <code>home</code>, <code>main_page_service_row</code> и <code>groceries</code>. Считайте уникальных пользователей за каждый месяц. Если человек открыл сервис пять раз в ноябре, в ноябрьскую аудиторию он войдёт один раз.</p>
          ${audienceChart}
          <p>В августе график начинается с нуля, потому что разметка появилась только в сентябре. В сентябре метка зафиксировала 41 тыс. пользователей, в октябре — 63 тыс., в ноябре — 59,3 тыс.</p>
          <details><summary>Как сравнить другой сервис или экран</summary>
            <p>Для «Аптеки» или «Афиши» выберите соответствующее значение <code>miniapp_name</code>. Сохраните фильтры главной и строки сервисов, чтобы сравнить один и тот же путь. Для анализа другой точки входа задайте её <code>source_screen</code> и <code>source_element</code>.</p>
          </details>`
      },
      {
        id: 'map-screens',
        title: 'Как разметить свои экраны',
        figures: ['amplitude'],
        action: 'Добавить экраны',
        body: `
          <p>У партнёра есть свой префикс. Например, <code>arbuz</code> добавляется к каждой метке Arbuz. Перетащите в редактор один или несколько скриншотов из Figma (PNG, JPG или WebP). Каждый файл станет отдельным экраном. Если макета пока нет, выберите «Добавить без скриншота».</p>
          <ol>
            <li><strong>Назовите экран.</strong> Для «Каталога» редактор предложит ключ <code>catalog_screen</code> и соберёт событие <code>arbuz_catalog_screen_viewed</code>. Для главной страницы пример метки — <code>arbuz_main_screen_viewed</code>. Ключ можно изменить вручную.</li>
            <li><strong>Укажите вход и элементы.</strong> В «Откуда пришёл пользователь» выберите другой экран, главную SuperApp или диплинк / push. Эти значения попадут в <code>source_screen</code>. В «Элементы экрана» добавьте кнопки, баннеры, вкладки или другие элементы. Для каждого редактор покажет ключ в <code>source_element</code>.</li>
            <li><strong>Опишите варианты, если они есть.</strong> Например, у экрана платежей несколько разделов. Добавьте их как значения параметра <code>…_type</code>. Тогда у экрана останется одна метка, а в отчёте можно будет выбрать конкретный раздел.</li>
          </ol>
          <details><summary>Правила имён и служебное поле</summary>
            <p>Префикс начинается со строчной латинской буквы. Дальше допустимы строчные латинские буквы и цифры, слова разделяют одиночным подчёркиванием. Ключ экрана должен быть уникальным. По умолчанию к нему добавляется <code>_viewed</code>. Окончания <code>_selected</code>, <code>_clicked</code>, <code>_opened</code>, <code>_shown</code> и уже заданное <code>_viewed</code> сохраняются.</p>
            <p>У каждого события есть служебное поле <code>toSA = false</code> на верхнем уровне. В примере с экраном источники и варианты лежат в параметрах события, а <code>toSA</code> передаётся отдельно.</p>
          </details>`
      },
      {
        id: 'review-workbook',
        title: 'Как проверить таксономию',
        action: 'Перейти в редактор',
        body: `
          <p>Таксономия — общий для аналитика и разработчика список событий, их параметров и допустимых значений. Нажмите «Проверить события» и раскройте строку своего экрана. Сверьте момент, когда должна сработать метка, источник перехода и значения, которыми вы будете фильтровать отчёт.</p>
          <p>Если всё верно, версию можно сразу передать на согласование. Для работы с коллегами выберите «Скачать Excel». После правок загрузите книгу через «Импортировать Excel». С готовой книги можно и начать работу, пропустив добавление скриншотов.</p>
          <details><summary>Что хранится в Excel</summary>
            <dl class="tx-lesson-defs">
              <div><dt><code>Event Name</code> и <code>Event Description</code></dt><dd>Точное имя события в коде и понятное описание действия пользователя.</dd></div>
              <div><dt><code>Event Properties</code></dt><dd>Имена параметров события. Например, <code>source_element</code>.</dd></div>
              <div><dt><code>Property Values</code> и <code>Description</code></dt><dd>Допустимое значение и его расшифровка для команды.</dd></div>
              <div><dt>Кол-во вариаций и <code>Screenshots</code></dt><dd>Число вариаций события и изображение экрана, если оно добавлено. Число вариаций берётся по наибольшему количеству значений одного параметра, без служебного <code>toSA</code>.</dd></div>
            </dl>
            <p>Сохраните названия и порядок столбцов исходной книги. При импорте редактор проверит имена и дубли событий, добавит префикс и <code>toSA = false</code>, где они пропущены. Старое имя <code>to_holding</code> будет приведено к <code>toSA</code>.</p>
          </details>`
      },
      {
        id: 'approve-and-implement',
        title: 'Кто согласует и внедряет метки',
        body: `
          <ol>
            <li><strong>Партнёр утверждает версию.</strong> В разделе проверки нажмите «Отправить на согласование». В банке таксономию проверяют Болат А.А., аналитик данных УПА ДЦП, и Лян И.Э., начальник Управления продуктовой аналитики SuperApp. Возле каждого имени появится отдельный статус.</li>
            <li><strong>Банк согласует или возвращает замечание.</strong> При возврате в кабинете останутся экраны или загруженный Excel, имя проверяющего и причина. Исправьте экран или импортируйте исправленную книгу и отправьте версию ещё раз. Для новой версии нужны обе подписи. Партнёр также может сам отозвать файл на доработку.</li>
            <li><strong>Разработчик внедряет согласованные события.</strong> После обеих подписей скачайте Excel и передайте его команде мини-приложения. При наступлении действия отправляйте точное имя метки, значения параметров и служебное поле из согласованной версии.</li>
          </ol>
          <details><summary>Как проверить разметку до и после релиза</summary>
            <p>На тестовой сборке пройдите размеченный переход. Найдите событие в тестовой среде Amplitude и сравните его имя, <code>source_screen</code>, <code>source_element</code>, выбранный вариант и верхнеуровневое <code>toSA</code> с Excel. Если для экрана предусмотрено несколько входов или вариантов, повторите проверку для каждого. Убедитесь, что событие записано с корректным <code>user_id</code> и относится к нужной сессии.</p>
            <p>Зафиксируйте проверенные события в реестре и передайте его вместе с результатами тестирования куратору продуктовой аналитики для согласования. После релиза выполните контрольный переход в приложении и проверьте поступление события в Amplitude. Теперь по согласованным значениям можно собрать такой же отчёт об аудитории, как в примере с «Продуктами».</p>
          </details>`
      }
    ]
  };
})();
