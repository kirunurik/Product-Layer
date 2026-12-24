/* Art direction & animation for the stage. All positions use a 1920 x 1080 frame. */
'use strict'
const W = 1920,
  H = 1080,
  K = '#080e10',
  P = '#f1f2ed',
  G = '#62ffaf',
  L = '#b3fa55',
  D = '#007747',
  A = '#b2c5bf',
  B = '#233a35',
  C = '#78d8ff',
  M = Math,
  pi = M.PI
const sat = (n) => M.min(1, M.max(n, 0)),
  mix = (a, b, v) => a + (b - a) * v
const ease = (t) => t * t * (3 - 2 * t),
  q = (t, d = 0, a = 0.72) => ease(sat((t - d) / a)),
  out = (t, d = 0, a = 0.87) => 1 - (1 - sat((t - d) / a)) ** 4
let c, I
function move(x, y, z, r, fn, opacity = 1) {
  if (opacity <= 0 || z === 0) return
  c.save()
  c.globalAlpha *= sat(opacity)
  c.translate(x, y)
  c.rotate(r)
  c.scale(z, z)
  fn()
  c.restore()
}
function fill(col, x = 0, y = 0, w = W, h = H) {
  c.fillStyle = col
  c.fillRect(x, y, w, h)
}
function grad(x, y, u, v, ...cols) {
  let g = c.createLinearGradient(x, y, u, v)
  cols.forEach((v, i) => g.addColorStop(i / (cols.length - 1), v))
  return g
}
function glow(x, y, r, col, alpha = 1) {
  let g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, col)
  g.addColorStop(1, col.slice(0, 7) + '00')
  move(0, 0, 1, 0, () => fill(g, x - r, y - r, 2 * r, 2 * r), alpha)
}
function line(x, y, u, v, col, w = 2) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(u, v)
  c.strokeStyle = col
  c.lineWidth = w
  c.stroke()
}
function box(x, y, w, h, r, col, s = null, b = 1) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  if (col) {
    c.fillStyle = col
    c.fill()
  }
  if (s) {
    c.strokeStyle = s
    c.lineWidth = b
    c.stroke()
  }
}
function clip(x, y, w, h, r, fn) {
  c.save()
  box(x, y, w, h, r, null)
  c.clip()
  fn()
  c.restore()
}
function dot(x, y, r, col, stroke = null, width = 2) {
  c.beginPath()
  c.arc(x, y, r, 0, pi * 2)
  if (col) {
    c.fillStyle = col
    c.fill()
  }
  if (stroke) {
    c.lineWidth = width
    c.strokeStyle = stroke
    c.stroke()
  }
}
function ring(x, y, r, a, b, col, w = 4) {
  c.beginPath()
  c.arc(x, y, r, a, b)
  c.strokeStyle = col
  c.lineWidth = w
  c.stroke()
}
function im(n) {
  let a = I[n] || I['art/' + n]
  if (!a) throw Error(n)
  return a
}
function pic(n, x, y, w, h) {
  let a = im(n)
  c.drawImage(a, x, y, w, h || (w * a.height) / a.width)
}
function photo(n, x, y, w, h, z = 1, ax = 0.5, ay = 0.5) {
  let a = im(n),
    s = M.max(w / a.width, h / a.height) * z
  clip(x, y, w, h, 0, () => pic(n, x + (w - a.width * s) * ax, y + (h - a.height * s) * ay, a.width * s))
}
function text(s, x, y, h, col = P, wt = 650, max = 1740, al = 'left', track = -0.045) {
  c.font = wt + ' ' + h + 'px Onest'
  c.textAlign = al
  c.textBaseline = 'alphabetic'
  c.letterSpacing = track * h + 'px'
  const a = M.min(1, max / M.max(1, c.measureText(s).width))
  c.save()
  c.translate(x, y)
  c.scale(a, a)
  c.fillStyle = col
  c.fillText(s, 0, 0)
  c.restore()
}
const mid = (s, y, h, col = P, wt = 650, max = 1730, x = 960, sp = -0.045) =>
  text(s, x, y, h, col, wt, max, 'center', sp)
const cap = (s, x, y, col = P, h = 29, max = 1510, al = 'left') =>
  text(s, x, y, h, col, 610, max, al, 0.055)
