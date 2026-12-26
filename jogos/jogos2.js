/* Jogos do Juju 2 — os jogos */
'use strict';
var JOGOS = {};
var ART = { macaco: 'o', elefante: 'o', girafa: 'a', tartaruga: 'a', pinguim: 'o', caranguejo: 'o', juju: 'o' };
function andar(n, x, y, k, fase, flip) { sombra(x, y, 105 * k); if (n === 'juju') return juju('juju', x, y, BI[n].s * k, fase * 8, flip ? { flip: 1 } : 0, 'anda', { id: 'anda' }); sp(n, x, y, BI[n].s * k, fase * 8, flip ? { flip: 1 } : 0); }

/* ============ 1. PASSEIO DE BARQUINHO ============ */
(function () {
  var g, AM = ['macaco', 'elefante', 'girafa', 'tartaruga', 'pinguim'], FR = ['banana', 'maca', 'laranja', 'morango'];
  window._barco = function () { return g; };
  JOGOS.barco = {
    sp: ['casco', 'juju-pula', 'estrela', 'tronco', 'nuvem', 'arvore', 'moita', 'junco', 'cais'].concat(AM, FR), fala: 'i_barco',
    ini: function (nv) {
      var v = 235 + min(nv, 9) * 22, D = v * 30; g = { v: v, D: D, d: 0, it: [], k: W < 900 ? .5 : .56, am: AM[(nv - 1) % 5], fase: 0, tr: 0, bat: 0, vel: 1 }; g.k = max(.5, min(.62, W / 2000)); this.muda(); g.y = g.ty = (g.y0 + g.y1) / 2;
      var x = W * .9, tot = 0, uu = .5, ts = 0; while (x < D - 260) {
        /* troncos desde a fase 1, metade deles no caminho por onde o barco vem; nunca mais de dois seguidos */
        if (tot && ts < 2 && Math.random() < min(.62, .36 + nv * .04)) { g.it.push({ n: 'tronco', x: x, u: Math.random() < .55 ? uu : rnd(.1, .95) }); ts++; uu = uu > .5 ? rnd(.1, .4) : rnd(.6, .92); x += 330; }
        else { var n = 3 + Math.floor(rnd(0, 3)), u = rnd(.15, .85), a = rnd(-.25, .25), fr = Math.random() < .3 ? pick(FR) : 'estrela'; for (var i = 0; i < n; i++) { uu = cl(u + a * sin(i * .9), .04, .97); g.it.push({ n: fr, x: x + i * 105, u: uu }); tot++; } ts = 0; x += n * 105 + rnd(150, 260); }
      } g.tot = tot;
    },
    muda: function () { if (!g) return; g.y0 = H * (W < H ? .47 : .5); g.y1 = H - 62; g.bx = W * (W < H ? .32 : .27); },
    dn: function (x, y) { if (!g.fase) g.ty = y; }, mv: function (x, y, d) { if (d && !g.fase) g.ty = y; },
    tecla: function (k) { if (k === 'ArrowUp') g.ty -= 90; if (k === 'ArrowDown') g.ty += 90; g.ty = cl(g.ty, g.y0, g.y1); },
    up: function (dt) {
      g.bat = max(0, g.bat - dt); var alvo = g.fase ? 0 : (g.bat > 0 ? .35 : 1); if (g.fase === 0 && g.D - g.d < 380) { g.ty = g.y0 + 6; alvo = cl((g.D - g.d) / 380, .28, 1); }
      g.vel += (alvo - g.vel) * min(1, dt * 5); g.d += g.v * g.vel * dt; var oy = g.y; g.y += (cl(g.ty, g.y0, g.y1) - g.y) * min(1, dt * 4.2); g.vy = (g.y - oy) / max(dt, .001);
      if (!g.fase) barra(g.d / g.D);
      g.it.forEach(function (i) {
        if (i.ok) return; var x = i.x - g.d, y = g.y0 + (g.y1 - g.y0) * i.u; if (abs(x - g.bx) < 185 * g.k / .5 * .9 && abs(y - g.y) < 50) {
          i.ok = 1; if (i.n === 'tronco') { g.bat = 1; som.bate(); som.splash(); solta(x, y, 16, ['#fff', '#bfe9ff', '#7ccdf2'], { r: 14 }); perde('cuidado'); } else { som.pega(); estrela(); solta(x, y - 20, 9, i.n === 'estrela' ? ['#ffd23f', '#fff'] : CF, { v: 300 }); }
        }
      });
      if (!g.fase && g.d >= g.D) { g.fase = 1; g.tr = T; falar('veio_' + g.am); }
      if (g.fase === 1 && T - g.tr > .95) { g.fase = 2; som.splash(); festa(g.bx + 40, g.y - 160, 24); solta(g.bx, g.y, 18, ['#fff', '#bfe9ff'], { r: 13 }); daqui(1.7, function () { ganhou('barco_fim'); }); }
    },
    dr: function () {
      var d = g.d, y0 = g.y0; ceu('#8fd6ff', '#e9f8ff', y0); cx.fillStyle = '#fff3b8'; cx.beginPath(); cx.arc(W * .82, TOPO + 90, 58, 0, TAU); cx.fill(); cx.fillStyle = '#ffe066'; cx.beginPath(); cx.arc(W * .82, TOPO + 90, 44, 0, TAU); cx.fill();
      repete('nuvem', TOPO + 130, .62, d * .08 + T * 8, 460); morro(y0 - 40, 110, '#bfe6a0', d * .15, .006); morro(y0 - 26, 60, '#a5dc84', d * .3, .009); repete('arvore', y0 - 34, .62, d * .42, 330);
      cx.fillStyle = '#86d066'; cx.fillRect(0, y0 - 64, W, 60); repete('moita', y0 - 22, .3, d * .7, 420);
      cx.fillStyle = '#e7cf98'; cx.fillRect(0, y0 - 30, W, 14); cx.fillStyle = dg(y0 - 18, H, '#6fd0f2', '#2f9fd6'); cx.fillRect(0, y0 - 18, W, H);
      cx.lineCap = 'round'; for (var r = 0; r < 7; r++) { var y = y0 + 10 + (H - y0) * (r + .3) / 7, k = .9 + r * .07; cx.strokeStyle = 'rgba(255,255,255,' + (.16 + r * .04) + ')'; cx.lineWidth = 4 + r * .7; for (var i = -1; i < W / 230 + 1; i++) { var x = ((i * 230 + r * 97 - d * k) % (W + 460) + W + 460) % (W + 460) - 230; cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(x + 22, y - 9 + 3 * sin(T * 2 + i), x + 46, y); cx.quadraticCurveTo(x + 68, y + 9, x + 92, y); cx.stroke(); } }
      var L = g.it.map(function (i) { return { y: g.y0 + (g.y1 - g.y0) * i.u, i: i }; }).filter(function (o) { var x = o.i.x - d; return x > -200 && x < W + 200 && (!o.i.ok || o.i.n === 'tronco'); }); L.push({ y: g.y + 4, b: 1 }); L.sort(function (a, b) { return a.y - b.y; });
      var ax = g.D + g.bx + 250 - d; if (ax < W + 500) { sp('cais', ax - 40, y0 - 26, .7); if (g.fase < 1) { andar(g.am, ax + 40, y0 - 70, .78, T < 0 ? 0 : .02, 1); } }
      L.forEach(function (o) { if (o.b) bar(); else { var i = o.i, x = i.x - d; if (i.n === 'tronco') { sombraAgua(x, o.y + 12, 120); sp('tronco', x, o.y + 4 * sin(T * 2 + i.x), .74, 0, { rot: .05 * sin(T * 1.7 + i.x) }); } else { sombraAgua(x, o.y + 26, 34); sp(i.n, x, o.y - 26 + 9 * sin(T * 3.2 + i.x * .02), i.n === 'estrela' ? .62 : .5, 0, { rot: .12 * sin(T * 2.4 + i.x) }); } } });
      repete('junco', H + 40, .5, d * 1.25, 760);
    }
  };
  function sombraAgua(x, y, r) { cx.fillStyle = 'rgba(10,70,120,.18)'; cx.beginPath(); cx.ellipse(x, y, r, r * .17, 0, 0, TAU); cx.fill(); }
  function bar() {
    var k = g.k, x = g.bx, y = g.y + 5 * sin(T * 2.1), rot = .02 * sin(T * 2) + cl(g.vy / 2600, -.09, .09) + (g.bat > 0 ? .08 * sin(T * 30) * g.bat : 0);
    cx.strokeStyle = 'rgba(255,255,255,.55)'; cx.lineWidth = 7; cx.lineCap = 'round'; for (var i = 0; i < 3; i++) { var q = (T * .9 + i / 3) % 1; cx.globalAlpha = (1 - q) * .8 * g.vel; cx.beginPath(); cx.moveTo(x - 210 * k / .56 * .9 - q * 120, y + 30 + i * 4); cx.lineTo(x - 250 * k / .56 * .9 - q * 150, y + 32 + i * 4); cx.stroke(); } cx.globalAlpha = 1;
    cx.save(); cx.translate(x, y); cx.rotate(rot); cx.scale(k, k); juju('juju-pula', 30, 8, .72, g.fase || g.vel < .5 ? T * 9 : 4 + [0, 1, 2, 3, 2, 1][Math.floor(T * 4) % 6], 0, g.fase ? 'festa' : 'barco', { vel: 0, ly: cl(g.vy / 500, -.7, .7), mx: x, my: y, ms: .52 * k });
    if (g.fase) { var u = g.fase === 1 ? cl((T - g.tr) / .95) : 1, dx = (g.D + g.bx + 250 - g.d + 40 - x) / k, fx = lp(dx, -215, u), fy = lp((g.y0 - 70 - y) / k, 4, u) - 330 * sin(u * PI); sp(g.am, fx, fy, BI[g.am].s * (g.am === 'girafa' ? 1.1 : 1.3), g.fase === 2 ? T * 6 : 0, { flip: g.fase === 1 }); }
    cx.beginPath(); sp('casco', 0, 0, 1); cx.restore();
  }
})();

