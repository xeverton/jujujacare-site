/* Corre, Juju! — corrida sem fim: pula os obstáculos do chão e escorrega por baixo dos que vêm no alto. Funciona sem internet. */
'use strict';
(function () {
  var TC = ['theo', 'murilo', 'chico', 'felipe', 'liz', 'lizp'], TQ = ['juju'].concat(TC), QUEM = pega('jj2_quem', 'juju'), g, REC = pega('jj2_corre', 0), CH = [['tronco', .74, 74, 62], ['pedra', .98, 78, 60], ['caranguejo', .42, 92, 60], ['tartaruga', .44, 92, 78], ['tambor', .66, 82, 46]], FRU = ['banana', 'maca', 'morango', 'laranja'], S0 = .3, h2 = null;
  function som2() { chiado(.28, .1, 1500, 0, 'lowpass'); }
  JOGOS.corre = {
    livre: 1, sp: TC.map(function (n) { return 'a-' + n; }).concat(['abelha', 'tronco', 'pedra', 'caranguejo', 'tartaruga', 'tambor', 'estrela', 'nuvem', 'arvore', 'moita', 'juju'], FRU), fala: 'quem_corre',
    ini: function () {
      g = { esc: 1, x: 0, v: 330, y: 0, vy: 0, no: 1, ab: 0, abT: 0, seg: 0, vida: 3, inv: 0, ob: [], it: [], prox: 900, n: 0, tom: 0, bt: 0, fl: [] }; $('#est').style.display = ''; h2 = $('#fim h2'); if (!h2.dataset.o) h2.dataset.o = h2.textContent;
      for (var i = 0; i < 26; i++) g.fl.push([rnd(0, 1), rnd(0, 1), rnd(2, 5), rnd(0, 6)]); this.muda();
    },
    sai: function () { if (h2) h2.textContent = h2.dataset.o; },
    muda: function () { if (!g) return; g.ret = W < H; g.b = g.ret ? H * .60 : H * .70; g.px = g.ret ? W * .27 : W * .24; g.by = g.ret ? H - 128 : H - 92; },
    pula: function () { if (g.fim) return; if (g.no) { g.vy = -1010; g.no = 0; g.ab = 0; g.abT = 0; g.seg = 0; som.pula(); solta(g.px, g.b, 7, ['#fff', '#f3e2bd'], { v: 220, r: 10 }); } else g.bt = .13; },
    abaixa: function (seg) { if (g.fim) return; if (!g.ab) som2(); g.ab = 1; g.abT = max(g.abT, .62); g.seg = seg ? 1 : 0; if (!g.no) g.vy = max(g.vy, 1100); },
    dn: function (x, y) { if (g.esc) { var m = 1e9, b = 0; TQ.forEach(function (n, i) { var p = vaga(i), q = Math.hypot(p[0] - x, p[1] - y); if (q < m) { m = q; b = i; } }); if (m < vaga(0)[2] * 1.1) { QUEM = TQ[b]; guarda('jj2_quem', QUEM); g.esc = 0; T = 0; TIMERS = []; som.certo(); falar('i_corre'); } return; } g.d0 = [x, y]; g.q = 0; if (x < W * .5 && y > g.by - 100) { this.abaixa(1); g.q = 1; } else if (x >= W * .5 && y > g.by - 100) { this.pula(); g.q = 1; } else { this.pula(); } },
    mv: function (x, y, on) { if (!g.esc && on && g.d0 && !g.q && y - g.d0[1] > 46) { g.q = 1; this.abaixa(1); } },
    up2: function () { g.seg = 0; g.d0 = null; },
    tecla: function (k) { if (g.esc) { if (k === ' ') { var p = vaga(TQ.indexOf(QUEM)); this.dn(p[0], p[1]); } return; } if (k === ' ' || k === 'ArrowUp') this.pula(); if (k === 'ArrowDown') this.abaixa(0); },
    up: function (dt) {
      if (g.esc) { g.par = 1; return; } if (T < 1.2 && !g.foi) { g.par = 1; } else { g.foi = 1; g.par = 0; }
      if (!g.fim) g.v = min(780, 330 + g.x / 60 * .62); var v = g.par ? 0 : g.v * (g.tom > 0 ? .35 : 1) * (g.fim ? max(0, 1 - (T - g.fim) * 1.6) : 1); g.vv = v; g.x += v * dt; g.inv = max(0, g.inv - dt); g.tom = max(0, g.tom - dt); g.bt = max(0, g.bt - dt);
      if (!g.no) { g.vy += (g.ab ? 4200 : 2180) * dt; g.y += g.vy * dt; if (g.y >= 0) { g.y = 0; g.no = 1; g.vy = 0; solta(g.px, g.b, 6, ['#fff', '#f3e2bd'], { v: 200, r: 9 }); if (g.bt > 0 && !g.ab) this.pula(); } }
      if (g.ab) { g.abT -= dt; if (g.abT <= 0 && !g.seg) g.ab = 0; else if (g.no && Math.random() < .5) PA.push({ x: g.px + 40, y: g.b, vx: -160, vy: -rnd(30, 150), r: rnd(6, 12), c: '#f3e2bd', t: 0, d: .45, g: 500, k: 0 }); }
      var m = g.x / 60, X = g.x + W;
      if (!g.fim && X > g.prox) {
        g.n++; var alto = m > 90 && Math.random() < (m > 250 ? .42 : .33), a = [m < 140 ? 3 : 5];
        if (alto) { g.ob.push({ alto: 1, t: Math.random() < .6 ? 'abelha' : 'galho', x: g.prox + 200, f: rnd(0, 6) }); if (Math.random() < .7) for (var i = 0; i < 3; i++) g.it.push({ n: FRU[g.n % 4], x: g.prox + 110 + i * 90, h: 44 }); }
        else { var c = CH[Math.floor(rnd(0, min(CH.length, 2 + Math.floor(m / 110))))], dup = m > 320 && Math.random() < .3 && c[0] !== 'tartaruga'; g.ob.push({ c: c, x: g.prox + 200, f: rnd(0, 6) }); if (dup) g.ob.push({ c: c, x: g.prox + 200 + 104, f: rnd(0, 6) }); if (Math.random() < .75) for (i = -1; i < 2; i++) g.it.push({ n: i ? FRU[g.n % 4] : 'estrela', x: g.prox + 200 + (dup ? 52 : 0) + i * 100, h: 236 - abs(i) * 58 }); }
        g.prox += max(520, g.v * 1.3) + rnd(0, g.v * .8);
      }
      var x0 = g.px, topo = g.ab ? 118 : 226, pe = -g.y;
      g.ob.forEach(function (o) {
        var x = o.x - g.x; if (o.c && (o.c[0] === 'caranguejo') && !g.par) o.x -= 34 * dt; if (g.inv > 0 || g.fim || o.ok) return;
        var bate = o.alto ? abs(x - x0 - (g.ab ? 10 : 0)) < 62 && pe + topo > 152 && pe < 330 : abs(x - x0) < o.c[3] * .62 + 16 && pe < o.c[2] * .62;
        if (bate) { o.ok = 1; g.vida--; g.inv = 1.7; g.tom = .55; som.bate(); solta(x0 + 40, g.b + g.y - 90, 16, ['#ffd23f', '#fff', '#ff8fc0'], { r: 14 }); if (g.vida <= 0) JOGOS.corre.acaba(); else if (!FALANDO) falar('ops'); }
      });
      g.it.forEach(function (i) { if (i.ok) return; var x = i.x - g.x; if (abs(x - x0 - 10) < 74 && i.h > pe - 20 && i.h < pe + topo + 26) { i.ok = 1; som.pega(); estrela(i.n === 'estrela' ? 2 : 1); solta(x, g.b - i.h, 8, ['#ffd23f', '#fff', '#ff8fc0'], { v: 280 }); } });
      g.ob = g.ob.filter(function (o) { return o.x > g.x - 300; }); g.it = g.it.filter(function (o) { return !o.ok && o.x > g.x - 200; });
      var c1 = Math.floor(m / 100); if (c1 > (g.c1 || 0) && !g.fim) { g.c1 = c1; som.certo(); txt(W / 2, g.b - 330, c1 * 100 + ' m!', '#ffd23f'); }
    },
    acaba: function () {
      var m = Math.floor(g.x / 60), novo = m > REC; g.fim = T; g.novo = novo; if (novo) { REC = m; guarda('jj2_corre', REC); festa(W * .5, H * .3, 40); som.ganha(); }
      var id = JID; daqui(1.5, function () { FIM = true; falar(novo ? 'recorde' : 'win'); h2.innerHTML = 'Você correu ' + m + ' metros!' + (novo ? '<br><span style="color:#e3263d">Novo recorde!</span>' : '<br><span style="font-size:.7em">Recorde: ' + REC + ' metros</span>'); $('#f-est').textContent = EST; $('#fim').classList.add('on'); $('#f-novo').focus({ preventScroll: true }); });
    },
    dr: function () {
      var m = g.x / 60, no = .5 - .5 * cos(m / 420 * PI), y0 = g.b, n1 = cl((no - .35) / .4); /* dia -> noite -> dia */
      ceu('#8fd6ff', '#eafaff', y0 - 60); if (n1 > 0) { cx.globalAlpha = n1 * .9; ceu('#1d2a5e', '#5a6fb0', y0 - 60); cx.globalAlpha = n1; cx.fillStyle = '#fff'; g.fl.forEach(function (f) { var q = .5 + .5 * sin(T * 2 + f[3]); cx.globalAlpha = n1 * (.4 + .6 * q); cx.beginPath(); cx.arc(f[0] * W, TOPO + f[1] * (y0 * .55), f[2], 0, TAU); cx.fill(); }); cx.globalAlpha = 1; }
      var sx = W * .8, sy = TOPO + 90; cx.globalAlpha = 1 - n1; cx.fillStyle = '#ffe066'; cx.beginPath(); cx.arc(sx, sy, 46, 0, TAU); cx.fill(); cx.globalAlpha = 1;
      repete('nuvem', TOPO + 170, .55, g.x * .05 + T * 6, 520); morro(y0 - 70, 120, '#cfeeb6', g.x * .10, .005); morro(y0 - 36, 80, '#b4e39c', g.x * .22, .008); repete('arvore', y0 - 8, .72, g.x * .42, 330);
      if (n1 > 0) { cx.fillStyle = 'rgba(24,34,90,' + n1 * .42 + ')'; cx.fillRect(0, 0, W, y0 - 20); cx.globalAlpha = n1; cx.fillStyle = 'rgba(255,246,200,.25)'; cx.beginPath(); cx.arc(sx, sy, 62, 0, TAU); cx.fill(); cx.fillStyle = '#fff3bf'; cx.beginPath(); cx.arc(sx, sy, 42, 0, TAU); cx.fill(); cx.globalAlpha = 1; }
      cx.fillStyle = dg(y0 - 26, H, '#8fd163', '#5dae3e'); cx.fillRect(0, y0 - 26, W, H); cx.fillStyle = dg(y0 - 12, y0 + 76, '#f3dba6', '#dfbb78'); cx.fillRect(0, y0 - 12, W, 92); cx.fillStyle = '#c99c57'; cx.fillRect(0, y0 + 76, W, 7); cx.fillStyle = '#fbe9c2'; cx.fillRect(0, y0 - 14, W, 6);
      cx.fillStyle = 'rgba(170,120,60,.35)'; for (var i = 0; i < 12; i++) { var X = ((i * 191 - g.x) % (W + 260) + W + 260) % (W + 260) - 130; cx.beginPath(); cx.ellipse(X, y0 + 24 + (i % 3) * 18, 26 + i % 4 * 7, 5, 0, 0, TAU); cx.fill(); }
      repete('moita', y0 + 150, .3, g.x * 1.15, 470);
      if (n1 > 0) { cx.fillStyle = 'rgba(24,34,90,' + n1 * .26 + ')'; cx.fillRect(0, y0 - 26, W, H); }
      g.it.forEach(function (i) { var x = i.x - g.x; if (x < -90 || x > W + 90) return; sp(i.n, x, y0 - i.h + 6 * sin(T * 4 + i.x), i.n === 'estrela' ? .52 : .4, 0, { rot: .12 * sin(T * 3 + i.x) }); });
      g.ob.forEach(function (o) { var x = o.x - g.x; if (x < -240 || x > W + 260) return; if (o.alto) (o.t === 'abelha' ? abelha : galho)(x, y0 - 196 + (o.t === 'abelha' ? 7 * sin(T * 5 + o.f) : 0), T + o.f); else { sombra(x, y0 + 4, o.c[3] * 1.2); sp(o.c[0], x, y0 + 6, o.c[1], T * 9 + o.f * 5, o.c[0] === 'tartaruga' ? { flip: 1 } : 0); } });
      if (g.esc) return escolhe(); jacare(y0); vidas(); botoes();
      var mt = Math.floor(m); cx.textAlign = 'center'; cx.lineJoin = 'round'; if (T > 2.8 || g.ret) escreve(mt + ' m', W / 2, TOPO + 46, 58, '#fff', '#16406b', 12); if (T > 2.8 || g.ret) escreve('Recorde: ' + max(REC, mt) + ' m', W / 2, TOPO + 92, 26, '#fff', '#16406b', 7);
      if (T < 3) { var k = T < .5 ? volta(T / .5) : 1, al = cl((3 - T) * 2); cx.globalAlpha = al; cx.save(); cx.translate(W / 2, y0 - (g.ret ? 380 : 318)); cx.scale(k, k); escreve('CORRE, ' + { juju: 'JUJU', theo: 'THEO', murilo: 'MURILO', chico: 'CHICO', felipe: 'FELIPE', liz: 'LIZ', lizp: 'LIZ' }[QUEM] + '!', 0, 0, g.ret ? 76 : 92, '#ffd23f', '#b3331b', 18); cx.restore(); cx.globalAlpha = 1; }
    }
  };
  function escreve(t, x, y, z, c, o, l) { cx.font = '800 ' + z + 'px "Baloo 2",sans-serif'; cx.textAlign = 'center'; cx.lineJoin = 'round'; cx.strokeStyle = o; cx.lineWidth = l; cx.strokeText(t, x, y); cx.fillStyle = c; cx.fillText(t, x, y); }
  function jacare(y0) {
    g.a = (g.a || 0) + ((g.ab ? 1 : 0) - (g.a || 0)) * .28; var a = g.a, x = g.px, y = y0 + 6 + g.y; sombra(x, y0 + 8, 78 * cl(1 + g.y / 500, .4, 1), .2); if (g.inv > 0 && !g.fim && Math.floor(T * 14) % 2) cx.globalAlpha = .45;
    var md = g.fim ? (T - g.fim < .7 ? 'tombo' : g.novo ? 'festa' : 'quieto') : g.tom > 0 ? 'tombo' : g.par ? 'quieto' : g.ab ? 'desliza' : !g.no ? 'pulo' : 'corre';
    if (QUEM !== 'juju') { var f = md === 'corre' ? T * 17 : md === 'pulo' ? 2 : md === 'festa' || md === 'quieto' ? 6 : 3, pu = md === 'festa' ? 26 * abs(sin(T * 8)) : 0; sp('a-' + QUEM, x + 62 * a, y - 58 * a - pu, .49, f, { rot: -1.24 * a + (md === 'corre' ? .07 : md === 'pulo' ? -.06 : md === 'tombo' ? .16 * sin(T * 22) : 0) }); cx.globalAlpha = 1; return; }
    juju('juju', x + 62 * a, y - 58 * a, S0 / .67, T * 12, 0, md, { id: 'corre', vel: g.vv || 0, rot: -1.24 * a, v: 0 }); cx.globalAlpha = 1;
  }
  function vaga(i) { var r = g.ret, R = r ? min(W * .136, (H - TOPO) * .1) : min(W / 16.5, H * .16), l = r ? [[.5, 0], [.2, 1], [.5, 1], [.8, 1], [.2, 2], [.5, 2], [.8, 2]][i] : [i, 0]; return r ? [W * l[0], TOPO + 250 + l[1] * R * 2.75, R] : [W * (.08 + .14 * i), H * .56, R]; }
  function escolhe() {
    cx.fillStyle = 'rgba(18,58,110,.5)'; cx.fillRect(0, 0, W, H); escreve('Quem vai correr?', W / 2, g.ret ? TOPO + 78 : H * .28, g.ret ? 76 : 84, '#ffd23f', '#16406b', 16);
    TQ.forEach(function (n, i) { var p = vaga(i), R = p[2] * volta((T - i * .06) / .4), eu = n === QUEM; if (R <= 2) return; R *= eu ? 1.06 + .03 * sin(T * 5) : 1; cx.fillStyle = 'rgba(10,30,70,.25)'; cx.beginPath(); cx.arc(p[0], p[1] + 9, R, 0, TAU); cx.fill(); cx.fillStyle = ['#d9f5cd', '#dfe7ff', '#d9f0ff', '#ffe9cc', '#e2f6d5', '#ffe0ec', '#ece0ff'][i]; cx.beginPath(); cx.arc(p[0], p[1], R, 0, TAU); cx.fill(); cx.save(); cx.clip();
      if (n === 'juju') juju('juju', p[0], p[1] + R * 1.5, R / 235 , 0, 0, 'quieto', { id: 'esc', vel: 0 }); else sp('a-' + n, p[0] - R * .04, p[1] + R * 2.35, R / 158, 6 + (eu ? T * 8 : 0)); cx.restore(); cx.lineWidth = R * .09; cx.strokeStyle = eu ? '#ffd23f' : '#fff'; cx.beginPath(); cx.arc(p[0], p[1], R, 0, TAU); cx.stroke(); escreve({ juju: 'Juju', theo: 'Theo', murilo: 'Murilo', chico: 'Chico', felipe: 'Felipe', liz: 'Liz Santana', lizp: 'Liz Pinho' }[n], p[0], p[1] + R * 1.36, R * .36, '#fff', '#16406b', 8); });
  }
  function vidas() { for (var i = 0; i < 3; i++) { var x = 46 + i * 58, y = TOPO + 40, s = i < g.vida ? 1 + (g.vida === 1 ? .1 * sin(T * 7) : 0) : .9; cx.save(); cx.translate(x, y); cx.scale(s, s); cx.beginPath(); cx.moveTo(0, 20); cx.bezierCurveTo(-40, -6, -20, -34, 0, -13); cx.bezierCurveTo(20, -34, 40, -6, 0, 20); cx.closePath(); cx.fillStyle = i < g.vida ? '#ff4a5c' : 'rgba(255,255,255,.55)'; cx.fill(); cx.lineWidth = 6; cx.lineJoin = 'round'; cx.strokeStyle = i < g.vida ? '#a8203a' : 'rgba(80,110,150,.5)'; cx.stroke(); cx.restore(); } }
  function botoes() { var w = min(300, W / 2 - 34), h = g.ret ? 124 : 96, y = g.by; [[W * .25, 'ABAIXAR', '#3fb8ef', '#1c6f9e', 1, g.ab], [W * .75, 'PULAR', '#ff9f2e', '#b8650a', -1, !g.no]].forEach(function (b) { var p = b[5] ? 6 : 0; cx.fillStyle = b[3]; rr(b[0] - w / 2, y - h / 2 + 8, w, h, h / 2); cx.fill(); cx.fillStyle = b[2]; rr(b[0] - w / 2, y - h / 2 + p, w, h, h / 2); cx.fill(); cx.lineWidth = 5; cx.strokeStyle = b[3]; cx.stroke(); cx.save(); cx.translate(b[0] - w * .33, y + p); cx.scale(1, b[4]); cx.beginPath(); cx.moveTo(-17, -4); cx.lineTo(0, 16); cx.lineTo(17, -4); cx.moveTo(0, 14); cx.lineTo(0, -18); cx.strokeStyle = '#fff'; cx.lineWidth = 9; cx.lineCap = cx.lineJoin = 'round'; cx.stroke(); cx.restore(); escreve(b[1], b[0] + w * .09, y + 13 + p, w < 280 ? 34 : 40, '#fff', b[3], 6); }); }
  /* abelhinha simpática e galho baixo: passe por baixo! */
  function abelha(x, y, t) { sp('abelha', x, y - 22, .70, t * 28, { flip: 1, rot: .06 * sin(t * 4) }); }
  function galho(x, y, t) {
    cx.save(); cx.translate(x, y); cx.lineCap = 'round'; cx.lineJoin = 'round'; [['#7a4b20', 17], ['#a9713a', 9]].forEach(function (l) { cx.strokeStyle = l[0]; cx.lineWidth = l[1]; cx.beginPath(); cx.moveTo(-34, -900); cx.quadraticCurveTo(-46, -300, -40, -40); cx.moveTo(38, -900); cx.quadraticCurveTo(52, -300, 40, -40); cx.stroke(); });
    var b = 3 * sin(t * 2); [[-62, -22, 40], [62, -22, 40], [0, -44, 48], [-32, 2, 38], [34, 2, 38]].forEach(function (c) { cx.beginPath(); cx.arc(c[0] + b, c[1], c[2] + 5, 0, TAU); cx.fillStyle = '#2f7d2c'; cx.fill(); }); [[-62, -22, 40], [62, -22, 40], [0, -44, 48], [-32, 2, 38], [34, 2, 38]].forEach(function (c, i) { cx.beginPath(); cx.arc(c[0] + b, c[1], c[2], 0, TAU); cx.fillStyle = i % 2 ? '#5cbb4b' : '#4fae41'; cx.fill(); }); [[-46, -30], [22, -60], [50, 0], [-14, 6]].forEach(function (c) { cx.fillStyle = '#f58fc4'; for (var i = 0; i < 5; i++) { cx.beginPath(); cx.arc(c[0] + b + 7 * cos(i * TAU / 5), c[1] + 7 * sin(i * TAU / 5), 6, 0, TAU); cx.fill(); } cx.fillStyle = '#ffe066'; cx.beginPath(); cx.arc(c[0] + b, c[1], 5, 0, TAU); cx.fill(); }); cx.restore();
  }
  window._corre = function () { return g; };
})();