function reveal(t, d, fn, push = 58) {
  let a = out(t, d, 0.84)
  move(0, push * (1 - a), 1, 0, fn, sat((t - d) * 3.2))
}
function rise(s, t, x, y, h, col = P, max = 1670, wt = 720, al = 'left') {
  let a = out(t, 0, 0.98)
  clip(x - (al === 'center' ? max / 2 : 0) - 20, y - 0.94 * h, max + 40, h * 1.23, 0, () =>
    text(s, x, y + (1 - a) * 1.19 * h, h, col, wt, max, al),
  )
}
function brand(light = false, x = 90, y = 66, w = 308) {
  if (!light) pic('brand.png', x, y, w)
  else {
    clip(x, y, w * 0.133, w * 0.15, 0, () => pic('brand.png', x, y, w))
    text('Freedom SuperApp', x + w * 0.148, y + w * 0.106, w * 0.095, K, 670, w * 0.9)
  }
}
function device(n, x, y, h, a = 0, black = K) {
  let w = (h * im(n).width) / im(n).height
  move(x, y, h / 1100, a, () => {
    let b = (w * 1100) / h
    c.save()
    c.shadowColor = '#050e0e68'
    c.shadowBlur = 44
    c.shadowOffsetY = 20
    box(-b / 2 - 15, -565, b + 30, 1130, 82, black, '#85918c', 4)
    c.restore()
    clip(-b / 2, -550, b, 1100, 68, () => pic(n, -b / 2, -550, b))
    if (!['ticket.webp', 'view.webp', 'flight.webp'].includes(n)) box(-73, -534, 146, 38, 24, '#080909')
  })
}
function globe(t, sz = 1, yy = 0) {
  // Camera anchor is just above the outline of Kazakhstan.
  fill('#071211')
  let w = (2180 + 135 * (1 - out(t, 0, 3)) + 10 * M.sin(0.6 * t)) * sz
  pic('n01.jpg', 960 - w * 0.496, yy + 801 - w * 0.628, w)
  fill(grad(0, 40, 0, 815, '#04110ff7', '#031210ba', '#01120d00'))
}
function hero(t) {
  globe(t)
  brand()
  cap('ДЕКАБРЬ 2026', 1830, 101, P, 28, 520, 'right')
  let d = out(t, 0, 1.14)
  move(960, 467, 1 + 0.125 * (1 - d), 0, () => {
    mid('7 274 579', 0, 313, P, 728, 1530, 0, -0.033)
    mid('зарегистрированных пользователей', 98, 60, P, 495, 1610, 0)
  })
  reveal(t, 0.72, () => {
    box(731, 635, 458, 82, 41, G)
    mid('+68% за год', 692, 49, K, 715, 430)
  })
}
function launch(t, alt) {
  if (t < 4.85) {
    if (!alt) hero(t)
    else {
      fill(P)
      let z = q(t, 0, 3.2)
      move(960, 560, 3.8 - 3 * z, -0.27 + 0.27 * z, () => pic('home.png', -430, -200 + z * -390, 860))
      if (t > 2.8) {
        clip(0, 1080 * (1 - q(t, 2.8, 0.8)), 1920, 1080, 0, () => hero(t - 2.93))
      }
    }
  } else if (t < 10.75) {
    let s = t - 4.85
    fill(P)
    brand(true)
    cap('РЕГИСТРАЦИИ', 1826, 100, D, 29, 470, 'right')
    const n = [
        4332662,
        null,
        null,
        5184529,
        5392509,
        5547403,
        5677107,
        5811631,
        5934948,
        6343421,
        6797185,
        7143847,
        7274579,
      ],
      m = 'Дек Янв Фев Мар Апр Май Июн Июл Авг Сен Окт Ноя Дек'.split(' ')
    rise('+2 941 917', s, 90, 323, 198, K, 1120)
    reveal(s, 0.33, () => text('новых пользователей за год', 99, 402, 53, B, 520, 1140))
    for (let j = 0; j < 13; j++) {
      let x = 97 + j * 135.5,
        h = ((437 * (n[j] || 0)) / n[12]) * out(s, 0.14 + j * 0.058, 1.18)
      if (h > 1) {
        box(
          x,
          903 - h,
          103,
          h,
          [16, 16, 1, 1],
          j === 12 ? D : j === 0 ? '#91a9a0' : grad(x, 903 - h, x, 903, '#78daa3', '#b2e4bf'),
        )
        if (j === 0 || j === 12)
          reveal(s, j === 0 ? 0.82 : 1.53, () =>
            text(
              j === 0 ? '4 332 662' : '7 274 579',
              x + (j === 0 ? 0 : 103),
              868 - h,
              52,
              j === 0 ? K : D,
              715,
              380,
              j === 0 ? 'left' : 'right',
            ),
          )
      }
      if (!n[j]) mid('—', 878, 40, '#63766d', 500, 110, x + 52)
      mid(m[j], 957, 32, K, 540, 110, x + 52)
    }
    text('2025', 97, 1007, 29, B, 590)
    text('2026', 1821, 1007, 29, B, 590, 220, 'right')
    mid('За январь и февраль данных нет', 1007, 28, '#53685e', 490)
  } else {
    let s = t - 10.75
    fill('#041615')
    glow(1410, 580, 840, '#115042')
    brand()
    cap('АКТИВНАЯ АУДИТОРИЯ     /     ДЕКАБРЬ 2026', 1830, 101, A, 26, 1060, 'right')
    let radii = [400, 400 * M.sqrt(2527404 / 4051500), 400 * M.sqrt(1074830 / 4051500)]
    for (let j = 0; j < 3; j++) {
      let r = radii[j],
        p = out(s, 0.3 * j, 1.64),
        x = 1380,
        y = 567 + (400 - r) * 0.83
      if (p > 0)
        dot(
          x,
          y,
          r * p,
          grad(
            x - r,
            y - r,
            x + r,
            y + r,
            ...[
              ['#2a7163', '#184539'],
              ['#25b58e', '#228366'],
              ['#a0ffaf', '#39f0a8'],
            ][j],
          ),
          '#d6fff570',
          2,
        )
      let yt = y - r + 43
      reveal(
        s,
        0.6 + 0.36 * j,
        () =>
          mid(
            ['MAU', 'WAU', 'DAU'][j],
            j === 2 ? y + 10 : yt + 7,
            33,
            j === 2 ? K : P,
            720,
            300,
            x,
            0.04,
          ),
        16,
      )
      reveal(s, 0.15 + j * 0.36, () => {
        let y = 305 + j * 192
        text(['За месяц', 'За неделю', 'За день'][j], 97, y - 12, 39, A, 470)
        text(['4 051 500', '2 527 404', '1 074 830'][j], 92, y + 97, 118, j === 2 ? G : P, 694, 754)
      })
    }
    reveal(s, 2.09, () => {
      line(94, 868, 858, 868, '#64857b')
      text('№ 1   в App Store и Google Play', 94, 936, 46, P, 610, 797)
      text('Оценка в обоих магазинах — 4,9', 94, 993, 36, A, 470, 810)
    })
  }
}
function Film(ctx, i, t, images) {
  c = ctx
  I = images
  if (i <= 0) return launch(t, i < 0)
  return scenes[i](t)
}
window.Film = Film
const scenes = {}