/* ============ 2. ESCORREGA, PINGUIM! ============ */
(function () {
  var g; function alt(x) { return g.b + 52 * sin(x / 330) + 30 * sin(x / 171 + 1) + 14 * sin(x / 90); }
  function inc(x) { return Math.atan2(alt(x + 14) - alt(x - 14), 28); }
  JOGOS.pinguim = {
    sp: ['pinguim-desliza', 'pinguim', 'peixe', 'pedra', 'iglu', 'bandeira', 'pinheiro', 'nuvem', 'juju-pula'], fala: 'i_pinguim',
    ini: function (nv) {
      var v = 310 + min(nv, 10) * 24, D = v * 28; g = { v: v, D: D, x: 0, y: 0, vy: 0, no: 1, rot: 0, cai: 0, vel: 1, it: [], pul: 0, fl: [] }; this.muda();
      var x = W * .8; while (x < D - 300) { if (Math.random() < min(.62, .3 + nv * .05)) { g.it.push({ n: 'pedra', x: x }); for (var i = -1; i < 2; i++) g.it.push({ n: 'peixe', x: x + i * 90, h: 250 - abs(i) * 60 }); x += rnd(520, 720); } else { var a = Math.random() < .5 ? 150 : 46; for (var j = 0; j < 4; j++) g.it.push({ n: 'peixe', x: x + j * 95, h: a + (a > 100 ? 60 * sin(j / 3 * PI) : 0) }); x += 380 + rnd(120, 260); } }
      for (var q = 0; q < 46; q++) g.fl.push([rnd(0, 1), rnd(0, 1), rnd(3, 8), rnd(.5, 1)]);
    },
    muda: function () { if (g) { g.b = H * (W < H ? .66 : .7); g.px = W * (W < H ? .3 : .26); } },
    dn: function () { if (g.fim) return; if (g.no || g.pul < 2) { g.vy = g.no ? -860 : -700; g.no = 0; g.pul++; som.pula(); solta(g.px, g.sy, 8, ['#fff', '#dff0ff'], { v: 240, r: 10 }); } },
    tecla: function (k) { if (k === ' ' || k === 'ArrowUp') this.dn(); },
    up: function (dt) {
      g.cai = max(0, g.cai - dt); var al = g.fim ? 0 : g.cai > 0 ? .4 : 1; g.vel += (al - g.vel) * min(1, dt * (g.fim ? 3 : 5)); g.x += g.v * g.vel * dt; var X = g.x + g.px, ch = alt(X); if (!g.ini) { g.ini = 1; g.y = ch; }
      if (!g.no) { g.vy += 2050 * dt; g.y += g.vy * dt; if (g.y >= ch && g.vy > 0) { g.no = 1; g.pul = 0; g.y = ch; solta(g.px, ch, 9, ['#fff', '#dff0ff'], { v: 260, r: 11 }); } } else g.y = ch;
      g.sy = g.y; var ra = g.no ? inc(X) : cl(g.vy / 1900, -.5, .5); g.rot += (ra - g.rot) * min(1, dt * 11); if (g.no && g.vel > .3 && Math.random() < .5) PA.push({ x: g.px - 110, y: ch, vx: -120, vy: -rnd(60, 200), r: rnd(6, 13), c: '#fff', t: 0, d: .5, g: 700, k: 0 });
      if (!g.fim) barra(g.x / g.D);
      g.it.forEach(function (i) {
        if (i.ok) return; var x = i.x - g.x; if (i.n === 'peixe') { if (abs(x - g.px - 20) < 92 && abs(alt(i.x) - i.h - (g.y - 60)) < 92) { i.ok = 1; som.pega(); estrela(); solta(x, alt(i.x) - i.h, 9, ['#ffb13d', '#fff', '#ffd23f'], { v: 300 }); } }
        else if (abs(x - g.px - 30) < 74 && g.y > ch - 58) { i.ok = 1; g.cai = .75; som.bate(); solta(x, ch - 40, 18, ['#fff', '#dff0ff', '#b9cbe8'], { r: 15 }); perde('ops'); }
      });
      if (!g.fim && g.x >= g.D) { g.fim = T; falar('ping_fim'); daqui(2, function () { ganhou(); }); }
    },
    dr: function () {
      ceu('#7fc4f5', '#ffe9f2', H * .8); cx.fillStyle = '#fff6d6'; cx.beginPath(); cx.arc(W * .78, TOPO + 100, 50, 0, TAU); cx.fill(); repete('nuvem', TOPO + 150, .55, g.x * .06 + T * 6, 520);
      montes(g.b - 120, 230, '#cfe3fa', g.x * .12, 420); montes(g.b - 50, 150, '#e3effc', g.x * .25, 300); repete('pinheiro', g.b + 6, .8, g.x * .5, 270);
      cx.fillStyle = dg(g.b - 90, H, '#ffffff', '#bfdcf7'); cx.beginPath(); cx.moveTo(0, H); for (var x = 0; x <= W + 16; x += 16) cx.lineTo(x, alt(x + g.x)); cx.lineTo(W + 16, H); cx.closePath(); cx.fill();
      cx.strokeStyle = '#a9cbee'; cx.lineWidth = 7; cx.beginPath(); for (x = 0; x <= W + 16; x += 16) cx.lineTo(x, alt(x + g.x)); cx.stroke();
      cx.strokeStyle = 'rgba(140,185,230,.4)'; cx.lineWidth = 6; cx.lineCap = 'round'; for (var i = 0; i < 9; i++) { var X = ((i * 263 - g.x) % (W + 300) + W + 300) % (W + 300) - 150; cx.beginPath(); cx.moveTo(X, alt(X + g.x) + 60 + (i % 4) * 44); cx.lineTo(X + 60, alt(X + g.x + 60) + 60 + (i % 4) * 44); cx.stroke(); }
      var fx = g.D + g.px + 330 - g.x; if (fx < W + 400) { sp('iglu', fx + 60, alt(g.D + g.px + 390) + 14, 1.15); sp('bandeira', fx - 180, alt(g.D + g.px + 150) + 4, 1, T * 8); sombra(fx - 85, alt(g.D + g.px + 245) + 6, 60); juju('juju-pula', fx - 85, alt(g.D + g.px + 245) + 6, .42, T * 9, { flip: 1 }, 'festa', { vel: 0, v: -.5 }); }
      g.it.forEach(function (i) { var x = i.x - g.x; if (x < -120 || x > W + 120) return; if (i.n === 'pedra') sp('pedra', x, alt(i.x) + 9, .98, 0, { rot: inc(i.x) }); else if (!i.ok) sp('peixe', x, alt(i.x) - i.h + 7 * sin(T * 4 + i.x), .68, T * 9 + i.x, { rot: -.1 + .1 * sin(T * 3 + i.x) }); });
      sombra(g.px, alt(g.x + g.px) + 3, 104, .13); if (g.fim && g.vel < .12) { var p = -30 * abs(sin(T * 7)); sp('pinguim', g.px, g.y + p, .66, T * 10); } else sp('pinguim-desliza', g.px, g.y + 6, .62, g.cai || !g.no ? 2 + T * 8 % 2 : T * 6 % 2, { rot: g.rot + (g.cai > 0 ? -TAU * (1 - g.cai / .75) : 0) });
      cx.fillStyle = '#fff'; g.fl.forEach(function (f) { var y = ((f[1] + T * .05 * f[3] * 1.6) % 1) * H, x = ((f[0] * W - g.x * .3 * f[3] + 20 * sin(T + f[2])) % W + W) % W; cx.globalAlpha = .85; cx.beginPath(); cx.arc(x, y, f[2] * .8, 0, TAU); cx.fill(); }); cx.globalAlpha = 1;
    }
  };
  function montes(y, h, cor, des, pas) { for (var i = Math.floor(des / pas) - 1; i < (des + W) / pas + 1; i++) { var x = i * pas - des, k = .75 + ((i * 37 % 7) + 7) % 7 / 14; cx.fillStyle = cor; cx.beginPath(); cx.moveTo(x - pas * .75, y + 130); cx.quadraticCurveTo(x - 20, y - h * k, x, y - h * k); cx.quadraticCurveTo(x + 20, y - h * k, x + pas * .75, y + 130); cx.fill(); } cx.fillStyle = cor; cx.fillRect(0, y + 100, W, H); }
})();

