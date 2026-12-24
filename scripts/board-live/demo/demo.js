/* Кабинет. Полноэкранная демонстрация двух сценариев.
 * Компоненты для крупных планов воссозданы по экранам прототипа.
 * Экраны, снятые в тестовых ролях, заданы в файлах *.webp. */
;(() => {
  const W = 1920,
    H = 1080,
    tau = Math.PI * 2
  const clamp = (v) => Math.max(0, Math.min(1, v))
  const mix = (a, b, t) => a + (b - a) * t
  const f = (t, start, len = 0.8) => {
    let u = clamp((t - start) / len)
    return u * u * u * (10 + u * (-15 + u * 6))
  }
  const out = (t, s, d = 0.8) => 1 - (1 - clamp((t - s) / d)) ** 4
  const green = '#abed55',
    snow = '#fafafa',
    black = '#0d0e0f',
    grey = '#c6c9cd',
    verd = '#427b0d'
  const arrow = new Path2D('M0 0 L3 47 15 35 28 56 38 50 25 30 42 28 Z')
  function cabinet(c, i, t, I) {
    const self = i === 7
    const ink = self ? black : snow,
      mut = self ? '#575b5a' : grey
    c.save()
    const tr = (x = 0, y = 0, z = 1, r = 0) => {
      c.save()
      c.translate(x, y)
      c.rotate(r)
      c.scale(z, z)
    }
    const pop = () => c.restore()
    const alpha = (p, fn) => {
      if (p <= 0) return
      tr()
      c.globalAlpha *= clamp(p)
      fn()
      pop()
    }
    const rr = (x, y, w, h, r, fill, bdr, lw = 1.5) => {
      if (w <= 0 || h <= 0) return
      c.beginPath()
      c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2))
      if (fill) {
        c.fillStyle = fill
        c.fill()
      }
      if (bdr) {
        c.lineWidth = lw
        c.strokeStyle = bdr
        c.stroke()
      }
    }
    const spot = (x, y, r, cl) => {
      c.beginPath()
      c.arc(x, y, r, 0, tau)
      c.fillStyle = cl
      c.fill()
    }
    const ring = (x, y, r, col, w, p = 1) => {
      if (p <= 0) return
      c.lineWidth = w
      c.beginPath()
      c.arc(x, y, r, -tau / 4, tau * (p - 0.25))
      c.strokeStyle = col
      c.lineCap = 'round'
      c.stroke()
    }
    const text = (s, x, y, z, col = ink, b = 575, w = 1850, align = 'left', it = false) => {
      c.font = b + ' ' + z + 'px Onest,Arial,sans-serif'
      c.textBaseline = 'alphabetic'
      c.letterSpacing = -0.033 * z + 'px'
      c.textAlign = align
      c.fillStyle = col
      tr(x, y)
      if (it) c.transform(1, 0, -0.17, 1, 0, 0)
      c.fillText(s, 0, 0, w)
      pop()
    }
    const mid = (s, x, y, z, col = ink, b = 600, w = 1700, ital = false) =>
      text(s, x, y, z, col, b, w, 'center', ital)
    const line = (x, y, x2, y2, col, sw = 2) => {
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x2, y2)
      c.strokeStyle = col
      c.lineWidth = sw
      c.stroke()
    }
    const fill = (col) => {
      c.fillStyle = col
      c.fillRect(0, 0, W, H)
    }
    const grad = (x, y, u, v, cols) => {
      let g = c.createLinearGradient(x, y, u, v)
      cols.forEach((v, j) => g.addColorStop(j / (cols.length - 1), v))
      return g
    }
    const glow = (x, y, r, col) => {
      let g = c.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, col)
      g.addColorStop(1, col.slice(0, 7) + '00')
      c.fillStyle = g
      c.fillRect(x - r, y - r, 2 * r, 2 * r)
    }
    const im = (k) => I['demo/' + k + '.webp']
    function screen(k, z = 1, px = 0.5, py = 0.5) {
      let x = px * W * (1 - z),
        y = py * H * (1 - z)
      c.drawImage(im(k), x, y, W * z, H * z)
      return (a, b) => [a * z + x, b * z + y]
    }
    function tick(x, y, h = 1, color = black) {
      tr(x, y, h)
      c.lineCap = c.lineJoin = 'round'
      c.lineWidth = 6
      c.strokeStyle = color
      c.beginPath()
      c.moveTo(-15, 0)
      c.lineTo(-4, 11)
      c.lineTo(17, -12)
      c.stroke()
      pop()
    }
    function ok(x, y, r = 30) {
      spot(x, y, r, green)
      tick(x, y, r / 31)
    }
    function cross(pt, start, hit, x0 = 1450, y0 = 780) {
      const [x, y] = pt,
        q = f(t, start, Math.max(0.1, hit - start - 0.12)),
        s = f(t, hit, 0.5)
      alpha(f(t, start - 0.15, 0.33) * (1 - f(t, hit + 0.24, 0.45)), () => {
        let X = mix(x0, x, q),
          Y = mix(y0, y, q) - Math.sin(Math.PI * q) * 90
        if (s > 0) alpha(1 - s, () => ring(x, y, 13 + s * 90, green, 6))
        tr(X, Y, 1.2 - 0.32 * Math.sin(Math.PI * f(t, hit - 0.11, 0.27)), -0.2)
        c.strokeStyle = black
        c.lineWidth = 6
        c.lineJoin = 'round'
        c.stroke(arrow)
        c.fillStyle = snow
        c.fill(arrow)
        pop()
      })
    }
    function header(l, tag, dark = !self) {
      let col = dark ? snow : black
      rr(85, 58, 65, 65, 19, green)
      mid('PL', 118, 102, 30, black, 740)
      text('Product Layer', 174, 105, 39, col, 690)
      line(464, 71, 464, 108, dark ? '#ffffff45' : '#11111140')
      text(l, 500, 104, 34, col, 480, 733)
      text('ДЕМО    /    ' + tag, 1826, 101, 27, col, 595, 510, 'right')
    }
    function room() {
      fill(self ? '#eff0f2' : '#0c0c10')
      glow(1430 + 170 * Math.cos(0.66 * t), 177, 971, self ? '#c5ef9041' : '#8ade3c17')
      glow(100 + 57 * Math.cos(0.47 * t), 993, 710, self ? '#cad4e46b' : '#617d9230')
    }
    function reveal(s, x, y, z, col, start, ww = 1500) {
      let k = out(t, start, 0.84)
      tr()
      c.beginPath()
      c.rect(x - 4, y - z, ww + 50, z * 1.27)
      c.clip()
      text(s, x, y + (1 - k) * z * 1.3, z, col, 780, ww, 'left', true)
      pop()
    }
    function paper(x, y, d = 1, r = 0) {
      tr(x, y, d, r)
      rr(
        -121,
        -155,
        242,
        310,
        21,
        grad(-100, -130, 110, 156, ['#ffffff', '#eeeef2', '#ceced4']),
        '#ffffff',
      )
      text('02', -90, -60, 70, black, 800)
      for (let j = 0; j < 4; j++) rr(-88, -30 + 20 * j, 166 - (j === 3 ? 40 : 0), 6, 3, '#8a8c8e')
      rr(-87, 63, 87, 51, 8, '#fa4d38')
      mid('PDF', -44, 98, 28, snow, 725)
      tr(71, 93, 0.86)
      ok(0, 0, 36)
      pop()
      pop()
    }
    function stageTitle() {
      let a = f(t, 1.32, 1.27)
      room()
      let u = -0.1 + 0.04 * t
      tr(1380 - 420 * a, 625 - 85 * a, 0.67 + 0.54 * a, u * (1 - a))
      rr(
        -969,
        -549,
        1938,
        1098,
        66,
        grad(-920, -490, 980, 490, ['#dbdedd', '#3f4840', '#fbfff4', '#3f4840']),
      )
      rr(-960, -540, 1920, 1080, 58, black)
      c.clip()
      c.drawImage(im(self ? 'repeat' : 'start'), -960, -540, W, H)
      pop()
      alpha(1 - a, () => {
        fill(grad(460, 0, 1860, 0, self ? ['#eff0f2', '#eff0f200'] : ['#0c0c10', '#0c0c1000']))
        header(
          self ? 'Действующий партнёр' : 'Новый партнёр',
          self ? 'САМОСТОЯТЕЛЬНО' : 'С СОПРОВОЖДЕНИЕМ',
        )
        tr(-240 * a, 0)
        reveal(self ? 'ПОВТОРИТЬ' : 'ПЕРВЫЙ', 88, 484, 125, ink, -1, 933)
        reveal(self ? 'ЗАКАЗ' : 'ЗАПУСК', 87, 622, 139, self ? verd : green, -0.85, 900)
        text(
          self ? '«Продукты» выпускают новую функцию' : 'Маркетплейс подключается к SuperApp',
          102,
          739,
          43,
          ink,
          505,
          831,
        )
        pop()
      })
    }
    function legalBoard() {
      if (t < 2.59) {
        stageTitle()
        return
      }
      if (t < 5.45) {
        let k = f(t, 2.61, 1.62),
          z = 1.21 + 0.69 * k
        let coords = screen('start', z, 0.5, 0.5)
        let [X, Y] = coords(1365, 337)
        alpha(k, () => {
          fill(grad(0, 623, 0, 1060, ['#06070900', '#060709ec', '#060709']))
          text('Юрист вернул соглашение', 104, 830, 75, snow, 645, 1526)
          text('Открываем замечание прямо в заявке.', 105, 902, 44, grey, 460, 1540)
        })
        cross([X - 10, Y], 3.66, 5.09, 887, 722)
        return
      }
      if (t < 12.96) {
        screen('legal', 1.43, 0.51, 0.42)
        fill('#050509b9')
        let u = out(t, 5.43, 0.7),
          v = f(t, 8.55, 1.18),
          sent = f(t, 11.95, 0.48)
        tr(960, 530 + 116 * (1 - u), 0.89 + 0.11 * u)
        alpha(0.56 + 0.44 * u, () => {
          rr(-706, -385, 1412, 770, 54, '#1b1c20', '#444549', 2)
          rr(-618, -327, 289, 59, 34, '#453124')
          spot(-581, -298, 8, '#ff9e57')
          text('Юрист банка', -556, -286, 31, '#ffd2a5', 580)
          text('В приложении 2 нет перечня', -617, -154, 64, snow, 605, 1242)
          text('передаваемых полей.', -617, -80, 64, snow, 605, 1234)
          rr(-618, -4, 1232, 164, 26, v > 0.88 ? '#2b3a23' : '#252529', v > 0.88 ? green : '#515156', 2)
          alpha(1 - v, () => {
            mid('Перетащите дополнение к договору', 0, 96, 43, grey, 485, 1000)
          })
          alpha(v, () => {
            text('Приложение 2.pdf', -450, 74, 42, snow, 610)
            text('Перечень передаваемых полей', -450, 119, 31, '#c9d8bf', 480)
            ok(534, 76, 28)
          })
          rr(-618, 214, 733, 104, 57, sent > 0.5 ? green : v > 0.9 ? snow : '#47494b')
          mid(
            sent > 0.5 ? 'Отправлено на проверку' : 'Отправить дополненную версию',
            -253,
            279,
            36,
            sent > 0.5 || v > 0.9 ? black : '#c2c3c7',
            560,
            641,
          )
        })
        pop()
        let z = out(t, 7.63, 0.78)
        alpha(z, () => {
          let xx = mix(1774, 416, v) + 72 * Math.sin(v * Math.PI),
            yy = mix(389, 604, v) - 54 * Math.sin(Math.PI * v) - 143 * (1 - z)
          paper(xx, yy, mix(0.97, 0.37, v), 0.17 * (1 - v))
          alpha(1 - f(t, 9.53, 0.45), () => cross([xx, yy], 7.55, 8.52, 1826, 752))
        })
        cross([795, 803], 9.86, 11.87, 428, 597)
        return
      }
      room()
      header('Маркетплейс', 'С СОПРОВОЖДЕНИЕМ')
      if (t < 18.6) {
        let a = out(t, 12.99, 0.9)
        reveal('ПРОВЕРКИ ИДУТ ПАРАЛЛЕЛЬНО', 95, 300, 81, snow, 12.78, 1697)
        const labels = [
          ['Документы', 'Юрист банка'],
          ['Путь клиента и дизайн', 'Дизайнер Product Layer'],
          ['Технический аудит', 'Команда ИТ и ИБ'],
        ]
        for (let j = 0; j < 3; j++) {
          let v = out(t, 13.11 + j * 0.22, 0.72),
            b = f(t, 15.54 + j * 0.57, 0.61),
            y = 438 + j * 177
          alpha(v, () => {
            tr(96 + 320 * (1 - v), y)
            rr(0, -61, 1728, 142, 30, '#202125', '#ffffff17')
            text(labels[j][0], 52, 26, 44, snow, 600, 676)
            text(labels[j][1], 770, 24, 34, grey, 470, 494)
            if (b > 0.45) {
              ok(1378, 9, 28)
              text('Принято', 1433, 24, 38, green, 565)
            } else {
              ring(1378, 9, 24, '#67706b', 4)
              tr(1378, 9, 1, t * 3 + j)
              ring(0, 0, 24, '#b8e890', 5, 0.32)
              pop()
              text('На проверке', 1434, 23, 35, grey, 550)
            }
            pop()
          })
        }
        alpha(a, () => text('Каждый специалист видит свою задачу в кабинете.', 100, 1006, 38, grey, 470))
        return
      }
      if (t < 25.68) {
        let mode = t < 21.93
        let r = mode ? t - 18.6 : t - 21.93
        let pct = out(r, -0.04, 0.83)
        let list = mode
          ? ['Собираем сервис через Boxo', 'Обучаем контакт-центр банка']
          : ['Тестирование', 'Закрытый запуск', 'Демо руководству', 'Запуск для всех']
        let key = mode ? 'step0' : 'step1'
        tr(952, 406 + 65 * (1 - pct), 0.96 + 0.04 * pct)
        rr(-865, -238, 1730, 490, 37, '#19191c', '#444549')
        c.clip()
        const im0 = im(key)
        c.drawImage(im0, 402, 49, 1398, 372, -863, -242, 1730, 460)
        pop()
        text(mode ? 'Разработка и подготовка' : 'Финальные проверки', 98, 714, 54, snow, 615, 1437)
        let X = 118
        list.forEach((s, j) => {
          let v = out(r, 0.3 + j * (mode ? 0.96 : 0.57), 0.62),
            x = X,
            y = 859
          X += mode ? 835 : 441
          rr(x - 23, y - 67, mode ? 798 : 409, 140, 34, '#1d2022', '#424542')
          alpha(1 - v, () => ring(x + 30, y + 2, 24, grey, 3))
          alpha(v, () => ok(x + 30, y + 2, 27))
          text(s, x + 76, y + 15, mode ? 41 : 34, v > 0.55 ? snow : grey, 531, mode ? 660 : 285)
        })
        return
      }
      screen('step2', 1.24, 0.5, 0.04)
      let done = f(t, 26.49, 0.89)
      alpha(done, () => {
        fill(grad(0, 65, 0, 818, ['#070a0900', '#07140de8', '#051009fc']))
        let centerY = 583 + 43 * (1 - done)
        glow(960, centerY, 430, '#8fef673d')
        ring(960, centerY, 119, '#b7ef8d32', 3)
        ring(960, centerY, 111, green, 6, clamp((t - 26.76) / 0.86))
        ok(960, centerY, 82)
        mid('Маркетплейс запущен', 960, 835, 98, snow, 660, 1550)
        mid('Сервис доступен всем пользователям SuperApp', 960, 920, 43, '#d4ebce', 455, 1600)
      })
    }

    function independent() {
      if (t < 2.59) {
        stageTitle()
        return
      }
      if (t < 4.12) {
        let k = f(t, 2.6, 1.22),
          z = 1.21 + k * 0.26
        screen('repeat', z, 0.5, 0.5 - 0.34 * k)
        cross([0.5 * W, 221], 2.58, 3.88, 1286, 718)
        return
      }
      if (t < 9.28) {
        let u = out(t, 4.13, 0.72),
          delivered = f(t, 8.92, 0.31)
        screen('form', 1.18, 0.56, 0.5)
        fill('#e5e9e8c5')
        tr(953, 530 + 120 * (1 - u), 0.93 + 0.07 * u, -0.02 * (1 - u))
        rr(-728, -410, 1456, 834, 53, snow, '#cdd5cc', 2)
        rr(-680, -354, 68, 68, 16, green)
        mid('PL', -646, -307, 31, black, 730)
        text('НОВАЯ ЗАДАЧА', -581, -299, 62, black, 853, 788, 'left', true)
        text('ПРОДУКТЫ', 658, -312, 28, verd, 685, 337, 'right')
        const fields = [
          ['Название', 'Повтор заказа в один клик', 4.37, 1.07, -668, -223, 1336],
          [
            'Суть функционала',
            'Вернуть товары из истории покупок в корзину одной кнопкой.',
            5.56,
            1.48,
            -668,
            -67,
            1336,
          ],
          ['Макет в Figma', 'repeat-order', 7.06, 0.54, -668, 92, 650],
          ['Планируемый релиз', 'Февраль 2027', 7.26, 0.42, 5, 92, 663],
        ]
        for (let j = 0; j < fields.length; j++) {
          let [lab, val, start, d, x, y, w] = fields[j],
            prog = clamp((t - start) / d),
            active = t >= start && t < start + d + 0.08
          text(lab, x + 8, y, 29, mut, 500, w - 80)
          rr(x, y + 23, w, 88, 21, '#f1f2f4', active ? '#569219' : '#d7d9de', active ? 3 : 1)
          let str = val.slice(0, Math.ceil(val.length * prog)) + (active ? '│' : '')
          text(str, x + 26, y + 81, j === 1 ? 35 : 40, black, 550, w - 50)
        }
        rr(-660, 263, 375, 100, 55, delivered > 0.31 ? green : black)
        mid(
          delivered > 0.31 ? 'Отправлено' : 'Отправить  →',
          -475,
          326,
          39,
          delivered > 0.31 ? black : snow,
          600,
          322,
        )
        text('Product Layer получает задачу для информации', -249, 327, 34, mut, 465, 905)
        pop()
        cross([548, 840], 7.75, 8.83, 1331, 683)
        return
      }
      if (t < 11.29) {
        const z = 1.44 + 0.48 * f(t, 9.24, 1.5)
        screen('checks', z, 0.43, 0.42)
        cross([716, 426], 9.6, 10.91, 1095, 840)
        return
      }
      if (t < 14.71) {
        screen('review', 1.32, 0.5, 0.52)
        fill('#eff0f290')
        let u = out(t, 11.29, 0.55)
        tr(960, 540 + 134 * (1 - u), 0.94 + 0.06 * u)
        rr(-702, -390, 1404, 780, 56, '#ffffff', '#cdd5d3', 2)
        text('Пункт 1 из 11', -615, -279, 32, verd, 615)
        text('Проверяем макет', -620, -163, 75, black, 680)
        let tests = [
          'Использованы компоненты SuperApp',
          'Цвета, шрифты и отступы соответствуют библиотеке',
          'Навигация и кнопки работают по правилам SuperApp',
        ]
        tests.forEach((label, j) => {
          let y = -62 + 82 * j,
            v = out(t, 11.51 + j * 0.35, 0.5)
          ring(-585, y, 24, '#a7afaf', 2)
          if (v > 0.02) ok(-585, y, 26 * v)
          text(label, -521, y + 11, 37, black, 505, 1136)
        })
        rr(-609, 201, 491, 104, 54, black)
        mid('Да, соответствует', -361, 266, 37, snow, 580, 407)
        rr(-75, 201, 397, 104, 54, '#f3f4f4', '#d8dad8')
        mid('Нужна помощь', 124, 266, 35, black, 525, 345)
        pop()
        cross([698, 795], 12.97, 14.28, 1100, 478)
        return
      }
      if (t < 19.57) {
        room()
        header('Продукты', 'САМОСТОЯТЕЛЬНО')
        let cols = [
          'Дизайн',
          'Тексты',
          'Переводы',
          'Техаудит и ИБ',
          'Лояльность',
          'Юридические вопросы',
          'Обучение контакт-центра',
          'Разметка событий',
          'План CVM',
          'Проверка пути клиента',
          'Тесты на iOS и Android',
        ]
        let count = Math.min(11, 1 + Math.floor((t - 14.71) * 3.72))
        tr(451, 493)
        ring(0, 0, 248, '#d8dbd7', 23)
        ring(0, 0, 248, '#7ec227', 23, clamp(((t - 14.7) * 3.72 + 1) / 11))
        mid('Чек-лист', 0, -75, 41, mut, 490)
        mid(count + ' из 11', 0, 63, 102, black, 680, 419)
        alpha(out(t, 17.39, 0.56), () => mid('Всё проверено', 0, 145, 36, verd, 560))
        pop()
        cols.forEach((s, j) => {
          let x = 860,
            y = 223 + j * 61
          line(x - 15, y + 33, 1794, y + 33, '#282d2c22', 1.3)
          if (j < count) ok(x + 17, y - 4, 21)
          else ring(x + 17, y - 4, 20, '#b9bdbc', 2)
          text(s, x + 65, y + 9, 36, j < count ? black : '#767e7a', j < count ? 552 : 450, 779)
        })
        let active = count === 11
        rr(880, 925, 724, 102, 55, active ? black : '#d7d9d9')
        mid('Функционал выпущен', 1242, 992, 41, active ? snow : '#626664', 604, 612)
        cross([1389, 980], 17.77, 19.19, 1753, 732)
        return
      }
      screen('ready', 1.26, 0.45, 0.44)
      fill('#eff1efdd')
      const p = out(t, 19.54, 0.95)
      tr(960, 542 + (1 - p) * 127, 0.89 + 0.11 * p)
      rr(-796, -306, 1592, 612, 60, grad(0, -276, 0, 290, ['#c7f777', '#a0e74b']), '#b2eb52', 2)
      spot(0, -151, 73, black)
      tick(0, -151, 2.19, green)
      mid('ФУНКЦИЯ ВЫПУЩЕНА', 0, 69, 108, black, 845, 1420, true)
      mid('Партнёр прошёл все 11 проверок самостоятельно.', 0, 181, 44, black, 505, 1388)
      pop()
    }
    if (self) independent()
    else legalBoard()
    c.restore()
  }
  window.Cabinet = cabinet
})()
