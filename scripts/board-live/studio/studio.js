/* Freedom Media · motion study of the component library.
   Photographs are stills from the supplied trailer. Artwork from Digital Ecosystem p. 34. */
;(() => {
  'use strict'
  const V = '#64ffc3',
    W = '#f6faf8',
    S = '#98aba9',
    K = '#061510',
    U = '#23332f'
  const names = ['Навигация', 'Баннер', 'Кнопка', 'Карусель', 'Подборка']
  const icon = [
    'M2 4h20v16H2z M2 9h20 M9 9v11',
    'M2 4h20v16H2z M2 17l6-6 4 4 3-3 7 7 M16 8h1',
    'M7 6h10a6 6 0 0 1 0 12H7a6 6 0 0 1 0-12 M10 12h4',
    'M6 5h12v14H6z M2 7v10 M22 7v10',
    'M3 4h7v16H3z M14 4h7v16h-7z',
    'M5 12l5 5L20 6',
    'M12 5v14M5 12h14',
    'M3 10l9-7 9 7v11h-6v-7H9v7H3z',
    'M12 2a10 10 0 1 0 .1 0 M12 2v20M2 12h20 M5 5q7 7 0 14 M19 5q-7 7 0 14',
    'M2 5h20v13H2z M10 21h4',
    'M11 3a8 8 0 1 0 .1 0 M17 17l5 5',
    'M6 6l12 12 M6 18L18 6',
    'M6 3l15 9-15 9z',
    'M5 3v18M19 3v18',
  ].map((s) => new Path2D(s))
  const clamp = (x) => Math.min(1, Math.max(0, x))
  const lerp = (a, b, p) => a + (b - a) * p
  function cubic(p) {
    return p < 0.5 ? 4 * p ** 3 : 1 - 4 * (1 - p) ** 3
  }
  const drag = [4.1, 6.8, 11.4, 14.1, 16.8],
    drops = drag.map((s) => s + 1.08)
  const slot = [78, 241, 379, 520, 743],
    desc = [
      ['Сначала —', 'навигация', 'Шапка и нижнее меню', 'уже связаны в шаблоне.'],
      ['Выбираем', 'обложку', 'Меняем контент баннера,', 'сохраняя его размер.'],
      ['Добавляем', 'действие', 'Кнопка открывает трейлер', 'прямо в приложении.'],
      ['Возвращаем', 'к просмотру', 'Карусель показывает, где', 'зритель поставил на паузу.'],
      ['Собираем', 'подборку', 'Карточки фильмов занимают', 'свои места автоматически.'],
    ]
  window.Studio = (c, i, t, imgs) => {
    if (i !== 13) return
    c.save()
    c.textBaseline = 'alphabetic'
    c.lineJoin = 'round'
    c.setLineDash([])
    const q = (s, d = 0.6) => clamp((t - s) / d),
      e = (s, d) => cubic(q(s, d)),
      out = (s, d) => 1 - (1 - q(s, d)) ** 3
    const layer = (opacity, x, y, k, fn) => {
      if (opacity <= 0 || k <= 0) return
      c.save()
      c.globalAlpha *= opacity
      c.translate(x, y)
      c.scale(k, k)
      fn()
      c.restore()
    }
    const rect = (x, y, w, h, r, f, l, b = 1) => {
      c.beginPath()
      c.roundRect(x, y, w, h, r)
      if (f) {
        c.fillStyle = f
        c.fill()
      }
      if (l) {
        c.lineWidth = b
        c.strokeStyle = l
        c.stroke()
      }
    }
    const line = (x, y, X, Y, f, b = 1) => {
      c.strokeStyle = f
      c.lineWidth = b
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(X, Y)
      c.stroke()
    }
    function txt(s, x, y, z = 24, w = 500, f = W, a = 'left') {
      c.font = w + ' ' + z + 'px Onest, sans-serif'
      c.fillStyle = f
      c.textAlign = a
      c.fillText(s, x, y)
    }
    function ico(n, x, y, s = 24, f = W) {
      layer(1, x - s / 2, y - s / 2, s / 24, () => {
        c.lineJoin = 'round'
        c.lineCap = 'round'
        c.lineWidth = n === 13 ? 4 : 1.9
        c.strokeStyle = c.fillStyle = f
        c[n === 12 ? 'fill' : 'stroke'](icon[n])
      })
    }
    function grad(x, y, X, Y, ...cols) {
      const g = c.createLinearGradient(x, y, X, Y)
      cols.forEach((s, j) => g.addColorStop(j / (cols.length - 1), s))
      return g
    }
    function glow(x, y, r, color) {
      let g = c.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, color)
      g.addColorStop(1, color.slice(0, 7) + '00')
      c.fillStyle = g
      c.fillRect(x - r, y - r, r * 2, r * 2)
    }
    function img(name, x, y, w, h, r = 0, ratio = 0.5, k = 1) {
      const m = imgs['studio/' + name + '.webp']
      let scale = Math.max(w / m.width, h / m.height) * k,
        a = w / scale,
        b = h / scale
      c.save()
      rect(x, y, w, h, r)
      c.clip()
      c.drawImage(m, (m.width - a) * 0.5, (m.height - b) * ratio, a, b, x, y, w, h)
      c.restore()
    }
    const edit = e(2.55, 1.05),
      end = e(19.75, 1.26),
      change = e(9.3, 0.55),
      play = e(21.8, 0.6),
      ui = e(3.07, 0.53) * (1 - e(19.78, 0.54))
    const cur = Math.max(0, drag.filter((s) => t > s - 0.6).length - 1)
    const done = drops.filter((s) => t > s).length
    const hand = drag.findIndex((s) => t >= s && t < s + 1.08)
    const media = ['film17.7', 'film21.55', 'film4.1']
    // Soft projection lighting on the work surface
    rect(0, 0, 1920, 1080, 0, grad(100, 0, 1800, 1080, '#061611', '#091214', '#030908'))
    glow(990 + 360 * end, 450, 860, '#2b947754')
    glow(200 + 85 * Math.sin(t), 1100, 720, '#2a608139')
    glow(1500 + 86 * Math.sin(t), -150, 850, '#547c633a')
    layer(ui, 0, 0, 1, () => {
      for (let x = 17; x < 1920; x += 36)
        for (let y = 10; y < 1080; y += 36) {
          c.fillStyle = '#d6fff024'
          c.fillRect(x, y, 1.55, 1.55)
        }
    })
    function strips(op, x, angle, dir) {
      layer(op, x, 510, 1, () => {
        c.rotate(angle)
        for (let j = 0; j < 3; j++) {
          let dy = (t < 5 ? t : t - 22) * (j % 2 ? -30 : 36) * dir + (j - 1) * 108
          layer(1, 360 * j - 530, dy, 1, () => {
            rect(-5, -1400, 358, 2800, 0, '#060b0a', '#d6fff031')
            for (let y = -1370; y < 1370; y += 32) {
              rect(2, y, 9, 16, 2, '#41534a')
              rect(336, y, 9, 16, 2, '#41534a')
            }
            for (let h = -2; h <= 2; h++) {
              let Y = h * 542 - 225
              img(media[(j + h + 6) % 3], 17, Y, 312, 514, 6, 0, 1 + 0.05 * Math.sin(j + h + t * 0.6))
              rect(17, Y, 312, 514, 4, grad(0, Y, 0, Y + 514, '#00000000', '#03090900', '#020608de'))
              txt('FREEDOM   /   MEDIA', 34, Y + 485, 12, 700, '#ffffffaa')
              txt(String(j * 5 + h + 3).padStart(2, '0'), 303, Y + 485, 16, 700, W, 'right')
            }
            let ay = -970 + q(0.1, 2.8) * 2280 - 360 * j
            if (t < 4)
              rect(
                0,
                ay - 360,
                342,
                720,
                0,
                grad(0, ay - 360, 300, ay + 360, '#ccfff000', '#defff333', '#ccfff000'),
              )
          })
        }
      })
    }
    strips(1 - edit, 1450 + 540 * edit, 0.18 + edit * 0.3, 1)
    strips(0.24 * end, 1490, -0.19, -1)
    function title(v, k) {
      let a = out(k ? 20.25 : 0, 0.85)
      layer(v, 102 + (1 - a) * -16, 0, 1, () => {
        txt('FREEDOM MEDIA', 0, 318, 30, 710, V)
        line(302, 307, 377, 307, V, 2)
        txt(k ? 'Витрина' : 'Собираем', -6, 468, 115, 720)
        txt(k ? 'готова' : 'витрину', -6, 580, 115, 720, V)
        txt(
          k ? 'Проверяем кнопку просмотра.' : 'Для экрана «Кино и ТВ» берём',
          0,
          686,
          37,
          470,
          '#dae6e2',
        )
        if (k)
          layer(out(21.94, 0.47), 0, (1 - out(21.94, 0.47)) * 15, 1, () => {
            ico(5, 19, 724, 33, V)
            txt('Трейлер запущен', 52, 736, 37, 530, V)
          })
        else txt('пять готовых компонентов.', 0, 736, 37, 470, '#dae6e2')
        if (k)
          for (let j = 0; j < 5; j++)
            layer(out(20.8 + 0.07 * j, 0.36), j * 82, 797, 1, () => {
              rect(0, 0, 66, 66, 19, '#163b2e', '#327559')
              ico(j, 33, 33, 32, V)
            })
      })
    }
    layer(1 - edit, 0, 0, 1, () => {
      glow(935 + 80 * edit, 118, 426, '#63ffc52e')
      glow(900, 860, 300, '#63ffc518')
    })
    title(1 - e(2.53, 0.54), false)
    title(e(20.32, 0.59), true)
    // Library, inspector and drag target
    const py = (j) => 326 + j * 110
    layer(ui, 85 - 210 * (1 - ui), 0, 1, () => {
      txt('Компоненты', 0, 190, 53, 660)
      txt('Библиотека интерфейсов', 2, 236, 27, 450, S)
      names.forEach((name, j) => {
        let y = py(j),
          ok = done > j,
          active = j === cur
        rect(
          0,
          y - 47,
          474,
          93,
          23,
          active ? '#123d32' : '#111d1e',
          active ? V : '#d9fff51d',
          active ? 2 : 1,
        )
        ico(j, 51, y, 35, active ? V : W)
        txt(name, 93, y + 10, 29, 570)
        if (ok) {
          rect(398, y - 20, 40, 40, 20, V)
          ico(5, 418, y, 24, K)
        } else ico(6, 418, y, 26, active ? V : S)
      })
      txt('На экране', 0, 872, 26, 470, S)
      txt(done + ' из 5', 472, 872, 26, 650, V, 'right')
      for (let h = 0; h < 5; h++) rect(96 * h, 900, 86, 7, 4, h < done ? V : '#30403c')
    })
    layer(ui, 1337 + 220 * (1 - ui), 0, 1, () => {
      txt('Freedom Media', 0, 181, 37, 670)
      rect(320, 142, 124, 50, 24, '#86ffc514', '#74f6c362')
      txt('Демо', 382, 176, 24, 620, V, 'center')
      line(0, 234, 455, 234, '#ffffff44')
      desc.forEach((d, j) => {
        const f = out(drag[j] - 0.64, 0.5),
          op = f * (1 - e((drag[j + 1] || 20.8) - 0.87, 0.27))
        layer(op, 0, 36 * (1 - f), 1, () => {
          txt('0' + (j + 1) + '    /    05', 0, 340, 26, 630, V)
          txt(d[0], -3, 419, 57, 670)
          txt(d[1], -3, 483, 57, 670)
          txt(d[2], 0, 552, 29, 450, '#c7d6d3')
          txt(d[3], 0, 594, 29, 450, '#c7d6d3')
          if (j === 1) {
            ;['abai', 'film21.55'].forEach((a, k) => {
              const x = k * 231,
                act = k === +(change > 0.1)
              img(a, x, 649, 205, 115, 12, 0)
              rect(x - 5, 644, 215, 125, 16, null, act ? V : '#36534c', 3)
              txt(k ? 'Трейлер' : 'Сериал', x, 805, 24, 550, act ? V : S)
            })
          }
        })
      })
      rect(0, 861, 450, 82, 41, done === 5 ? V : '#142122', '#6b977d66')
      ico(12, 67, 902, 31, done === 5 ? K : S)
      txt('Предпросмотр', 242, 913, 30, 650, done === 5 ? K : S, 'center')
    })

    const px = 960 + 348 * end,
      sy = 77,
      zoom = 1 + 0.03 * play
    const reelFrame = Math.min(45, Math.max(0, Math.floor((t - 21.85) * 11.25)))
    function phone() {
      const m = grad(
        -22,
        0,
        454,
        930,
        '#a9b7b9',
        '#27383e',
        '#728485',
        '#f9fffd',
        '#354543',
        '#bac5c2',
        '#354543',
      )
      ;[
        [-18, 186, 42],
        [-18, 272, 80],
        [-18, 370, 80],
        [439, 286, 125],
      ].forEach(([x, y, h]) => rect(x, y, 7, h, 4, m))
      rect(-14, -14, 456, 954, 73, m, '#d3ecee', 1.5)
      rect(-10, -10, 448, 946, 70, '#030609', '#283332', 2)
      c.save()
      rect(0, 0, 428, 926, 61, '#0b0e10')
      c.clip()
      txt('9:41', 49, 34, 17, 650)
      for (let a = 0; a < 4; a++) rect(326 + 5 * a, 32 - a * 3, 3.5, 4 + 3 * a, 1, W)
      rect(355, 22, 25, 13, 4, null, W)
      rect(357, 24, 19, 9, 2, W)
      rect(382, 26, 2, 5, 1, W)
      rect(146, 9, 136, 35, 21, '#000')
      rect(252, 19, 14, 14, 7, '#10171b')
      rect(256, 21, 5, 5, 2, '#254859')
      const regions = [
        [0, 50, 428, 54],
        [0, 104, 428, 246],
        [22, 357, 384, 51],
        [22, 428, 406, 166],
        [22, 602, 406, 229],
      ]
      regions.forEach(([x, y, w, h], j) => {
        if (t < drops[j]) {
          let targeted = cur === j,
            over = hand === j
          const f = targeted ? '#62ffc2' : '#2b3735'
          c.save()
          c.setLineDash([6, 6])
          rect(x + 6, y + 4, w - 12, h - 8, 12, over ? '#1c4e38' : '#13191b', f, targeted ? 2 : 1)
          if (j === 0) rect(6, 850, 416, 60, 14, '#13191b', f, 1.6)
          c.restore()
          if (targeted) {
            ico(6, 214, slot[j], 24, V)
            if (h > 80) txt(names[j], 214, slot[j] + 34, 19, 520, V, 'center')
          } else {
            ico(j, x + w / 2, y + h / 2, 23, '#47504f')
          }
        }
      })
      if (done > 0)
        layer(out(drops[0], 0.36), 0, 0, 1, () => {
          img('media', 21, 59, 108, 35)
          rect(368, 59, 36, 36, 19, '#232629')
          ico(11, 386, 77, 23)
          line(0, 838, 428, 838, U)
          ;['Главная', 'Спорт', 'Телеканалы', 'Каталог'].forEach((v, j) => {
            let x = 55 + j * 106
            ico(7 + j, x, 864, 25, j ? S : W)
            txt(v, x, 893, 13, 540, j ? S : W, 'center')
          })
        })
      if (done > 1)
        layer(out(drops[1], 0.42), 0, 12 * (1 - out(drops[1], 0.5)), 1, () => {
          c.save()
          rect(0, 104, 428, 246, 0)
          c.clip()
          if (change < 1) img('abai', -428 * change, 104, 428, 246, 0, 0.04)
          if (change > 0) {
            if (play > 0) {
              let source = imgs['studio/reel.jpg']
              c.drawImage(
                source,
                (reelFrame % 8) * 428,
                Math.floor(reelFrame / 8) * 246,
                428,
                246,
                0,
                104,
                428,
                246,
              )
            } else img('film21.55', 428 * (1 - change), 104, 428, 246, 0, 0.01)
          }
          rect(0, 104, 428, 246, 0, grad(0, 130, 0, 350, '#02050900', '#06080800', '#0b0e10'))
          if (change > 0.55)
            layer(change * (1 - play), 0, 0, 1, () => {
              txt('Кино и ТВ', 22, 325, 36, 730, W)
              txt('ТРЕЙЛЕР', 26, 282, 15, 800, '#d3e9df')
            })
          if (play > 0) {
            rect(24, 325, 380, 4, 2, '#ffffff40')
            rect(24, 325, 380 * q(21.8, 4.4), 4, 2, V)
          }
          c.restore()
        })
      if (done > 2)
        layer(out(drops[2], 0.42), 214, 382, 0.83 + 0.17 * out(drops[2], 0.35), () => {
          rect(-192, -25, 384, 51, 15, play > 0.2 ? '#202b31' : '#138ee1')
          ico(play > 0.2 ? 13 : 12, play > 0.2 ? -49 : -106, 0, 22)
          txt(play > 0.2 ? 'Пауза' : 'Смотреть трейлер', 15, 8, 21, 660, W, 'center')
        })
      if (done > 3)
        layer(out(drops[3], 0.4), 0, 14 * (1 - out(drops[3], 0.5)), 1, () => {
          txt('Продолжить просмотр', 22, 456, 23, 680)
          txt('›', 394, 459, 32, 500, S)
          ;['crime', 'point', 'boat'].forEach((id, j) => {
            let x = 22 + 160 * j + 152 * (1 - out(drops[3] + 0.1 * j, 0.47))
            img(id, x, 475, 150, 83, 9)
            rect(x + 8, 548, 134, 4, 2, '#333a38')
            rect(x + 8, 548, 48 + j * 23, 4, 2, '#159dea')
            txt(['Паразиты', 'Точка кипения', 'История о лодке'][j], x, 581, 16, 500, '#e1e7e6')
          })
        })
      if (done > 4)
        layer(out(drops[4], 0.45), 0, 12 * (1 - out(drops[4], 0.45)), 1, () => {
          txt('Подборка фильмов', 22, 634, 23, 680)
          txt('Все', 370, 632, 17, 550, '#29aefa')
          ;['zheti', 'racket', 'crime', 'point'].forEach((id, j) => {
            let x = 22 + 122 * j + 122 * (1 - out(drops[4] + j * 0.1, 0.5))
            img(id, x, 651, 110, 162, 9, 0)
          })
        })
      rect(137, 911, 154, 6, 3, W)
      c.restore()
      if (done > 0 && t - drops[done - 1] < 0.95) {
        const [x, y, w, h] = regions[done - 1],
          a = 1 - q(drops[done - 1], 0.9)
        layer(a, 0, 0, 1, () => {
          rect(x, y, w, h, 10, null, V, 2.4)
          for (let xx of [x, x + w]) for (let yy of [y, y + h]) rect(xx - 4, yy - 4, 9, 9, 2, V, K)
        })
      }
    }
    layer(edit, px, 540 + 1110 * (1 - edit), zoom, () => {
      c.rotate(0.12 * (1 - edit) + 0.025 * Math.sin(Math.PI * end))
      c.translate(-214, -463)
      phone()
    })
    // Pointer choreography. Picking a component transfers its payload to the destination.
    const path = [[3.05, 697, 820]]
    drag.forEach((s, j) => {
      path.push(
        [s - 0.13, 488, py(j)],
        [s + 0.07, 488, py(j)],
        [s + 1.08, 960, slot[j] + sy],
        [s + 1.37, 960, slot[j] + sy],
      )
      if (j === 1) path.push([9.23, 1684, 706], [9.76, 1684, 706])
    })
    path.push([19.54, 1597, 904], [20.02, 1597, 904], [21.69, 1321, 456], [22.7, 1321, 456])
    let idx = path.findIndex((a) => t < a[0])
    if (idx > 0) {
      const [s, a, b] = path[idx - 1],
        [u, h, k] = path[idx],
        p = e(s, u - s)
      let x = lerp(a, h, p),
        y = lerp(b, k, p) - Math.sin(p * Math.PI) * 36
      layer((1 - out(21.87, 0.44)) * out(3.05, 0.4), x, y, 1, () => {
        if (hand >= 0) {
          const s = drag[hand],
            v = out(s, 0.25) * (1 - e(s + 0.79, 0.29))
          layer(v, -189, -63, 0.88 + 0.12 * v, () => {
            c.rotate(-0.05)
            rect(0, 0, 240, 69, 16, '#022c22', V, 2)
            ico(hand, 35, 35, 27, V)
            txt(names[hand], 64, 43, 23, 590)
          })
        }
        for (let ev of [...drag, 9.29, 19.57, 21.72])
          if (t >= ev && t < ev + 0.45) {
            let r = 10 + out(ev, 0.45) * 37
            layer(1 - q(ev, 0.45), 0, 0, 1, () => rect(-r, -r, 2 * r, 2 * r, r, null, V, 3))
          }
        c.lineJoin = 'round'
        const pth = new Path2D('M0 0L13 43L21 30L34 47L41 41L28 25L44 21Z')
        c.lineWidth = 3
        c.strokeStyle = '#03110d'
        c.stroke(pth)
        c.fillStyle = W
        c.fill(pth)
      })
    }
    c.restore()
  }
})()
