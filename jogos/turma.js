/* Jogos da turma: Chute a Gol do Chico, Patinete do Felipe e Estrelas do Murilo */
'use strict';
function letra(t, x, y, z, c, o, l) { cx.font = '800 ' + z + 'px "Baloo 2",sans-serif'; cx.textAlign = 'center'; cx.lineJoin = 'round'; if (l) { cx.strokeStyle = o; cx.lineWidth = l; cx.strokeText(t, x, y); } cx.fillStyle = c; cx.fillText(t, x, y); }

/* ============ CHUTE A GOL ============ */
(function () {
  var g, VAL = { 0: 10, 1: 20, 2: 50 }, COR = { 10: '#3fb8ef', 20: '#ff9f2e', 50: '#ff4a5c' }, TO = ['t-theo', 't-murilo', 't-felipe', 't-liz', 't-lizp'], BR = 0;
  function alvos() { var C = mix([-2, -1, 1, 2]).slice(0, NV < 4 ? 2 : 1); C.push(0); g.al = C.map(function (c) { return { c: c, u: c * .178, v: c === 0 ? .8 : pick(NV < 2 ? [.62] : [.3, .74]), p: VAL[abs(c)], t: T, ok: 0 }; }); }
  function pt(u, v) { return [g.gx + u * g.gw, g.gy - v * g.gh]; }
  function ra_() { return g.on ? .075 : (52 / g.gw * (g.p ? 1 : 1.05) + .012) * g.am; }
  JOGOS.gol = {
    pin: ['p-ceu', 'p-longe', 'p-grama'],
    sp: ['chico-costas', 'a-chico', 'bola', 'nuvem', 'juju'].concat(TO), fala: 'i_gol2',
    ini: function (nv) { g = { am: max(.6, .95 - nv * .05), pts: 0, meta: min(400, 100 + 50 * (nv - 1)), ch: 0, f: 0, t0: 0, fa: 0, ax: 0, net: -9, w: min(3.4, 1.25 + nv * .17), amp: nv < 3 ? .46 : min(.62, .5 + nv * .012), gv: nv < 2 ? 0 : min(2.2, .55 + nv * .16), ga: min(.3, .1 + nv * .025), gk: 0, tor: -9 }; if (window.AMG && AMG.jogando) { g.on = 1; g.w = 1.5; g.amp = .46; g.gv = g.ga = 0; g.am = 1; g.meta = 1e9; } this.muda(); alvos(); },
    muda: function () {
      if (!g) return; var p = W < 900; g.p = p; g.gx = W / 2; g.gw = p ? min(W * .88, H * .62) : min(W * .56, 800); g.gy = p ? lp(TOPO, H, .5) : H * .56; g.gh = min(g.gw * .46, g.gy - TOPO - (p ? 190 : 34)); g.bx = W / 2; g.by = p ? lp(TOPO, H, .84) : H - 92; g.cs = p ? min(.72, H / 2000) : .52; g.br = g.cs * .42; g.jk = g.gh / 534 * .5;
    },
    dn: function () { if (g.f || T < .5 || (g.on && !AMG.minha())) return; g.f = 1; g.t0 = T; g.ax = this.mira(); g.ch++; som.toque(); if (g.on) AMG.chutei(g.ax, g.al.map(function (a) { return [a.c, a.u, a.v]; })); },
    /* partida com amigos: mostra aqui o chute que o amigo deu no aparelho dele */
    mostra: function (x, al) { g.al = al.map(function (a) { return { c: a[0], u: a[1], v: a[2], p: VAL[abs(a[0])], t: T, ok: 0 }; }); g.f = 1; g.t0 = T + .5; g.ax = x; }, livre_: function () { return !g || !g.f; },
    tecla: function (k) { if (k === ' ' || k === 'ArrowUp') this.dn(); },
    mira: function () { return g.amp * sin(g.fa); },
    up: function (dt) {
      if (!g.f) g.fa += dt * g.w; g.gt = (g.gt || 0) + dt * g.gv; if (g.f < 2) g.gk = g.gv ? g.ga * sin(g.gt * 1.7) : 0;
      if (g.f === 1 && T - g.t0 > .42) {
        g.f = 2; g.t0 = T; som.bate(); solta(g.bx, g.by, 9, ['#fff', '#8fd163'], { v: 260 }); var m = null, d = 9; g.al.forEach(function (a) { var q = abs(a.u - g.ax); if (!a.ok && q < d) { d = q; m = a; } });
        g.al0 = d < ra_() ? m : null; g.fy = g.al0 ? g.al0.v : abs(g.ax) < .1 ? .55 : .3; g.fora = abs(g.ax) > .485; g.sal = !g.fora && (!g.al0 || g.gv && g.al0.v < .68 && abs(g.ax - g.gk) < .085);
      }
      if (g.f === 2 && T - g.t0 >= .55) {
        g.f = 3; g.t0 = T; var P = pt(g.ax, g.fy), pega_ = g.sal;
        if (pega_) { g.r = 'def'; som.pop(); if (g.on) falar('gol_nao'); else perde('gol_nao'); g.def = T; }
        else if (g.fora) { g.r = 'fora'; som.erro(); if (g.on) falar('gol_fora'); else perde('gol_fora'); }
        else { var n = g.al0 ? g.al0.p : g.on ? 0 : 5; g.r = 'gol'; g.net = T; g.tor = T; g.pts += n; if (!g.on) pontos(n); som.certo(); chiado(.5, .16, 900); festa(P[0], P[1], g.al0 ? 34 : 16); txt(P[0], P[1] - 40, '+' + n, '#ffd23f'); if (g.al0) g.al0.ok = T; falar(g.al0 && n === 50 ? 'gol_alvo' : 'gol_sim'); if (!g.on) barra(g.pts / g.meta); }
        var fim = g.pts >= g.meta; daqui(fim ? 1.7 : 1.75, function () { if (FIM) return; if (g.on) { g.f = 0; g.r = ''; alvos(); g.fa = rnd(0, 6); AMG.acabou(); return; } if (fim) { ganhou('gol_fim'); g.tor = T + 99; return; } g.f = 0; g.r = ''; alvos(); g.fa = rnd(0, 6); });
      }
    },
    dr: function () {
      var y0 = g.gy, a = g.gx - g.gw / 2, b = g.gx + g.gw / 2, topo = y0 - g.gh; ceu('#6cc4fb', '#e6f8ff', y0); repete('nuvem', TOPO + 70, .5, T * 7, 470);
      /* torcida: a turma na arquibancada */
      var ay = g.p ? topo - 26 : y0 - 120, L = g.p ? [.1, .3, .5, .7, .9] : [.06, .155, .845, .94], k = g.p ? .4 : .46; cx.fillStyle = dg(ay - 60, y0, '#7f9fe0', '#5a78c4'); rr(-20, ay - (g.p ? 96 : 70), W + 40, y0, 26); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.14)'; for (var q = 0; q < W / 54 + 1; q++) { cx.beginPath(); cx.arc(q * 54 + 12, ay - (g.p ? 62 : 40), 13, 0, TAU); cx.fill(); }
      var fel = T - g.tor < 1.6 || g.tor > T; L.forEach(function (u, i) { var pu = fel ? 34 * abs(sin(T * 8 + i * 1.1)) : 5 * sin(T * 2.4 + i * 1.4); sp(TO[i], W * u, ay + (g.p ? 118 : 128) - pu, k, T * 9 + i * 3); });
      cx.fillStyle = '#2f77d8'; cx.fillRect(0, ay, W, y0 - ay + 6); cx.fillStyle = '#3f8bea'; for (q = 0; q < W / 120 + 1; q++) { cx.beginPath(); cx.moveTo(q * 120, ay); cx.lineTo(q * 120 + 60, ay); cx.lineTo(q * 120 + 30, y0 + 6); cx.lineTo(q * 120 - 30, y0 + 6); cx.fill(); } cx.fillStyle = '#ffd23f'; cx.fillRect(0, ay, W, 8);
      /* gramado em faixas */
      var n = 7, yy = y0 - 6; for (q = 0; q < n; q++) { var y2 = y0 - 6 + (H - y0 + 6) * Math.pow((q + 1) / n, 1.6); if (!q) grama(y0 - 6, 0, 1.3); cx.fillStyle = q % 2 ? 'rgba(20,110,24,.34)' : 'rgba(90,190,50,.26)'; cx.fillRect(0, yy, W, y2 - yy); yy = y2; } cx.fillStyle = dg(y0 - 8, y0 + 60, 'rgba(8,44,20,.42)', 'rgba(8,44,20,0)'); cx.fillRect(0, y0 - 8, W, 68);
      cx.strokeStyle = 'rgba(255,255,255,.85)'; cx.lineWidth = 7; cx.beginPath(); cx.moveTo(0, y0 + 4); cx.lineTo(W, y0 + 4); cx.stroke(); cx.beginPath(); cx.moveTo(a - 60, y0 + 4); cx.lineTo(a - 130, y0 + (g.by - y0) * .5); cx.lineTo(b + 130, y0 + (g.by - y0) * .5); cx.lineTo(b + 60, y0 + 4); cx.stroke(); cx.beginPath(); cx.ellipse(g.bx, g.by + 12, 26, 8, 0, 0, TAU); cx.fillStyle = '#fff'; cx.fill();
      /* rede */
      var ne = T - g.net < .7 ? 22 * sin((T - g.net) * 16) * (1 - (T - g.net) / .7) : 0, m = g.gw * .06; cx.fillStyle = 'rgba(14,34,84,.38)'; cx.beginPath(); cx.moveTo(a, y0); cx.lineTo(a, topo); cx.lineTo(b, topo); cx.lineTo(b, y0); cx.fill(); cx.strokeStyle = 'rgba(255,255,255,.6)'; cx.lineWidth = 2.6; cx.beginPath(); for (q = 0; q <= 16; q++) { var x1 = lp(a, b, q / 16), x2 = lp(a + m, b - m, q / 16); cx.moveTo(x1, topo); cx.quadraticCurveTo(x2, lp(topo, y0, .5) + ne, x2, y0 - 12); } for (q = 1; q < 8; q++) { var yq = lp(topo, y0 - 12, q / 8), r = m * q / 8; cx.moveTo(a + r, yq); cx.quadraticCurveTo(g.gx, yq + ne * 1.4, b - r, yq); } cx.stroke();
      /* alvos */
      var ra = ra_() * g.gw - 8; g.al.forEach(function (o, i) { var P = pt(o.u, o.v), e = o.ok ? 1 - eo((T - o.ok) / .35) : volta((T - o.t - i * .1) / .45), pu = 1 + .05 * sin(T * 5 + i * 2); if (e <= .02) return; cx.save(); cx.translate(P[0], P[1]); cx.scale(e * pu, e * pu); [[1, '#fff'], [.82, COR[o.p]], [.56, '#fff']].forEach(function (c) { cx.fillStyle = c[1]; cx.beginPath(); cx.arc(0, 0, ra * c[0], 0, TAU); cx.fill(); }); cx.lineWidth = 5; cx.strokeStyle = 'rgba(22,64,107,.55)'; cx.beginPath(); cx.arc(0, 0, ra, 0, TAU); cx.stroke(); letra(String(o.p), 0, ra * .24, ra * .72, COR[o.p]); cx.restore(); });
      if (g.f === 3 && g.r === 'gol') bola();
      /* goleiro Juju */
      var kx = g.gx + g.gk * g.gw; if (g.sal && g.f >= 2) kx = lp(kx, g.gx + g.ax * g.gw, g.f === 3 ? 1 : eo((T - g.t0) / .5)); sombra(kx, y0 + 6, 70, .2); juju('juju', kx, y0 + 8, g.jk / .67, 0, 0, g.r === 'def' ? 'festa' : g.r === 'gol' ? 'tombo' : g.f === 2 ? 'achou' : 'espia', { id: 'gol', vel: 0 });
      cx.lineJoin = 'round'; cx.lineCap = 'round'; [['#9fb2cc', 24], ['#fff', 16]].forEach(function (c) { cx.strokeStyle = c[0]; cx.lineWidth = c[1]; cx.beginPath(); cx.moveTo(a, y0 + 4); cx.lineTo(a, topo); cx.lineTo(b, topo); cx.lineTo(b, y0 + 4); cx.stroke(); });
      if (g.f < 3 || g.r !== 'gol') bola(); chico(); if (!g.f && (!g.on || AMG.minha())) seta();
      /* pontos */
      if (g.on) return;
      var pw = g.p ? 300 : 276, px = g.p ? W / 2 : 154, py = g.p ? H - 44 : H - 52; cx.fillStyle = '#16406b'; rr(px - pw / 2, py - 36, pw, 72, 36); cx.fill(); letra(g.pts + ' / ' + g.meta + ' pontos', px, py + 13, 36, '#ffd23f'); if (!g.p) { cx.fillStyle = 'rgba(255,255,255,.92)'; rr(W - 298, py - 30, 268, 60, 30); cx.fill(); letra('Chutes: ' + g.ch, W - 164, py + 11, 32, '#16406b'); }
      if (!g.f && g.ch < 1 && T > 3.6 && abs(g.al.reduce(function (q, o) { return min(q, abs(o.u - g.fa * 0 - JOGOS.gol.mira())); }, 9)) < .05) letra('Toque agora!', g.bx, g.p ? g.by + 98 : g.by - 150, g.p ? 44 : 52, '#fff', '#16406b', 12);
    }
  };
  function seta() {
    var u = JOGOS.gol.mira(), x1 = g.gx + u * g.gw, y1 = g.gy - g.gh * .3, x0 = g.bx, y0 = g.by - 30, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), an = Math.atan2(dy, dx), c = L * .56 + 8 * sin(T * 6), perto = g.al.some(function (o) { return abs(o.u - u) < ra_(); });
    cx.save(); cx.translate(x0, y0); cx.rotate(an); cx.setLineDash([4, 26]); cx.lineCap = 'round'; cx.lineWidth = 11; cx.strokeStyle = 'rgba(255,255,255,.85)'; cx.beginPath(); cx.moveTo(c + 40, 0); cx.lineTo(L - 20, 0); cx.stroke(); cx.setLineDash([]);
    cx.lineJoin = 'round'; cx.beginPath(); cx.moveTo(30, -13); cx.lineTo(c - 44, -24); cx.lineTo(c - 48, -56); cx.lineTo(c + 24, 0); cx.lineTo(c - 48, 56); cx.lineTo(c - 44, 24); cx.lineTo(30, 13); cx.closePath(); cx.lineWidth = 16; cx.strokeStyle = '#fff'; cx.stroke(); cx.lineWidth = 6; cx.strokeStyle = perto ? '#2f9a37' : '#c4570a'; cx.stroke(); cx.fillStyle = perto ? '#5fd45a' : '#ffb13d'; cx.fill(); cx.restore();
  }
  function bola() {
    var x = g.bx, y = g.by, k = g.br, r = 0, som_ = 1; if (g.f >= 2) { var u = g.f === 2 ? cl((T - g.t0) / .55) : 1, P = pt(g.ax, g.fy); if (g.fora) { u = g.f === 2 ? u : 1 + (T - g.t0) * .5; } var e = 1 - Math.pow(1 - min(u, 1), 1.5); x = lp(g.bx, P[0], e); y = lp(g.by, P[1], e) - g.gh * .28 * sin(min(1, u) * PI); k = lp(g.br, g.br * .52, e); r = T * 26; som_ = 1 - e;
      if (g.f === 3) { var q = T - g.t0; if (g.r === 'gol') { y = min(g.gy - 22, P[1] + 900 * q * q); r = q < .5 ? T * 14 : 0; } else if (g.r === 'def') { y = min(g.gy + 60, P[1] + 700 * q * q); x = P[0] + (g.ax > g.gk ? 1 : -1) * 150 * min(q, .8); r = T * 8; k = g.br * .6; } else { x += (g.ax > 0 ? 1 : -1) * 260 * min(q, 1); y = P[1] + 200 * q; k *= 1 - .3 * min(1, q); r = T * 12; } } }
    if (som_ > .1) { cx.globalAlpha = som_; sombra(lp(g.bx, x, 1), lp(g.by + 34 * (g.br / .3), g.gy, 1 - som_) + 0, 40 * som_, .22); cx.globalAlpha = 1; } sp('bola', x, y, k, r);
  }
  function chico() {
    var x = g.bx - (g.p ? 215 : 175), y = g.by + 52, f = 0, xf = g.bx - 44 * g.cs / .6; if (g.f === 1) { var u = cl((T - g.t0) / .3); x = lp(x, xf, u); y -= 12 * abs(sin(u * PI * 2)); f = T - g.t0 > .26 ? 1 : 0; } else if (g.f >= 2) { var q = T - g.t0; x = xf; f = g.f === 2 ? (q < .08 ? 2 : q < .34 ? 3 : 4) : 0; if (g.r === 'gol') y -= 46 * abs(sin(q * 7)); }
    else { x += 3 * sin(T * 2); y -= 4 * abs(sin(T * 3)); } sombra(x, g.by + 47, 78 * g.cs / .6, .2); sp('chico-costas', x, y, g.cs, f);
  }
  window._gol = function () { return g; };
})();