const services = [
  'health',
  'hotels',
  'freedom-food',
  'kasko-pro',
  'chess',
  'afisha',
  'annuity',
  'privileges',
  'freedom-restaurant',
  'jurek',
  'my-comfort',
  'freedom-lenta',
  'esim-2',
  'surveys',
]
function tile(n, x, y, w, r = 0) {
  move(x, y, 1, r, () => clip(-w / 2, -w / 2, w, w, w * 0.255, () => photo(n, -w / 2, -w / 2, w, w)))
}
function bar(x, y, w, h, pc, col, back = '#ffffff23') {
  box(x, y, w, h, h / 2, back)
  if (pc > 0) box(x, y, w * pc, h, h / 2, col)
}
function half(t, txt, arr, col = G, dx = 0) {
  for (let i = 0; i < arr.length; i++)
    reveal(t, i * 0.29, () => {
      let [lab, num, v] = arr[i],
        y = 476 + i * 225
      text(lab, 106 + dx, y, 45, P, 530, 925)
      text(num, 1334 + dx, y, 77, i ? col : P, 670, 347, 'right')
      bar(108 + dx, y + 46, 1225, 41, v * out(t, i * 0.25, 1.23), i ? col : '#a4bdaf')
    })
}
scenes[1] = (t) => {
  if (t < 8.5) {
    fill(grad(0, 1080, 1620, 120, '#170f29', '#42205b', '#a1468d'))
    glow(345, 269, 684, '#bb6bdb73')
    let a = out(t, 0, 1.82)
    move(439, 615, 1 + 0.24 * (1 - a), -0.11 + 0.05 * a, () => device('health.png', 0, 0, 1070))
    brand(false)
    cap('МОЁ ЗДОРОВЬЕ    /    iDoctor', 880, 144, '#f2d3ff')
    rise('80 749', t + 0.24, 871, 360, 190, P, 916)
    text('уникальных посетителей', 882, 442, 59, P, 505, 916)
    let l = out(t, 1, 1.32)
    bar(885, 519, 855, 35, 0.157 * l, '#f8b5ff')
    reveal(t, 1.28, () => {
      text('15,7%', 881, 733, 150, '#ffd1fe', 735, 516)
      text('совершили покупку', 885, 805, 54, P, 480, 900)
    })
    reveal(t, 2.85, () => text('12 673 покупателя   ·   18 203 покупки', 886, 902, 43, P, 640, 910))
    cap('АПРЕЛЬ — НАЧАЛО ДЕКАБРЯ 2026', 885, 993, '#eacdee', 24)
  } else {
    let s = t - 8.5
    fill('#09170f')
    photo('friends.jpg', 0, 0, 1920, 1080, 1.2)
    glow(1741, 304, 689, '#17613795')
    cap('ARBUZ    /    FRIENDS', 107, 104, G)
    rise('Кто вернулся за покупкой', s + 0.19, 99, 250, 92, P, 1300)
    rise('в следующем месяце?', s + 0.12, 99, 348, 92, P, 1300)
    half(
      s - 0.52,
      '',
      [
        ['Без подписки', '52,5%', 0.525],
        ['С подпиской Friends', '85,7%', 0.857],
      ],
      G,
    )
    let u = out(s, 0.1, 1.04)
    move(1680, 487 + (1 - u) * 280, 1, 0.13, () => device('arbuz.webp', 0, 0, 963))
    reveal(s, 2.3, () => {
      text('Среднее за январь — сентябрь 2026 года', 107, 933, 34, A, 515, 1210)
      text('Группы определены по заказам с подпиской в исходном месяце.', 107, 987, 31, A, 450, 1255)
    })
  }
}
scenes[2] = (t) => {
  if (t < 5.8) {
    fill('#071412')
    photo('d15.jpg', 670, 0, 1250, 1080, 1.2 - 0.18 * out(t, 0, 4), 0.48, 1)
    fill(grad(670, 0, 1184, 0, '#071412', '#071412bc', '#07141200'), 661, 0, 530, 1080)
    brand()
    cap('БАНКОВСКИЕ ПРОДУКТЫ    /    2026', 95, 239, G, 27)
    rise('80 000', t + 0.36, 83, 498, 245, P, 990)
    text('социальных карт', 94, 604, 86, P, 580, 1040)
    text('за первые два месяца', 97, 696, 65, P, 465, 853)
    reveal(t, 1.16, () => {
      text('Новые продукты', 98, 863, 36, G, 650)
      text('Student Card, Travel Card и карта', 97, 926, 43, P, 490, 878)
      text('для самозанятых', 97, 976, 43, P, 490, 855)
    })
  } else if (t < 11.36) {
    let s = t - 5.8
    fill(grad(0, 0, 1920, 990, '#122133', '#123c76', '#68ade4'))
    glow(390, 484, 760, '#58a3d3')
    move(441, 693, 1, -0.13 + 0.13 * out(s, 0, 1.53), () =>
      device('hotels.png', 0, (1 - out(s)) * 552, 1160),
    )
    cap('ПУТЕШЕСТВИЯ    /    ОТЕЛИ', 905, 200, '#c2eaff', 32)
    rise('3 млн', s + 0.3, 877, 527, 290, P, 889)
    text('вариантов', 904, 669, 99, P, 525)
    text('бронирования', 904, 775, 99, P, 525, 920)
    reveal(s, 0.73, () => text('внутри Freedom SuperApp', 905, 890, 55, P, 520, 940))
  } else {
    let s = t - 11.36
    fill(P)
    cap('LIFESTYLE    /    ЗАПУСКИ', 960, 120, D, 32, 1300, 'center')
    for (let j = 0; j < 14; j++) {
      let k = j % 7,
        h = j < 7 ? 0 : 1,
        e = out(s, 0.04 * j, 1.18)
      tile(
        services[j] + '.webp',
        237 + k * 241,
        302 + h * 234 + (1 - e) * (h ? 430 : -430),
        189,
        -0.28 * (1 - e),
      )
    }
    reveal(s, 0.75, () => {
      mid('14 новых сервисов', 834, 131, K, 750)
      mid('В 2025 году запустили 11. За два года — 25.', 955, 56, B, 490)
    })
  }
}
function pay(x, y, scale, hit, txt = 'Оплатить') {
  move(x, y, scale * (1 - 0.045 * hit), 0, () => {
    let w = 660,
      h = 162
    box(-w / 2, -h / 2 + 7, w, h, 81, '#049459')
    box(-w / 2, -h / 2, w, h, 81, grad(-196, -84, 120, 90, '#85ffc8', '#31e788'))
    mid(txt, 24, 71, K, 678, 570, 0)
  })
}
function pulse(x, y, t) {
  if (t >= 0 && t < 0.96)
    move(
      x,
      y,
      1,
      0,
      () => {
        dot(0, 0, 24, '#fff')
        dot(0, 0, 25 + 117 * out(t, 0, 0.96), null, '#fff', 5)
      },
      1 - q(t, 0, 0.88),
    )
}
const route = [
  ['Интеграция', 'Подключить сервис'],
  ['Техаудит', 'Проверить архитектуру'],
  ['Безопасность', 'Защитить данные'],
  ['Путь клиента', 'Упростить оформление'],
  ['Дизайн', 'Согласовать интерфейс'],
  ['Аналитика', 'Настроить события'],
  ['CVM', 'Связать с кампанией'],
  ['Тестирование', 'Проверить покупку'],
]
function routeLine(x, y, u, v, k, col, w = 4) {
  let p = new Path2D()
  p.moveTo(x, y)
  p.bezierCurveTo(x + (u - x) * 0.53, y, x + (u - x) * 0.47, v, u, v)
  c.save()
  c.lineWidth = w
  c.strokeStyle = col
  c.lineCap = 'round'
  c.setLineDash([2000 * k, 2400])
  c.stroke(p)
  c.restore()
}
scenes[3] = (t) => {
  fill('#061211')
  if (t < 4.45) {
    glow(960, 558, 870, '#0c583a')
    let a = out(t, 0, 1)
    mid('Для клиента', 244, 90, P, 550)
    pay(960, 526, 1.74 - 0.41 * a, M.sin(sat((t - 2.64) / 0.45) * pi))
    pulse(1230, 564, t - 2.63)
    reveal(t, 0.62, () => mid('это одно нажатие.', 852, 111, P, 690))
  } else if (t < 11.58) {
    let s = t - 4.45
    glow(960, 578, 622, '#0b4734')
    let z = out(s, 0, 0.88)
    mid('Что стоит за этим нажатием?', 143, 76, P, 630)
    for (let j = 0; j < 8; j++) {
      let side = j % 2 ? 1 : -1,
        y = 316 + M.floor(j / 2) * 182,
        x = 960 + side * 491,
        p = out(s, j * 0.145, 0.92)
      routeLine(960, 573, x, y, p, '#4bf7a393', 3)
      dot(x, y, p * 9, G)
      move(
        side * (1 - p) * 72,
        0,
        1,
        0,
        () => {
          text(route[j][0], x + side * 38, y - 6, 45, P, 650, 397, side > 0 ? 'left' : 'right')
          text(route[j][1], x + side * 38, y + 48, 34, A, 450, 392, side > 0 ? 'left' : 'right')
        },
        p,
      )
    }
    pay(960, 574, 1.33 - 0.53 * z, 0)
  } else {
    let s = t - 11.58
    fill(P)
    cap('ЗАПУСК НОВОГО ПАРТНЁРА', 100, 109, D)
    // Eight parallel inputs, one review desk.
    for (let j = 0; j < 8; j++) {
      let y = 233 + j * 99
      for (let k = 0; k < 2; k++) {
        let a = s * 0.38 + k * 0.52 + 0.115 * j,
          p = a - M.floor(a),
          u = 130 + 274 * p
        tile(services[(j + k * 3) % 14] + '.webp', u, y, 70)
      }
      routeLine(447, y, 812, 578, 1, '#8fa7a0', 2.5)
    }
    box(803, 369, 60, 419, 29, K)
    for (let j = 0; j < 6; j++) dot(833, 429 + j * 60, 10, j === M.floor(s * 3) % 6 ? G : '#516961')
    line(863, 578, 1016, 578, D, 4)
    dot(866 + ((s * 0.68) % 1) * 149, 578, 15, D)
    rise('3–4 месяца', s + 0.2, 1067, 408, 127, K, 748)
    text('в среднем на интеграцию', 1073, 495, 49, D, 570, 753)
    reveal(s, 0.86, () => {
      text('Партнёры ждут проверки', 1073, 666, 51, K, 530, 765)
      text('у одних и тех же экспертов', 1073, 738, 51, K, 530, 764)
      text('SuperApp и Банка.', 1073, 810, 51, K, 530, 761)
    })
  }
}
scenes[4] = (t) => {
  if (t < 5.3) {
    fill(P)
    let zoom = out(t, 0, 1.86)
    move(1429, 535, 1.02 + 1.85 * (1 - zoom), 0, () =>
      clip(-419, -425, 838, 811, 0, () => pic('d38.jpg', -419, -425, 838)),
    )
    brand(true)
    rise('Product', t + 0.18, 82, 464, 224, K, 887)
    rise('Layer', t + 0.08, 83, 685, 224, D, 956)
    reveal(t, 1, () => {
      text('Единый кабинет для запуска', 98, 844, 54, K, 535, 955)
      text('и развития сервисов', 98, 913, 54, K, 535, 896)
    })
  } else if (t < 11.69) {
    let s = t - 5.3
    fill(P)
    cap('PRODUCT LAYER', 99, 117, D)
    cap('ЧЕТЫРЕ НАПРАВЛЕНИЯ', 1821, 117, B, 26, 690, 'right')
    let d = out(s, 0, 0.84)
    move(471 + (1 - d) * 958, 523, 0.9, 0, () =>
      clip(-425, -430, 850, 823, 0, () => pic('d38.jpg', -425, -430, 850)),
    )
    ;[
      ['Интеграция', 'Проверки и управление запуском'],
      ['CVM и аналитика', 'Аудитории, кампании и отчёты'],
      ['Дизайн-система', 'Компоненты и шаблоны в коде'],
      ['Продуктовая экспертиза', 'Разборы и опыт других партнёров'],
    ].forEach(([h, b], j) => {
      let y = 274 + j * 176
      reveal(s, 0.27 + j * 0.22, () => {
        text(h, 964, y, 63, K, 660, 858)
        text(b, 965, y + 59, 39, B, 480, 884)
        line(964, y + 97, 1824, y + 97, '#a4bbb0')
      })
    })
    reveal(s, 1.36, () =>
      text('Общая основа — шина Boxo, единые стандарты и база знаний.', 96, 997, 46, D, 555, 1716),
    )
  } else {
    let s = t - 11.69
    fill(K)
    fill(L, 0, 0, 960, 1080)
    ;[
      ['Первый запуск', 'Эксперт помогает', 'пройти проверки'],
      ['Новая функция', 'Партнёр сам ведёт', 'релиз по чек-листу'],
    ].forEach(([a, b, e], j) => {
      let x = 74 + j * 960,
        col = j ? P : K
      cap(a.toUpperCase(), x, 155, col, 31)
      rise(b, s + 0.23 - 0.2 * j, x, 491, 85, col, 820)
      rise(e, s + 0.17 - 0.2 * j, x, 598, 85, col, 820)
      line(x, 823, x + 812, 823, j ? '#364441' : '#688e35')
      text(
        j ? 'Эксперт подключается по запросу' : 'Эксперт сопровождает до релиза',
        x,
        914,
        41,
        col,
        520,
        829,
      )
    })
  }
}
scenes[5] = (t) => {
  let s = t
  if (t < 7.4) {
    fill('#09110f')
    glow(1520, 524, 720, '#1a4733')
    brand()
    cap('ИНТЕГРАЦИЯ    /    ПЛАН', 1826, 103, G, 28, 670, 'right')
    rise('Пять систем', s + 0.25, 94, 285, 113, P, 890)
    let names = ['Amplitude', 'AppsFlyer', 'Freedom Profile', 'DWH', 'Kafka']
    for (let j = 0; j < 5; j++) {
      let y = 415 + j * 127,
        k = out(s, 0.2 * j + 0.3, 1.8)
      reveal(s, 0.1 * j, () => {
        dot(122, y - 18, 13, G)
        text(names[j], 167, y, 57, P, 550, 477)
      })
      routeLine(650, y - 24, 1360, 577, k, '#53bd8999', 3)
      let a = s * 0.37 + j * 0.18,
        f = a - M.floor(a)
      if (k > 0.5)
        dot(
          650 + (1360 - 650) * (1.59 * f - 1.77 * f * f + 1.18 * f ** 3),
          mix(y - 24, 577, ease(f)),
          9,
          G,
        )
    }
    reveal(s, 1.15, () => {
      box(1199, 427, 602, 300, 43, L)
      mid('Одна заявка', 569, 78, K, 710, 533, 1500)
      mid('на доступ', 653, 66, K, 510, 522, 1500)
    })
  } else {
    s = t - 7.4
    fill(P)
    brand(true)
    cap('ДОСТУП К АНАЛИТИКЕ', 1817, 101, D, 28, 730, 'right')
    text('Сколько ждать доступа?', 95, 307, 98, K, 690)
    ;[
      ['Сейчас', 'от 1 месяца'],
      ['Цель', '3–5 дней'],
    ].forEach(([h, n], j) => {
      let y = 555 + 271 * j
      reveal(s, 0.24 + j * 0.7, () => {
        text(h, 99, y, 55, B, 545, 296)
        text(n, 1783, y + 7, 141, j ? D : K, 710, 1262, 'right')
        line(95, y + 51, 1810, y + 51, j ? D : '#93a39e', 3)
      })
    })
    reveal(s, 1.34, () =>
      text('В кабинете видны статус заявки и ответственный за проверку.', 98, 990, 43, B, 470, 1708),
    )
  }
}

