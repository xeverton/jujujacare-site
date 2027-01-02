/* Jogos do Juju 2 — motor: tela, sprites, som, voz, placar */
'use strict';
var $ = function (s) { return document.querySelector(s); };
var cv = $('#palco'), cx = cv.getContext('2d'), W = 720, H = 720, S = 1, DPR = 1, TAU = Math.PI * 2;
var sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max, PI = Math.PI;
function cl(v, a, b) { return max(a === undefined ? 0 : a, min(b === undefined ? 1 : b, v)); }
function lp(a, b, u) { return a + (b - a) * u; }
function rnd(a, b) { return a + Math.random() * (b - a); }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function eo(u) { return 1 - Math.pow(1 - cl(u), 3); }
function volta(u) { u = cl(u); var c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); }
var CALMO = matchMedia('(prefers-reduced-motion:reduce)').matches;
function guarda(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function pega(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
/* toda partida comeca do zero: fase 1, 3 vidas e 0 ponto (ver ranking.js) */
var VID = 3, PTS = 0, INV = 0, MORTO = false, RELO = 0, RELO0 = 0;
/* jogos educativos: sem vidas, sem relogio, sem pontos e sem ranking. Errou, o Juju so ajuda */
var EDUCA = { estrelas: 1, esconde: 1, pegadas: 1, macaco: 1, bolhas: 1, memoria: 1, quebra: 1 };
function temVida(id) { return !EDUCA[id] && !(JOGOS[id] && (JOGOS[id].semrank || JOGOS[id].tempo)); }
function soTempo(id) { return !!(JOGOS[id] && JOGOS[id].tempo); }

function medir() {
  var w = innerWidth, h = innerHeight; DPR = min(TETO, devicePixelRatio || 1); S = min(w, h) / 720; if (w / h > 2.2) S = w / 1584;
  cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR); W = w / S; H = h / S; TOPO = 78 / S * (h < 480 ? .82 : 1);
  if (J && J.muda) J.muda();
}
var TOPO = 90, TETO = 2, LEN = 0, NQ = 0;

/* ---- sprites */
var IM = {};
function carrega(ns) {
  return Promise.all(ns.map(function (n) {
    if (IM[n]) return IM[n].p; var o = IM[n] = { i: new Image() };
    o.p = new Promise(function (r) { o.i.onload = function () { (o.i.decode ? o.i.decode() : Promise.resolve()).then(r, r); }; o.i.onerror = r; }); o.i.src = 'v3/' + n + '.webp?v=' + (/^cena/.test(n) ? 5 : 8); return o.p;
  }));
}
function sp(n, x, y, s, f, o) {
  var m = SP[n], im = IM[n]; if (!m || !im || !im.i.naturalWidth) return; f = ((Math.floor((f || 0) * (m[6] === 16 ? 2 : 1)) % m[6]) + m[6]) % m[6];
  cx.save(); cx.translate(x, y); if (o) { if (o.rot) cx.rotate(o.rot); if (o.al !== undefined) cx.globalAlpha *= o.al; if (o.flip) cx.scale(-1, 1); if (o.sx) cx.scale(o.sx, o.sy || 1); }
  cx.scale(s, s); cx.drawImage(im.i, (f % m[7]) * m[4], Math.floor(f / m[7]) * m[5], m[4], m[5], m[0], m[1], m[2], m[3]); cx.restore();
}
/* bichos: altura visual parecida e passo do ciclo (unidades do sprite por volta) */
var BI = {
  elefante: { s: .58, passo: 150, alt: 407, cor: '#8fb0dd' }, girafa: { s: .52, passo: 120, alt: 608, cor: '#ffcf5a' }, macaco: { s: .56, passo: 110, alt: 444, cor: '#a9693a' },
  tartaruga: { s: .72, passo: 100, alt: 234, cor: '#b9dc6a' }, pinguim: { s: .62, passo: 100, alt: 368, cor: '#46598f' }, caranguejo: { s: .78, passo: 70, alt: 250, cor: '#ff6a4a' }, juju: { s: .52, passo: 110, alt: 534, cor: '#5cc93b' },
  theo: { s: .6, passo: 110, alt: 484, cor: '#5a6474' }, murilo: { s: .6, passo: 110, alt: 460, cor: '#3b6fc4' }, chico: { s: .6, passo: 110, alt: 484, cor: '#f3ead8' }, felipe: { s: .6, passo: 110, alt: 484, cor: '#d9c7a0' }, liz: { s: .6, passo: 110, alt: 460, cor: '#f3a7bd' }, lizp: { s: .56, passo: 110, alt: 514, cor: '#c9b3e0' }
};
function sombra(x, y, r, a) { cx.fillStyle = 'rgba(12,30,60,' + (a || .16) + ')'; cx.beginPath(); cx.ellipse(x, y, r, r * .15, 0, 0, TAU); cx.fill(); }

/* ---- desenho básico */
function dg(y0, y1, a, b) { var g = cx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
function ceu(a, b, y) { cx.fillStyle = dg(0, y, a, b); cx.fillRect(0, 0, W, y + 90); }
function morro(y, h, cor, des, f) { cx.fillStyle = cor; cx.beginPath(); cx.moveTo(0, H); for (var x = 0; x <= W + 24; x += 24) cx.lineTo(x, y - h * (.5 + .5 * sin((x + des) * f)) - h * .3 * sin((x + des) * f * 2.3 + 1)); cx.lineTo(W + 24, H); cx.closePath(); cx.fill(); }
function rr(x, y, w, h, r) { cx.beginPath(); if (cx.roundRect) cx.roundRect(x, y, w, h, r); else { cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); } }
function repete(n, y, s, des, pas, k) { var i0 = Math.floor(des / pas) - 1; for (var i = i0; i < i0 + W / pas + 3; i++) { var j = ((i * 7919) % 13 + 13) % 13; sp(n, i * pas - des + j * 9, y + (j % 4) * 5, s * (.86 + j * .024), 0, k); } }
function estrelaP(x, y, r, rot) { cx.beginPath(); for (var i = 0; i < 10; i++) { var a = -PI / 2 + (rot || 0) + i * PI / 5, q = i % 2 ? r * .54 : r; cx.lineTo(x + cos(a) * q, y + sin(a) * q); } cx.closePath(); }

/* ---- partículas */
var PA = [];
function solta(x, y, n, cores, o) { o = o || {}; for (var i = 0; i < n; i++) { var a = rnd(0, TAU), v = rnd(.3, 1) * (o.v || 420); PA.push({ x: x, y: y, vx: cos(a) * v, vy: sin(a) * v - (o.up || 160), r: rnd(.5, 1) * (o.r || 13), c: pick(cores), t: 0, d: rnd(.6, 1.1) * (o.d || .9), g: o.g === undefined ? 900 : o.g, k: o.k || (i % 3 ? 0 : 1), a: rnd(0, TAU) }); } if (PA.length > 260) PA.splice(0, PA.length - 260); }
var CF = ['#ffd23f', '#ff4a5c', '#5fd45a', '#3fb8ef', '#ff8fc0', '#9b6be8'];
function festa(x, y, n) { solta(x, y, n || 26, CF, { v: 560, r: 15, d: 1.1 }); }
function txt(x, y, s, cor) { PA.push({ x: x, y: y, vx: 0, vy: -130, r: 46, c: cor || '#fff', t: 0, d: .9, g: 0, s: s }); }
function parts(dt) {
  for (var i = PA.length - 1; i >= 0; i--) {
    var p = PA[i]; p.t += dt; if (p.t > p.d) { PA.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; var u = p.t / p.d; cx.globalAlpha = 1 - u * u;
    if (p.s) { cx.font = '800 ' + p.r + 'px "Baloo 2",sans-serif'; cx.textAlign = 'center'; cx.lineJoin = 'round'; cx.lineWidth = p.s === '♪' || p.s === '♫' ? 5 : 10; cx.strokeStyle = '#16406b'; cx.strokeText(p.s, p.x, p.y); cx.fillStyle = p.c; cx.fillText(p.s, p.x, p.y); }
    else { cx.fillStyle = p.c; if (p.k === 1) { estrelaP(p.x, p.y, p.r, p.a + p.t * 5); } else { cx.beginPath(); cx.arc(p.x, p.y, p.r * .6 * (1 - u * .4), 0, TAU); } cx.fill(); }
  } cx.globalAlpha = 1;
}

/* ---- som */
var AC = null, MUDO = pega('jj2_mudo', false), MG = null;
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); MG = AC.createGain(); MG.gain.value = MUDO ? 0 : 1; MG.connect(AC.destination); } catch (e) {} } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function nota(f, d, tp, v, q, f2, dest) {
  if (!AC || (MUDO && !dest)) return; var t = q || AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.type = tp || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v || .16, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(dest || MG); o.start(t); o.stop(t + d + .03);
}
var RU = null;
function chiado(d, v, fr, q, tp, dest) {
  if (!AC || (MUDO && !dest)) return; if (!RU) { RU = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); var b = RU.getChannelData(0); for (var i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1; }
  var t = q || AC.currentTime, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = RU; f.type = tp || 'bandpass'; f.frequency.value = fr || 1800; f.Q.value = .8; g.gain.setValueAtTime(v || .1, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f); f.connect(g); g.connect(dest || MG); s.start(t, Math.random() * .5, d + .05);
}
var ESC = [523, 587, 659, 784, 880, 1047, 1175, 1319], seq = 0, seqT = 0;
var som = {
  pega: function () { var n = performance.now(); seq = n - seqT < 900 ? min(seq + 1, 7) : 0; seqT = n; nota(ESC[seq], .22, 'triangle', .2); nota(ESC[seq] * 2, .16, 'sine', .07); },
  pop: function () { nota(rnd(380, 520), .12, 'sine', .24, 0, 1100); chiado(.05, .1, 3000); },
  toque: function () { nota(620, .08, 'sine', .14); }, erro: function () { nota(240, .2, 'sine', .16, 0, 170); },
  certo: function () { [659, 784, 1047].forEach(function (f, i) { AC && nota(f, .26, 'triangle', .17, AC.currentTime + i * .09); }); },
  pula: function () { nota(300, .24, 'sine', .2, 0, 720); }, bate: function () { nota(150, .22, 'triangle', .3, 0, 70); chiado(.12, .2, 500, 0, 'lowpass'); }, agua: function () { chiado(.16, .05, 2400); }, splash: function () { chiado(.4, .22, 900); },
  vira: function () { chiado(.09, .1, 2400); nota(460, .08, 'sine', .08); }, come: function () { chiado(.07, .2, 1100); AC && chiado(.07, .17, 900, AC.currentTime + .14); },
  ganha: function () { [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) { AC && nota(f, .3, 'triangle', .18, AC.currentTime + i * .12); AC && nota(f / 2, .3, 'sine', .1, AC.currentTime + i * .12); }); }
};
/* voz do Juju: um só elemento de áudio (liberado no primeiro toque), fila simples */
var VZ = new Audio(), FILA = [], FALANDO = false, ULT = null; VZ.preload = 'auto';
function falar() { FILA = [].slice.call(arguments).filter(Boolean); prox(); }
function depois(k) { if (FALANDO) FILA.push(k); else falar(k); }
function prox() { var k = FILA.shift(); if (!k) { FALANDO = false; return; } if (MUDO) { FALANDO = false; FILA = []; return; } FALANDO = true; VZ.src = 'som/' + k + '.mp3?v=6'; var p = VZ.play(); if (p) p.catch(function () { FALANDO = false; }); }
VZ.onended = prox; VZ.onerror = prox;
function calar() { FILA = []; FALANDO = false; try { VZ.pause(); } catch (e) {} }
function mudo() { MUDO = !MUDO; guarda('jj2_mudo', MUDO); if (MG) MG.gain.value = MUDO ? 0 : 1; if (MUDO) calar(); $('#b-som').setAttribute('aria-pressed', MUDO); $('#b-som').className = 'rd' + (MUDO ? ' off' : ''); }
$('#b-som').className = 'rd' + (MUDO ? ' off' : '');