/* ============ PATINETE DO FELIPE ============ */
(function () {
  var g, TC2 = ['t-theo', 't-liz', 't-murilo', 't-lizp', 't-chico'], OB = [['pedra', .8], ['tronco', .74], ['tambor', .8], ['caranguejo', .5]];
  function pr(z) { return 1 / (1 + z * 5.2); } function yy(k) { return g.yh + (g.py - g.yh) * k; } function xx(l, k) { return W / 2 + (l * g.fx + g.cu * (1 - k) * (1 - k)) * k + g.cu * .0; }
  JOGOS.patinete = {
    pin: ['p-ceu', 'p-longe', 'p-grama'],
    sp: TC2.concat(['felipe-pat', 'arvore', 'moita', 'nuvem', 'estrela', 'bandeira', 'juju-pula', 'moita'].concat(OB.map(function (o) { return o[0]; }))), fala: 'i_pat',
    ini: function (nv) {
      var v = .62 + min(nv, 14) * .07, D = v * 30; g = { v: v, D: D, d: 0, l: 0, x: 0, vel: 1, bat: 0, pu: 0, it: [], cu: 0, fim: 0 }; this.muda(); var z = 1.9, ant = 0;
      while (z < D - 1.2) { var livre = pick([-1, 0, 1]), r = Math.random(); if (nv > 0 && r < .16) { g.it.push({ n: 'rampa', l: livre, z: z }); for (var q = 0; q < 4; q++) g.it.push({ n: 'estrela', l: livre, z: z + .13 + q * .13, h: 150 + 50 * sin((q + .5) / 4 * PI) }); z += 1.25; }
        else { [-1, 0, 1].forEach(function (l) { if (l !== livre && Math.random() < min(.95, .5 + nv * .07)) { var o = pick(OB); g.it.push({ n: o[0], s: o[1], l: l, z: z }); } }); for (q = -1; q < 2; q++) g.it.push({ n: 'estrela', l: livre, z: z + q * .15, h: 40 }); z += max(.78, 1.15 - nv * .03) + rnd(0, .25); } }
      g.to = []; TC2.forEach(function (k, i) { if (i > 1 && i < 4) g.to.push({ z: D + .19 + (i >> 1) * .13, l: (i % 2 ? 1 : -1) * (.62 - (i >> 1) * .12), n: k, f: i }); }); 
      g.tot = g.it.length;
    },
    muda: function () { if (!g) return; g.p = W < 900; g.yh = lp(TOPO, H, g.p ? .26 : .3); g.py = H - (g.p ? 190 : 84); g.fx = g.p ? W * .245 : min(W * .2, 270); g.k = g.p ? .74 : .5; },
    vai: function (s) { if (g.fim) return; var n = cl(g.l + s, -1, 1); if (n !== g.l) { g.l = n; som.vira(); } },
    dn: function (x) { g.d0 = x; var fx = W / 2 + g.x * g.fx; this.vai(x > fx ? 1 : -1); }, tecla: function (k) { if (k === 'ArrowLeft') this.vai(-1); if (k === 'ArrowRight') this.vai(1); },
    up: function (dt) {
      g.bat = max(0, g.bat - dt); var al = g.fim ? 0 : g.bat > 0 ? .35 : T < .8 ? .3 : 1; g.vel += (al - g.vel) * min(1, dt * 4); g.d += g.v * g.vel * dt; var ox = g.x; g.x += (g.l - g.x) * min(1, dt * 8); g.vx = (g.x - ox) / max(dt, .001); g.cu = 170 * sin(g.d * .55) * cl(g.d / 3); g.pu = max(0, g.pu - dt / .85); if (!g.fim) barra(g.d / g.D);
      g.it.forEach(function (i) { if (i.ok) return; var z = i.z - g.d; if (z > .035 || z < -.06) return; var no = abs(i.l - g.x) < .5; if (!no) return;
        if (i.n === 'estrela') { if (i.h < 100 || g.pu > 0) { i.ok = 1; som.pega(); estrela(); solta(xx(i.l, 1), g.py - i.h - (g.pu ? 60 : 40), 8, ['#ffd23f', '#fff'], { v: 300 }); } }
        else if (i.n === 'rampa') { i.ok = 1; g.pu = 1; som.pula(); }
        else if (!g.pu) { i.ok = 1; g.bat = .7; som.bate(); solta(xx(i.l, 1), g.py - 60, 14, ['#ffd23f', '#fff', '#ff8fc0'], { r: 14 }); perde('ops'); } });
      if (!g.fim && g.d >= g.D) { g.fim = T; g.l = 0; falar('pat_fim'); festa(W / 2, H * .4, 40); daqui(2.2, function () { ganhou(); }); }
    },
    dr: function () {
      var yh = g.yh; ceu('#7fd0ff', '#fff2d8', yh); repete('nuvem', TOPO + 100, .5, T * 6 + g.cu * .4, 460); morro(yh + 4, 80, '#bfe8a4', 200 + g.cu * .5 + g.d * 4, .006); morro(yh + 14, 40, '#a4dc86', g.cu + g.d * 8, .011);
      grama(yh + 10, g.cu * .6, 1.5); var N = 26, F = 9;
      for (var i = 0; i < 24; i++) { var za = (i + 1 - (g.d * 5) % 1) / 5 , zb = za + .1; if (za > 4.6) continue; var ka = pr(max(-.1, za)), kb = pr(zb); if (i % 1 === 0) { cx.fillStyle = 'rgba(40,90,10,.14)'; cx.fillRect(0, yy(kb), W, yy(ka) - yy(kb)); } }
      function faixa(l0, l1, c) { cx.fillStyle = c; cx.beginPath(); for (var j = 0; j <= N; j++) { var k = pr(lp(-.115, F, Math.pow(j / N, 2.2))); cx.lineTo(xx(l0, k), yy(k)); } for (j = N; j >= 0; j--) { k = pr(lp(-.115, F, Math.pow(j / N, 2.2))); cx.lineTo(xx(l1, k), yy(k)); } cx.fill(); }
      faixa(-1.78, 1.78, '#fff'); faixa(-1.68, 1.68, '#f7c5a0'); faixa(-1.56, 1.56, dg(yh, H, '#a9b2cf', '#767f9f')); 
      cx.fillStyle = '#fff'; for (var s = -1; s < 2; s += 2) for (i = 0; i < 16; i++) { za = (i - (g.d * 2.6) % 1) / 2.6; ka = pr(max(-.11, za)); kb = pr(max(-.11, za + .17)); var h = .035; cx.beginPath(); cx.moveTo(xx(s * .5 - h, ka), yy(ka)); cx.lineTo(xx(s * .5 + h, ka), yy(ka)); cx.lineTo(xx(s * .5 + h, kb), yy(kb)); cx.lineTo(xx(s * .5 - h, kb), yy(kb)); cx.fill(); }
      var L = []; for (i = 0; i < 18; i++) { var z = (i + 1 - (g.d * 2.2) % 1) / 2.2 - .1, id = i + Math.floor(g.d * 2.2); [-1, 1].forEach(function (s) { var ar = (id + (s > 0 ? 1 : 0)) % 3; L.push({ z: z, cen: ar ? 'arvore' : 'moita', l: s * ((g.p ? 2.75 : 2.7 + (id % 3) * .45) + (ar ? 0 : .35)) }); }); }
      g.it.forEach(function (i) { var z = i.z - g.d; if (z < -.1 || z > 6 || (i.ok && i.n === 'estrela')) return; L.push({ z: z, i: i }); }); g.to.forEach(function (o) { var z = o.z - g.d; if (z > -.11 && z < 5.5) { L.push({ z: z, tor: o }); } }); var zf = g.D + .16 - g.d; if (zf < 6 && zf > -.1) L.push({ z: zf, fim: 1 }); L.push({ z: 0, eu: 1 }); L.sort(function (a, b) { return b.z + (b.cen ? .6 : 0) - a.z - (a.cen ? .6 : 0); });
      L.forEach(function (o) {
        var k = pr(o.z), e = cl((6.5 - o.z) * 1.2), y = yy(k); if (o.eu) return eu(); cx.globalAlpha = e;
        if (o.tor) { var a = o.tor, x = xx(a.l * 2.12, k), s = k * g.k * .96, pu = 46 * abs(sin(T * 6.5 + a.f)) * s; sombra(x, y, 74 * s, .2); sp(a.n, x, y - pu, s, T * 9 + a.f * 4); } else if (o.cen) { sp(o.cen, xx(o.l, k), y, (o.cen === 'arvore' ? 1.5 : .8) * k * (g.p ? 1 : .85)); }
        else if (o.fim) { var x0 = xx(-1.7, k), x1 = xx(1.7, k), hh = 660 * k * (g.p ? 1 : .72); cx.strokeStyle = '#c9345a'; cx.lineWidth = 26 * k; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(x0, y); cx.lineTo(x0, y - hh); cx.moveTo(x1, y); cx.lineTo(x1, y - hh); cx.stroke(); cx.fillStyle = '#ff5a6e'; rr(x0 - 20 * k, y - hh - 60 * k, x1 - x0 + 40 * k, 120 * k, 30 * k); cx.fill(); cx.stroke(); if (k > .12) letra('CHEGADA', (x0 + x1) / 2, y - hh + 24 * k, 78 * k, '#fff'); }
        else { var i = o.i, x = xx(i.l, k), q = k * (g.p ? .86 : .62); if (i.n === 'estrela') { sombra(x, y, 34 * q); sp('estrela', x, y - (i.h + 40) * q + 6 * sin(T * 4 + i.z * 9) * q, .62 * q, 0, { rot: .14 * sin(T * 3 + i.z * 5) }); }
          else if (i.n === 'rampa') { var kb = pr(o.z + .1), yb = yy(kb), w = .42, al = 70 * q; cx.lineJoin = 'round'; cx.fillStyle = '#e08a12'; cx.beginPath(); cx.moveTo(xx(i.l - w, kb), yb - al); cx.lineTo(xx(i.l + w, kb), yb - al); cx.lineTo(xx(i.l + w, k), y); cx.lineTo(xx(i.l - w, k), y); cx.closePath(); cx.fillStyle = '#ffd23f'; cx.fill(); cx.lineWidth = 7 * q; cx.strokeStyle = '#c47b0a'; cx.stroke(); cx.strokeStyle = '#ff5a6e'; cx.lineWidth = 16 * q; cx.lineCap = 'round'; for (var c = 0; c < 2; c++) { var u = .28 + c * .34, ym = lp(y, yb - al, u), kk = lp(k, kb, u); cx.beginPath(); cx.moveTo(xx(i.l - .2, kk), ym + 12 * q); cx.lineTo(xx(i.l, kk), ym - 10 * q); cx.lineTo(xx(i.l + .2, kk), ym + 12 * q); cx.stroke(); } }
          else { sombra(x, y, 100 * i.s * q); sp(i.n, x, y + 6 * q, i.s * q * 1.05, i.n === 'caranguejo' ? T * 9 : 0); } } cx.globalAlpha = 1;
      });
      if (g.fim) { var e = volta((T - g.fim) / .5), jx = xx(-1.05, 1); sombra(jx, g.py - 30, 70 * e); sombra(xx(1.05, 1), g.py - 30, 60 * e, .2); sp('t-chico', xx(1.05, 1), g.py - 30 - 40 * abs(sin(T * 7)) * g.k, .84 * e * g.k, T * 10); juju('juju', jx, g.py - 26, .46 * e * g.k / .74 / .67 * .67, 0, 0, 'festa', { id: 'pat', vel: 0, v: .4 }); }
      if (T < 3.4 && !g.fim) { cx.globalAlpha = cl((3.4 - T) * 2); [[.16, -1], [.84, 1]].forEach(function (q) { var x = W * q[0] + 10 * q[1] * sin(T * 6), y = g.py - 120; cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(x, y, 62, 0, TAU); cx.fill(); cx.lineWidth = 7; cx.strokeStyle = '#1c84bb'; cx.stroke(); cx.lineWidth = 17; cx.lineCap = cx.lineJoin = 'round'; cx.beginPath(); cx.moveTo(x - 12 * q[1], y - 26); cx.lineTo(x + 15 * q[1], y); cx.lineTo(x - 12 * q[1], y + 26); cx.stroke(); }); cx.globalAlpha = 1; }
    }
  };
  function eu() { var x = xx(g.x, 1), al = g.pu ? 210 * sin((1 - g.pu) * PI) * g.k / .6 : 0, y = g.py + 34 * g.k - al + (g.vel > .3 && !g.pu ? 2.5 * sin(T * 34) : 0); sombra(x, g.py + 3, 60 * g.k * (1 - al / 500), .3); if (g.bat > 0 && Math.floor(T * 14) % 2) cx.globalAlpha = .5; sp('felipe-pat', x, y - 40 * g.k, g.k, T * 14 * g.vel, { rot: cl(g.vx * .055, -.2, .2) + (g.bat > 0 ? .1 * sin(T * 26) : 0) }); cx.globalAlpha = 1; }
  window._pat = function () { return g; };
})();