/* ============ 3. CADÊ O BICHINHO? ============ */
(function () {
  var g, TU = ['theo', 'murilo', 'chico', 'felipe', 'liz', 'lizp'], TD = ['macaco', 'elefante', 'girafa', 'tartaruga', 'pinguim', 'caranguejo', 'juju'].concat(TU); function fig(n) { return TU.indexOf(n) >= 0 ? 't-' + n : n; }
  JOGOS.esconde = {
    sp: TD.map(fig).concat(['moita', 'nuvem', 'arvore']), fala: 'i_esconde', fala2: function () { return 'cade_' + g.al; },
    ini: function (nv) { g = { n: 0, tot: min(10, 4 + nv), bs: TD, t: 0, w: 0 }; var q3 = min(8, 3 + nv), k3 = Math.ceil(q3 / 2); g.bs = mix(TU).slice(0, k3).concat(mix(TD.slice(0, 7)).slice(0, q3 - k3)); g.m = []; this.muda(); g.al = pick(g.bs); g.dur = max(1.5, 3.4 - nv * .22); },
    muda: function () {
      if (!g) return; var P = W < 900 ? [[.27, .42], [.73, .46], [.5, .62], [.25, .79], [.75, .82], [.5, .96]] : [[.27, .58], [.6, .56], [.86, .62], [.14, .93], [.44, .94], [.74, .95]];
      g.k = W < 900 ? .52 : .6; g.m = P.map(function (p, i) { return { x: p[0] * W, y: lp(TOPO, H - 14, p[1]), k: g.k * (W < 900 ? .82 + p[1] * .24 : .76 + p[1] * .24), b: (g.m[i] || {}).b, u: (g.m[i] || {}).u || 0, t: (g.m[i] || {}).t || 0, sai: 0, tr: 0 }; });
    },
    up: function (dt) {
      g.w -= dt; g.m.forEach(function (m) { if (m.b) { m.t -= dt; m.u = cl(m.u + (m.t > 0 ? dt * 3.4 : -dt * 4)); if (m.t <= 0 && m.u <= 0) m.b = null; } m.tr = max(0, m.tr - dt); });
      if (g.w <= 0 && !g.pau) { var L = g.m.filter(function (m) { return !m.b; }), v = g.m.filter(function (m) { return m.b; }).map(function (m) { return m.b; }); if (L.length > 2) { var m = pick(L), F = g.bs.filter(function (b) { return v.indexOf(b) < 0; }), tem = v.indexOf(g.al) >= 0; if (F.length) { m.b = !tem && (Math.random() < .55 || v.length > 1) ? g.al : pick(F); m.t = g.dur * rnd(.9, 1.25); m.u = 0; m.tr = .4; som.vira(); } } g.w = rnd(.45, .85); }
    },
    dn: function (x, y) {
      if (g.pau) return; var c = null; g.m.forEach(function (m) { if (m.b && m.u > .3 && abs(x - m.x) < 200 * m.k / .55 * .8 && y < m.y + 10 && y > m.y - 420 * m.k / .55) c = m; });
      if (!c) { g.m.forEach(function (m) { if (abs(x - m.x) < 190 && abs(y - m.y + 60) < 90) { m.tr = .4; som.toque(); solta(m.x, m.y - 100, 5, ['#6cc957', '#f58fc4'], { v: 220 }); } }); return; }
      if (c.b === g.al) { g.n++; g.pau = 1; c.t = 1.5; c.ok = T; som.certo(); estrela(); festa(c.x, c.y - 220, 22); falar('achou_' + c.b); barra(g.n / g.tot); daqui(1.5, function () { c.ok = 0; if (g.n >= g.tot) { ganhou('win'); return; } var a = g.al; while (g.al === a) g.al = pick(g.bs); g.pau = 0; g.w = .3; falar('cade_' + g.al); }); }
      else { c.tr = .4; som.erro(); if (perde()) falar('esse_' + c.b, 'cade_' + g.al); }
    },
    dr: function () {
      ceu('#8fd6ff', '#eafaff', H * .45); repete('nuvem', TOPO + 110, .55, T * 9, 480); var y0 = lp(TOPO, H, W < 900 ? .24 : .3); morro(y0, 90, '#b9e59a', 60, .006); repete('arvore', y0 + 26, .7, 120, 300); cx.fillStyle = dg(y0, H, '#93d871', '#6cc24e'); cx.fillRect(0, y0 + 6, W, H);
      g.m.forEach(function (m) {
        if (m.b) { var b = BI[m.b], a = b.alt * b.s, k = m.k / .55 * .86, topo = 135 * m.k / .55, vis = max(a * k, topo + min(a * k * .8, 150)), y = m.y - vis * volta(m.u) + a * k; cx.save(); cx.beginPath(); cx.rect(m.x - 320, m.y - 700, 640, 700 - 4); cx.clip(); var pu = m.ok ? 26 * abs(sin((T - m.ok) * 9)) : 0; if (m.b === 'juju') juju('juju', m.x, y - pu, b.s * k, T * 3, 0, m.ok ? 'achou' : 'espia', { vel: 0, id: 'esc' + Math.round(m.x) }); else sp(fig(m.b), m.x, y - pu, b.s * k, m.ok ? T * 10 : T * 3, { rot: .04 * sin(T * 4 + m.x) }); cx.restore(); }
        var q = m.tr > 0 ? sin(m.tr * 34) * m.tr * .1 : .008 * sin(T * 1.6 + m.x); sombra(m.x, m.y, 200 * m.k / .55); sp('moita', m.x, m.y, m.k, 0, { rot: q });
      });
      cartao(g.al);
    }
  };
  function cartao(n) { var x = 78, y = TOPO + 74, b = BI[n]; cx.fillStyle = '#fff'; rr(x - 62, y - 62, 124, 124, 30); cx.fill(); cx.lineWidth = 7; cx.strokeStyle = '#dba30f'; cx.stroke(); cx.save(); rr(x - 58, y - 58, 116, 116, 27); cx.clip(); var h = b.alt * b.s, k = min(1.02, 104 / h); if (TU.indexOf(n) >= 0) sp(fig(n), x, y + 178, .52); else sp(n, x, y + 50, b.s * k); cx.restore(); }
  JOGOS._cartao = cartao;
})();

/* ============ 4. QUEM PASSOU AQUI? ============ */
(function () {
  var g, F1 = ['pinguim', 'caranguejo', 'elefante', 'tartaruga'], F2 = ['pinguim', 'caranguejo', 'elefante', 'tartaruga', 'juju', 'girafa', 'macaco'];
  var LP = { pinguim: 1.45, caranguejo: 1.3, elefante: 1, tartaruga: 1, juju: 1.3, girafa: 1.45, macaco: 1.45 }, PP = { pinguim: 176, caranguejo: 234, elefante: 390, tartaruga: 340, juju: 310, girafa: 240, macaco: 300 };
  function novo() { var P = NV < 3 ? F1 : F2, a; do a = pick(P); while (a === g.al); g.al = a; g.op = mix([a].concat(mix(P.filter(function (b) { return b !== a; })).slice(0, NV < 2 ? 1 : 2))); g.fase = 0; g.t0 = T; g.tr = {}; }
  function ox(i) { return W * (i + .5) / g.op.length; }
  JOGOS.pegadas = {
    sp: F2.concat(F2.map(function (b) { return 'pe-' + b; }), ['palmeira', 'concha', 'nuvem']), fala: 'i_pegadas',
    ini: function () { g = { n: 0, tot: 5 }; novo(); }, muda: function () {},
    dn: function (x, y) {
      if (g.fase || y < H * .55) return; var i = cl(Math.floor(x / W * g.op.length), 0, g.op.length - 1), b = g.op[i];
      if (b === g.al) { g.fase = 1; g.t1 = T; g.n++; barra(g.n / g.tot); som.certo(); estrela(2); festa(ox(i), H * .72, 20); falar('foi_' + b); }
      else if (!(g.tr[b] && T - g.tr[b] < .9)) { g.tr[b] = T; som.erro(); perde('naofoi'); }
    },
    up: function () { if (g.fase === 1) { g.ax = -170 + (T - g.t1 - .5) * (W + 340) / 3.1; if (T - g.t1 > 3.8) { g.fase = 2; if (g.n >= g.tot) ganhou('win'); else { novo(); falar('quempassou'); } } } },
    dr: function () {
      var ym = lp(TOPO, H, .2), yt = lp(TOPO, H, W < 900 ? .44 : .41), yb = H - (W < 900 ? 150 : 46), n = 'pe-' + g.al, m = SP[n], k = LP[g.al] * .74, pas = PP[g.al] * k;
      ceu('#8fd6ff', '#e6f8ff', ym); repete('nuvem', TOPO + 60, .42, T * 7, 430); cx.fillStyle = dg(ym - 60, ym + 60, '#4dbbe8', '#8be0ee'); cx.fillRect(0, ym - 50, W, 140); cx.fillStyle = dg(ym, H, '#ffe9bd', '#f3cd8c'); cx.beginPath(); cx.moveTo(0, H); for (var x = 0; x <= W + 20; x += 20) cx.lineTo(x, ym + 30 + 8 * sin(x * .012 + T * 1.3) + 5 * sin(x * .031 - T)); cx.lineTo(W, H); cx.fill(); cx.strokeStyle = 'rgba(255,255,255,.9)'; cx.lineWidth = 9; cx.beginPath(); for (x = 0; x <= W + 20; x += 20) cx.lineTo(x, ym + 26 + 8 * sin(x * .012 + T * 1.3) + 5 * sin(x * .031 - T)); cx.stroke();
      sp('palmeira', W * .93, ym + 74, .5); sp('concha', W * .16, ym + 74, .62);
      var ate = g.fase ? W + 200 : lp(-100, W + 200, eo((T - g.t0) / 1.1)); for (var i = 0, X = pas * .3; X < W + pas; X += pas, i++) if (X < ate && !(g.fase && X < g.ax - 9999)) for (var q = 0; q < 3; q++) sp(n, X, yt, k);
      if (g.fase === 1 && T - g.t1 > .5) { var b = BI[g.al], v = (W + 340) / 3.1; andar(g.al, g.ax, yt + 8, 1.12, T * v / (b.passo * b.s * 1.12 * 2.2)); }
      g.op.forEach(function (b, i) { var B = BI[b], alvo = b === g.al, a = 1, dy = 0; if (g.fase) { a = alvo ? cl(1 - (T - g.t1 - .15) * 4) : 1; dy = 0; } var e = eo((T - g.t0 - i * .12) / .45), tr = g.tr[b] && T - g.tr[b] < .45 ? 14 * sin((T - g.tr[b]) * 42) : 0, kk = min(1.1, W / g.op.length / 345) * (b === 'girafa' && W > 900 ? .86 : 1); if (a <= 0) return; cx.globalAlpha = a * e; sombra(ox(i), yb, 110 * kk); if (b === 'juju') juju('juju', ox(i) + tr, yb + (1 - e) * 120, B.s * kk, 0, 0, 'quieto', { vel: 0, id: 'op' }); else sp(b, ox(i) + tr, yb + (1 - e) * 120 - (g.fase ? 0 : 9 * abs(sin(T * 2.6 + i * 1.3))), B.s * kk, 0); cx.globalAlpha = 1; });
    }
  };
})();