/* ---- placar */
function barra(u) { $('#barra i').style.width = cl(u) * 100 + '%'; $('#barra').setAttribute('aria-valuenow', Math.round(cl(u) * 100)); }
var EST = 0;
function pontos(n) { PTS += n; var e = $('#est'); e.lastChild.textContent = PTS; }
function coracoes() { var e = $('#vd'), h = ''; for (var i = 0; i < 3; i++) h += '<svg viewBox="0 0 24 24" class="' + (i < VID ? '' : 'off') + '"><path d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/></svg>'; e.innerHTML = h; e.setAttribute('aria-label', VID + (VID === 1 ? ' vida' : ' vidas')); }
/* perde uma vida. fala = voz (ou nada). Volta true se ainda da para continuar */
function perde(fala) {
  if (EDUCA[JID]) { if (!FIM && T >= INV) { INV = T + .9; if (fala) falar(fala); } return true; }
  if (FIM || T < INV || !temVida(JID)) return true; INV = T + .9; VID--; coracoes(); var e = $('#vd'); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); PA.push({ x: W / 2, y: TOPO + 150, vx: 0, vy: -60, r: 44, c: '#ff5a78', t: 0, d: 1.1, g: 0, s: VID ? '-1 vida' : 'Fim!' });
  if (VID > 0) { if (fala) falar(fala); return true; } FIM = true; som.erro(); calar(); if (J && J.morre) J.morre(); else MORTO = true; var id = JID; setTimeout(function () { if (JID === id) fimDeJogo('vidas'); }, 1300); return false;
}
/* jogos contra o relogio (banho e quebra-cabeca): sem coracoes; o cronometro fica no lugar deles e, se zerar, a partida acaba */
function cronometro() { var e = $('#vd'), n = Math.max(0, Math.ceil(RELO)), p = RELO < 5; if (e._n === n) return; e._n = n; e.innerHTML = '<b class="cron' + (p ? ' p' : '') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.500" r="8"/><path d="M12 9v4.500l3 2M9.500 2.500h5"/></svg>' + n + 's</b>'; e.setAttribute('aria-label', n + ' segundos'); if (p && n && T > 1) som.toque(); }
function acabouTempo() { if (FIM) return; FIM = true; MORTO = true; RELO0 = 0; som.erro(); calar(); PA.push({ x: W / 2, y: TOPO + 150, vx: 0, vy: -40, r: 44, c: '#ff5a78', t: 0, d: 1.2, g: 0, s: 'Tempo!' }); var id = JID; setTimeout(function () { if (JID === id) fimDeJogo('tempo'); }, 1300); }
/* tempo da fase. Na memoria, que tambem tem vidas, acabar o tempo tira uma vida e da mais um tempo */
function relogio(s) { if (EDUCA[JID]) return; RELO = RELO0 = s; }
function estrela(n) { EST += n || 1; pontos((n || 1) * 10); var e = $('#est'); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); }