/* ============ ESTRELAS DO MURILO ============ */
(function () {
  var g, D = { /* pontos na ordem; f = 1 fecha o desenho */
    casa: [[.2, 1], [.2, .42], [.5, .05], [.8, .42], [.8, 1]], pipa: [[.5, 0], [.85, .36], [.5, .78], [.15, .36]], barco: [[.05, .62], [.5, .62], [.5, .04], [.92, .62], [.76, .96], [.22, .96]], coracao: [[.5, 1], [.08, .5], [.12, .14], [.36, .06], [.5, .26], [.64, .06], [.88, .14], [.92, .5]],
    peixe: [[.02, .14], [.32, .37], [.62, .14], [1, .5], [.62, .86], [.32, .63], [.02, .86]], coroa: [[.08, .92], [.04, .24], [.3, .52], [.5, .08], [.7, .52], [.96, .24], [.92, .92]], foguete: [[.5, 0], [.72, .3], [.72, .66], [.96, 1], [.5, .9], [.04, 1], [.28, .66], [.28, .3]],
    estrela: [[.5, 0], [.63, .34], [1, .37], [.71, .6], [.81, .97], [.5, .76], [.19, .97], [.29, .6], [0, .37], [.37, .34]], arvore: [[.5, 0], [.98, .68], [.64, .68], [.64, 1], [.36, 1], [.36, .68], [.02, .68]], borboleta: [[.5, .3], [.8, .03], [1, .32], [.75, .53], [.86, .92], [.5, .72], [.14, .92], [.25, .53], [0, .32], [.2, .03]],
    sorvete: [[.5, 1], [.2, .46], [.14, .2], [.5, 0], [.86, .2], [.8, .46]], cogumelo: [[.02, .5], [.2, .12], [.5, 0], [.8, .12], [.98, .5], [.68, .54], [.72, 1], [.28, 1], [.32, .54]], caminhao: [[.02, .16], [.62, .16], [.62, .4], [.86, .4], [1, .62], [1, .84], [.02, .84]],
    aviao: [[.5, 0], [.62, .32], [1, .6], [.63, .6], [.7, .96], [.3, .96], [.37, .6], [0, .6], [.38, .32]], baleia: [[.02, .6], [.18, .26], [.52, .26], [.74, .52], [.78, .14], [1, .06], [.98, .6], [.72, .92], [.2, .92]], gato: [[.08, .02], [.34, .22], [.66, .22], [.92, .02], [.98, .56], [.72, .96], [.28, .96], [.02, .56]],
    coelho: [[.2, 0], [.38, .38], [.62, .38], [.8, 0], [.92, .6], [.68, .98], [.32, .98], [.08, .6]], balao: [[.5, 0], [.9, .2], [.86, .58], [.5, .86], [.14, .58], [.1, .2]], castelo: [[.02, 1], [.02, .12], [.3, .12], [.3, .42], [.7, .42], [.7, .12], [.98, .12], [.98, 1]],
    passarinho: [[0, .42], [.2, .16], [.44, .2], [.62, .46], [1, .3], [.82, .68], [.5, .88], [.2, .68]], onibus: [[.02, .18], [.8, .18], [1, .5], [1, .84], [.02, .84]], presente: [[.08, .34], [.5, .16], [.92, .34], [.92, .98], [.08, .98]], raio: [[.62, 0], [.14, .58], [.46, .58], [.32, 1], [.86, .4], [.54, .4]],
    lua: [[.74, .02], [.32, .1], [.06, .5], [.32, .9], [.74, .98], [.46, .7], [.46, .3]], chapeu: [[.5, .02], [.92, .88], [.5, 1], [.08, .88]], camiseta: [[.3, .04], [.7, .04], [1, .32], [.8, .5], [.8, 1], [.2, 1], [.2, .5], [0, .32]], bolinho: [[.5, 0], [.88, .26], [.82, .52], [.7, 1], [.3, 1], [.18, .52], [.12, .26]],
    diamante: [[.24, .1], [.76, .1], [1, .42], [.5, .98], [0, .42]], juju: [[.5, .24], [.7, .02], [.92, .16], [1, .6], [.74, .96], [.26, .96], [0, .6], [.08, .16], [.3, .02]], bota: [[.3, 0], [.68, 0], [.68, .52], [1, .72], [1, .98], [.3, .98]], trem: [[.02, .08], [.46, .08], [.46, .42], [.98, .42], [.98, .84], [.02, .84]],
    sino: [[.5, 0], [.78, .2], [.82, .6], [1, .88], [0, .88], [.18, .6], [.22, .2]], maca: [[.5, .26], [.8, .12], [1, .44], [.8, .88], [.5, .98], [.2, .88], [0, .44], [.2, .12]]
  }, CR = { sorvete: '#ffb3d1', cogumelo: '#ff6b5e', caminhao: '#ff8f4a', aviao: '#8fd0ff', baleia: '#5fa8f0', gato: '#ffb45c', coelho: '#f3d9ea', balao: '#ff5a78', castelo: '#b9a3ff', passarinho: '#ffd23f', onibus: '#ffc531', presente: '#ff7fb0', raio: '#ffe04a', lua: '#fff0a8', chapeu: '#a06bff', camiseta: '#5fcf8f', bolinho: '#ff9ecb', diamante: '#6fe0f0', juju: '#55c92c', bota: '#e0884a', trem: '#ff6a5c', sino: '#ffcf3f', maca: '#ff5148', casa: '#ff9f6b', pipa: '#ff6f9c', barco: '#5fc6ff', coracao: '#ff5a78', peixe: '#ffb13d', coroa: '#ffd23f', foguete: '#9fb4ff', estrela: '#ffe066', arvore: '#6fd46a', borboleta: '#c58cff' },
  /* detalhes que aparecem quando o desenho fica pronto: c = bola, r = quadro, l = linha */
  OLHO = function (x, y, z) { return [['c', x, y, z, '#fff'], ['c', x, y, z * .58, '#2a2140'], ['c', x - z * .2, y - z * .24, z * .2, '#fff']]; }, RODA = function (x, y) { return [['c', x, y, .1, '#2f3152'], ['c', x, y, .045, '#e6eaf8']]; },
  DT = {
    casa: [['r', .42, .66, .18, .34, '#a5542c'], ['r', .27, .5, .14, .14, '#bfe9ff'], ['r', .6, .5, .14, .14, '#bfe9ff']], pipa: [['l', [[.5, 0], [.5, .78]], '#fff'], ['l', [[.15, .36], [.85, .36]], '#fff'], ['l', [[.5, .78], [.4, .88], [.56, .96], [.46, 1.04]], '#ffd23f']], barco: [['l', [[.5, .06], [.5, .62]], '#1f6fae'], ['l', [[.12, .76], [.86, .76]], '#fff']], coracao: [['c', .26, .28, .06, 'rgba(255,255,255,.7)']],
    peixe: OLHO(.8, .42, .06).concat([['l', [[.56, .36], [.5, .5], [.56, .64]], '#c97a10']]), coroa: [['c', .5, .72, .06, '#ff5a78'], ['c', .27, .74, .045, '#5fc6ff'], ['c', .73, .74, .045, '#5fc6ff']], foguete: [['c', .5, .4, .11, '#fff'], ['c', .5, .4, .075, '#5fc6ff'], ['l', [[.38, .74], [.62, .74]], '#ff5a78']], estrela: OLHO(.41, .48, .045).concat(OLHO(.59, .48, .045), [['l', [[.42, .6], [.5, .65], [.58, .6]], '#b5700a']]),
    arvore: [['c', .4, .42, .045, '#ff5a78'], ['c', .6, .5, .045, '#ffd23f'], ['c', .34, .6, .045, '#5fc6ff'], ['r', .42, .72, .16, .27, '#a5683a']], borboleta: [['l', [[.5, .34], [.5, .68]], '#5b3a8a'], ['l', [[.5, .3], [.42, .16]], '#5b3a8a'], ['l', [[.5, .3], [.58, .16]], '#5b3a8a'], ['c', .8, .26, .07, '#fff'], ['c', .2, .26, .07, '#fff'], ['c', .7, .7, .05, '#ffd23f'], ['c', .3, .7, .05, '#ffd23f']], sorvete: [['l', [[.22, .47], [.78, .47]], '#c97a3a'], ['l', [[.36, .5], [.56, .84]], '#c97a3a'], ['l', [[.64, .5], [.44, .84]], '#c97a3a'], ['c', .36, .22, .04, '#fff'], ['c', .62, .28, .04, '#fff']],
    cogumelo: [['c', .5, .2, .08, '#fff'], ['c', .24, .32, .06, '#fff'], ['c', .76, .32, .06, '#fff'], ['r', .32, .54, .37, .44, '#ffeacb']].concat(OLHO(.42, .7, .04), OLHO(.58, .7, .04)), caminhao: [['r', .66, .46, .16, .14, '#bfe9ff'], ['l', [[.62, .42], [.62, .82]], '#b5520f']].concat(RODA(.24, .86), RODA(.8, .86)), aviao: [['c', .5, .2, .045, '#2f5aa0'], ['l', [[.14, .55], [.4, .44]], '#fff'], ['l', [[.86, .55], [.6, .44]], '#fff']],
    baleia: OLHO(.2, .5, .045).concat([['l', [[.08, .72], [.22, .76], [.36, .7]], '#fff'], ['l', [[.34, .18], [.34, .06], [.26, 0]], '#bfe9ff'], ['l', [[.34, .06], [.42, 0]], '#bfe9ff']]), gato: OLHO(.33, .5, .06).concat(OLHO(.67, .5, .06), [['c', .5, .64, .04, '#ff6f9c'], ['l', [[.4, .74], [.5, .69], [.6, .74]], '#8a4c0c'], ['l', [[.06, .64], [.24, .68]], '#8a4c0c'], ['l', [[.94, .64], [.76, .68]], '#8a4c0c']]), coelho: OLHO(.36, .62, .055).concat(OLHO(.64, .62, .055), [['c', .5, .74, .04, '#ff6f9c'], ['r', .44, .81, .12, .09, '#fff']]),
    balao: [['c', .32, .24, .06, 'rgba(255,255,255,.75)'], ['l', [[.5, .87], [.45, .96], [.55, 1.02], [.5, 1.1]], '#fff']], castelo: [['r', .39, .68, .22, .32, '#6a4fc0'], ['r', .11, .3, .1, .14, '#ffe27a'], ['r', .79, .3, .1, .14, '#ffe27a']], passarinho: OLHO(.2, .36, .045).concat([['l', [[.42, .5], [.56, .64], [.7, .54]], '#c98a10']]), onibus: [['r', .1, .28, .16, .2, '#bfe9ff'], ['r', .32, .28, .16, .2, '#bfe9ff'], ['r', .54, .28, .16, .2, '#bfe9ff'], ['l', [[.04, .6], [.97, .6]], '#f2475a']].concat(RODA(.24, .86), RODA(.78, .86)),
    presente: [['r', .43, .24, .14, .74, '#fff'], ['c', .4, .14, .07, '#fff'], ['c', .6, .14, .07, '#fff']], raio: [['l', [[.52, .2], [.36, .42]], '#fff']], lua: OLHO(.28, .42, .05).concat([['c', .2, .62, .04, '#e6c95a'], ['c', .36, .8, .03, '#e6c95a']]), chapeu: [['c', .5, .02, .08, '#ff5a78'], ['l', [[.36, .4], [.64, .4]], '#ffd23f'], ['l', [[.24, .66], [.76, .66]], '#ffd23f']], camiseta: [['l', [[.38, .06], [.5, .16], [.62, .06]], '#1f7a4a'], ['c', .5, .5, .12, '#ffd23f']],
    bolinho: [['c', .5, .02, .07, '#ff3b5c'], ['l', [[.2, .53], [.8, .53]], '#c04a86'], ['l', [[.4, .58], [.42, .94]], '#fff'], ['l', [[.6, .58], [.58, .94]], '#fff']], diamante: [['l', [[.02, .42], [.98, .42]], '#fff'], ['l', [[.34, .42], [.5, .94], [.66, .42]], '#fff'], ['l', [[.24, .12], [.34, .42], [.5, .12], [.66, .42], [.76, .12]], '#fff']], juju: OLHO(.29, .26, .12).concat(OLHO(.71, .26, .12), [['c', .4, .56, .03, '#1f6b1c'], ['c', .6, .56, .03, '#1f6b1c'], ['l', [[.2, .7], [.36, .8], [.5, .82], [.64, .8], [.8, .7]], '#1f6b1c']]),
    bota: [['l', [[.3, .16], [.68, .16]], '#fff'], ['l', [[.3, .88], [1, .88]], '#7a3f16']], trem: [['r', .12, .18, .22, .18, '#bfe9ff'], ['r', .72, .2, .14, .22, '#8a2f28'], ['c', .79, .08, .06, '#fff'], ['c', .9, 0, .045, '#fff']].concat(RODA(.22, .86), RODA(.52, .86), RODA(.82, .86)), sino: [['c', .5, .94, .08, '#c98a10'], ['c', .36, .32, .05, 'rgba(255,255,255,.7)']], maca: [['l', [[.5, .24], [.54, .08]], '#7a4a1e'], ['c', .64, .08, .06, '#5fc04f'], ['c', .24, .4, .05, 'rgba(255,255,255,.7)']]
  };
  /* sorteio: nenhum desenho volta antes de todos os outros aparecerem (o aparelho lembra). As primeiras fases usam desenhos com menos estrelas. */
  function sorteia(nv) {
    var K = Object.keys(D), v = pega('jj_est_vistos', []).filter(function (k) { return D[k]; }), r = [], alvo = 4 + (nv - 1) * .8;
    while (r.length < 3) {
      var liv = K.filter(function (k) { return v.indexOf(k) < 0 && r.indexOf(k) < 0; });
      if (!liv.length) { v = v.slice(-12); continue; } /* acabou a sacola: recomeca, longe dos ultimos */
      liv = mix(liv).sort(function (a, b) { return abs(D[a].length - alvo) - abs(D[b].length - alvo); }); var k = liv[Math.floor(Math.random() * min(5, liv.length))]; r.push(k); v.push(k);
    }
    guarda('jj_est_vistos', v); return r.sort(function (a, b) { return D[a].length - D[b].length; });
  }
  function detalhe(L, u) { var q = g.q; cx.save(); cx.globalAlpha = u; cx.lineCap = cx.lineJoin = 'round'; (L || []).forEach(function (d) { if (d[0] === 'c') { cx.fillStyle = d[4]; cx.beginPath(); cx.arc(g.x0 + d[1] * q, g.y0 + d[2] * q, d[3] * q * (.6 + .4 * u), 0, TAU); cx.fill(); } else if (d[0] === 'r') { cx.fillStyle = d[5]; cx.beginPath(); cx.rect(g.x0 + d[1] * q, g.y0 + d[2] * q, d[3] * q, d[4] * q); cx.fill(); } else { cx.strokeStyle = d[2]; cx.lineWidth = q * .026; cx.beginPath(); d[1].forEach(function (p) { cx.lineTo(g.x0 + p[0] * q, g.y0 + p[1] * q); }); cx.stroke(); } }); cx.restore(); }
  function folga() { var L = D[g.n], m = 9; L.forEach(function (a, i) { L.forEach(function (b, j) { if (j > i) m = min(m, Math.hypot(a[0] - b[0], a[1] - b[1])); }); }); return m * g.q; } /* menor distancia entre duas estrelas: o tamanho delas nunca passa disso */
  function novo() { g.n = g.fila[g.i]; g.c = 0; g.t0 = T; g.ok = 0; g.er = {}; g.li = -9; }
  function P(i) { var p = D[g.n][i]; return [g.x0 + p[0] * g.q, g.y0 + p[1] * g.q]; }
  JOGOS.estrelas = {
    pin: ['p-noite', 'p-longe-n', 'p-grama-n'],
    sp: ['t-murilo', 'pinheiro', 'moita', 'juju', 'estrela'], fala: 'i_est',
    ini: function (nv) { g = { i: 0, fila: sorteia(nv), fl: [], cad: [] }; for (var i = 0; i < 70; i++) g.fl.push([rnd(0, 1), rnd(0, 1), rnd(1.5, 4), rnd(0, 6)]); this.muda(); novo(); },
    muda: function () { if (!g) return; var p = W < 900; g.p = p; g.ch = p ? H - 250 : H - 120; g.q = p ? min(W * .74, (g.ch - TOPO) * .56) : min(W * .42, g.ch - TOPO - 130); g.x0 = (W - g.q) / 2 + (p ? 0 : 40); g.y0 = TOPO + (p ? (g.ch - TOPO - g.q) * .36 : 62); },
    dn: function (x, y) {
      if (g.ok) return; var N = D[g.n].length, b = -1, d = max(44, min(78, folga() * .55)); for (var i = 0; i < N; i++) { var p = P(i), q = Math.hypot(p[0] - x, p[1] - y); if (q < d) { d = q; b = i; } } if (b < 0 || b < g.c) return; p = P(b);
      if (b !== g.c) { g.er[b] = T; som.erro(); perde(g.c ? 'n' + (g.c + 1) : 'um'); return; }
      g.c++; g.li = T; AC && nota(ESC[min(7, b)], .4, 'triangle', .2); solta(p[0], p[1], 10, ['#ffe066', '#fff'], { v: 260 }); estrela(); falar(g.c === 1 ? 'um' : 'n' + g.c); barra((g.i + g.c / N) / 3);
      if (g.c >= N) { g.ok = T; daqui(.55, function () { som.certo(); festa(W / 2, g.y0 + g.q / 2, 34); falar('des_' + g.n); }); daqui(2.9, function () { g.i++; if (g.i >= 3) ganhou('win'); else { novo(); falar('est_prox'); } }); }
    },
    up: function (dt) { if (Math.random() < dt * .12) g.cad.push({ x: rnd(.2, .9) * W, y: TOPO + rnd(0, 120), t: T }); g.cad = g.cad.filter(function (c) { return T - c.t < .8; }); },
    dr: function () {
      ceu('#131c4f', '#4a5cb0', g.ch - 10); g.fl.forEach(function (f) { cx.globalAlpha = .3 + .5 * abs(sin(T * 1.4 + f[3])); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(f[0] * W, f[1] * g.ch, f[2], 0, TAU); cx.fill(); }); cx.globalAlpha = 1;
      g.cad.forEach(function (c) { var u = (T - c.t) / .8; cx.globalAlpha = 1 - u; cx.strokeStyle = '#fff'; cx.lineWidth = 5; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(c.x - 260 * u, c.y + 150 * u); cx.lineTo(c.x - 260 * u + 70, c.y + 150 * u - 40); cx.stroke(); }); cx.globalAlpha = 1;
      var lx = g.p ? W * .84 : W * .9, ly = TOPO + (g.p ? 40 : 70); cx.fillStyle = (function () { var q = cx.createRadialGradient(lx, ly, 30, lx, ly, 150); q.addColorStop(0, 'rgba(255,240,190,.5)'); q.addColorStop(1, 'rgba(255,240,190,0)'); return q; })(); cx.fillRect(lx - 150, ly - 150, 300, 300); cx.fillStyle = (function () { var q = cx.createRadialGradient(lx - 14, ly - 16, 6, lx, ly, 48); q.addColorStop(0, '#fffbe2'); q.addColorStop(1, '#f0d78e'); return q; })(); cx.beginPath(); cx.arc(lx, ly, 46, 0, TAU); cx.fill(); cx.fillStyle = 'rgba(214,190,120,.5)'; [[-14, -10, 9], [16, 6, 12], [-6, 20, 7]].forEach(function (c) { cx.beginPath(); cx.arc(lx + c[0], ly + c[1], c[2], 0, TAU); cx.fill(); });
      var y0 = g.ch; cx.save(); cx.globalAlpha = 1; morro(y0 - 10, 70, '#2e4a7e', 60, .006); cx.restore(); [.04, .16, .3, .7, .86, .97].forEach(function (u, i) { sp('pinheiro', W * u, y0 + 20, .8 + (i % 3) * .14); }); cx.fillStyle = dg(y0 - 330, y0 - 40, 'rgba(28,38,100,0)', 'rgba(28,38,100,.5)'); cx.fillRect(0, y0 - 330, W, 352);
      cx.save(); cx.fillStyle = dg(y0, H, '#4f9a58', '#2f7046'); cx.beginPath(); cx.moveTo(0, H); cx.lineTo(0, y0 + 20); cx.quadraticCurveTo(W / 2, y0 - 16, W, y0 + 20); cx.lineTo(W, H); cx.fill(); cx.clip(); piso('p-grama-n', y0 - 4, 0, 1.2); cx.restore();
      var by = H - (g.p ? 46 : 24), k = g.p ? .56 : .5; barraca(g.p ? W * .23 : W * .14, by, g.p ? .86 : .9); var mx = g.p ? W * .85 : W * .89, pu = g.ok ? 30 * abs(sin((T - g.ok) * 7)) : 0; sombra(mx, by, 80, .3); sp('t-murilo', mx, by - pu, k, T * (g.ok ? 12 : 6)); if (g.p || W > 1420) sombra(mx - (g.p ? 236 : 230), by, 62, .3); if (g.p || W > 1420) juju('juju', mx - (g.p ? 236 : 230), by, .4, 0, 0, g.ok ? 'festa' : 'quieto', { id: 'est', vel: 0 });
      /* desenho */
      var L = D[g.n], N = L.length, i, p; if (g.ok) { var u = cl((T - g.ok) * 2); cx.globalAlpha = u * .9; cx.fillStyle = CR[g.n]; cx.beginPath(); for (i = 0; i < N; i++) { p = P(i); cx.lineTo(p[0], p[1]); } cx.closePath(); cx.lineJoin = 'round'; cx.fill(); cx.globalAlpha = 1; }
      [['rgba(255,236,150,.3)', 24], ['#fff3b0', 9]].forEach(function (c) { if (g.c < 1) return; cx.strokeStyle = c[0]; cx.lineWidth = c[1]; cx.lineCap = cx.lineJoin = 'round'; cx.beginPath(); for (i = 0; i < g.c; i++) { p = P(i); if (i === g.c - 1 && i && T - g.li < .25) { var a = P(i - 1), e = (T - g.li) / .25; p = [lp(a[0], p[0], e), lp(a[1], p[1], e)]; } cx.lineTo(p[0], p[1]); } if (g.ok) { p = P(0); e = cl((T - g.ok - .2) / .25); a = P(N - 1); if (e > 0) cx.lineTo(lp(a[0], p[0], e), lp(a[1], p[1], e)); } cx.stroke(); });
      var R0 = min(g.p ? 40 : 38, folga() / 3.1), NU = [];
      for (i = 0; i < N; i++) { p = P(i); var s = volta((T - g.t0 - i * .08) / .45), f = i < g.c, px = i === g.c && !g.ok, tr = g.er[i] && T - g.er[i] < .45 ? 10 * sin((T - g.er[i]) * 40) : 0, R = R0 * (px ? 1.12 + .1 * sin(T * 6) : 1) * (g.ok ? 1 - .5 * cl((T - g.ok - .2) * 3) : 1); if (s <= .02) continue; if (px) { cx.fillStyle = 'rgba(255,240,170,.28)'; cx.beginPath(); cx.arc(p[0], p[1], R * 1.7, 0, TAU); cx.fill(); }
        cx.save(); cx.translate(p[0] + tr, p[1]); cx.scale(s, s); cx.lineJoin = 'round'; estrelaP(0, 0, R * 1.25, f ? .1 * sin(T * 3 + i) : 0); cx.lineWidth = 12; cx.strokeStyle = f ? '#dba30f' : '#7f8fd8'; cx.stroke(); cx.fillStyle = f ? '#ffd23f' : '#eef2ff'; cx.fill(); cx.restore(); if (!g.ok) NU.push([String(i + 1), p[0] + tr, p[1] + R * .34, R * .92 * min(1, s), f ? '#7a4c00' : '#26357e']); }
      NU.forEach(function (q) { letra.apply(null, q); }); /* numeros sempre por cima de todas as estrelas */
      if (g.ok) detalhe(DT[g.n], cl((T - g.ok - .35) * 3));
      if (!g.ok && !g.c && T - g.t0 > 4) { p = P(0); dedo(p[0] + 34, p[1] + 62); }
    }
  };
  function barraca(x, y, s) { cx.save(); cx.translate(x, y); cx.scale(s, s); cx.lineJoin = 'round'; cx.lineWidth = 7; cx.fillStyle = '#ff8a3c'; cx.strokeStyle = '#b5520f'; cx.beginPath(); cx.moveTo(-150, 0); cx.quadraticCurveTo(-56, -90, 0, -196); cx.quadraticCurveTo(56, -90, 150, 0); cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = '#ffb067'; cx.beginPath(); cx.moveTo(-96, -4); cx.quadraticCurveTo(-34, -90, 0, -188); cx.quadraticCurveTo(-20, -80, -66, -4); cx.fill(); cx.fillStyle = '#ffe9a6'; cx.strokeStyle = '#b5520f'; cx.beginPath(); cx.moveTo(-52, 0); cx.quadraticCurveTo(-14, -60, 0, -134); cx.quadraticCurveTo(14, -60, 52, 0); cx.closePath(); cx.fill(); cx.stroke(); cx.beginPath(); cx.moveTo(0, -134); cx.lineTo(0, 0); cx.lineWidth = 5; cx.stroke(); cx.restore(); }
  window._est = function () { return g; }; window._estD = { D: D, CR: CR, DT: DT, sorteia: sorteia };
})();