// Freedom Profile: slice through a set of relational views into the recorded editor.
scenes[8] = (t) => {
  if (t < 5.57) {
    fill('#04131c')
    glow(1520, 544, 900, '#145555')
    let turn = 0.11 * M.sin(t * 0.58),
      a = out(t, 0, 1.65)
    for (let i = 22; i >= 0; i--) {
      const f = (i - 11) / 11,
        s = t - 0.1 * i
      move(
        1475 + f * (265 + 72 * (1 - a)),
        544 + f * 91,
        0.8 - 0.105 * f,
        -0.29 + turn,
        () => {
          c.transform(0.73, -0.27, 0, 1, 0, 0)
          box(
            -286,
            -339,
            572,
            678,
            35,
            i ? grad(-210, -310, 224, 393, '#34b796a1', '#065d67ce', '#021e2cdd') : '#e6fff1e9',
            '#89ffdbb2',
            2.6,
          )
          if (i === 0) {
            dot(-184, -239, 38, D)
            text('Freedom Profile', -116, -221, 48, K, 675, 348)
            for (let j = 0; j < 8; j++) {
              let w = 100 + 262 * (0.5 + 0.5 * M.sin(17 * j))
              line(-228, -104 + j * 50, -228 + w, -104 + j * 50, '#3b896f', 21)
              dot(201, -104 + j * 50, 11, D)
            }
          }
        },
        out(t + 0.65, (22 - i) * 0.027, 0.65),
      )
    }
    brand()
    cap('CVM    /    АНАЛИТИКА', 92, 239, G, 30)
    rise('23 витрины', t + 0.34, 82, 449, 145, P, 827)
    rise('данных', t + 0.18, 88, 608, 145, P, 807)
    reveal(t, 0.65, () => {
      text('Freedom Profile объединяет', 96, 768, 56, P, 485, 974)
      text('данные Банка, партнёров', 96, 838, 56, P, 485, 936)
      text('и события в SuperApp.', 96, 908, 56, P, 485, 932)
    })
    cap('НА 23 НОЯБРЯ 2026', 96, 1010, A, 24)
  } else if (t < 11.33) {
    let s = t - 5.57,
      f = M.min(68, 1 + M.floor(s * 12)),
      p = out(s, 0, 1.4)
    fill('#e8ede7')
    cap('FREEDOM PROFILE', 92, 98, D, 31)
    text('Команда сама собирает аудиторию', 89, 228, 86, K, 666, 1745)
    let path = 'v' + ('0' + f).slice(-2) + '.webp'
    c.save()
    c.shadowBlur = 40
    c.shadowOffsetY = 11
    c.shadowColor = '#0a3c271c'
    box(87, 277, 1746, 635, 40, '#fff')
    c.restore()
    clip(87, 277, 1746, 635, 40, () => {
      let zoom = 1.09 + (1 - p) * 0.42
      pic(path, 73 - (zoom - 1) * 721, 273 - (zoom - 1) * 132, 1775 * zoom)
    })
    text('Объединяем условия отбора и передаём сегмент в кампанию.', 93, 1005, 44, B, 490)
  } else {
    let s = t - 11.33
    fill('#071d1c')
    mid('Подготовка массовой кампании', 214, 83, P, 585)
    mid('От выбора аудитории до запуска', 300, 49, A, 450)
    let e = out(s, 0.45, 1.61)
    line(235, 629, 1680, 629, '#38655a', 3)
    for (let j = 0; j < 25; j++) {
      let p = j / 24,
        x = 235 + p * 1445
      let u = 1 - 0.65 * q(s, 1, 1.6)
      dot(x, 629, 8 + (1 - e) * M.sin(p * pi) * 16, p < e ? G : '#38655a')
    }
    reveal(s, 0.04, () => {
      text('11–15 дней', 145, 547, 130, P, 679, 714)
      text('Раньше', 157, 751, 55, A, 490)
    })
    reveal(s, 0.87, () => {
      text('2–3 дня', 1740, 547, 162, G, 740, 730, 'right')
      text('С Freedom Profile', 1740, 751, 55, G, 505, 782, 'right')
    })
    reveal(s, 2, () => mid('Команда видит результат в том же кабинете.', 960, 48, P, 491, 1680))
  }
}
function metricBar(y, a, b, m, l, r, s, txt) {
  let x = 889,
    w = 773
  text(txt, x, y, 48, P, 600, 915)
  for (let j = 0; j < 2; j++) {
    let p = (j ? b : a) / m,
      xx = x + w * p,
      yy = y + 61 + j * 91,
      cl = j ? G : '#8baca3',
      value = j ? r : l
    let k = out(s, 0.32 * j, 1.38)
    box(x, yy, w * p * k, 42, 20, cl)
    reveal(s, 0.46 + j * 0.34, () => text(value, xx + 35, yy + 44, 60, j ? G : P, 658, 180), 16)
  }
}
scenes[9] = (t) => {
  fill('#04120d')
  glow(420, 571, 799, '#005139')
  if (t < 5.44) {
    let p = out(t, 0, 1.44)
    move(434, 621 + (1 - p) * 201, 1, 0.05 * M.cos(t * 0.63) - 0.08, () =>
      device('arbuz.webp', 0, 0, 1079),
    )
    move(493, 542 + 14 * M.cos(0.8 * t), 1.17 - 0.17 * p, 0.033, () => {
      c.save()
      c.shadowBlur = 54
      c.shadowColor = '#0008'
      c.shadowOffsetY = 13
      box(-398, -222, 796, 444, 76, '#353d32')
      c.restore()
      clip(-398, -222, 796, 444, 76, () => photo('first.jpg', -398, -222, 796, 444))
    })
    cap('ТЕСТ ARBUZ    /    ИЮЛЬ 2026', 970, 188, G, 28)
    rise('Одно', t + 0.3, 953, 395, 142, P, 820)
    rise('предложение.', t + 0.12, 955, 532, 129, P, 870)
    rise('Две аудитории.', t - 0.21, 955, 673, 129, G, 864)
    reveal(t, 1.14, () => {
      text('3 кампании', 965, 835, 55, P, 615)
      text('55 290 отправок', 965, 904, 55, P, 615)
    })
  } else {
    let s = t - 5.44
    brand()
    cap('ARBUZ    /    ИЮЛЬ 2026', 1824, 101, G, 28, 890, 'right')
    let r = out(s, 0.14, 1.4)
    glow(383, 583, 521, '#154630')
    ring(416, 523, 273, 0, pi * 2, '#23473b', 30)
    ring(416, 523, 273, -pi / 2, -pi / 2 + 2 * pi * r, G, 30)
    ring(416, 523, 225, -pi / 2, -pi / 2 + ((2 * pi * 0.7) / 2.5) * r, '#92aaa2', 21)
    reveal(s, 0.68, () => {
      mid('×3,6', 561, 143, P, 730, 393, 416)
      mid('CTR', 637, 54, G, 640, 316, 416)
    })
    metricBar(260, 0.7, 2.5, 2.5, '0,7%', '2,5%', s, 'Доля кликов по уведомлению')
    metricBar(617, 5.9, 13.8, 13.8, '5,9%', '13,8%', s - 1.5, 'Покупка после клика')
    dot(120, 941, 14, '#92aaa2')
    text('Обычная выборка', 156, 957, 41, P, 460, 574)
    dot(691, 941, 14, G)
    text('Сегмент Freedom Profile', 727, 957, 41, G, 485, 690)
    text('55 290 отправок', 1825, 958, 39, A, 475, 434, 'right')
  }
}
function pointer(x, y, s) {
  pulse(x, y, s)
  move(x, y, 1, 0, () => {
    let p = new Path2D('M0 0 L20 72 L31 51 L52 74 L64 64 L44 41 L69 35 Z')
    c.fillStyle = P
    c.strokeStyle = K
    c.lineWidth = 4
    c.fill(p)
    c.stroke(p)
  })
}
function demoLabel(light = false) {
  cap('ДЕМО    /    УСЛОВНЫЕ ДАННЫЕ    /    БЕЗ ОТПРАВКИ', 1826, 103, light ? B : G, 25, 1050, 'right')
}
scenes[10] = (t) => {
  if (t < 10.6) {
    fill('#071212')
    glow(588, 575, 801, '#07352e')
    brand()
    demoLabel()
    let cut = q(t, 2.83, 1.3),
      on = out(t, 3.2, 0.8)
    text('Участники Совета директоров', 89, 262, 79, P, 660, 1721)
    for (let j = 0; j < 70; j++) {
      let a = (j * 23) % 70,
        sel = a >= 24,
        k = sel ? a - 24 : a,
        x = mix(147 + (j % 10) * 91, sel ? 519 + (k % 8) * 73 : 137 + (k % 4) * 72, cut),
        y = mix(399 + M.floor(j / 10) * 80, 414 + M.floor(k / (sel ? 8 : 4)) * 75, cut)
      let p = out(t, 0.04 * (j % 10) + 0.02 * M.floor(j / 10), 0.82),
        focus = sel ? G : '#a0aca6'
      if (p > 0)
        move(
          x,
          y,
          p,
          0,
          () => {
            let col = t < 3 ? '#c7dcd0' : focus
            dot(0, 0, 30, col)
            dot(0, -7, 8, '#11352a')
            box(-14, 4, 28, 12, [11, 11, 4, 4], '#11352a')
          },
          sel ? 1 : 1 - 0.47 * on,
        )
    }
    reveal(t, 3.37, () => {
      text('24 покупали', 98, 917, 38, A, 580, 311)
      text('46 ещё не покупали', 488, 917, 38, G, 625, 550)
    })
    let u = out(t, 3.2, 1.32)
    if (t < 3.22) {
      text('70', 1226, 641, 207, G, 771, 438)
      text('человек в выборке', 1226, 741, 53, P, 505, 568)
    } else {
      reveal(t, 3.17, () => {
        text('46', 1186, 562, 161, G, 725, 533)
        text('без покупок в Arbuz', 1194, 646, 55, P, 538, 633)
      })
      reveal(t, 4.5, () => {
        let is = t >= 8.18
        box(1190, 753, 606, 111, 57, is ? '#386154' : G)
        mid(is ? 'Демо запущено' : 'Запустить демо', 825, 47, is ? P : K, 640, 565, 1493)
      })
      if (t > 6.17 && t < 9.39) {
        let a = q(t, 6.19, 1.9)
        pointer(mix(1768, 1636, a), mix(1044, 824, a), t - 8.18)
      }
    }
  } else if (t < 17.87) {
    let s = t - 10.6
    fill(grad(0, 0, 1700, 1080, '#281e48', '#755abc', '#9bc2ff'))
    glow(493, 550, 796, '#ba94f4')
    box(980, 46, 885, 88, 44, '#241a48')
    demoLabel()
    let u = out(s, 0, 1.1)
    move(490, 733 + 453 * (1 - u), 1, -0.1 * (1 - u), () => device('arbuz.webp', 0, 0, 1212))
    let v = out(s, 0.75, 1)
    move(
      522,
      436 - 405 * (1 - v),
      0.9 + 0.1 * v,
      0,
      () => {
        c.save()
        c.shadowColor = '#16113561'
        c.shadowBlur = 44
        c.shadowOffsetY = 15
        box(-410, -124, 820, 248, 57, '#fffffff7')
        c.restore()
        pic('icon.png', -367, -65, 125)
        text('Arbuz', -203, -53, 39, K, 714)
        text('сейчас', 365, -53, 28, '#465653', 465, 172, 'right')
        text('Скидка 4 000 ₸ на первый заказ', -202, 16, 36, K, 500, 568)
        text('от 10 000 ₸ по коду START1', -202, 69, 36, K, 500, 568)
      },
      v,
    )
    text('Предложение', 1010, 380, 89, P, 660, 842)
    text('на первый заказ', 1010, 487, 89, P, 660, 844)
    reveal(s, 1.7, () => {
      clip(1011, 564, 631, 351, 64, () => photo('first.jpg', 1011, 564, 631, 351))
    })
    pulse(705, 428, s - 5.85)
  } else {
    let s = t - 17.87
    fill('#031510')
    brand()
    demoLabel()
    mid('Первые результаты', 293, 102, P, 682)
    ;[
      ['46', 'получателей'],
      ['12', 'переходов'],
      ['3', 'первых заказа'],
    ].forEach(([n, l], j) => {
      let x = 387 + 573 * j
      reveal(s, j * 0.52, () => {
        mid(n, 661, 257, j === 2 ? G : P, 745, 508, x)
        mid(l, 782, 56, j === 2 ? G : A, 493, 531, x)
      })
      if (j < 2) reveal(s, 0.34 + j * 0.52, () => mid('→', 614, 86, G, 500, 216, x + 287))
    })
    reveal(s, 2.16, () => mid('Как это работает на всей аудитории Arbuz?', 977, 53, P, 465))
  }
}

