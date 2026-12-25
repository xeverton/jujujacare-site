/* Juju desenhado ao vivo dentro dos jogos (precisa de /juju.js e /vivo.js). Se faltar, o jogo usa a figurinha. */
'use strict';
var JV = {}, JVN = 0, JVP = { x: 0, y: 0, t: -9 };
['pointermove', 'pointerdown'].forEach(function (n) { addEventListener(n, function (e) { JVP.x = e.clientX / S; JVP.y = e.clientY / S; JVP.t = T; }, { passive: true }); });
function jujuVivo(id, x, y, s, m, o) {
  if (!window.JujuBoneco || CALMO && !window.JujuBoneco) return false; o = o || {};
  var j = JV[id], PS = JujuPoses.p, esq = JujuPoses.esq; if (!j || T < j.T || T - j.T > .4) { j = JV[id] = { b: new JujuBoneco(), T: T, x: x, t0: T, m: m, vx: 0 }; j.b.v.x = j.b.v.a = o.v || 0; }
  var b = j.b, dt = T - j.T; if (m !== j.m) { j.m = m; j.t0 = T; } var u = T - j.t0;
  if (dt > 0) {
    var vx = o.vel !== undefined ? o.vel : (x - j.x) / dt; j.vx += (vx - j.vx) * .3; j.x = x; j.T = T; var vel = 0, ex, ey, perto = T - JVP.t < 3;
    b.olhos = 0; b.acena = 0; b.arr.a = 0; b.fel.a = .3; b.tilt.a = 0; b.incl.a = 0; b.b.a = 0; b.dan += ((m === 'danca' ? 1 : 0) - b.dan) * .15; if (b.dan < .02) b.dan = 0;
    if (o.mx !== undefined) { ex = (JVP.x - o.mx) / (770 * o.ms); ey = (JVP.y - o.my) / (770 * o.ms) + .75; } else { ex = (JVP.x - x) / (770 * s); ey = (JVP.y - y) / (770 * s) + .75; }
    if (m === 'anda') { vel = j.vx / s; b.v.a = j.vx < 0 ? -1 : 1; b.pose('baixo'); b.olha(b.v.a * .4, 0); b.b.a = .25 + .2 * sin(T * 5); }
    else if (m === 'corre') { vel = 430 + j.vx * .42; b.v.a = 1; b.pose('baixo'); b.olha(.45, .1); b.incl.a = .07; b.b.a = .3 + .2 * sin(T * 7); b.fel.a = .35; if (j.vx < 40) vel = 0; }
    else if (m === 'pulo') { b.v.a = .8; b.pose('cima'); b.olha(.4, .2); b.b.a = .75; b.fel.a = .5; b.arr.a = .25; }
    else if (m === 'desliza') { b.v.a = .55; b.pose('cima'); b.olha(.3, .3); b.b.a = .6; b.fel.a = .6; }
    else if (m === 'tombo') { b.v.a = .5; b.pose('ombro'); b.arr.a = 1; b.fel.a = 0; b.b.a = .8; b.tilt.a = .14 * sin(T * 22); b.incl.a = .08 * sin(T * 17); }
    else if (m === 'barco') { b.v.a = .85; b.pose('aceno', PS.longe); b.acena = sin(T * .8) > .3 ? 1 : 0; b.olha(.5, (o.ly || 0)); b.b.a = .25 + .2 * sin(T * 4); b.tilt.a = .03 * sin(T * 2); }
    else if (m === 'festa') { b.v.a = o.v || 0; b.pose('cima'); b.fel.a = .7; b.arr.a = .25; b.b.a = .6 + .25 * sin(T * 9); if (b.pu <= 0 && u % .8 < dt * 1.5) b.pula(520); b.olhos = u % 1.6 > 1 ? 1 : 0; }
    else if (m === 'achou') { b.v.a = 0; b.pose('cima'); b.fel.a = .8; b.b.a = .8; b.olhos = u > .35 ? 1 : 0; b.tilt.a = .06 * sin(T * 12); }
    else if (m === 'espia') { b.v.a = perto && abs(ex) > .8 ? (ex > 0 ? 1 : -1) * .7 : 0; b.olha(perto ? ex : .5 * sin(T * 2), perto ? ey : 0); b.pose('aceno', 'baixo'); b.acena = 1; b.b.a = .3 + .2 * sin(T * 6); }
    else if (m === 'fala') { b.v.a = perto && abs(ex) > .7 ? (ex > 0 ? 1 : -1) * .6 : 0; b.olha(perto ? ex * 1.1 : .3 * sin(T * .8), perto ? ey * 1.1 : -.5); if (o.fala) { b.pose(PS.aceno, 'ombro'); b.acena = .6; b.b.a = .25 + .6 * abs(sin(T * 11) * sin(T * 3.7 + 1)); } else b.pose('baixo'); }
    else if (m === 'sujo') { b.v.a = -.8; b.olha(-.6, 0); b.pose(PS.ombro, 'ombro'); b.arr.a = .2; b.fel.a = .15; b.tilt.a = .03 * sin(T * 3); }
    else if (m === 'agua') { b.v.a = -.35; b.olhos = 1; b.fel.a = 1; b.pose('cima'); b.b.a = .6 + .3 * sin(T * 17); b.tilt.a = .06 * sin(T * 15); b.incl.a = .03 * sin(T * 15 + 1); }
    else if (m === 'danca') { var k = Math.floor(T / .84) % 8; b.v.a = k === 2 || k === 3 ? .85 : k === 6 || k === 7 ? -.85 : 0; b.pose(k < 4 ? 'ombro' : 'cima'); b.fel.a = .5; b.b.a = .35 + .3 * abs(sin(T * 7)); }
    else { b.v.a = perto && abs(ex) > .75 ? (ex > 0 ? 1 : -1) * .8 : 0; b.olha(perto ? ex : .35 * sin(T * .8), perto ? ey : 0); b.pose('baixo'); if (u % 6 > 4) { b.pose('aceno', 'baixo'); b.acena = 1; } }
    b.anima(dt, vel);
  }
  cx.save(); if (o.rot) { cx.translate(x, y); cx.rotate(o.rot); cx.translate(-x, -y); } if (o.al !== undefined) cx.globalAlpha *= o.al; b.des(cx, x, y, s, false); cx.restore(); return true;
}
/* troca a figurinha pelo boneco vivo: s = escala da figurinha */
function juju(n, x, y, s, f, o, m, q) { var K = { 'juju': [.67, -14], 'juju-pula': [.72, -20], 'juju-fala': [.575, -30], 'juju-banho': [.88, 0] }[n]; q = q || {}; if (!jujuVivo(q.id || n, x, y, s * K[0], m, q)) sp(n, x, y, s, f, o); }