/* ---- laço */
var J = null, JID = '', NV = 1, T = 0, ult = 0, rodando = false, RAF = 0, FIM = false, TIMERS = [];
function daqui(s, f) { TIMERS.push({ t: T + s, f: f, j: JID }); }
function passo(n) {
  if (!rodando) return; RAF = requestAnimationFrame(passo); var b = n - ult, dt = min(.045, b / 1000 || .016); ult = n; quadro(dt);
  /* celular mais lento: diminui a resolução sozinho para continuar fluido */
  if (b < 200) { LEN += b; if (++NQ >= 70) { if (LEN / NQ > 23 && TETO > 1) { TETO = max(1, TETO - .35); medir(); } LEN = NQ = 0; } }
}
function quadro(dt) {
  T += dt; for (var i = TIMERS.length - 1; i >= 0; i--) if (T >= TIMERS[i].t) { var q = TIMERS.splice(i, 1)[0]; q.f(); }
  if (J && J.up && !MORTO) J.up(dt); if (RELO0 && !FIM && J.tempo) { if (T > 1) RELO -= dt; cronometro(); if (RELO <= 0) acabouTempo(); } else if (RELO0 && !FIM && T > 1) { RELO -= dt; $('#nv').textContent = 'Fase ' + NV + ' · ' + Math.max(0, Math.ceil(RELO)) + 's'; $('#nv').classList.toggle('pressa', RELO < 10); if (RELO <= 0) { RELO = RELO0 * .6; perde('tempo'); } } cx.setTransform(DPR * S, 0, 0, DPR * S, 0, 0); if (J) { camera(dt); J.dr(); parts(dt); }
}
function abrir(id, nv) {
  var g = JOGOS[id]; if (!g) return; JID = id; if (!nv) { nv = 1; VID = 3; PTS = 0; } NV = nv; INV = 0; MORTO = false; RELO = RELO0 = 0; FIM = false; EST = 0; $('#rank').hidden = true; $('#nv').classList.remove('pressa'); PA = []; TIMERS = []; $('#est').lastChild.textContent = PTS; coracoes(); barra(0); $('#nv').textContent = 'Fase ' + NV; 
  document.body.className = 'jogando j-' + id; $('#fim').classList.remove('on'); $('#carrega').classList.add('on'); $('#barra').style.visibility = g.livre ? 'hidden' : ''; $('#nv').style.display = g.livre ? 'none' : ''; $('#est').style.display = $('#vd').style.display = g.semrank || EDUCA[id] ? 'none' : ''; if (g.tempo) { $('#vd').innerHTML = ''; $('#vd')._n = -1; }
  medir(); var id0 = id; carrega(g.sp.concat(['juju-fala'], g.pin || [])).then(function () {
    if (JID !== id0) return; $('#carrega').classList.remove('on'); T = 0; J = g; g.ini(NV); if (g.fala) falar(typeof g.fala === 'function' ? g.fala() : g.fala, g.fala2 && g.fala2()); if (!rodando) { rodando = true; ult = performance.now(); RAF = requestAnimationFrame(passo); }
  });
  if (location.hash !== '#' + id) history.pushState({ j: id }, '', '#' + id); scrollTo(0, 0);
}
function fechar(semHist) { if (J && J.sai) J.sai(); rodando = false; cancelAnimationFrame(RAF); J = null; JID = ''; calar(); document.body.className = ''; $('#fim').classList.remove('on'); $('#carrega').classList.remove('on'); $('#pintura').hidden = true; $('#rank').hidden = true; if (!semHist && location.hash) history.replaceState(null, '', location.pathname + location.search); lideres(); }
function ganhou(fala) {
  if (FIM) return; FIM = true; barra(1); som.ganha(); festa(W * .3, H * .35, 40); festa(W * .7, H * .35, 40); if (fala && fala !== 'win') falar(fala, 'fase_ok'); else falar('fase_ok'); var bonus = 50 + (RELO0 ? Math.ceil(max(0, RELO)) * (soTempo(JID) ? 5 : 2) : 0); pontos(bonus); RELO0 = 0; var id = JID;
  setTimeout(function () { if (JID !== id || !FIM) return; $('#fim h2').textContent = 'Fase ' + NV + ' completa!'; var ed = EDUCA[JID]; $('#f-est').textContent = ed ? 'Muito bem!' : PTS + ' pontos'; $('#f-bon').textContent = ed ? '' : 'Bônus da fase: +' + bonus; $('#f-sai').textContent = ed ? 'Outros jogos' : 'Parar e ver o ranking'; $('#f-vid').innerHTML = temVida(JID) ? $('#vd').innerHTML : ''; $('#fim').classList.add('on'); $('#f-prox').focus({ preventScroll: true }); }, 1900);
}