function outlineGrid(x, y, w, h, col, s = 45) {
  for (let j = x; j <= x + w; j += s) line(j, y, j, y + h, col, 1)
  for (let j = y; j <= y + h; j += s) line(x, j, x + w, j, col, 1)
}
scenes[12] = (t) => {
  if (t < 6.66) {
    fill('#071215')
    outlineGrid(0, 0, W, H, '#41666148')
    let s = q(t, 0.68, 2),
      h = 1100 - 186 * s,
      delta = 87 * s
    // Isolate UI slices without changing their underlying aspect ratio.
    let bands = [0, 0.128, 0.405, 0.574, 0.786, 1]
    for (let j = 0; j < 5; j++) {
      let x = 470 + (j - 2) * delta * 0.61,
        y = 563 + h * (bands[j] - 0.5) + delta * (j - 2) * 0.46,
        w = (h * 352) / 768,
        b = h * (bands[j + 1] - bands[j])
      box(x - w / 2 - 6, y - 6, w + 12, b + 12, 18, K, '#6bcfb5', 1.6)
      clip(x - w / 2, y, w, b, 13, () => pic('ticket.webp', x - w / 2, y - bands[j] * h, w))
      if (s > 0.01)
        move(
          x + w / 2,
          y,
          1,
          0,
          () => {
            for (let k of [0, b]) box(-6, k - 6, 13, 13, 1, P, D, 2)
          },
          s,
        )
    }
    cap('UX/UI     /     ПРОВЕРКА ИНТЕРФЕЙСА', 950, 205, G)
    rise('8 шагов', t + 0.21, 935, 443, 177, P, 872)
    text('от макета до запуска', 943, 548, 65, P, 530, 889)
    reveal(t, 0.64, () => {
      text('Шесть из них выполняют вручную.', 945, 709, 47, G, 589, 883)
      text('Команды снова согласуют путь', 945, 812, 47, P, 475, 897)
      text('клиента, вёрстку и правки.', 945, 875, 47, P, 475, 891)
    })
  } else {
    let s = t - 6.66
    fill(P)
    outlineGrid(0, 0, 1920, 1080, '#95b29d3a', 62)
    cap('ДИЗАЙН-СИСТЕМА В КОДЕ    /    ЦЕЛЬ', 100, 111, D, 30)
    rise('4 шага', s + 0.24, 90, 323, 181, K, 799)
    let items = ['Задача', 'Компоненты', 'Готовый код', 'Запуск']
    for (let j = 0; j < 4; j++) {
      let x = 102 + 436 * j,
        u = out(s, 0.22 * j, 1)
      if (j < 3) line(x + 25, 461, x + 25 + 439 * u, 461, '#62987f', 3)
      dot(x + 25, 461, 23 * u, D)
      reveal(s, 0.18 * j, () => text(items[j], x, 561, 53, B, 564, 409))
    }
    reveal(s, 1.03, () => {
      fill('#062520', 0, 653, W, 427)
      text('До 70%', 91, 849, 142, G, 725, 640)
      text('меньше труда на фронтенд', 96, 931, 46, P, 480, 798)
      text('Около двух дней', 926, 828, 86, P, 666, 908)
      text('на типовой экран вместо нескольких недель', 932, 909, 42, A, 480, 908)
    })
    cap('UI KIT ГОТОВ   /   ПЕРЕНОС В REACT ИДЁТ', 1820, 306, B, 25, 922, 'right')
  }
}
function chip(x, y, z, angle, label = 'Boxo') {
  move(x, y, z, angle, () => {
    for (let j = 0; j < 18; j++) {
      let u = -198 + j * 23.2
      for (let sign of [-1, 1]) {
        line(u, sign * 238, u, sign * 275, '#9bffda', 9)
        line(sign * 238, u, sign * 275, u, '#9bffda', 9)
      }
    }
    box(
      -244,
      -244,
      488,
      488,
      51,
      grad(-230, -236, 237, 236, '#d4f8e4', '#39524f', '#cdffec', '#253c37', '#769e91'),
      '#bdfff5',
      2,
    )
    box(-227, -227, 454, 454, 43, '#052626')
    box(
      -216,
      -216,
      432,
      432,
      39,
      grad(-216, -218, 196, 223, '#458476', '#122824', '#091716', '#195445'),
      '#8fceb6',
      3,
    )
    for (let j = 0; j < 22; j++) line(-167 + j * 15.6, -167, -167 + j * 15.6, -131, '#5c998942', 5)
    mid(label, 28, 112, P, 704, 377, 0)
    mid('SDK', 113, 41, G, 550, 309, 0, 0.17)
    dot(-173, 176, 9, G)
  })
}
scenes[14] = (t) => {
  if (t < 6.18) {
    fill('#011011')
    const k = out(t, 0.1, 1.9),
      z = q(t, 5.49, 0.69)
    move(960, 535, 1 + (1 - k) * 1.26 + 0.76 * z, -0.2 * (1 - k), () => {
      for (let j = 0; j < 42; j++) {
        let a = (2 * pi * j) / 42,
          r = 287 + 53 * (j % 4),
          co = M.cos(a),
          si = M.sin(a),
          x = r * co,
          y = r * si,
          xx = co * 1390,
          yy = si * 1390
        line(x, y, xx, yy, '#155045', 2)
        let p = (t * 0.47 + j * 0.387) % 1
        let l = 1 - p ** 2
        line(mix(x, xx, l), mix(y, yy, l), mix(x, xx, l - 0.065), mix(y, yy, l - 0.065), '#44dfb9', 3)
        dot(x, y, 4, '#55e0b4')
      }
      glow(0, 0, 550, '#1b8b728b')
      chip(0, 0, 0.96, 0)
    })
    fill(grad(0, 0, 0, 284, '#011011', '#011011c9', '#01101100'), 0, 0, 1920, 284)
    fill(grad(0, 766, 0, 1060, '#01101100', '#011011fd', '#011011'), 0, 766, 1920, 314)
    mid('Единая интеграционная шина', 148, 86, P, 671, 1790)
    reveal(t, 0.69, () =>
      mid('Партнёр подключает готовые функции через один SDK.', 964, 53, P, 526, 1706),
    )
  } else if (t < 12.98) {
    let s = t - 6.18
    fill('#041713')
    brand()
    cap('BOXO     /     МИНИ-ПРИЛОЖЕНИЯ', 1825, 106, G, 28, 1050, 'right')
    for (let j = 0; j < 5; j++) {
      let y = 259 + 126 * j,
        pc = out(s, 0.18 * j, 1.12)
      routeLine(457, 527, 1019, y, pc, '#48c288', 4)
      let u = (s * 0.47 + 0.74 * j) % 1
      dot(457 + 562 * (1.59 * u - 1.77 * u * u + 1.18 * u ** 3), mix(527, y, ease(u)), 11, G)
      reveal(s, 0.15 * j, () => {
        dot(1037, y, 14, G)
        text(
          ['Вход в сервис', 'Платежи и возвраты', 'Обмен событиями', 'Аналитика', 'Push-уведомления'][j],
          1092,
          y + 20,
          62,
          P,
          582,
          740,
        )
      })
    }
    chip(406, 527, 0.89, 0.018 * M.sin(s))
    reveal(s, 1.43, () => {
      line(96, 881, 1807, 881, '#396c5c')
      mid('Партнёр обновляет мини-приложение без новой версии SuperApp.', 976, 48, G, 510, 1774)
    })
  } else {
    let s = t - 12.98
    fill(P)
    brand(true)
    cap('ПЕРВОЕ ТЕХНИЧЕСКОЕ ПОДКЛЮЧЕНИЕ', 1820, 102, D, 28, 1098, 'right')
    text('Сейчас', 102, 336, 53, B, 480)
    rise('2–3 месяца', s + 0.34, 90, 554, 146, K, 760)
    text('→', 963, 532, 120, D, 500, 174, 'center')
    reveal(s, 0.49, () => {
      text('Цель', 1139, 336, 53, D, 520)
      text('≈ 1 месяц', 1130, 556, 146, D, 694, 723)
    })
    reveal(s, 1, () => {
      line(99, 711, 1818, 711, '#98afa6', 3)
      text('9 сервисов', 89, 922, 116, K, 682, 748)
      text('в процессе подключения к Boxo', 891, 882, 49, B, 535, 944)
      text('на 3 декабря 2026 года', 891, 946, 44, B, 465, 940)
    })
  }
}
scenes[15] = (t) => {
  if (t < 7.22) {
    fill('#091938')
    fill('#33171b', 960, 0, 960, 1080)
    glow(514, 938, 741, '#164986')
    glow(1455, 903, 759, '#922e13')
    ;[
      ['Aviata', '30 минут', 'после прерванного поиска', 'flight.webp', C],
      ['Ticketon', '10 минут', 'после прерванного бронирования', 'ticket.webp', '#ffd095'],
    ].forEach(([n, v, k, img, h], i) => {
      let x = i ? 1437 : 482,
        a = out(t, 0.12 + i * 0.29, 1.22)
      cap(n.toUpperCase(), x, 106, h, 36, 742, 'center')
      mid(v, 310, 123, P, 689, 825, x)
      mid(k, 397, 44, P, 461, 866, x)
      move(x, 1047 + 628 * (1 - a), 1, (i ? 0.09 : -0.09) * (1 - 0.39 * a), () =>
        device(img, 0, 0, 1093),
      )
    })
    reveal(t, 1.36, () => {
      box(469, 843, 982, 137, 70, P)
      mid('Когда напомнить о покупке?', 931, 58, K, 624, 902)
    })
  } else if (t < 14.2) {
    let s = t - 7.22
    fill('#261718')
    glow(426, 564, 831, '#935138')
    device('view.webp', 392, 591, (1 - out(s, 0, 2.3)) * 181 + 1076, 0.072)
    cap('ТЕСТ TICKETON     /     24 ИЮНЯ — 6 ИЮЛЯ 2026', 845, 143, '#ffd5a2', 28, 1001)
    rise('+1,47 п. п.', s + 0.2, 828, 395, 169, P, 1007)
    text('к конверсии в покупку', 844, 499, 67, P, 521, 942)
    ;[
      ['Контроль', '21,75%', 0.2175],
      ['С напоминанием', '23,22%', 0.2322],
    ].forEach(([h, n, v], i) => {
      let y = 689 + i * 177
      reveal(s, 0.3 + i * 0.33, () => {
        text(h, 843, y, 46, P, 538, 626)
        text(n, 1798, y, 61, P, 655, 331, 'right')
        bar(845, y + 49, 949, 35, (v / 0.3) * out(s, i * 0.27, 1.55), i ? '#ffca95' : '#aa928b')
      })
    })
  } else {
    let s = t - 14.2
    fill(P)
    cap('ПРОДУКТОВАЯ ЭКСПЕРТИЗА', 94, 107, D)
    rise('Product Fest', s + 0.23, 82, 376, 219, K, 1725)
    reveal(s, 0.46, () =>
      text('Как перенести удачный сценарий в другой сервис?', 99, 516, 67, D, 514, 1715),
    )
    ;[
      ['Разобрать тест', 'Сравнить группы'],
      ['Адаптировать', 'Выбрать момент'],
      ['Проверить эффект', 'Сохранить выводы'],
    ].forEach(([h, a], i) => {
      let x = 101 + i * 583,
        k = out(s, 0.24 * i + 0.71, 1.2)
      line(x, 701, x + 560 * k, 701, D, 4)
      dot(x, 701, k * 15, D)
      reveal(s, 0.23 * i + 0.72, () => {
        text(h, x, 825, 54, K, 662, 557)
        text(a, x, 909, 46, B, 470, 559)
      })
    })
  }
}

