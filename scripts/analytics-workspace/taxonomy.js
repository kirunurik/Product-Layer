(() => {
  'use strict';
  // Формат книги и правила имён взяты из согласованного прототипа направления.
  /* Таксономия ⇄ Excel (.xlsx) без сторонних библиотек, кроме JSZip */
  const XLSX_IO = (() => {
    const xe = (s) =>
      String(s == null ? '' : s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
    const COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
      WID = [11, 34, 42, 30, 32, 46, 34];
    const HEAD = [
      'Кол-во вариаций',
      'Event Name',
      'Event Description',
      'Event Properties',
      'Property Values',
      'Description',
      'Screenshots'
    ];
    const lines = (t, w) =>
      String(t || '')
        .split('\n')
        .reduce((a, p) => a + Math.max(1, Math.ceil(p.length / (w * 1.15))), 0);
    function variations(ev) {
      const n = ev.props.filter((p) => p.name !== 'toSA').map((p) => p.values.length);
      return Math.max(1, ...n);
    }
    async function build(events) {
      const zip = new JSZip();
      let rows = [],
        merges = [],
        r = 2,
        imgs = [];
      const cell = (c, row, v, s, isNum) =>
        `<c r="${c}${row}" s="${s}"${v === '' || v == null ? '' : isNum ? '' : ' t="inlineStr"'}>${v === '' || v == null ? '' : isNum ? `<v>${v}</v>` : `<is><t xml:space="preserve">${xe(v)}</t></is>`}</c>`;
      const hdr = `<row r="1" ht="30" customHeight="1">${HEAD.map((h, i) => cell(COLS[i], 1, h, 1)).join('')}</row>`;
      for (const ev of events) {
        const sub = [];
        ev.props.forEach((p) => {
          const vs = p.values.length ? p.values : [{ v: '', d: '' }];
          vs.forEach((v, j) => sub.push({ p, v, first: j === 0, span: vs.length }));
        });
        if (!sub.length) sub.push({ p: { name: '', values: [] }, v: { v: '', d: '' }, first: true, span: 1 });
        const r0 = r,
          n = sub.length;
        const hts = sub.map((s) =>
          Math.max(lines(s.v.v, WID[4]), lines(s.v.d, WID[5]), s.span === 1 ? lines(s.p.name, WID[3]) : 1)
        );
        let i = 0;
        while (i < n) {
          const s = sub[i];
          if (s.first && s.span > 1) {
            const need = lines(s.p.name, WID[3]),
              have = hts.slice(i, i + s.span).reduce((a, b) => a + b, 0);
            if (need > have) hts[i + s.span - 1] += need - have;
            merges.push(`D${r0 + i}:D${r0 + i + s.span - 1}`);
          }
          i += s.first ? s.span : 1;
        }
        const needEv = Math.max(lines(ev.name, WID[1]), lines(ev.desc, WID[2]));
        let have = hts.reduce((a, b) => a + b, 0);
        if (needEv > have) hts[n - 1] += needEv - have;
        let px = hts.reduce((a, b) => a + b, 0) * 20;
        if (ev.img) {
          const w = 220,
            h = Math.round((ev.img.h * w) / ev.img.w);
          if (h + 10 > px) hts[n - 1] += Math.ceil((h + 10 - px) / 20);
          imgs.push({ row: r0, data: ev.img.data, w, h });
        }
        sub.forEach((s, k) => {
          const R = r0 + k;
          rows.push(
            `<row r="${R}" ht="${hts[k] * 15}" customHeight="1">` +
              cell('A', R, k === 0 ? variations(ev) : '', 4, k === 0) +
              cell('B', R, k === 0 ? ev.name : '', 3) +
              cell('C', R, k === 0 ? ev.desc : '', 2) +
              cell('D', R, s.first ? s.p.name : '', 2) +
              cell('E', R, s.v.v, 2) +
              cell('F', R, s.v.d, 2) +
              cell('G', R, '', 2) +
              '</row>'
          );
        });
        if (n > 1) ['A', 'B', 'C', 'G'].forEach((c) => merges.push(`${c}${r0}:${c}${r0 + n - 1}`));
        r += n;
      }
      const cols =
        '<cols>' +
        WID.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('') +
        '</cols>';
      const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/>${cols}<sheetData>${hdr}${rows.join('')}</sheetData>${merges.length ? `<mergeCells count="${merges.length}">${merges.map((m) => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>` : ''}<pageMargins left="0.5" right="0.5" top="0.75" bottom="0.75" header="0.3" footer="0.3"/>${imgs.length ? '<drawing r:id="rId1"/>' : ''}</worksheet>`;
      zip.file('xl/worksheets/sheet1.xml', sheet);
      let ctImg = '';
      if (imgs.length) {
        const emu = (px) => px * 9525;
        const anchors = imgs
          .map(
            (im, i) =>
              `<xdr:oneCellAnchor><xdr:from><xdr:col>6</xdr:col><xdr:colOff>${emu(6)}</xdr:colOff><xdr:row>${im.row - 1}</xdr:row><xdr:rowOff>${emu(5)}</xdr:rowOff></xdr:from><xdr:ext cx="${emu(im.w)}" cy="${emu(im.h)}"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="${i + 2}" name="Screen ${i + 1}"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip r:embed="rId${i + 1}"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${emu(im.w)}" cy="${emu(im.h)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>`
          )
          .join('');
        zip.file(
          'xl/drawings/drawing1.xml',
          `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">${anchors}</xdr:wsDr>`
        );
        zip.file(
          'xl/drawings/_rels/drawing1.xml.rels',
          `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${imgs.map((im, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image${i + 1}.jpeg"/>`).join('')}</Relationships>`
        );
        imgs.forEach((im, i) =>
          zip.file(`xl/media/image${i + 1}.jpeg`, im.data.split(',')[1], { base64: true })
        );
        zip.file(
          'xl/worksheets/_rels/sheet1.xml.rels',
          `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/></Relationships>`
        );
        ctImg =
          '<Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>';
      }
      zip.file(
        '[Content_Types].xml',
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${ctImg}<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`
      );
      zip.file(
        '_rels/.rels',
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`
      );
      zip.file(
        'xl/workbook.xml',
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Таксономия" sheetId="1" r:id="rId1"/></sheets></workbook>`
      );
      zip.file(
        'xl/_rels/workbook.xml.rels',
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`
      );
      zip.file(
        'xl/styles.xml',
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="11"/><name val="Calibri"/><family val="2"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF83D782"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FF999999"/></left><right style="thin"><color rgb="FF999999"/></right><top style="thin"><color rgb="FF999999"/></top><bottom style="thin"><color rgb="FF999999"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="1" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`
      );
      return zip.generateAsync({
        type: 'blob',
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
    }
    /* чтение */
    async function imagesByRow(zip, sheetPath, sheet, parser) {
      const children = (node, name) => Array.from(node.getElementsByTagNameNS('*', name));
      const relationship = (node, name) =>
        node.getAttribute('r:' + name) ||
        node.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', name);
      async function related(part) {
        const last = part.lastIndexOf('/');
        const dir = part.slice(0, last + 1),
          filename = part.slice(last + 1);
        const file = zip.file(dir + '_rels/' + filename + '.rels');
        if (!file) return new Map();
        const xml = parser.parseFromString(await file.async('string'), 'application/xml');
        return new Map(
          children(xml, 'Relationship')
            .filter((x) => x.getAttribute('TargetMode') !== 'External')
            .map((x) => {
              const target = new URL(
                x.getAttribute('Target'),
                'https://package.invalid/' + part
              ).pathname.slice(1);
              return [x.getAttribute('Id'), target];
            })
        );
      }
      const result = new Map(),
        drawing = children(sheet, 'drawing')[0];
      if (!drawing) return result;
      const sheetRels = await related(sheetPath);
      const drawingPath = sheetRels.get(relationship(drawing, 'id')),
        drawingFile = drawingPath && zip.file(drawingPath);
      if (!drawingFile) return result;
      const xml = parser.parseFromString(await drawingFile.async('string'), 'application/xml');
      const media = await related(drawingPath);
      for (const anchor of [...children(xml, 'oneCellAnchor'), ...children(xml, 'twoCellAnchor')]) {
        const from = children(anchor, 'from')[0],
          blip = children(anchor, 'blip')[0];
        if (!from || !blip) continue;
        const row = Number(children(from, 'row')[0]?.textContent) + 1;
        const col = Number(children(from, 'col')[0]?.textContent);
        if (col !== 6 || !Number.isInteger(row) || result.has(row)) continue;
        const target = media.get(relationship(blip, 'embed'));
        if (!target || !/[.](?:png|jpe?g|webp)$/i.test(target)) continue;
        const imageFile = zip.file(target);
        if (!imageFile) continue;
        const bytes = await imageFile.async('uint8array');
        const mime = /[.]png$/i.test(target)
          ? 'image/png'
          : /[.]webp$/i.test(target)
            ? 'image/webp'
            : 'image/jpeg';
        try {
          result.set(row, await imageData(new Blob([bytes], { type: mime })));
        } catch {}
      }
      return result;
    }
    const colIdx = (ref) => {
      const m = /^([A-Z]+)(\d+)$/.exec(ref);
      let c = 0;
      for (const ch of m[1]) c = c * 26 + ch.charCodeAt(0) - 64;
      return [c - 1, +m[2]];
    };
    async function read(buf) {
      const zip = await JSZip.loadAsync(buf),
        P = new DOMParser();
      if (!zip.file('xl/workbook.xml')) throw new Error('Выберите книгу Excel в формате XLSX');
      const wbx = P.parseFromString(await zip.file('xl/workbook.xml').async('string'), 'application/xml');
      const sh = wbx.getElementsByTagName('sheet')[0];
      if (!sh) throw new Error('В файле нет листов');
      const rid =
        sh.getAttribute('r:id') ||
        sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
      let path = 'xl/worksheets/sheet1.xml';
      const relf = zip.file('xl/_rels/workbook.xml.rels');
      if (relf) {
        const rx = P.parseFromString(await relf.async('string'), 'application/xml');
        const rel = [...rx.getElementsByTagName('Relationship')].find((x) => x.getAttribute('Id') === rid);
        if (rel) {
          const t = rel.getAttribute('Target');
          path = t.startsWith('/') ? t.slice(1) : 'xl/' + t.replace(/^\.\//, '');
        }
      }
      let ss = [];
      const ssf = zip.file('xl/sharedStrings.xml');
      if (ssf) {
        const sx = P.parseFromString(await ssf.async('string'), 'application/xml');
        ss = [...sx.getElementsByTagName('si')].map((si) =>
          [...si.getElementsByTagName('t')].map((t) => t.textContent).join('')
        );
      }
      const sx = P.parseFromString(await zip.file(path).async('string'), 'application/xml');
      const grid = {};
      let maxR = 0;
      for (const c of sx.getElementsByTagName('c')) {
        const ref = c.getAttribute('r');
        if (!ref) continue;
        const [ci, ri] = colIdx(ref);
        if (ci > 6) continue;
        const t = c.getAttribute('t');
        let v = '';
        if (t === 'inlineStr') v = [...c.getElementsByTagName('t')].map((x) => x.textContent).join('');
        else {
          const ve = c.getElementsByTagName('v')[0];
          v = ve ? ve.textContent : '';
          if (t === 's') v = ss[+v] || '';
          else if (t === 'b') v = v === '1' ? 'true' : 'false';
        }
        v = String(v).trim();
        if (v === '#VALUE!') v = '';
        if (v !== '') {
          (grid[ri] = grid[ri] || {})[ci] = { v, real: true };
          maxR = Math.max(maxR, ri);
        }
      }
      for (const m of sx.getElementsByTagName('mergeCell')) {
        const [a, b] = m.getAttribute('ref').split(':');
        if (!b) continue;
        const [c1, r1] = colIdx(a),
          [c2, r2] = colIdx(b);
        if (r2 > 20000 || c1 > 6) continue;
        const src = grid[r1] && grid[r1][c1];
        if (!src) continue;
        for (let rr = r1; rr <= r2; rr++)
          for (let cc = c1; cc <= Math.min(6, c2); cc++) {
            if (rr === r1 && cc === c1) continue;
            (grid[rr] = grid[rr] || {})[cc] = { v: src.v, real: false };
            maxR = Math.max(maxR, rr);
          }
      }
      // заголовок
      let start = 0;
      for (let rr = 1; rr <= Math.min(maxR, 10); rr++) {
        const row = grid[rr] || {};
        if (
          row[1] &&
          /^event\s*name$/i.test(row[1].v.trim()) &&
          row[3] &&
          /^event\s*properties$/i.test(row[3].v.trim())
        ) {
          start = rr + 1;
          break;
        }
      }
      if (!start)
        throw new Error(
          'В первой строке нужны столбцы Event Name, Event Description, Event Properties, Property Values и Description, как в выгрузке таксономии'
        );
      if (maxR > 20000) throw new Error('В книге больше 20 000 строк. Разделите её на несколько файлов');
      const images = await imagesByRow(zip, path, sx, P);
      const events = [];
      let ev = null,
        pr = null;
      for (let rr = start; rr <= maxR; rr++) {
        const g = grid[rr] || {},
          B = g[1],
          C = g[2],
          D = g[3],
          E = g[4],
          F = g[5];
        if (B && B.v && (B.real ? !(ev && ev.name === B.v && (!C || !C.real || C.v === ev.desc)) : !ev)) {
          ev = { name: B.v, desc: C ? C.v : '', props: [] };
          events.push(ev);
          pr = null;
        }
        if (!ev) continue;
        if (images.has(rr)) ev.img = images.get(rr);
        if (C && C.real && !ev.desc) ev.desc = C.v;
        if (D && D.v && (D.real ? !(pr && pr.name === D.v) : !pr)) {
          pr = { name: D.v, values: [] };
          ev.props.push(pr);
        }
        if (pr && E && E.v) pr.values.push({ v: E.v, d: F ? F.v : '' });
        else if (pr && !E && F && F.v && F.real) pr.values.push({ v: '', d: F.v });
      }
      return events;
    }
    return { build, read, variations };
  })();

  /* Ключи, генерация таксономии и БТ */
  const TAX = (() => {
    const DICT = {
      главная: 'main',
      главный: 'main',
      страница: 'page',
      экран: 'screen',
      каталог: 'catalog',
      корзина: 'cart',
      оформление: 'checkout',
      заказ: 'order',
      заказа: 'order',
      заказы: 'orders',
      оплата: 'payment',
      оплаты: 'payment',
      платеж: 'payment',
      платёж: 'payment',
      платежи: 'payments',
      платежей: 'payments',
      профиль: 'profile',
      поиск: 'search',
      поиска: 'search',
      товар: 'product',
      товара: 'product',
      товары: 'products',
      карточка: 'card',
      карточки: 'card',
      категория: 'category',
      категории: 'category',
      категорий: 'categories',
      история: 'history',
      настройки: 'settings',
      детали: 'details',
      детальная: 'detailed',
      избранное: 'favourites',
      избранные: 'favourites',
      кнопка: 'button',
      баннер: 'banner',
      баннеры: 'banners',
      вкладка: 'tab',
      ссылка: 'link',
      поле: 'field',
      фильтр: 'filter',
      фильтры: 'filters',
      акции: 'promo',
      акция: 'promo',
      доставка: 'delivery',
      доставки: 'delivery',
      адрес: 'address',
      адреса: 'address',
      подтверждение: 'confirmation',
      успех: 'success',
      успешная: 'success',
      успешно: 'success',
      вход: 'login',
      регистрация: 'registration',
      уведомления: 'notifications',
      помощь: 'help',
      поддержка: 'support',
      поддержки: 'support',
      чат: 'chat',
      назад: 'back',
      закрыть: 'close',
      добавить: 'add',
      все: 'all',
      всё: 'all',
      мои: 'my',
      мой: 'my',
      показать: 'show',
      подробнее: 'more',
      купить: 'buy',
      тариф: 'tariff',
      тарифа: 'tariff',
      тарифы: 'tariffs',
      документы: 'documents',
      документ: 'document',
      список: 'list',
      меню: 'menu',
      выбор: 'choice',
      выбрать: 'select',
      продолжить: 'continue',
      готово: 'done',
      подключить: 'connect',
      сторис: 'stories',
      отзывы: 'reviews',
      отзыв: 'review',
      скидки: 'discounts',
      скидка: 'discount',
      промокод: 'promocode',
      бонусы: 'bonuses',
      кэшбэк: 'cashback',
      чек: 'receipt',
      оформить: 'checkout',
      перейти: 'go',
      открыть: 'open',
      сохранить: 'save',
      удалить: 'delete',
      изменить: 'edit',
      поделиться: 'share',
      фото: 'photo',
      видео: 'video',
      новости: 'news',
      магазин: 'shop',
      магазины: 'shops',
      ресторан: 'restaurant',
      меню: 'menu',
      сервисы: 'services',
      операции: 'operations',
      карта: 'card',
      счёт: 'account',
      счет: 'account',
      перевод: 'transfer',
      переводы: 'transfers',
      онбординг: 'onboarding',
      приветствие: 'welcome',
      модалка: 'modal',
      шторка: 'sheet',
      форма: 'form',
      заявка: 'application',
      заявки: 'applications',
      статус: 'status',
      результат: 'result',
      ошибка: 'error',
      вопросы: 'faq'
    };
    const STEM = [
      ['корзин', 'cart'],
      ['товар', 'products'],
      ['каталог', 'catalog'],
      ['категори', 'category'],
      ['заказ', 'order'],
      ['акци', 'promo'],
      ['платеж', 'payment'],
      ['платёж', 'payment'],
      ['профил', 'profile'],
      ['главн', 'main'],
      ['страниц', 'page'],
      ['экран', 'screen'],
      ['карточк', 'card'],
      ['кнопк', 'button'],
      ['баннер', 'banner'],
      ['вкладк', 'tab'],
      ['ссылк', 'link'],
      ['иконк', 'icon'],
      ['доставк', 'delivery'],
      ['адрес', 'address'],
      ['оплат', 'payment'],
      ['поиск', 'search'],
      ['фильтр', 'filter'],
      ['истори', 'history'],
      ['настройк', 'settings'],
      ['документ', 'document'],
      ['тариф', 'tariff'],
      ['уведомлени', 'notifications'],
      ['избранн', 'favourites'],
      ['скидк', 'discount'],
      ['магазин', 'shop'],
      ['новост', 'news'],
      ['отзыв', 'review'],
      ['бонус', 'bonus'],
      ['промокод', 'promocode'],
      ['подтвержден', 'confirmation'],
      ['регистраци', 'registration'],
      ['заявк', 'application'],
      ['операци', 'operations'],
      ['перевод', 'transfer'],
      ['сервис', 'services'],
      ['подписк', 'subscription'],
      ['рекомендаци', 'recommendations'],
      ['подборк', 'collection'],
      ['сторис', 'stories'],
      ['деталь', 'details'],
      ['детал', 'details']
    ];
    const TYPEW = new Set(['button', 'banner', 'tab', 'card', 'link', 'icon', 'screen', 'page']);
    const STOP = new Set([
      'в',
      'во',
      'на',
      'и',
      'с',
      'со',
      'для',
      'по',
      'к',
      'от',
      'из',
      'о',
      'об',
      'а',
      'у',
      'за',
      'при',
      'до',
      'или',
      'не',
      'страницы',
      'экрана'
    ]);
    const TR = {
      а: 'a',
      б: 'b',
      в: 'v',
      г: 'g',
      д: 'd',
      е: 'e',
      ё: 'e',
      ж: 'zh',
      з: 'z',
      и: 'i',
      й: 'y',
      к: 'k',
      л: 'l',
      м: 'm',
      н: 'n',
      о: 'o',
      п: 'p',
      р: 'r',
      с: 's',
      т: 't',
      у: 'u',
      ф: 'f',
      х: 'kh',
      ц: 'ts',
      ч: 'ch',
      ш: 'sh',
      щ: 'sch',
      ъ: '',
      ы: 'y',
      ь: '',
      э: 'e',
      ю: 'yu',
      я: 'ya',
      ә: 'a',
      ғ: 'g',
      қ: 'k',
      ң: 'n',
      ө: 'o',
      ұ: 'u',
      ү: 'u',
      һ: 'h',
      і: 'i'
    };
    function slug(s, opt) {
      const words = String(s || '')
        .toLowerCase()
        .replace(/ё/g, 'е')
        .replace(/[«»"'“”„()\[\]{}.,!?:;/\\|+*#№%]/g, ' ')
        .split(/[\s\-–—_]+/)
        .filter(Boolean);
      const ws = words.filter((w) => !STOP.has(w));
      if (
        ws.length >= 2 &&
        words[0] === ws[0] &&
        words[1] === ws[1] &&
        /[а-я]/.test(ws[0]) &&
        !/(ая|ый|ий|ое|ые|ой|яя|ее|ие|мои|мой|все|наш|ваш)$/.test(ws[0]) &&
        /(а|я|ы|и|ов|ев|ей|ий)$/.test(ws[1]) &&
        !/^(кнопк|баннер|вкладк|карточк|ссылк|иконк|экран|страниц)/.test(ws[0])
      )
        ws.splice(0, 2, ws[1], ws[0]);
      const out = [];
      for (const w of ws) {
        if (/^[a-z0-9]+$/.test(w)) {
          out.push(w);
          continue;
        }
        const d = DICT[w];
        if (d) {
          out.push(d);
          continue;
        }
        const st = STEM.find(([a]) => w.startsWith(a) && w.length - a.length <= 3);
        if (st) {
          out.push(st[1]);
          continue;
        }
        out.push(
          [...w].map((ch) => (TR[ch] !== undefined ? TR[ch] : /[a-z0-9]/.test(ch) ? ch : '')).join('')
        );
      }
      if (out.length > 1 && TYPEW.has(out[0])) out.push(out.shift());
      let k = out.filter(Boolean).join('_').replace(/_+/g, '_').replace(/^_|_$/g, '');
      if (/^\d/.test(k)) k = 'n_' + k;
      return k.slice(0, (opt && opt.max) || 48);
    }
    const validKey = (k) => /^[a-z][a-z0-9_]*$/.test(k);
    const ELT = {
      button: { l: 'Кнопка', suf: 'clicked', w: 'нажимает на кнопку' },
      banner: { l: 'Баннер', suf: 'clicked', w: 'нажимает на баннер' },
      card: { l: 'Карточка', suf: 'clicked', w: 'нажимает на карточку' },
      tab: { l: 'Вкладка', suf: 'clicked', w: 'переходит на вкладку' },
      link: { l: 'Ссылка', suf: 'clicked', w: 'нажимает на ссылку' },
      icon: { l: 'Иконка', suf: 'clicked', w: 'нажимает на иконку' },
      list: { l: 'Список / категории', suf: 'selected', w: 'выбирает' },
      input: { l: 'Поле ввода', suf: 'entered', w: 'заполняет поле' },
      toggle: { l: 'Переключатель', suf: 'switched', w: 'переключает' },
      other: { l: 'Другое', suf: 'clicked', w: 'нажимает на' }
    };
    const EXT = {
      superapp_main: { key: 'superapp_main_screen', name: 'Главная SuperApp' },
      deeplink: { key: 'deeplink', name: 'Диплинк / push-уведомление' }
    };
    const FALSEV = () => ({
      name: 'toSA',
      values: [{ v: 'false', d: 'Служебное поле на верхнем уровне события' }]
    });
    function elEvent(el) {
      const base = el.key || 'element',
        suf = ELT[el.type] ? ELT[el.type].suf : 'clicked';
      return /_(clicked|selected|entered|switched|viewed|opened)$/.test(base) ? base : base + '_' + suf;
    }
    function paramName(el, kind) {
      const pr = el.params && el.params[kind];
      if (pr && pr.name && validKey(pr.name)) return pr.name;
      return (
        (el.key || 'element')
          .replace(/_(button|banner|card|tab|link|list|icon|field|toggle)$/, '')
          .replace(/_(category|type|categories|types)$/, '') +
        '_' +
        kind
      );
    }
    function screenEvent(s, P) {
      const k = s.key || 'screen';
      return withP(P, /_(viewed|selected|clicked|opened|shown)$/.test(k) ? k : k + '_viewed');
    }
    const validPrefix = (p) => /^[a-z][a-z0-9]*(_[a-z0-9]+)*$/.test(p || '');
    const withP = (p, n) => (!p || !n || n.startsWith(p + '_') ? n : p + '_' + n);
    function build(screens, opts) {
      const P = (opts && opts.prefix) || '',
        evs = [];
      const byId = Object.fromEntries(screens.map((s) => [s.id, s]));
      for (const s of screens) {
        const g = s.name || s.key,
          p = [];
        const rows = (l) => (s[l] || []).filter((r) => (r.key || '').trim());
        const pg = rows('pages'),
          el = rows('elements'),
          tp = rows('types');
        if (pg.length)
          p.push({
            name: 'source_screen',
            values: pg.map((r) => ({ v: r.key, d: r.name ? 'Переход со страницы «' + r.name + '»' : '' }))
          });
        if (el.length)
          p.push({
            name: 'source_element',
            values: el.map((r) => ({
              v: r.key,
              d: r.name
                ? (ELT[r.type] || ELT.other).l +
                  ' «' +
                  r.name
                    .replace(/^(кнопка|баннер|карточка|вкладка|ссылка|иконка)\s+/i, '')
                    .replace(/^«|»$/g, '') +
                  '»'
                : ''
            }))
          });
        if (tp.length)
          p.push({ name: s.typeParam || 'type', values: tp.map((r) => ({ v: r.key, d: r.name })) });
        p.push(FALSEV());
        evs.push({
          name: screenEvent(s, P),
          desc: 'Пользователь открыл экран «' + g + '»',
          group: g,
          screenId: s.id,
          props: p
        });
      }
      return evs;
    }
    function normalize(events, prefix, oldPrefix) {
      let fixed = 0,
        added = 0,
        pref = 0;
      if (prefix)
        events.forEach((ev) => {
          let n = ev.name;
          if (oldPrefix && oldPrefix !== prefix && n.startsWith(oldPrefix + '_'))
            n = n.slice(oldPrefix.length + 1);
          const m = withP(prefix, n);
          if (m !== ev.name) {
            ev.name = m;
            pref++;
          }
        });
      events.forEach((ev) => {
        ev.props.forEach((p) => {
          if (/^to_?holding$|^tosa$/i.test(p.name) && p.name !== 'toSA') {
            p.name = 'toSA';
            fixed++;
          }
          if (p.name === 'toSA')
            p.values = [
              { v: 'false', d: (p.values[0] && p.values[0].d) || 'Служебное поле на верхнем уровне события' }
            ];
        });
        if (!ev.props.some((p) => p.name === 'toSA')) {
          ev.props.push(FALSEV());
          added++;
        }
      });
      return { fixed, added, pref };
    }
    function check(events, prefix) {
      const issues = [],
        seen = new Set();
      if (prefix)
        events.forEach((ev) => {
          if (!ev.name.startsWith(prefix + '_'))
            issues.push('Событие «' + ev.name + '» без префикса ' + prefix + '_');
        });
      events.forEach((ev) => {
        if (!validKey(ev.name))
          issues.push('Название события «' + ev.name + '» — только латиница в нижнем регистре, цифры и _');
        if (seen.has(ev.name)) issues.push('Событие «' + ev.name + '» встречается дважды');
        seen.add(ev.name);
        ev.props.forEach((p) => {
          if (p.name !== 'toSA' && !validKey(p.name))
            issues.push('Параметр «' + p.name + '» в событии «' + ev.name + '» — только латиница, цифры и _');
        });
      });
      return issues;
    }
    return { slug, validKey, validPrefix, screenEvent, ELT, EXT, build, normalize, check, elEvent };
  })();

  const esc = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]
    );
  const uid = () =>
    crypto.randomUUID?.() || 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
  const button = (text, action, variant = '', more = '') =>
    `<button type="button" class="btn ${variant}" data-tax-action="${esc(action)}" ${more}>${esc(text)}</button>`;
  const partners = [
    { id: 'bolat', name: 'Болат А.А.', role: 'Аналитик данных УПА ДЦП' },
    { id: 'lyan', name: 'Лян И.Э.', role: 'Начальник Управления продуктовой аналитики SuperApp' }
  ];
  const lists = {
    pages: {
      label: 'Откуда пришёл пользователь',
      parameter: 'source_screen',
      singular: 'источник',
      example: 'Например, главная SuperApp'
    },
    elements: {
      label: 'Элементы экрана',
      parameter: 'source_element',
      singular: 'элемент',
      example: 'Например, кнопка «Купить»'
    },
    types: { label: 'Варианты экрана', singular: 'вариант', example: 'Например, «Доставка»' }
  };
  const typeSuffix = {
    button: 'button',
    banner: 'banner',
    tab: 'tab',
    link: 'link',
    icon: 'icon',
    input: 'field',
    toggle: 'toggle',
    card: 'card'
  };
  const plural = (n, forms) =>
    n +
    ' ' +
    forms[n % 100 >= 11 && n % 100 <= 14 ? 2 : n % 10 === 1 ? 0 : n % 10 >= 2 && n % 10 <= 4 ? 1 : 2];
  function screenKey(name) {
    const key = TAX.slug(name);
    return key && !/(^|_)(screen|page)(_|$)|_(selected|clicked|opened|shown|viewed)$/.test(key)
      ? key + '_screen'
      : key;
  }
  function rowKey(kind, row) {
    if (kind === 'pages') return screenKey(row.name);
    let key = TAX.slug(row.name);
    if (!key || kind === 'types') return key;
    const suffix = typeSuffix[row.type];
    if (suffix && !new RegExp('(^|_)' + suffix + '(_|$)').test(key)) key += '_' + suffix;
    return key.endsWith('_clicked') ? key : key + '_clicked';
  }
  function typeParameter(screen) {
    return (
      screen.typeParam ||
      (screen.key || 'screen').replace(/_(screen|page|selected|opened|viewed|clicked)$/, '') + '_type'
    );
  }
  function newScreen(name = '', image = null) {
    return {
      id: uid(),
      name,
      key: screenKey(name),
      keyManual: false,
      img: image,
      pages: [],
      elements: [],
      types: [],
      typeParam: ''
    };
  }
  function screenIssues(screens) {
    const issues = [],
      used = new Set();
    screens.forEach((s, i) => {
      const label = s.name.trim() || 'Экран ' + (i + 1);
      if (!s.name.trim()) issues.push('Введите название экрана ' + (i + 1) + '.');
      if (!TAX.validKey(s.key)) issues.push('Проверьте ключ экрана «' + label + '».');
      if (s.key && used.has(s.key)) issues.push('У экранов повторяется ключ ' + s.key + '.');
      used.add(s.key);
      for (const kind of Object.keys(lists)) {
        const keys = new Set();
        s[kind].forEach((r, j) => {
          if (!r.name.trim() || !TAX.validKey(r.key))
            issues.push(
              '«' +
                label +
                '», ' +
                lists[kind].singular +
                ' ' +
                (j + 1) +
                '. Укажите название и ключ латиницей.'
            );
          if (r.key && keys.has(r.key))
            issues.push(
              'В разделе «' + lists[kind].label + '» экрана «' + label + '» повторяется ' + r.key + '.'
            );
          keys.add(r.key);
        });
      }
      if (
        s.types.length &&
        (!TAX.validKey(typeParameter(s)) ||
          ['source_screen', 'source_element', 'toSA'].includes(typeParameter(s)))
      )
        issues.push('Введите отдельный ключ для вариантов экрана «' + label + '».');
    });
    return issues;
  }
  function emptyGraphic() {
    return '<span class="tx-upload-mark" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="16" height="14" rx="3"/><path d="m4 15 4-4 3 3 2-2 5 4M8 7.5h.01M7 21h12a3 3 0 0 0 3-3V8"/></svg></span>';
  }
  function stepBar(stage, n, sent) {
    const items = [
      ['edit', 'Экраны'],
      ['review', 'Проверка событий'],
      ['approval', 'Согласование']
    ];
    return (
      '<nav class="tx-steps" aria-label="Этапы разметки">' +
      items
        .map(
          ([id, title]) =>
            `<button type="button" data-tax-action="stage-${id}" ${id === stage ? 'aria-current="step"' : ''} ${(id === 'approval' && !sent) || (id === 'review' && !n) ? 'disabled' : ''}>${title}</button>`
        )
        .join('') +
      '</nav>'
    );
  }
  function example() {
    return `<details class="tx-example"><summary>Как устроено событие Amplitude</summary><div><p>Пользователь нажал «Продукты» в строке сервисов на главной SuperApp. Amplitude записывает событие <code>miniapp_button_clicked</code> и три параметра.</p>
  <dl><dt>source_screen</dt><dd>home · главная SuperApp</dd><dt>source_element</dt><dd>main_page_service_row · строка сервисов</dd><dt>miniapp_name</dt><dd>groceries · Продукты</dd></dl><p>По этим значениям можно посчитать уникальных пользователей, перешедших в «Продукты» с главной.</p>
  <figure class="tx-sample-chart"><figcaption>Уникальные пользователи · пример SuperApp</figcaption><div>${[
    ['Авг', '0', 0],
    ['Сен', '41 тыс.', 65],
    ['Окт', '63 тыс.', 100],
    ['Ноя', '59,3 тыс.', 94]
  ]
    .map(([m, v, h]) => `<span><small>${m}</small><i style="--bar:${h}%"></i><strong>${v}</strong></span>`)
    .join(
      ''
    )}</div><small>В августе метка ещё не была размечена. Данные за декабрь в исходном примере предварительные.</small></figure></div></details>`;
  }
  function editableField(label, prop, value, attrs = '') {
    return `<label class="field"><span>${esc(label)}</span><input data-tax-field="${prop}" value="${esc(value)}" ${attrs}></label>`;
  }
  function group(screen, kind, screens, open) {
    const meta = lists[kind],
      rows = screen[kind];
    const choices =
      kind === 'pages'
        ? [
            ...Object.entries(TAX.EXT).map(([id, x]) => ({ id, ...x })),
            ...screens.filter((x) => x.id !== screen.id && x.name && x.key)
          ].filter((x) => !rows.some((r) => r.ref === x.id || r.key === x.key))
        : [];
    const suggested = choices.length
      ? '<div class="tx-quick">' +
        choices.map((x) => button('+ ' + x.name, 'quick', 'subtle', `data-ref="${esc(x.id)}"`)).join('') +
        '</div>'
      : '';
    return `<details class="tx-group" data-kind="${kind}" ${open ? 'open' : ''}><summary><span>${meta.label}</span><span class="tx-count">${rows.length}</span></summary><div class="tx-group-body">
  <div class="tx-tech">${esc(meta.parameter || typeParameter(screen))}</div>${suggested}
  ${kind === 'types' && rows.length ? editableField('Название параметра', 'typeParam', typeParameter(screen), 'spellcheck="false"') : ''}
  ${rows
    .map(
      (row) => `<div class="tx-row" data-id="${row.id}">
  ${
    kind === 'elements'
      ? `<label class="field"><span>Тип</span><select data-row-field="type">${Object.entries(TAX.ELT)
          .map(([key, t]) => `<option value="${key}" ${row.type === key ? 'selected' : ''}>${t.l}</option>`)
          .join('')}</select></label>`
      : ''
  }
  <label class="field"><span>Название</span><input data-row-field="name" placeholder="${esc(meta.example)}" value="${esc(row.name)}"></label>
  <label class="field"><span>Ключ</span><input data-row-field="key" class="tx-mono" spellcheck="false" value="${esc(row.key)}"></label>
  ${button('×', 'delete-row', 'subtle', 'aria-label="Удалить строку"')}</div>`
    )
    .join('')}
  ${button('+ Добавить ' + meta.singular, 'add-row', 'subtle')}</div></details>`;
  }
  function screenshotCard(screen) {
    if (!screen.img) return button('Прикрепить скриншот', 'replace-image', 'subtle');
    return `<div class="tx-image-line"><button data-tax-action="zoom" class="tx-thumb" aria-label="Открыть скриншот"><img alt="" src="${esc(screen.img.data)}"></button>${button('Заменить скриншот', 'replace-image', 'subtle')}</div>`;
  }
  function draft(state, model, current, opened) {
    const n = state.screens.length;
    let body;
    if (!n) {
      body = `<div class="tx-drop" data-drop>${emptyGraphic()}<div class="tx-drop-copy"><h3>Скриншоты из Figma</h3><p>Перетащите файлы сюда. По каждому макету появится экран с готовым ключом.</p></div>
    <div class="tx-drop-actions">${button('Выбрать скриншоты', 'choose-images', 'primary')}<small>PNG, JPG, WebP</small></div></div>
    <div class="tx-alternatives">${button('Добавить без скриншота', 'add-screen', 'subtle')}${button('Импортировать Excel', 'import', 'subtle')}</div>`;
    } else {
      const list = state.screens
        .map(
          (
            s,
            i
          ) => `<button type="button" data-tax-action="select-screen" data-id="${s.id}" class="tx-screen-item" aria-current="${s.id === current.id}">
      <span class="tx-screen-symbol">${s.img ? `<img src="${esc(s.img.data)}" alt="">` : String(i + 1).padStart(2, '0')}</span><span>${esc(s.name || 'Новый экран')}</span></button>`
        )
        .join('');
      body = `<div class="tx-editor"><aside class="tx-screen-list"><div class="tx-list-head"><b>Экраны</b><span class="tx-count">${n}</span></div><div>${list}</div>
      ${button('+ Экран', 'add-screen', 'subtle')}${button('Загрузить макеты', 'choose-images', 'subtle')}</aside>
      <div class="tx-edit-pane" data-drop><div class="tx-edit-toolbar"><b>Настройки экрана</b><div>
      ${button('↑', 'move-up', 'subtle', `aria-label="Переместить экран выше" ${current.id === state.screens[0].id ? 'disabled' : ''}`)}
      ${button('↓', 'move-down', 'subtle', `aria-label="Переместить экран ниже" ${current.id === state.screens[n - 1].id ? 'disabled' : ''}`)}
      ${button('Удалить', 'delete-screen', 'subtle')}</div></div>
      <div class="fields tx-name">${editableField('Название экрана', 'name', current.name, 'placeholder="Например, каталог"')}${editableField('Ключ экрана', 'key', current.key, 'class="tx-mono" spellcheck="false" placeholder="catalog_screen"')}</div>
      <div class="tx-preview"><small>Событие</small><code data-preview>${esc(TAX.screenEvent(current, state.prefix))}</code></div>
      ${screenshotCard(current)}<div class="tx-groups">${Object.keys(lists)
        .map((k) => group(current, k, state.screens, opened.has(k)))
        .join('')}</div>
      </div></div>`;
    }
    return `<section class="panel tx-panel"><div class="tx-toolbar"><div><h3>Экраны мини-приложения</h3><p>Название экрана задаёт имя события в Amplitude.</p></div>
    <label class="tx-prefix">Префикс партнёра<input data-tax-field="prefix" class="tx-mono" spellcheck="false" value="${esc(state.prefix)}" placeholder="arbuz"></label></div>${body}
    ${n ? `<div class="tx-footer"><small>${plural(n, ['экран', 'экрана', 'экранов'])}</small><div>${button('Импортировать Excel', 'import', 'subtle')}${button('Проверить события', 'review', 'primary')}</div></div>` : ''}
    ${!n && model.length ? '<div class="tx-footer">' + button('Вернуться к загруженным событиям', 'stage-review', 'primary') + '</div>' : ''}
    </section>${example()}`;
  }
  function eventList(events, state) {
    return `<div class="tx-event-list">${events
      .map(
        (
          event,
          i
        ) => `<details class="tx-event"><summary><span class="tx-event-id">${String(i + 1).padStart(2, '0')}</span><span><strong>${esc(event.name)}</strong><small>${esc(event.desc || event.group || 'Описание не указано')}</small></span><span class="tx-count">${plural(event.props.length, ['параметр', 'параметра', 'параметров'])}</span></summary>
  <div class="tx-props">${event.props.map((p) => `<div><code>${esc(p.name)}</code><ul>${p.values.map((v) => `<li><code>${esc(v.v || '—')}</code> <span>${esc(v.d)}</span></li>`).join('') || '<li>Без значений</li>'}</ul></div>`).join('')}</div></details>`
      )
      .join('')}</div>`;
  }
  function review(state, model) {
    return `<section class="panel tx-panel"><div class="tx-toolbar"><div><h3>Проверка таксономии</h3><p>${state.imported ? 'Источник — ' + esc(state.importName) : 'События собраны из ваших экранов.'} Раскройте событие, чтобы проверить параметры.</p></div>
  <span class="pill">${plural(model.length, ['событие', 'события', 'событий'])}</span></div>${eventList(model, state)}
  <div class="tx-footer"><div>${button('Скачать Excel', 'download', 'subtle')}${!state.submittedAt ? button('Импортировать Excel', 'import', 'subtle') : ''}</div>${button(state.submittedAt ? 'Статус согласования' : 'Отправить на согласование', state.submittedAt ? 'stage-approval' : 'submit', 'primary')}</div></section>
  <p class="tx-hint">Файл Excel можно дополнить и загрузить обратно. Параметр <code>toSA = false</code> добавляется ко всем событиям.</p>`;
  }
  function approval(state, model) {
    const done = partners.every((p) => state.approvals[p.id]);
    const notes = done
      ? 'Передайте согласованный Excel команде разработки и проверьте события в тестовом приложении.'
      : 'Таксономию проверяют два сотрудника банка. После обеих отметок файл можно передать разработчикам.';
    const time = (t) =>
      new Intl.DateTimeFormat('ru-RU', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      }).format(new Date(t));
    const first = model[0];
    return `<section class="panel tx-panel"><div class="tx-toolbar"><div><h3>${done ? 'Таксономия согласована' : 'Согласование в банке'}</h3><p>${notes}</p></div><span class="pill">${done ? 'Согласовано' : 'На проверке'}</span></div>
    <div class="tx-approval-list">${partners.map((p) => `<div><span class="tx-initials">${p.id === 'bolat' ? 'БА' : 'ЛИ'}</span><span><b>${p.name}</b><small>${p.role}</small></span><span class="tx-status" ${state.approvals[p.id] ? 'data-approved' : ''}>${state.approvals[p.id] ? 'Согласовано · ' + time(state.approvals[p.id]) : 'Ожидает'}</span></div>`).join('')}</div>
    <div class="tx-footer"><small>${plural(model.length, ['событие', 'события', 'событий'])} · отправлено ${time(state.submittedAt)}</small><div>${button('Отозвать на доработку', 'recall', 'subtle')}${button('Скачать Excel', 'download', done ? 'primary' : 'subtle')}</div></div></section>
    <details class="tx-example"><summary>Демонстрация роли банка</summary><div><p>В прототипе можно проверить маршрут согласования от лица каждого сотрудника.</p><div class="actions">${partners.map((p) => button((state.approvals[p.id] ? 'Согласовано · ' : 'Согласовать · ') + p.name, 'approve', 'subtle', `data-id="${p.id}" ${state.approvals[p.id] ? 'disabled' : ''}`)).join('')}${!done ? button('Вернуть на доработку', 'bank-return', 'subtle') : ''}${Object.keys(state.approvals).length ? button('Сбросить подписи', 'reset-signatures', 'subtle') : ''}</div></div></details>
    ${
      done && first
        ? `<details class="tx-example"><summary>Передача разработчику и проверка меток</summary><div><ol><li>Разметьте экраны по согласованному Excel. Передавайте точное имя и значения параметров из таблицы.</li><li>В тестовой сборке откройте экран и проверьте событие, источник перехода и значение <code>toSA</code> на верхнем уровне.</li><li>Перед выпуском зафиксируйте результат тестирования и передайте его продуктовой аналитике.</li></ol>
    <b>Пример данных для ${esc(first.name)}</b><pre>${esc(JSON.stringify({ event_type: first.name, event_properties: Object.fromEntries(first.props.filter((p) => p.name !== 'toSA').map((p) => [p.name, p.values[0]?.v || ''])), toSA: false }, null, 2))}</pre></div></details>`
        : ''
    }`;
  }
  async function imageData(file) {
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const scale = Math.min(1, 880 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      return { data: canvas.toDataURL('image/jpeg', 0.75), w: canvas.width, h: canvas.height };
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  function downloadBlob(blob, name) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = name;
    document.body.append(link);
    link.click();
    setTimeout(() => {
      URL.revokeObjectURL(link.href);
      link.remove();
    }, 1500);
  }
  function eventsFor(state) {
    return state.imported || TAX.build(
      (state.screens || []).map(screen => ({...screen, typeParam:typeParameter(screen)})),
      {prefix:state.prefix}
    );
  }
  function validationIssues(state) {
    const events=eventsFor(state), issues=[];
    if (!TAX.validPrefix(state.prefix)) {
      issues.push('Префикс должен начинаться с латинской буквы и содержать только строчные буквы, цифры и одиночные подчёркивания.');
    }
    if (!events.length) issues.push('Добавьте экран или импортируйте готовый Excel.');
    if (!state.imported) issues.push(...screenIssues(state.screens || []));
    return issues.concat(TAX.check(events,state.prefix));
  }
  function render(ctx) {
    const state = ctx.state;
    state.screens ??= [];
    state.prefix ??= 'arbuz';
    state.approvals ??= {};
    state.stage ??= 'edit';
    const wrap = document.createElement('div');
    wrap.className = 'tx-module';
    ctx.root.replaceChildren(wrap);
    let opened = new Set(),
      issues = [],
      busy = false,
      pending = null;
    const screen = () => state.screens.find((s) => s.id === state.selected) || state.screens[0];
    const model = () => eventsFor(state);
    const clearSignatures = () => {
      const was = partners.every((p) => state.approvals[p.id]);
      state.approvals = {};
      state.submittedAt = null;
      state.status = 'draft';
      if (was) ctx.complete(false);
    };
    const currentProblems = () => validationIssues(state);
    const controls =
      '<input type="file" data-file="screens" multiple accept="image/png,image/jpeg,image/webp" hidden><input type="file" data-file="single" accept="image/png,image/jpeg,image/webp" hidden><input type="file" data-file="excel" accept=".xlsx" hidden>';
    function paint(focus) {
      if (!wrap.isConnected) return;
      const kept = new Set(
        Array.from(wrap.querySelectorAll('.tx-example[open] > summary'), (el) => el.textContent)
      );
      const events = model();
      if (!state.submittedAt && state.stage === 'approval') state.stage = 'review';
      if (!events.length && state.stage === 'review') state.stage = 'edit';
      const content =
        state.stage === 'approval'
          ? approval(state, events)
          : state.stage === 'review'
            ? review(state, events)
            : draft(state, events, screen(), opened);
      const feedback = state.returnReason
        ? `<section class="tx-feedback" role="status"><b>Банк вернул таксономию на доработку</b><p>${esc(state.returnReason)}</p><small>${esc(state.returnedBy || 'Продуктовая аналитика')} · После правок отправьте версию повторно.</small></section>`
        : '';
      wrap.innerHTML =
        stepBar(state.stage, events.length, state.submittedAt) +
        feedback +
        (issues.length
          ? `<div role="alert" class="tx-issues" tabindex="-1"><b>Проверьте данные</b><ul>${issues.map((i) => '<li>' + esc(i) + '</li>').join('')}</ul></div>`
          : '') +
        content +
        controls;
      for (const summary of wrap.querySelectorAll('.tx-example > summary')) {
        if (kept.has(summary.textContent)) summary.parentElement.open = true;
      }
      if (focus) {
        const el = wrap.querySelector(focus);
        if (el instanceof HTMLElement) el.focus({ preventScroll: false });
      }
    }
    function changeStage(stage) {
      state.stage = stage;
      issues = [];
      pending = null;
      ctx.save();
      paint();
    }
    function selectFile(type) {
      wrap.querySelector(`[data-file="${type}"]`).click();
    }
    function validate() {
      issues = currentProblems();
      if (issues.length) {
        paint('.tx-issues');
        return false;
      }
      return true;
    }
    function confirmAction(title, subtitle, action, accept) {
      const dialog = document.createElement('dialog');
      dialog.className = 'tx-dialog';
      dialog.innerHTML = `<h3>${esc(title)}</h3><p>${esc(subtitle)}</p><div class="actions">${button('Отмена', 'cancel-dialog', 'subtle')}${button(accept, 'confirm-dialog', 'primary')}</div>`;
      wrap.append(dialog);
      dialog.addEventListener(
        'close',
        () => {
          dialog.remove();
          pending = null;
        },
        { once: true }
      );
      pending = action;
      dialog.showModal();
    }
    function editAfterImport(fn) {
      if (!state.imported) return fn();
      return confirmAction(
        'Продолжить по экранам?',
        'Новая версия будет собрана по экранам. При необходимости сначала скачайте импортированную версию.',
        () => {
          state.imported = null;
          state.importName = '';
          fn();
        },
        'Продолжить'
      );
    }
    function toDraft() {
      if (state.submittedAt) {
        confirmAction(
          'Отозвать таксономию на доработку?',
          'Текущие подписи будут сняты. После изменений отправьте события повторно.',
          () => {
            clearSignatures();
            changeStage(state.imported ? 'review' : 'edit');
          },
          'Отозвать'
        );
        return;
      }
      editAfterImport(() => changeStage('edit'));
    }
    function updateLinked(screen) {
      for (const other of state.screens)
        for (const row of other.pages)
          if (row.ref === screen.id) {
            row.name = screen.name;
            row.key = screen.key;
          }
    }
    function changed() {
      if (issues.length) {
        issues = [];
        wrap.querySelector('.tx-issues')?.remove();
      }
      ctx.save();
    }
    function editList(kind, action) {
      const s = screen();
      if (!s) return;
      editAfterImport(() => {
        opened.add(kind);
        const id = action(s[kind]);
        changed();
        paint(id ? `[data-id="${id}"] [data-row-field="name"]` : null);
      });
    }
    function addScreen(item) {
      state.screens.push(item);
      state.selected = item.id;
      opened = new Set();
      state.stage = 'edit';
      changed();
      paint('[data-tax-field="name"]');
    }
    function markReceived() {
      if (!validate()) return;
      state.returnReason = '';
      state.returnedBy = '';
      state.submittedAt = new Date().toISOString();
      state.approvals = {};
      state.status = 'review';
      changeStage('approval');
      ctx.notify('Таксономия передана на согласование в деморежиме');
    }
    function requestRevision() {
      if (!state.submittedAt || Object.keys(state.approvals).length === partners.length) return;
      const dialog = document.createElement('dialog');
      const reviewers = partners.filter((p) => !state.approvals[p.id]);
      dialog.className = 'tx-dialog tx-return-dialog';
      dialog.setAttribute('aria-labelledby', 'tx-return-title');
      dialog.innerHTML = `<form><h3 id="tx-return-title">Вернуть на доработку</h3>
      <label class="field"><span>Согласующий</span><select name="reviewer">${reviewers.map((p) => `<option value="${p.id}">${p.name}</option>`).join('')}</select></label>
      <label class="field"><span>Что нужно исправить</span><textarea name="reason" rows="3" maxlength="1200" required placeholder="Например, уточните источник перехода в каталог"></textarea></label>
      <div class="actions">${button('Отмена', 'cancel-dialog', 'subtle')}<button type="submit" class="btn primary">Вернуть таксономию</button></div></form>`;
      wrap.append(dialog);
      const form = dialog.querySelector('form'),
        reason = form.elements.reason;
      reason.addEventListener('input', () => reason.setCustomValidity(''));
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = reason.value.trim(),
          reviewer = reviewers.find((p) => p.id === form.elements.reviewer.value);
        if (!text) {
          reason.setCustomValidity('Укажите, что должен исправить партнёр.');
          reason.reportValidity();
          return;
        }
        if (!reviewer) return;
        state.returnReason = text;
        state.returnedBy = reviewer.name;
        clearSignatures();
        dialog.close();
        changeStage(state.imported ? 'review' : 'edit');
        ctx.notify('Замечание сохранено. Таксономия возвращена партнёру.');
      });
      dialog.addEventListener('close', () => dialog.remove(), { once: true });
      dialog.showModal();
      reason.focus();
    }
    async function download() {
      if (!validate()) return;
      const images = Object.fromEntries(state.screens.map((s) => [s.id, s.img]));
      const events = model().map((e) => ({ ...e, img: e.img || images[e.screenId] || null }));
      const blob = await XLSX_IO.build(events);
      downloadBlob(blob, 'Таксономия Amplitude — ' + state.prefix + '.xlsx');
    }
    async function importFile(file) {
      if (!TAX.validPrefix(state.prefix)) throw Error('Сначала укажите префикс партнёра латиницей.');
      if (file.size > 20 * 1024 * 1024) throw Error('Размер файла Excel превышает 20 МБ.');
      const events = await XLSX_IO.read(await file.arrayBuffer());
      if (!events.length) throw Error('В таблице нет событий. Используйте столбцы из выгрузки Excel.');
      const normalized = TAX.normalize(events, state.prefix);
      const existing = new Map(model().map((e) => [e.name, e]));
      for (const e of events) {
        const old = existing.get(e.name);
        if (old) {
          e.screenId = old.screenId;
          e.group = old.group;
        }
      }
      const invalid = TAX.check(events, state.prefix);
      if (invalid.length) throw Error(invalid.join(' '));
      const apply = () => {
        state.imported = events;
        state.importName = file.name;
        state.lastImportPrefix = state.prefix;
        clearSignatures();
        changeStage('review');
        const note =
          normalized.added || normalized.fixed || normalized.pref
            ? ' Служебные поля и префиксы приведены к стандарту.'
            : '';
        ctx.notify('Импортировано: ' + plural(events.length, ['событие', 'события', 'событий']) + '.' + note);
      };
      if (state.imported)
        confirmAction(
          'Заменить версию из Excel?',
          'Текущую импортированную версию заменит файл «' + file.name + '».',
          apply,
          'Заменить'
        );
      else apply();
    }
    async function uploadImages(files, single = false) {
      if (!files.length) return;
      const result = [],
        errors = [];
      for (const file of files) {
        try {
          if (!/^(image\/(png|jpeg|webp))$/.test(file.type)) throw Error();
          const img = await imageData(file);
          result.push(
            newScreen(
              file.name
                .replace(/\.[^.]+$/, '')
                .replace(/[_-]+/g, ' ')
                .trim(),
              img
            )
          );
        } catch {
          errors.push(file.name);
        }
      }
      if (!result.length) throw Error('Не удалось открыть изображение. Выберите PNG, JPG или WebP.');
      if (single && screen()) {
        screen().img = result[0].img;
      } else {
        state.screens.push(...result);
        state.selected = result[0].id;
      }
      state.stage = 'edit';
      opened = new Set();
      changed();
      paint();
      if (errors.length) {
        issues = ['Не удалось открыть: ' + errors.join(', ') + '.'];
        paint('.tx-issues');
      } else
        ctx.notify(
          single ? 'Скриншот обновлён' : 'Добавлено: ' + plural(result.length, ['экран', 'экрана', 'экранов'])
        );
    }
    async function withBusy(fn) {
      if (busy) return;
      busy = true;
      wrap.setAttribute('aria-busy', 'true');
      wrap.inert = true;
      try {
        await fn();
      } catch (error) {
        issues = [error.message || 'Не удалось открыть файл.'];
        paint();
      } finally {
        busy = false;
        wrap.removeAttribute('aria-busy');
        wrap.inert = false;
      }
    }
    function startImageUpload(files, single) {
      editAfterImport(() => withBusy(() => uploadImages(files, single)));
    }
    function screenAction(action, trigger) {
      const s = screen(),
        n = state.screens.length;
      if (action === 'add-screen') {
        editAfterImport(() => addScreen(newScreen()));
        return;
      }
      if (action === 'choose-images' || action === 'replace-image') {
        selectFile(action === 'choose-images' ? 'screens' : 'single');
        return;
      }
      if (!s) return;
      if (action === 'select-screen') {
        state.selected = trigger.dataset.id;
        opened = new Set();
        ctx.save();
        paint();
        return;
      }
      if (action === 'move-up' || action === 'move-down') {
        const i = state.screens.indexOf(s),
          j = i + (action === 'move-up' ? -1 : 1);
        if (j < 0 || j >= n) return;
        editAfterImport(() => {
          [state.screens[i], state.screens[j]] = [state.screens[j], state.screens[i]];
          changed();
          paint();
        });
        return;
      }
      if (action === 'delete-screen') {
        confirmAction(
          'Удалить экран «' + (s.name || 'Без названия') + '»?',
          'Экран и ссылки на него будут удалены из черновика.',
          () => {
            state.screens = state.screens.filter((a) => a.id !== s.id);
            state.screens.forEach((a) => (a.pages = a.pages.filter((p) => p.ref !== s.id)));
            state.selected = state.screens[0]?.id;
            changed();
            paint();
          },
          'Удалить'
        );
        return;
      }
      if (action === 'zoom') {
        const dialog = document.createElement('dialog');
        dialog.className = 'tx-dialog tx-zoom';
        dialog.innerHTML =
          '<img alt="' +
          esc(s.name) +
          '" src="' +
          esc(s.img.data) +
          '">' +
          button('Закрыть', 'cancel-dialog', 'subtle');
        wrap.append(dialog);
        dialog.addEventListener('close', () => dialog.remove(), { once: true });
        dialog.showModal();
        return;
      }
      const kind = trigger.closest('[data-kind]')?.dataset.kind;
      if (!kind) return;
      if (action === 'add-row')
        editList(kind, (rows) => {
          const row = { id: uid(), name: '', key: '', type: 'button', keyManual: false };
          rows.push(row);
          return row.id;
        });
      if (action === 'delete-row')
        editList(kind, (rows) => {
          const id = trigger.closest('.tx-row').dataset.id;
          rows.splice(
            rows.findIndex((x) => x.id === id),
            1
          );
        });
      if (action === 'quick')
        editList(kind, (rows) => {
          const id = trigger.dataset.ref,
            v = TAX.EXT[id] || state.screens.find((x) => x.id === id);
          rows.push({ id: uid(), ref: id, name: v.name, key: v.key, keyManual: true });
        });
    }
    wrap.addEventListener('click', (e) => {
      const b = e.target.closest('[data-tax-action]');
      if (!b || b.disabled || busy) return;
      const a = b.dataset.taxAction;
      if (a === 'cancel-dialog') {
        b.closest('dialog')?.close();
        return;
      }
      if (a === 'confirm-dialog') {
        const fn = pending;
        pending = null;
        b.closest('dialog')?.close();
        fn?.();
        return;
      }
      if (a === 'stage-edit' || a === 'recall') {
        toDraft();
        return;
      }
      if (a === 'stage-review' || a === 'review') {
        if (validate()) changeStage('review');
        return;
      }
      if (a === 'stage-approval') {
        if (state.submittedAt) changeStage('approval');
        return;
      }
      if (a === 'download') {
        withBusy(download);
        return;
      }
      if (a === 'import') {
        selectFile('excel');
        return;
      }
      if (a === 'submit') {
        markReceived();
        return;
      }
      if (a === 'bank-return') {
        requestRevision();
        return;
      }
      if (a === 'approve') {
        if (!state.submittedAt || !partners.some((p) => p.id === b.dataset.id)) return;
        state.approvals[b.dataset.id] = new Date().toISOString();
        const agreed = partners.every((p) => state.approvals[p.id]);
        state.status = agreed ? 'approved' : 'review';
        ctx.save();
        paint();
        if (agreed) ctx.complete(true);
        return;
      }
      if (a === 'reset-signatures') {
        const done = partners.every((p) => state.approvals[p.id]);
        state.approvals = {};
        state.status = 'review';
        ctx.save();
        paint();
        if (done) ctx.complete(false);
        return;
      }
      screenAction(a, b);
    });
    wrap.addEventListener('input', (e) => {
      const input = e.target,
        field = input.dataset.taxField,
        rf = input.dataset.rowField,
        s = screen();
      if (!field && !rf) return;
      if (field === 'prefix') {
        const old = state.prefix;
        state.prefix = input.value.trim().toLowerCase().replace(/\s+/g, '_');
        if (state.imported && TAX.validPrefix(state.prefix)) {
          TAX.normalize(state.imported, state.prefix, state.lastImportPrefix || old);
          state.lastImportPrefix = state.prefix;
        }
      } else if (s) {
        if (field === 'name') {
          s.name = input.value;
          if (!s.keyManual) {
            s.key = screenKey(s.name);
            wrap.querySelector('[data-tax-field="key"]').value = s.key;
          }
          const label = wrap.querySelector(
            `[data-tax-action="select-screen"][data-id="${s.id}"] span:last-child`
          );
          if (label) label.textContent = s.name || 'Новый экран';
          updateLinked(s);
        } else if (field === 'key') {
          s.key = input.value.trim();
          s.keyManual = !!s.key;
          updateLinked(s);
        } else if (field === 'typeParam') {
          s.typeParam = input.value.trim();
        } else if (rf) {
          const kind = input.closest('[data-kind]').dataset.kind;
          const row = s[kind].find((r) => r.id === input.closest('.tx-row').dataset.id);
          if (!row) return;
          row[rf] = input.value;
          if (rf === 'key') row.keyManual = !!row.key;
          if (row.ref) delete row.ref;
          if (rf !== 'key' && !row.keyManual) {
            row.key = rowKey(kind, row);
            input.closest('.tx-row').querySelector('[data-row-field="key"]').value = row.key;
          }
        }
      }
      if (s) {
        const preview = wrap.querySelector('[data-preview]');
        if (preview) preview.textContent = TAX.screenEvent(s, state.prefix);
      }
      changed();
    });
    wrap.addEventListener('change', (e) => {
      const input = e.target,
        type = input.dataset.file;
      if (!type) return;
      const files = Array.from(input.files || []);
      input.value = '';
      if (!files.length) return;
      if (type === 'excel') {
        withBusy(() => importFile(files[0]));
        return;
      }
      startImageUpload(files, type === 'single');
    });
    wrap.addEventListener(
      'toggle',
      (e) => {
        const kind = e.target.dataset.kind;
        if (!kind) return;
        if (e.target.open) opened.add(kind);
        else opened.delete(kind);
      },
      true
    );
    wrap.addEventListener('dragover', (e) => {
      if (e.target.closest('[data-drop]')) {
        e.preventDefault();
        e.target.closest('[data-drop]').classList.add('tx-over');
      }
    });
    wrap.addEventListener('dragleave', (e) => e.target.closest('[data-drop]')?.classList.remove('tx-over'));
    wrap.addEventListener('drop', (e) => {
      if (!e.target.closest('[data-drop]')) return;
      e.preventDefault();
      e.target.closest('[data-drop]').classList.remove('tx-over');
      startImageUpload(Array.from(e.dataTransfer.files), false);
    });
    paint();
  }
  window.AnalyticsModules = window.AnalyticsModules || {};
  window.AnalyticsModules.taxonomy = { render, isReady(state = {}) {return validationIssues(state).length === 0;} };
})();