/* ---- toque */
function pos(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / S, (e.clientY - r.top) / S]; }
var DED = null;
cv.addEventListener('pointerdown', function (e) { ac(); if (J && J.multi) { var q = pos(e); J.dn(q[0], q[1], e.pointerId); e.preventDefault(); return; } if (!J || FIM || DED !== null) return; DED = e.pointerId; try { cv.setPointerCapture(e.pointerId); } catch (x) {} var p = pos(e); J.dn && J.dn(p[0], p[1]); e.preventDefault(); });
cv.addEventListener('pointermove', function (e) { if (J && J.multi) { var q = pos(e); J.mv(q[0], q[1], e.pointerId); return; } if (!J || (DED !== null && e.pointerId !== DED)) return; var p = pos(e); J.mv && J.mv(p[0], p[1], DED !== null); });
function solto(e) { if (J && J.multi) { J.up2(0, 0, e.pointerId); return; } if (e.pointerId !== DED) return; DED = null; if (J && J.up2) { var p = pos(e); J.up2(p[0], p[1]); } }
/* dois toques rápidos: o iPhone tentava dar zoom e rolar a página, e a tela subia e descia */
['touchmove', 'touchend', 'dblclick'].forEach(function (n) { $('#jogo').addEventListener(n, function (e) { if (e.cancelable && !e.target.closest('button,a,input,select,textarea,#pintura,#fim')) e.preventDefault(); }, { passive: false }); });
cv.addEventListener('pointerup', solto); cv.addEventListener('pointercancel', solto);
addEventListener('keydown', function (e) { if (!J) return; if (e.key === 'Escape' && !(e.target.closest && e.target.closest('input'))) { fechar(); return; } if (e.target.closest && e.target.closest('input')) return; if (J.tecla && !FIM && /^(Arrow|\s| )/.test(e.key)) { ac(); J.tecla(e.key); e.preventDefault(); } });
addEventListener('resize', function () { if (J || JID) medir(); });
document.addEventListener('visibilitychange', function () { if (document.hidden) { calar(); if (AC) AC.suspend(); rodando = false; cancelAnimationFrame(RAF); } else if (J) { ac(); rodando = true; ult = performance.now(); RAF = requestAnimationFrame(passo); } });