function intelligence(t, x, y, r) {
  move(x, y, r / 300, 0, () => {
    glow(0, 0, 505, '#0b5260')
    let col = grad(-240, -205, 240, 194, '#bbf0ff', '#2ab9ed', '#27eac8', '#96f5b8')
    for (let j = 0; j < 65; j++) {
      const h = j / 64,
        a = 0.03 * j + 0.29 * t,
        b = 0.13 * j - 0.72 * t
      move(0, 0, 1, a, () => {
        c.beginPath()
        for (let k = 0; k <= 110; k++) {
          let u = (2 * pi * k) / 110,
            v = 232 + 27 * M.cos(3 * u + b) + 28 * M.sin(2 * u - t / 2 + a)
          let x = v * M.cos(u),
            y = v * M.sin(u) * (0.66 + 0.21 * M.sin(a + b))
          k === 0 ? c.moveTo(x, y) : c.lineTo(x, y)
        }
        c.lineWidth = 1.94
        c.strokeStyle = col
        c.globalAlpha = 0.56 + 0.32 * M.cos(h * pi)
        c.stroke()
      })
    }
    glow(-38, -36, 230, '#4ffffff0', 0.32)
  })
}
scenes[16] = (t) => {
  if (t < 5.82) {
    fill('#06100f')
    let a = out(t, 0, 1.38),
      p = q(t, 3.86, 1.96)
    photo('d01.jpg', 815, 0, 1105, 1080, 1.18 - 0.15 * a + 0.07 * p, 0.38, 0.1)
    fill(grad(815, 0, 1194, 0, '#06100f', '#06100f88', '#06100f00'), 814, 0, 391, 1080)
    brand()
    cap('ПЛАН ЗАПУСКА', 96, 285, G)
    rise('Январь', t + 0.28, 81, 508, 202, P, 884)
    rise('2027', t + 0.17, 80, 730, 240, G, 810)
    reveal(t, 0.87, () => {
      text('Первая версия кабинета', 96, 881, 60, P, 525, 880)
      text('Product Layer', 96, 958, 61, P, 602, 843)
    })
  } else if (t < 13.25) {
    let s = t - 5.82
    fill(P)
    let list = [
      ['Запуск', 'Автоматизировать типовые проверки'],
      ['Аналитика', 'Дать партнёрам конструктор отчётов'],
      ['Дизайн', 'Связать макеты с кодом через Code Connect'],
      ['Boxo', 'Расширить набор функций в SDK'],
      ['Product Fest', 'Собрать библиотеку проверенных практик'],
    ]
    cap('PRODUCT LAYER     /     ПЛАН НА 2027 ГОД', 95, 102, D)
    for (let j = 0; j < 5; j++) {
      let a = out(s, 0.15 * j, 0.9),
        y = 272 + j * 163,
        d = M.floor(M.max(0, s - 0.83) / 1.26)
      let u = 1 - sat(M.abs(1.26 * j + 0.8 - s) / 1.26),
        z = j === 4 ? M.max(u, q(s, 5.8, 0.85)) : u
      line(96, y + 69, 96 + 1726 * a, y + 69, '#aec0b9', 2)
      move(
        110 * (1 - a),
        0,
        1,
        0,
        () => {
          dot(118, y - 19, 10 + 10 * z, D)
          text(list[j][0], 171, y, 62, z > 0.5 ? D : K, 660, 446)
          text(list[j][1], 661, y, 48, B, 522, 1150)
        },
        a,
      )
    }
  } else {
    let s = t - 13.25
    fill(grad(0, 0, 1876, 1060, '#041d28', '#07131b', '#020612'))
    brand()
    intelligence(s, 471, 560, 459 - 42 * out(s, 0, 2))
    cap('CVM    /    ПЛАН НА 2027 ГОД', 975, 199, G)
    rise('ИИ готовит', s + 0.2, 958, 410, 127, P, 875)
    rise('кампанию', s + 0.13, 957, 553, 129, P, 862)
    reveal(s, 0.83, () => {
      text('Сотрудник проверяет условия', 970, 701, 51, P, 503, 876)
      text('и подтверждает запуск.', 970, 771, 51, P, 503, 838)
    })
    reveal(s, 2.08, () => {
      line(975, 858, 1822, 858, '#477779')
      text('Данные остаются в Банке.', 971, 941, 49, G, 549, 850)
    })
  }
}
scenes[17] = (t) => {
  if (t < 8.5) {
    let s = t
    fill('#031410')
    glow(960, 531, 840, '#10523a')
    cap('ПОЛНЫЙ ПУТЬ ПАРТНЁРА ДО ЗАПУСКА', 960, 155, G, 34, 1725, 'center')
    let z = q(s, 1.4, 1.32)
    if (z < 1)
      move(
        0,
        -220 * z,
        1,
        0,
        () => {
          mid('3–4 месяца', 582, 244, P, 717, 1725)
          mid('сейчас', 723, 69, P, 495)
        },
        1 - z,
      )
    if (z > 0)
      move(
        0,
        (1 - z) * 236,
        1,
        0,
        () => {
          mid('Около месяца', 592, 212, G, 740, 1723)
          mid('цель Product Layer', 747, 70, P, 512)
        },
        z,
      )
    reveal(s, 3.38, () =>
      mid('Партнёр сам проходит типовые шаги. Эксперты решают сложные вопросы.', 953, 42, P, 504, 1771),
    )
  } else {
    let s = t - 8.5
    globe(s, 1.02, 83)
    fill(grad(0, 265, 0, 875, '#05161100', '#0319124d', '#03191282', '#05161100'))
    brand()
    cap('FREEDOM SUPERAPP    /    2027', 1823, 100, G, 27, 807, 'right')
    rise('Больше запусков', s + 0.42, 960, 373, 144, P, 1745, 716, 'center')
    rise('при единых стандартах', s + 0.26, 960, 527, 142, P, 1754, 695, 'center')
    reveal(s, 0.94, () =>
      mid('Цель — расти без пропорционального увеличения штата.', 661, 53, P, 497, 1734),
    )
  }
}