/* ============ 5. BANHO DO ELEFANTE ============ */
(function () {
  var g, QM = ['juju-banho', 'macaco-come', 'girafa', 'pinguim', 'tartaruga', 'caranguejo'], AK = { 'juju-banho': .5, 'macaco-come': .5, girafa: .62, pinguim: .84, tartaruga: 1.0, caranguejo: 1.0 };
  function pts(n, q) { var m = SP[n], c = document.createElement('canvas'), k = .5; c.width = m[4] * k; c.height = m[5] * k; var x = c.getContext('2d', { willReadFrequently: true }), d, L = [], t = 0; x.drawImage(IM[n].i, 0, 0, m[4], m[5], 0, 0, c.width, c.height); d = x.getImageData(0, 0, c.width, c.height).data; while (L.length < q && t++ < 900) { var a = Math.floor(rnd(.08, .92) * c.width), b = Math.floor(rnd(.1, .92) * c.height); if (d[(b * c.width + a) * 4 + 3] < 250) continue; var X = m[0] + a / c.width * m[2], Y = m[1] + b / c.height * m[3]; if (L.every(function (p) { return Math.hypot(p.x - X, p.y - Y) * AK[n] > (t < 500 ? 78 : 50); })) L.push({ x: X, y: Y, v: 1, r: rnd(.75, 1.05), a: rnd(0, 6) }); } return L; }
  /* um banho atras do outro: cada um vem com mais lama e menos tempo, ate o relogio ganhar */
  function novo() { var a = g.q; do g.q = g.i < 3 ? ['juju-banho', 'macaco-come', 'tartaruga'][g.i] : pick(QM); while (g.q === a); g.ls = pts(g.q, min(12, 5 + (g.i >> 1))); g.nl = g.ls.length; g.t0 = T; g.ok = 0; g.lim = max(5.5, 12 - g.i * .65); relogio(g.lim + (g.i ? .5 : 2.5)); $('#nv').textContent = 'Banho ' + (g.i + 1); barra(0); }
  JOGOS.banho = {
    sp: ['elefante-jato', 'lama', 'nuvem', 'moita', 'arvore'].concat(QM), fala: 'i_banho3', tempo: 1, conta: function () { return g.i + (g.i === 1 ? ' banho' : ' banhos'); },
    ini: function () { g = { i: 0, on: 0, px: W * .6, py: H * .5, ag: 0 }; this.muda(); novo(); },
    muda: function () { if (!g) return; var p = W < 900; g.y = p ? H * .74 : H - 70; g.ek = p ? .5 : .62; g.ex = p ? 175 : W * .24; g.tx = p ? W * .72 : W * .68; g.tk = p ? .86 : 1.05; },
    dn: function (x, y) { g.on = 1; g.px = x; g.py = y; }, mv: function (x, y, d) { if (d) { g.px = x; g.py = y; } }, up2: function () { g.on = 0; },
    up: function (dt) {
      g.ag += ((g.on && !FIM ? 1 : 0) - g.ag) * min(1, dt * 12); if (g.ag > .4) {
        if (Math.random() < .35) som.agua(); if (Math.random() < .8) solta(g.px, g.py, 2, ['#dff5ff', '#9fdcff', '#5fc0f0'], { v: 300, r: 13, d: .5 });
        var k = AK[g.q] * g.tk; g.ls.forEach(function (l) { if (l.v <= 0) return; var X = g.tx + l.x * k, Y = g.y + l.y * k; if (Math.hypot(X - g.px, Y - g.py) < 78) { l.v -= dt * 1.7; if (Math.random() < .4) solta(X, Y, 1, ['#9a6a3c', '#b88350'], { v: 200, r: 10 }); if (l.v <= 0) { som.pop(); estrela(); solta(X, Y, 8, ['#fff', '#bfe9ff', '#ffd23f'], { v: 260 }); } } });
      }
      var r = g.ls.filter(function (l) { return l.v > 0; }).length; if (!g.ok) { barra((g.nl - r) / g.nl); if (!r) { var b = 20 + Math.ceil(RELO) * 10; RELO0 = 0; g.ok = T; pontos(b); txt(g.tx, g.y - 430 * g.tk, 'Rápido! +' + b, '#ffd23f'); som.certo(); festa(g.tx, g.y - 220, 30); falar('limpo'); g.i++; daqui(1.35, novo); } }
    },
    dr: function () {
      var y0 = g.y - 150; ceu('#8fd6ff', '#ecfaff', y0); repete('nuvem', TOPO + 120, .6, T * 9, 500); morro(y0, 100, '#b9e59a', 200, .006); repete('arvore', y0 + 40, .8, 60, 360); cx.fillStyle = dg(y0, H, '#93d871', '#62bb45'); cx.fillRect(0, y0 + 14, W, H); repete('moita', y0 + 66, .34, 260, 520);
      cx.fillStyle = 'rgba(77,187,232,.45)'; cx.beginPath(); cx.ellipse(g.tx, g.y + 12, 230 * g.tk, 34, 0, 0, TAU); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.35)'; cx.beginPath(); cx.ellipse(g.tx - 40, g.y + 6, 120 * g.tk, 12, 0, 0, TAU); cx.fill();
      var k = AK[g.q] * g.tk, e = volta((T - g.t0) / .5), pu = g.ok ? 34 * abs(sin((T - g.ok) * 7)) : 0, f = g.ok ? (g.q === 'juju-banho' ? 1 : g.q === 'macaco-come' ? 1 : T * 9) : 0, dx = (1 - e) * 500;
      sombra(g.tx + dx, g.y, 120 * g.tk); g.q === 'juju-banho' ? juju(g.q, g.tx + dx, g.y - pu, k, f, 0, g.ok || g.on && g.ag > .8 ? 'agua' : 'sujo', { vel: 0, v: -.8 }) : sp(g.q, g.tx + dx, g.y - pu, k, f, g.q === 'girafa' || g.q === 'pinguim' || g.q === 'tartaruga' ? 0 : 0); if (!g.ok) g.ls.forEach(function (l) { if (l.v > 0) sp('lama', g.tx + dx + l.x * k, g.y + l.y * k, .44 * l.r * g.tk * (.35 + .65 * l.v), 0, { rot: l.a }); });
      if (g.ok) for (var i = 0; i < 5; i++) { var a = T * 2 + i * 1.26, q = .5 + .5 * sin(T * 6 + i * 2); cx.fillStyle = '#fff'; cx.globalAlpha = q; brilho(g.tx + cos(a) * 190 * g.tk, g.y - 190 + sin(a) * 150, 26 * q); cx.globalAlpha = 1; }
      sombra(g.ex, g.y + 6, 200 * g.ek / .62); var ek = g.ek * (1 + .008 * sin(T * 3)); sp('elefante-jato', g.ex, g.y + 6, ek, g.ag > .4 ? 1 : 0);
      if (g.ag > .05) { var m = SP['elefante-jato'], x0 = g.ex + m[8] * ek, yq = g.y + 6 + m[9] * ek, x1 = lp(x0, g.px, g.ag), y1 = lp(yq, g.py, g.ag), mx = lp(x0, x1, .45), my = min(yq, y1) - 120 - abs(x1 - x0) * .12; [[30, '#2f8fc9'], [22, '#7ccdf2'], [9, '#e9f9ff']].forEach(function (l, i) { cx.strokeStyle = l[1]; cx.lineWidth = l[0] * (.8 + .2 * g.ag); cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(x0, yq); cx.quadraticCurveTo(mx, my + 4 * sin(T * 30), x1, y1); if (i === 2) { cx.setLineDash([46, 38]); cx.lineDashOffset = -T * 620; } cx.stroke(); cx.setLineDash([]); }); }
      if (!g.ok && RELO0) { var u = cl(RELO / g.lim), bw = min(W * .7, 620), bx = (W - bw) / 2, by = TOPO + 34, cr = u > .5 ? '#5fd45a' : u > .25 ? '#ffc62e' : '#ff5a78'; cx.save(); if (u < .25) cx.translate(4 * sin(T * 40), 0); cx.fillStyle = 'rgba(255,255,255,.95)'; rr(bx - 8, by - 8, bw + 16, 52, 26); cx.fill(); cx.fillStyle = '#d7ebf8'; rr(bx, by, bw, 36, 18); cx.fill(); if (u > .02) { cx.fillStyle = cr; rr(bx, by, max(36, bw * u), 36, 18); cx.fill(); } cx.restore(); }
      if (!(g.ag > .05) && !g.ok && T > 3 && !g.on) { var L = g.ls.filter(function (l) { return l.v > 0; })[0]; if (L) dedo(g.tx + L.x * k, g.y + L.y * k); }
    }
  };
  function brilho(x, y, r) { cx.beginPath(); for (var i = 0; i < 8; i++) { var a = i * PI / 4, q = i % 2 ? r * .28 : r; cx.lineTo(x + cos(a) * q, y + sin(a) * q); } cx.closePath(); cx.fill(); }
})();
/* mãozinha que mostra onde tocar */
function dedo(x, y) { var q = (T * 1.1) % 1; cx.strokeStyle = 'rgba(255,255,255,' + (1 - q) + ')'; cx.lineWidth = 8; cx.beginPath(); cx.arc(x, y, 20 + q * 50, 0, TAU); cx.stroke(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(x, y, 15, 0, TAU); cx.fill(); cx.strokeStyle = '#3fb8ef'; cx.lineWidth = 5; cx.stroke(); }

/* ============ 6. MACACO COMILÃO ============ */
(function () {
  var g, FT = ['banana', 'maca', 'laranja', 'morango', 'pera'];
  function vagas() { var c = W < 900 ? 4 : 7, l = W < 900 ? 3 : 2, L = [], larg = W < 900 ? W - 70 : min(W, 1300) - 40, x0 = (W - larg) / 2; for (var j = 0; j < l; j++) for (var i = 0; i < c; i++) L.push({ x: x0 + larg * (i + .5 + (j % 2 ? .18 : -.18)) / c, y: TOPO + (W < 900 ? 125 : 84) + j * (W < 900 ? 150 : 122) }); return L; }
  function pede() { var K = FT.slice(0, min(5, 2 + NV)), f, ant = g.f; do f = pick(K); while (f === ant); g.f = f; g.q = 1 + Math.floor(rnd(0, min(6, 2 + NV))); if (g.r === 0) g.q = min(g.q, 2); g.c = 0; var V = mix(g.v.map(function (v, i) { return i; })); g.v.forEach(function (v, i) { if (!v.n) { v.n = pick(K); v.t = T; } }); var tem = g.v.filter(function (v) { return v.n === f; }).length; V.forEach(function (i) { if (tem < g.q + 1 && g.v[i].n !== f) { g.v[i].n = f; g.v[i].t = T; tem++; } }); g.pau = 0; g.t0 = T; }
  JOGOS.macaco = {
    sp: ['macaco-come', 'moita', 'nuvem', 'arvore'].concat(FT), fala: 'i_macaco', fala2: function () { return 'quer_' + g.f + '_' + g.q; },
    ini: function () { g = { r: 0, tot: 5, v: vagas(), vo: [], boca: 0 }; pede(); },
    muda: function () { if (!g) return; var n = vagas(); if (n.length !== g.v.length) { g.v = n; g.r = g.r || 0; pede(); } else n.forEach(function (p, i) { g.v[i].x = p.x; g.v[i].y = p.y; }); },
    dn: function (x, y) {
      if (g.pau) return; var b = null, d = 82; g.v.forEach(function (v) { var q = Math.hypot(v.x - x, v.y - y); if (v.n && q < d) { d = q; b = v; } }); if (!b) return;
      if (b.n === g.f) { g.c++; g.vo.push({ n: b.n, x: b.x, y: b.y, t: T, i: g.c }); b.n = null; som.toque(); if (g.c >= g.q) g.pau = 1; } else { b.tr = T; som.erro(); perde('outra'); }
    },
    up: function (dt) {
      g.boca = max(0, g.boca - dt); for (var i = g.vo.length - 1; i >= 0; i--) if (T - g.vo[i].t > .5) { var v = g.vo.splice(i, 1)[0]; som.come(); estrela(); g.boca = .5; solta(W / 2, g.by, 10, v.n === 'banana' ? ['#ffd23f', '#fff4b8'] : CF, { v: 260 }); txt(W / 2 + 150, g.by - 40, String(v.i)); if (v.i < g.q || g.q > 1) falar(v.i === 1 ? 'um' : 'n' + v.i); if (v.i >= g.q) { g.r++; barra(g.r / g.tot); daqui(.9, function () { som.certo(); festa(W / 2, g.by, 26); falar('delicia'); g.fel = T; }); daqui(2.5, function () { if (g.r >= g.tot) ganhou('win'); else { pede(); falar('quer_' + g.f + '_' + g.q); } }); } }
    },
    dr: function () {
      var y0 = H * .66, p = W < 900, my = H - 40, mk = p ? .72 : .47; ceu('#a5e0ff', '#f2fcff', y0); repete('nuvem', H * .5, .5, T * 8, 520); morro(y0, 80, '#b9e59a', 90, .006); repete('arvore', y0 + 30, .8, 180, 420); cx.fillStyle = dg(y0, H, '#93d871', '#62bb45'); cx.fillRect(0, y0 + 6, W, H);
      var yc = TOPO + (p ? 470 : 236); [.07, .93].forEach(function (a) { cx.fillStyle = '#a8713c'; cx.beginPath(); cx.moveTo(W * a - 34, 0); cx.lineTo(W * a + 34, 0); cx.quadraticCurveTo(W * a + 34, y0 + 20, W * a + 62, y0 + 70); cx.lineTo(W * a - 62, y0 + 70); cx.quadraticCurveTo(W * a - 34, y0 + 20, W * a - 34, 0); cx.fill(); cx.strokeStyle = '#7f5228'; cx.lineWidth = 6; cx.stroke(); }); cx.fillStyle = '#3f9d46'; copa(yc + 14, 1); cx.fillStyle = '#58b947'; copa(yc, 1); cx.fillStyle = '#6cc957'; copa(yc - 70, .6);
      g.v.forEach(function (v) { if (!v.n) return; var e = volta((T - v.t) / .4), tr = v.tr && T - v.tr < .45 ? .3 * sin((T - v.tr) * 40) : .06 * sin(T * 1.8 + v.x); cx.save(); cx.translate(v.x, v.y - 60); cx.rotate(tr); cx.strokeStyle = '#2f7d38'; cx.lineWidth = 6; cx.beginPath(); cx.moveTo(0, -14); cx.lineTo(0, 16); cx.stroke(); sp(v.n, 0, 64, .72 * e); cx.restore(); });
      g.by = my - 420 * mk; var f = g.fel && T - g.fel < 1.3 ? 1 : g.boca > 0 ? (Math.floor(T * 9) % 2 ? 2 : 1) : g.vo.length ? 1 : 0; sombra(W / 2, my, 170 * mk); sp('macaco-come', W / 2, my - (f === 1 && g.fel && T - g.fel < 1.3 ? 26 * abs(sin(T * 9)) : 0), mk * (1 + .01 * sin(T * 3)), f);
      balao(p ? W * .5 : W / 2 + 330 * mk + 40, p ? my - 735 * mk : my - 460 * mk, p);
      g.vo.forEach(function (v) { var u = cl((T - v.t) / .5); sp(v.n, lp(v.x, W / 2, u), lp(v.y, g.by, u) - 130 * sin(u * PI), lp(.72, .34, u), 0, { rot: u * 5 }); });
      if (!g.c && !g.pau && T - g.t0 > 7) { var q = g.v.filter(function (v) { return v.n === g.f; })[0]; if (q) dedo(q.x, q.y); }
    }
  };
  function copa(y, a) { cx.beginPath(); cx.moveTo(-20, -20); cx.lineTo(-20, y - 60); var n = Math.ceil(W / 130), w = W / n; for (var i = 0; i < n; i++) cx.arc(w * (i + .5), y - 60 + (i % 2) * 18, w * .56, PI, 0, true); cx.lineTo(W + 20, -20); cx.closePath(); cx.fill(); }
  function balao(x, y, centro) {
    var n = g.q, e = volta((T - g.t0) / .45), w = max(130, n * 78 + 40), h = 104; if (e <= 0) return; cx.save(); cx.translate(x, y); cx.scale(e, e); if (centro) cx.translate(-w / 2, 0); cx.fillStyle = '#fff'; cx.strokeStyle = '#a9693a'; cx.lineWidth = 7; cx.lineJoin = 'round'; rr(0, -h / 2, w, h, 40); cx.stroke(); cx.fill(); cx.beginPath(); if (centro) { cx.moveTo(w / 2 - 20, h / 2 - 5); cx.lineTo(w / 2, h / 2 + 26); cx.lineTo(w / 2 + 22, h / 2 - 5); } else { cx.moveTo(6, -4); cx.lineTo(-32, 26); cx.lineTo(16, 30); } cx.fill();
    for (var i = 0; i < n; i++) sp(g.f, 20 + 39 + i * 78 + (w - n * 78 - 40) / 2, 0, .4, 0, { al: i < g.c ? 1 : .32 }); for (i = 0; i < g.c; i++) { var X = 20 + 39 + i * 78 + (w - n * 78 - 40) / 2 + 22, Y = 26; cx.fillStyle = '#5fd45a'; cx.beginPath(); cx.arc(X, Y, 15, 0, TAU); cx.fill(); cx.strokeStyle = '#fff'; cx.lineWidth = 5; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(X - 6, Y); cx.lineTo(X - 1, Y + 5); cx.lineTo(X + 7, Y - 5); cx.stroke(); } cx.restore();
  }
})();

/* ============ 7. BOLHAS (cores e formas) ============ */
(function () {
  var g, CO = { vermelho: '#ff3d52', azul: '#2f8df0', amarelo: '#ffd21f', verde: '#46c43c', laranja: '#ff8a1c', roxo: '#8d4fe0', rosa: '#ff86c0' }, FO = ['circulo', 'quadrado', 'triangulo', 'estrela', 'coracao'];
  function alvo() { var P = g.cor ? g.K : g.F, a; do a = pick(P); while (a === g.al); g.al = a; g.c = 0; g.t0 = T; } function voz() { return (g.cor ? 'bol_' : 'bof_') + g.al; }
  function cria(ini) { var n = g.b.filter(function (b) { return b.v === g.al && !b.ok; }).length, v = n < 3 && Math.random() < .7 ? g.al : pick(g.cor ? g.K : g.F), r = rnd(62, 84); g.b.push({ v: v, x: rnd(r + 10, W - r - 10), y: ini ? rnd(TOPO + 100, H - 100) : H + r + 10, r: r, s: rnd(.8, 1.2), a: rnd(0, 6), c: g.cor ? CO[v] : pick(['#7cc9f7', '#a98bf0', '#ff9ccb', '#7fdc9a']), t: T }); }
  JOGOS.bolhas = {
    sp: ['juju-fala', 'nuvem', 'moita', 'arvore'], fala: 'i_bolhas2', fala2: voz,
    ini: function (nv) { g = { cor: nv % 2 === 1, b: [], w: 0, r: 0, K: Object.keys(CO).slice(0, min(7, 3 + nv)), F: FO.slice(0, min(5, 3 + Math.floor(nv / 2))), por: 5 + min(5, Math.floor(nv / 2)), v: 95 + min(12, nv) * 11 }; alvo(); for (var i = 0; i < 7; i++) cria(1); }, muda: function () {},
    up: function (dt) { g.w -= dt; var mx = W < 900 ? 11 : 15; if (g.w <= 0 && g.b.length < mx) { cria(); g.w = rnd(.25, .5); } for (var i = g.b.length - 1; i >= 0; i--) { var b = g.b[i]; b.y -= g.v * b.s * dt; b.x = cl(b.x + sin(T * 1.6 + b.a) * 26 * dt, b.r, W - b.r); if (b.ok || b.y < TOPO - 40) { if (b.ok) g.b.splice(i, 1); else if (b.y < -b.r) g.b.splice(i, 1); } } },
    dn: function (x, y) {
      if (g.pau) return; for (var i = g.b.length - 1; i >= 0; i--) {
        var b = g.b[i]; if (Math.hypot(b.x - x, b.y - y) > b.r + 16) continue;
        if (b.v === g.al) { b.ok = 1; g.c++; som.pop(); estrela(); solta(b.x, b.y, 14, [b.c, '#fff'], { v: 380 }); txt(b.x, b.y, String(g.c)); barra((g.r + g.c / g.por) / 3); if (g.c >= g.por) { g.r++; g.pau = 1; som.certo(); festa(W / 2, H * .4, 30); if (g.r >= 3) daqui(.7, function () { ganhou('win'); }); else { falar(pick(['ok1', 'ok4', 'ok3'])); daqui(1.5, function () { alvo(); g.pau = 0; falar(voz()); }); } } }
        else { b.tr = T; som.erro(); perde(voz()); } return;
      }
    },
    dr: function () {
      var y0 = H - 150; ceu('#7fd0ff', '#eafaff', y0); repete('nuvem', H * .3, .7, T * 9, 520); repete('nuvem', H * .55, .5, T * 14 + 200, 610); morro(y0, 90, '#b9e59a', 90, .006); repete('arvore', y0 + 30, .75, 130, 380); cx.fillStyle = dg(y0, H, '#93d871', '#62bb45'); cx.fillRect(0, y0 + 10, W, H); sombra(W / 2, H - 26, 90); juju('juju-fala', W / 2, H - 26, .56, FALANDO ? T * 9 : 0, 0, 'fala', { fala: FALANDO });
      g.b.forEach(function (b) {
        var e = eo((T - b.t) / .3), tr = b.tr && T - b.tr < .5 ? 12 * sin((T - b.tr) * 38) : 0, r = b.r * (1 + .025 * sin(T * 3 + b.a)) * e, x = b.x + tr; if (r <= 1) return; cx.globalAlpha = g.cor ? .9 : .5; cx.fillStyle = b.c; cx.beginPath(); cx.arc(x, b.y, r, 0, TAU); cx.fill(); cx.globalAlpha = 1; cx.lineWidth = 6; cx.strokeStyle = 'rgba(255,255,255,.9)'; cx.stroke();
        if (!g.cor) forma(b.v, x, b.y, r * .52); cx.fillStyle = 'rgba(255,255,255,.75)'; cx.beginPath(); cx.ellipse(x - r * .42, b.y - r * .46, r * .24, r * .13, -.7, 0, TAU); cx.fill(); cx.beginPath(); cx.arc(x + r * .48, b.y + r * .45, r * .07, 0, TAU); cx.fill();
      });
      cx.fillStyle = '#fff'; rr(16, TOPO + 8, 124, 124, 30); cx.fill(); cx.lineWidth = 7; cx.strokeStyle = '#1c84bb'; cx.stroke(); if (g.cor) { cx.fillStyle = CO[g.al]; cx.beginPath(); cx.arc(78, TOPO + 70, 40, 0, TAU); cx.fill(); } else forma(g.al, 78, TOPO + 70, 36, '#3fb8ef', '#1c84bb');
    }
  };
  function forma(n, x, y, r, c, o) { cx.fillStyle = c || '#fff'; cx.lineJoin = 'round'; cx.beginPath(); if (n === 'circulo') cx.arc(x, y, r, 0, TAU); else if (n === 'quadrado') cx.rect(x - r * .88, y - r * .88, r * 1.76, r * 1.76); else if (n === 'triangulo') { cx.moveTo(x, y - r); cx.lineTo(x + r, y + r * .78); cx.lineTo(x - r, y + r * .78); cx.closePath(); } else if (n === 'estrela') estrelaP(x, y + r * .06, r * 1.15); else { cx.moveTo(x, y + r); cx.bezierCurveTo(x - r * 1.9, y - r * .2, x - r * .8, y - r * 1.35, x, y - r * .45); cx.bezierCurveTo(x + r * .8, y - r * 1.35, x + r * 1.9, y - r * .2, x, y + r); } cx.fill(); cx.lineWidth = 7; cx.strokeStyle = o || '#3c5f8f'; cx.stroke(); cx.fill(); }
})();

/* ============ 8. MEMÓRIA ============ */
(function () {
  var g, FC = ['juju', 'a-theo', 'a-murilo', 'a-chico', 'a-felipe', 'a-liz', 'a-lizp', 'macaco', 'elefante', 'girafa', 'tartaruga', 'pinguim', 'caranguejo', 'banana', 'maca', 'morango', 'peixe'], FU = { 'a-theo': '#dfe7ff', 'a-murilo': '#d9f0ff', 'a-chico': '#ffe9cc', 'a-felipe': '#e2f6d5', 'a-liz': '#ffe0ec', 'a-lizp': '#ece0ff', juju: '#d9f5cd', macaco: '#ffe7cf', elefante: '#dde9fb', girafa: '#fff1c4', tartaruga: '#ecf7cf', pinguim: '#dfe4f7', caranguejo: '#ffdcd2', banana: '#fff4c2', maca: '#ffdbe0', morango: '#ffdfe6', peixe: '#ffeacb' };
  JOGOS.memoria = {
    _c: function () { return g.c; }, sp: FC.concat(['estrela', 'nuvem']), fala: 'i_memoria',
    ini: function (nv) { var n = [3, 4, 6, 8, 10][min(nv - 1, 4)]; g = { n: n, ab: [], ok: 0, c: mix((function () { var a = mix(FC.slice(0, 7)), b = mix(FC.slice(7)), h = Math.ceil(n * .6); return a.slice(0, h).concat(b.slice(0, n - h)); })().reduce(function (a, b) { return a.concat([b, b]); }, [])).map(function (b, i) { return { b: b, u: 0, a: 0, i: i }; }) }; this.muda(); relogio(max(40, n * 15 - NV * 2)); },
    muda: function () { if (!g) return; var N = g.c.length, bs = 0; for (var c = 2; c <= N; c++) { if (N % c && !(N === 8 && c === 3) && !(N === 20 && c === 6)) continue; var l = Math.ceil(N / c), q = min((W - 50) / c, (H - TOPO - 40) / l / 1.16, 250); if (q > bs) { bs = q; g.co = c; g.li = l; } } g.q = bs; g.x0 = (W - g.co * bs) / 2; g.y0 = TOPO + (H - TOPO - g.li * bs * 1.16) / 2; },
    xy: function (i) { return [g.x0 + (i % g.co + .5) * g.q, g.y0 + (Math.floor(i / g.co) + .5) * g.q * 1.16]; },
    dn: function (x, y) {
      if (g.ab.length > 1) return; for (var i = 0; i < g.c.length; i++) { var c = g.c[i], p = this.xy(i); if (c.a || abs(x - p[0]) > g.q / 2 || abs(y - p[1]) > g.q * .58) continue; c.a = 1; som.vira(); g.ab.push(c); if (g.ab.length === 2) { var A = g.ab[0], B = g.ab[1], me = this; if (A.b === B.b) daqui(.45, function () { A.ok = B.ok = T; g.ok++; g.ab = []; som.certo(); estrela(2); [A, B].forEach(function (k) { var q = me.xy(k.i); solta(q[0], q[1], 14, CF); }); barra(g.ok / g.n); if (g.ok >= g.n) daqui(.8, function () { ganhou('win'); }); else falar('m_par'); }); else { var sabia = g.c.some(function (k) { return k.v && k !== A && k !== B && k.b === A.b; }) || (B.v && A.v); A.v = B.v = 1; daqui(1, function () { A.a = B.a = 0; g.ab = []; som.vira(); if (sabia) perde(); }); } } return; }
    },
    up: function (dt) { g.c.forEach(function (c) { c.u += (c.a - c.u) * min(1, dt * 11); }); },
    dr: function () {
      ceu('#6fc5f2', '#d9f4ff', H); repete('nuvem', H * .25, .8, T * 9, 560); repete('nuvem', H * .62, .6, T * 14, 640); repete('nuvem', H * .95, .9, T * 11 + 300, 600); var me = this;
      g.c.forEach(function (c, i) {
        var p = me.xy(i), e = volta((T - i * .05) / .4), w = g.q * .88, h = g.q * 1.02, f = cos(c.u * PI), pu = c.ok ? 10 * abs(sin(max(0, 1 - (T - c.ok) / 1.2) * 9)) : 0; if (e <= 0) return; cx.save(); cx.translate(p[0], p[1] - pu); cx.scale(max(.02, abs(f)) * e, e); cx.fillStyle = 'rgba(20,60,110,.2)'; rr(-w / 2 + 3, -h / 2 + 10, w, h, w * .17); cx.fill(); rr(-w / 2, -h / 2, w, h, w * .17); cx.lineWidth = g.q * .045;
        if (f > 0) { cx.fillStyle = '#5fd45a'; cx.fill(); cx.save(); cx.clip(); cx.fillStyle = '#74dd6c'; for (var k = -4; k < 5; k++) { cx.save(); cx.rotate(.6); cx.fillRect(k * w * .36, -h, w * .17, h * 2); cx.restore(); } cx.restore(); cx.strokeStyle = '#2f9a37'; cx.stroke(); sp('estrela', 0, 4, w / 230); }
        else { cx.fillStyle = FU[c.b]; cx.fill(); cx.strokeStyle = c.ok ? '#dba30f' : '#5a93c4'; cx.stroke(); var m = SP[c.b], s = min(w * .8 / m[2], h * .78 / m[3]); sp(c.b, -(m[0] + m[2] / 2) * s, -(m[1] + m[3] / 2) * s, s, c.ok && T - c.ok < 1.2 ? T * 9 : 0); } cx.restore();
      });
    }
  };
})();

/* ============ 9. QUEBRA-CABEÇA ============ */
(function () {
  var g, CE = ['jardim', 'bola', 'acampar', 'patinete', 'pintura', 'barco', 'praia', 'banho', 'neve', 'arvore'], FI = {};
  function img(n, f) { if (FI[n]) return f(FI[n]); var i = new Image(); i.onload = function () { FI[n] = i; f(i); }; i.src = 'v3/cena-' + n + '.webp?v=5'; }
  function lado(c, x0, y0, x1, y1, s) { if (!s) { c.lineTo(x1, y1); return; } var dx = x1 - x0, dy = y1 - y0, nx = dy * s, ny = -dx * s, P = function (u, v) { return [x0 + dx * u + nx * v, y0 + dy * u + ny * v]; }, B = function (a, b, d) { c.bezierCurveTo(a[0], a[1], b[0], b[1], d[0], d[1]); }; c.lineTo.apply(c, P(.36, 0)); B(P(.44, .02), P(.38, .1), P(.36, .13)); B(P(.31, .26), P(.69, .26), P(.64, .13)); B(P(.62, .1), P(.56, .02), P(.64, 0)); c.lineTo(x1, y1); }
  function monta(im) {
    var gr = [[2, 2], [3, 2], [3, 3], [4, 3], [4, 4], [5, 4]][min(NV - 1, 5)], c = gr[0], l = gr[1], w = 960 / c, h = 720 / l, V = [], Z = []; for (var j = 0; j < l; j++) { V[j] = []; Z[j] = []; for (var i = 0; i < c; i++) { V[j][i] = i < c - 1 ? pick([-1, 1]) : 0; Z[j][i] = j < l - 1 ? pick([-1, 1]) : 0; } }
    g.c = c; g.l = l; g.p = []; g.im = im; var M = .28 * max(w, h);
    for (j = 0; j < l; j++) for (i = 0; i < c; i++) { var k = document.createElement('canvas'), q = .75; k.width = (w + 2 * M) * q; k.height = (h + 2 * M) * q; var x = k.getContext('2d'); x.scale(q, q); x.translate(M, M); x.beginPath(); x.moveTo(0, 0); lado(x, 0, 0, w, 0, j ? -Z[j - 1][i] * -1 * -1 : 0); lado(x, w, 0, w, h, V[j][i]); lado(x, w, h, 0, h, Z[j][i]); lado(x, 0, h, 0, 0, i ? -V[j][i - 1] : 0); x.closePath(); var vz = document.createElement('canvas'); vz.width = k.width; vz.height = k.height; x.fillStyle = '#e9dfc6'; x.fill(); x.lineWidth = 5; x.strokeStyle = '#fffaf0'; x.stroke(); x.lineWidth = 2; x.strokeStyle = 'rgba(120,96,48,.45)'; x.stroke(); vz.getContext('2d').drawImage(k, 0, 0); x.save(); x.clip(); x.drawImage(im, -i * w, -j * h, 960, 720); x.restore(); x.lineWidth = 7; x.strokeStyle = 'rgba(255,255,255,.92)'; x.stroke(); x.lineWidth = 2.5; x.strokeStyle = 'rgba(22,64,107,.45)'; x.stroke(); g.p.push({ i: i, j: j, k: k, v: vz, w: w, h: h, M: M, ok: 0 }); }
    g.or = mix(g.p.map(function (p, i) { return i; })); JOGOS.quebra.muda(1); g.pr = 1; g.t0 = T; relogio(max(30, c * l * max(6, 13 - NV)));
  }
  JOGOS.quebra = {
    _p: function () { return g.p; }, sp: ['estrela', 'nuvem'], fala: 'i_quebra2', ini: function () { g = { p: [], n: 0 }; var u = pega('jj2_ce', 0) % CE.length; guarda('jj2_ce', u + 1); img(CE[u], monta); },
    muda: function () {
      if (!g || !g.im) return; var p = W < 900, bw = p ? W - 60 : min(W * .54, (H - TOPO - 50) * 4 / 3), bh; if (p) bw = min(bw, (H * .46) * 4 / 3); bh = bw * .75; g.bk = bw / 960; g.bx = p ? (W - bw) / 2 : max(24, W * .3 - bw / 2); g.by = p ? TOPO + 14 : TOPO + (H - TOPO - bh) / 2; 
      var ax = p ? 20 : g.bx + bw + 24, ay = p ? g.by + bh + 24 : TOPO + 10, aw = p ? W - 40 : W - ax - 16, ah = H - ay - 16, n = g.p.length, me = [1, 1, 0]; for (var c = 1; c <= n; c++) { var q = min(aw / c / g.p[0].w, ah / Math.ceil(n / c) / g.p[0].h) * .82; if (q > me[2]) me = [c, Math.ceil(n / c), q]; } g.ek = min(me[2], g.bk);
      g.or.forEach(function (ix, o) { var k = g.p[ix]; k.hx = ax + aw * (o % me[0] + .5) / me[0]; k.hy = ay + ah * (Math.floor(o / me[0]) + .5) / me[1]; if (!k.ok && k !== g.s) { k.x = k.hx; k.y = k.hy; k.s = g.ek; } });
    },
    alvo: function (k) { return [g.bx + (k.i + .5) * k.w * g.bk, g.by + (k.j + .5) * k.h * g.bk]; },
    dn: function (x, y) { if (!g.pr) return; var d = 1e9, b = null; g.p.forEach(function (k) { if (k.ok) return; var q = Math.hypot(k.x - x, k.y - y); if (q < d && abs(k.x - x) < k.w * k.s * .75 + 16 && abs(k.y - y) < k.h * k.s * .75 + 16) { d = q; b = k; } }); if (b) { g.s = b; g.dx = b.x - x; g.dy = b.y - y; som.toque(); } },
    mv: function (x, y, d) { if (g.s && d) { g.s.x = x + g.dx; g.s.y = y + g.dy; } },
    up2: function () { var k = g.s; g.s = null; if (!k) return; var a = this.alvo(k); if (Math.hypot(k.x - a[0], k.y - a[1]) < max(60, k.w * g.bk * .42)) { k.ok = T; g.n++; som.certo(); estrela(); solta(a[0], a[1], 14, CF); barra(g.n / g.p.length); if (g.n >= g.p.length) { g.fim = T; daqui(1, function () { ganhou('q_fim'); }); } else if (g.n % 2) falar('q_peca'); } else { k.vol = 1; som.toque(); } },
    up: function (dt) { var me = this; g.p.forEach(function (k) { var q = min(1, dt * 12); if (k === g.s) { k.s += (g.bk * 1.04 - k.s) * q; return; } if (k.ok) { var a = me.alvo(k); k.x += (a[0] - k.x) * q; k.y += (a[1] - k.y) * q; k.s += (g.bk - k.s) * q; } else { k.x += (k.hx - k.x) * q; k.y += (k.hy - k.y) * q; k.s += (g.ek - k.s) * q; } }); },
    dr: function () {
      ceu('#ffd98a', '#fff3d6', H); cx.fillStyle = 'rgba(255,255,255,.35)'; for (var i = 0; i < 9; i++) { cx.beginPath(); cx.arc((i * 211 + 60) % W, (i * 337 + T * 12) % (H + 200) - 100, 40 + i * 7, 0, TAU); cx.fill(); } if (!g.pr) return;
      var bw = 960 * g.bk, bh = 720 * g.bk; cx.fillStyle = '#fff'; rr(g.bx - 12, g.by - 12, bw + 24, bh + 24, 26); cx.fill(); cx.lineWidth = 7; cx.strokeStyle = '#dba30f'; cx.stroke(); g.p.forEach(function (k) { if (k.ok && T - k.ok > .3) return; var vw = (k.w + 2 * k.M) * g.bk, vh = (k.h + 2 * k.M) * g.bk; cx.drawImage(k.v, g.bx + (k.i + .5) * k.w * g.bk - vw / 2, g.by + (k.j + .5) * k.h * g.bk - vh / 2, vw, vh); }); /* so o espaco vazio, sem o desenho por baixo */ if (g.fim) { cx.globalAlpha = cl((T - g.fim) * 2); cx.drawImage(g.im, g.bx, g.by, bw, bh); cx.globalAlpha = 1; }
      if (g.fim && T - g.fim > .5) return; g.p.slice().sort(function (a, b) { return (a === g.s ? 1 : 0) - (b === g.s ? 1 : 0) || (b.ok ? 1 : 0) - (a.ok ? 1 : 0); }).forEach(function (k) { var w = k.w + 2 * k.M, h = k.h + 2 * k.M; cx.save(); cx.translate(k.x, k.y); if (!k.ok) cx.rotate(k === g.s ? .03 * sin(T * 6) : .025 * sin(T * 1.8 + k.i * 2 + k.j)); if (k === g.s) { cx.shadowColor = 'rgba(22,64,107,.45)'; cx.shadowBlur = 24; cx.shadowOffsetY = 14; } cx.scale(k.s, k.s); cx.drawImage(k.k, -w / 2, -h / 2, w, h); cx.restore(); });
    }
  };
})();

/* ============ 10. BANDA DO JUJU ============ */
(function () {
  var g, N = { d: 261.6, r: 293.7, m: 329.6, f: 349.2, s: 392, l: 440, x: 493.9 }, M_ = [
    { b: 108, mel: 'm.s.D.s.l.s.m...f.l.s.m.r.m.d...', ar: 'dmsDsmsm fldDlflf sxrRxrxr dmsDsmsm'.replace(/ /g, ''), bx: ['d', 'f', 's', 'd'] },
    { b: 120, mel: 'd.d.m.s.s.l.s...m.m.s.D.l.s.m...', ar: 'dsmsdsms ldmldmld flDlflDl sxrxsxrx'.replace(/ /g, ''), bx: ['d', 'l', 'f', 's'] },
    { b: 96, mel: 's.m.s.D...l.s...f.m.r.d...m.d...', ar: 'dmsmdmsm smrmsmrm flDlflDl dmsDsmdm'.replace(/ /g, ''), bx: ['d', 's', 'f', 'd'] }];
  function hz(c) { return c === c.toUpperCase() ? N[c.toLowerCase()] * 2 : N[c]; }
  var BD = ['macaco', 'elefante', 'girafa', 'tartaruga', 'pinguim', 'caranguejo'];
  function toca(n, p, t, m) {
    var o = g.gn, q = p % 16, c = Math.floor(p / 16) % 4, v = p % 32;
    if (n === 'macaco') { if (q % 8 === 0) { nota(130, .22, 'sine', .55, t, 48, o); g.bt[n] = t; } if (q % 8 === 4) { chiado(.14, .28, 1700, t, 'highpass', o); nota(210, .1, 'triangle', .2, t, 130, o); g.bt[n] = t; } if (q === 10) nota(130, .16, 'sine', .4, t, 55, o); }
    if (n === 'elefante' && q % 4 === 0) { var b = N[m.bx[c]] / 2 * (q % 8 === 4 ? 1.5 : 1); nota(b, .3, 'sawtooth', .1, t, 0, o); nota(b, .32, 'sine', .3, t, 0, o); g.bt[n] = t; }
    if (n === 'girafa') { var k = m.mel[v]; if (k !== '.') { nota(hz(k) * 2, .34, 'sine', .15, t, 0, o); nota(hz(k) * 4, .2, 'sine', .03, t, 0, o); g.bt[n] = t; } }
    if (n === 'tartaruga' && q % 2 === 0) { var a = m.ar[(c * 8 + q / 2) % 32]; nota(hz(a), .2, 'triangle', .15, t, 0, o); nota(hz(a) * 3, .06, 'sine', .05, t, 0, o); if (q % 4 === 0) g.bt[n] = t; }
    if (n === 'pinguim' && (q === 0 || q === 6 || q === 12)) { nota(hz(m.ar[(c * 8 + q / 2) % 32]) * 4, .8, 'sine', .08, t, 0, o); g.bt[n] = t; }
    if (n === 'caranguejo') { if (q % 2 === 0) chiado(.035, q % 4 === 2 ? .3 : .15, 5200, t, 'highpass', o); if (q % 8 === 6 || q % 8 === 4) { nota(1900, .04, 'square', .06, t, 1500, o); } if (q % 4 === 0) g.bt[n] = t; }
  }
  JOGOS.banda = {
    livre: 1, semrank: 1, sp: BD.concat(['juju-pula', 'nuvem', 'tambor']), fala: 'i_banda',
    ini: function () { ac(); g = { on: {}, p: 0, q: 0, m: (NV - 1) % 3, bt: {}, ga: 0 }; if (AC) { g.gn = AC.createGain(); g.gn.gain.value = .85; g.gn.connect(MG); g.q = AC.currentTime + .1; } this.muda(); var me = this; g.iv = setInterval(function () { me.agenda(); }, 60); },
    sai: function () { clearInterval(g.iv); if (g.gn) try { g.gn.disconnect(); } catch (e) {} },
    agenda: function () { if (!AC || !g.gn || AC.state !== 'running') return; var m = M_[g.m], d = 60 / m.b / 4; if (g.q < AC.currentTime - .3) g.q = AC.currentTime + .05; g.gn.gain.value = FALANDO ? .35 : .85; while (g.q < AC.currentTime + .16) { for (var n in g.on) if (g.on[n]) toca(n, g.p, g.q, m); if (g.p % 4 === 0) g.bt._ = g.q; g.p++; g.q += d; } },
    muda: function () { if (!g) return; var p = W < 900; g.ps = BD.map(function (n, i) { return p ? [W * [.25, .71][i % 2], lp(TOPO + 640, H - 60, Math.floor(i / 2) / 2)] : [W * [.11, .245, .36, .765, .64, .885][i], H - [190, 48, 200, 48, 200, 190][i]]; }); g.k = p ? .86 : min(1.05, W / 1350); g.j = p ? [W / 2, TOPO + 330] : [W / 2, H - 70]; },
    dn: function (x, y) {
      if (Math.hypot(x - g.j[0], y - g.j[1] + 110) < 105) { g.m = (g.m + 1) % 3; som.certo(); festa(g.j[0], g.j[1] - 160, 18); return; } var b = null, d = 175; g.ps.forEach(function (p, i) { var q = Math.hypot(p[0] - x, p[1] - 110 - y); if (q < d) { d = q; b = BD[i]; } }); if (!b) return;
      g.on[b] = !g.on[b]; som.toque(); var i = BD.indexOf(b); if (g.on[b]) { solta(g.ps[i][0], g.ps[i][1] - 150, 14, CF); calar(); } if (BD.every(function (n) { return g.on[n]; }) && !g.ga) { g.ga = 1; estrela(5); festa(W * .3, H * .3, 40); festa(W * .7, H * .3, 40); falar('banda_fim'); }
    },
    up: function (dt) { if (AC && Math.random() < dt * 5) { var L = BD.filter(function (n) { return g.on[n]; }); if (L.length) { var i = BD.indexOf(pick(L)), p = g.ps[i]; PA.push({ x: p[0] + rnd(-60, 60), y: p[1] - 230 * g.k, vx: rnd(-30, 30), vy: -120, r: 44, c: pick(CF), t: 0, d: 1.2, g: 0, s: pick(['♪', '♫']) }); } } },
    bate: function (n) { if (!AC) return 0; var t = g.bt[n]; return t === undefined ? 0 : max(0, 1 - max(0, AC.currentTime - t) / .24) * (AC.currentTime >= t ? 1 : 0); },
    dr: function () {
      var me = this, ch = W < 900 ? TOPO + 250 : H - 300, n = BD.filter(function (b) { return g.on[b]; }).length; cx.fillStyle = dg(0, ch + 40, '#3a5fb8', '#8f7be0'); cx.fillRect(0, 0, W, H); for (var i = 0; i < 34; i++) { cx.fillStyle = 'rgba(255,255,255,' + (.35 + .4 * abs(sin(T * 1.5 + i))) + ')'; cx.beginPath(); cx.arc((i * 191 + 40) % W, TOPO + (i * 83) % max(60, ch - TOPO), 2.5 + i % 3, 0, TAU); cx.fill(); }
      cx.fillStyle = dg(ch, H, '#ffcf8a', '#e8a35a'); cx.beginPath(); cx.moveTo(0, ch + 50); cx.quadraticCurveTo(W / 2, ch - 30, W, ch + 50); cx.lineTo(W, H); cx.lineTo(0, H); cx.fill(); cx.strokeStyle = '#c47f36'; cx.lineWidth = 8; cx.beginPath(); cx.moveTo(0, ch + 50); cx.quadraticCurveTo(W / 2, ch - 30, W, ch + 50); cx.stroke();
      for (i = 0; i < 11; i++) { var x = W * (i + .5) / 11, y = TOPO + 24 + 26 * sin(PI * (i + .5) / 11), a = n && me.bate('_') > .2 && i % 2 === g.p % 8 >> 2; cx.fillStyle = CF[i % 6]; cx.globalAlpha = n ? (a ? 1 : .75) : .5; cx.beginPath(); cx.arc(x, y, a ? 18 : 13, 0, TAU); cx.fill(); } cx.globalAlpha = 1;
      var L = BD.map(function (b, i) { return { b: b, p: g.ps[i] }; }); L.push({ b: 0, p: g.j }); L.sort(function (a, b) { return a.p[1] - b.p[1]; }); L.forEach(function (o) {
        var p = o.p; if (!o.b) { sombra(p[0], p[1], 90); juju('juju-pula', p[0], p[1] - 16 * (n ? me.bate('_') : 0), .48 * g.k, n ? T * M_[g.m].b / 60 * 4 : 0, 0, n ? 'danca' : 'quieto'); return; }
        var B = BI[o.b], on = g.on[o.b], q = on ? me.bate(o.b) : 0, kk = g.k * (o.b === 'girafa' ? .95 : 1); if (on) { cx.fillStyle = 'rgba(255,246,190,.34)'; cx.beginPath(); cx.moveTo(p[0] - 40, 0); cx.lineTo(p[0] + 40, 0); cx.lineTo(p[0] + 150 * g.k, p[1]); cx.lineTo(p[0] - 150 * g.k, p[1]); cx.fill(); cx.fillStyle = 'rgba(255,250,210,.7)'; cx.beginPath(); cx.ellipse(p[0], p[1] + 2, 150 * g.k, 26, 0, 0, TAU); cx.fill(); }
        sombra(p[0], p[1], 105 * g.k); sp(o.b, p[0], p[1] - 30 * q, B.s * kk, on ? T * 6 : 0, { al: 1, rot: on ? .06 * sin(T * M_[g.m].b / 60 * PI) : 0, sx: 1 + .05 * q, sy: 1 - .04 * q }); if (o.b === 'macaco' && on) sp('tambor', p[0], p[1] + 18, .74 * g.k);
        if (!on && T > 5 && !n && o.b === 'macaco') dedo(p[0], p[1] - 130);
      });
    }
  };
})();
