/* Rádio Juju: as músicas do Juju tocando no site. Só começa quando alguém toca no botão.
   Lista gerada em radio/; para incluir música nova: arquivo em /radio/a/<nome>.m4a + linha em LISTA. */
(function () {
  'use strict';
  var LISTA = [["o-onibus-do-juju","O Ônibus do Juju"],["novos-amiguinhos","Os Novos Amiguinhos do Juju"],["o-barquinho-do-juju","O Barquinho do Juju"],["som-errado","Som Errado"],["pula-sem-parar","Pula Sem Parar"],["pegadas-na-areia","Pegadas na Areia"],["bebe-errado","Bebê Errado"],["atras-de-voce","Atrás de Você, Juju!"],["lugar-errado","Lugar Errado"],["papou-tudo","Papou Tudo"],["que-cor-e-essa","Que Cor É Essa?"],["som-errado-3","Som Errado 3"],["pula-pula-jacare","Pula, Pula, Jacaré"],["cade-os-5-patinhos","Cadê os 5 Patinhos?"],["hora-de-guardar","Hora de Guardar"],["bebe-errado-2","Bebê Errado 2"],["funk-do-juju","Funk do Juju"],["o-que-tem-dentro-do-ovo","O Que Tem Dentro do Ovo?"],["numeros-de-1-a-10","Números de 1 a 10"],["o-juju-mandou","O Juju Mandou"],["bebe-errado-3","Bebê Errado 3"],["comida-errada","Comida Errada"],["juju-jacare-e-o-trenzinho","Juju Jacaré e o Trenzinho"],["som-errado-2","Som Errado 2"],["hora-do-banho","Hora do Banho"],["casa-errada","Casa Errada"],["que-bicho-e-esse","Que Bicho É Esse?"],["cor-errada","Cor Errada"],["maozinhas-na-agua","Mãozinhas na Água"],["tamanho-errado","Tamanho Errado"],["aprendendo-as-cores","Aprendendo as Cores"],["profissao-errada","Profissão Errada"],["palavrinhas-magicas","Palavrinhas Mágicas"],["numero-errado","Número Errado"],["arca-de-deus","A Arca de Deus"],["joga-no-lixo","Joga no Lixo"],["filhote-errado","Filhote Errado"],["hora-de-escovar-os-dentes","Hora de Escovar os Dentes"],["o-trompete-do-juju","O Trompete do Juju"],["somar-e-brincar","Somar é Brincar"],["bem-educado","Bem Educado"],["compartilhando-os-brinquedos","Compartilhando os Brinquedos"],["pulo-do-jacare","Pulo do Jacaré"],["feliz-dia-das-criancas","Feliz Dia das Crianças"]], SPOT = 'https://open.spotify.com/artist/6iXs2ZpaonFvPbIYgu13bF', D = document, W = window, PARA = 90 * 60e3;
  if (W.jjRadio || !D.body || !LISTA.length) return;
  var A = null, on = false, seg = '', i = -1, ordem = [], erros = 0, baixo = 0, AC = null, GN = null, mexeu = Date.now(), ouviu = 0, contou = '', bt, cx, no, hud, T0 = 0, ESP = 0;
  function le() { try { return JSON.parse(sessionStorage.getItem('jj_radio') || '{}') || {}; } catch (e) { return {}; } }
  function grava() { try { sessionStorage.setItem('jj_radio', JSON.stringify({ on: on || ESP ? 1 : 0, o: ordem, i: i, t: A && A.getAttribute('src') ? Math.floor(A.currentTime) : T0, f: cx && cx.classList.contains('fe') ? 1 : 0, l: conta.l || 0 })); } catch (e) {} }
  function conta(o) { if (W.jjConta) W.jjConta('radio', o); }
  function embaralha() { var r = LISTA.map(function (_, k) { return k; }), a = r.splice(0, 8), m = function (L) { for (var k = L.length - 1; k > 0; k--) { var q = Math.floor(Math.random() * (k + 1)), t = L[k]; L[k] = L[q]; L[q] = t; } return L; }; return m(a).concat(m(r)); }
  /* volume: no iPhone o volume do áudio não muda por código, então passa por um ganho */
  function volume(v) { if (!A) return; if (GN) { GN.gain.cancelScheduledValues(AC.currentTime); GN.gain.setTargetAtTime(v, AC.currentTime, .09); } else { clearInterval(volume.z); volume.z = setInterval(function () { var d = v - A.volume; if (Math.abs(d) < .03) { A.volume = v; clearInterval(volume.z); } else A.volume = Math.max(0, Math.min(1, A.volume + d * .3)); }, 30); } }
  var CHEIO = .75, FALA = .14;
  function cria() {
    if (A) { if (AC && AC.state !== 'running') AC.resume(); return; }
    A = new Audio(); A.preload = 'auto'; A.jjr = 1; A.volume = CHEIO;
    if (Math.abs(A.volume - CHEIO) > .05) { var K = W.AudioContext || W.webkitAudioContext; if (K) { AC = new K(); GN = AC.createGain(); GN.gain.value = CHEIO; AC.createMediaElementSource(A).connect(GN); GN.connect(AC.destination); AC.resume(); } }
    A.addEventListener('ended', function () { vai(1); });
    A.addEventListener('error', function () { if (!on || !A.getAttribute('src')) return; if (++erros > 3) { para(); aviso('Sem internet agora'); } else setTimeout(function () { on && vai(1); }, 800); });
    A.addEventListener('playing', function () { erros = 0; pinta(); });
    A.addEventListener('pause', function () { if (on && !seg && !A.ended && !A.jjt) { on = false; pinta(); grava(); } });
    A.addEventListener('timeupdate', function () { var s = LISTA[ordem[i]]; if (!s) return; cx.style.setProperty('--p', (A.duration ? A.currentTime / A.duration * 100 : 0) + '%'); if (A.currentTime > 30 && contou !== s[0]) { contou = s[0]; conta('m:' + s[0]); } });
    if ('mediaSession' in navigator) try { var M = navigator.mediaSession; M.setActionHandler('play', liga); M.setActionHandler('pause', para); M.setActionHandler('nexttrack', function () { vai(1); }); M.setActionHandler('previoustrack', function () { vai(-1); }); } catch (e) {}
  }
  function poe(t) {
    var s = LISTA[ordem[i]]; A.jjt = 1; A.src = '/radio/a/' + s[0] + '.m4a'; A.jjt = 0; contou = '';
    if (t) A.addEventListener('loadedmetadata', function () { if (t < A.duration - 5) A.currentTime = t; if (t > 30) contou = s[0]; }, { once: true });
    if ('mediaSession' in navigator && W.MediaMetadata) try { navigator.mediaSession.metadata = new MediaMetadata({ title: s[1], artist: 'Juju Jacaré', album: 'Rádio Juju', artwork: [{ src: '/icon-512.png', sizes: '512x512', type: 'image/png' }] }); } catch (e) {}
    pinta();
  }
  function liga(t, falhou) {
    cria(); mexeu = Date.now(); if (!ordem.length || i < 0) { ordem = embaralha(); i = 0; } on = true; seg = ''; ESP = 0;
    if (!A.getAttribute('src')) { poe(typeof t === 'number' ? t : T0); T0 = 0; }
    var p = A.play(); if (p) p.then(function () { if (!conta.l) { conta.l = 1; conta('liga'); } grava(); }).catch(function (e) { if (e && e.name === 'AbortError') return; on = false; pinta(); if (typeof falhou === 'function') { ESP = 1; falhou(); } });
    volume(baixo ? FALA : CHEIO); pinta(); grava();
  }
  function para() { on = false; ESP = 0; seg = ''; if (A) A.pause(); pinta(); grava(); }
  function vai(n) { if (!ordem.length) return liga(); i = (i + n + ordem.length) % ordem.length; cria(); poe(0); if (on && !seg) A.play().catch(function () {}); pinta(); grava(); }
  function segura(q) { if (!on || seg) return; seg = q; A.pause(); pinta(); }
  function solta() { if (!seg) return; seg = ''; if (on) A.play().catch(function () {}); pinta(); }
  /* o Juju fala: a música abaixa e volta depois */
  function baixa(s) { if (!on) return; baixo = Math.max(baixo, Date.now() + s * 1000 + 250); volume(FALA); }
  var P0 = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { var m = this; if (!m.jjr && !m.muted && on) { if (m.tagName === 'AUDIO') { baixa(isFinite(m.duration) && m.duration ? m.duration : 3); if (!m.jjo) { m.jjo = 1; m.addEventListener('playing', function () { baixa(isFinite(m.duration) ? m.duration - m.currentTime : 3); }); ['ended', 'pause'].forEach(function (e) { m.addEventListener(e, function () { baixo = Math.min(baixo, Date.now() + 350); }); }); } } else para(); } return P0.apply(m, arguments); };
  setInterval(function () {
    if (!on) return; var j = W.JID, tv = D.getElementById('tv');
    if (baixo && Date.now() > baixo) { baixo = 0; volume(CHEIO); }
    if (tv && tv.classList.contains('on')) segura('tv'); else if (typeof JID === 'string' && JID === 'banda') segura('banda'); else if (seg) solta();
    if (!seg && !A.paused) { ouviu += .25; if (ouviu >= 60) { ouviu = 0; conta('t'); } if (Date.now() - mexeu > PARA) para(); }
  }, 250);
  addEventListener('blur', function () { setTimeout(function () { var a = D.activeElement; if (on && a && a.tagName === 'IFRAME' && /youtube/.test(a.src)) para(); }, 0); });
  ['pointerdown', 'keydown', 'scroll'].forEach(function (e) { addEventListener(e, function () { mexeu = Date.now(); }, { passive: true, capture: true }); });
  addEventListener('pagehide', grava);
  /* ---- a barrinha */
  var css = '#jjr{position:fixed;z-index:39;left:12px;bottom:calc(14px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:2px;height:52px;max-width:min(370px,calc(100vw - 24px));box-sizing:border-box;padding:3px;border-radius:999px;background:rgba(255,255,255,.95);border:3px solid #2f9a37;box-shadow:0 6px 18px rgba(12,40,80,.24);color:#16406b;font:700 15px/1.15 "Baloo 2",system-ui,sans-serif;overflow:hidden}' +
    '#jjr::after{content:"";position:absolute;left:0;bottom:0;height:3px;width:var(--p,0%);background:#35a853;pointer-events:none}#jjr:not(.on)::after{display:none}' +
    '#jjr button,#jjr a{flex:none;height:44px;min-width:44px;box-sizing:border-box;border:0;border-radius:999px;background:none;color:inherit;font:inherit;padding:0;margin:0;cursor:pointer;display:grid;place-items:center;text-decoration:none;-webkit-tap-highlight-color:transparent}#jjr button:focus-visible,#jjr a:focus-visible{outline:3px solid #16406b;outline-offset:-3px}#jjr svg{width:24px;height:24px;fill:currentColor;display:block}' +
    '#jjr .ca{display:flex;align-items:center;gap:7px;padding:0 8px 0 0;min-width:0;flex:0 1 auto;text-align:left}#jjr .ca img{width:42px;height:42px;border-radius:50%;background:#d9f4cf;flex:none;object-fit:cover}#jjr .ca span{min-width:0;display:block}#jjr .ca b{display:block;white-space:nowrap;font-weight:800}#jjr .ca small{display:block;max-width:132px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:13px;font-weight:700;color:#3f5f7d}' +
    '#jjr .to{background:#5fd45a;color:#10391a}#jjr .sp{font-size:13px;padding:0 12px;background:#e8f6ff;color:#16406b}#jjr:not(.on) .pu,#jjr:not(.on) .sp{display:none}#jjr.fe .ca span,#jjr.fe .to,#jjr.fe .pu,#jjr.fe .sp{display:none}#jjr.fe .ca{padding:0}#jjr.on .ca img{animation:jjr 1s ease-in-out infinite alternate}@keyframes jjr{from{transform:rotate(-8deg)}to{transform:rotate(8deg)}}@media(prefers-reduced-motion:reduce){#jjr .ca img{animation:none!important}}' +
    '@media(max-width:860px){#jjr{bottom:calc(86px + env(safe-area-inset-bottom))}.role{display:none!important}}@media(max-width:440px){.hud .rd{width:43px!important;height:43px!important}.hud{gap:5px!important}}@media(orientation:landscape) and (max-height:520px){#jjr{bottom:calc(10px + env(safe-area-inset-bottom))}}@media(max-width:380px){#jjr .ca small{max-width:96px}}.jogando #jjr{display:none}@media print{#jjr{display:none}}' +
    '#b-rad{background:#fff;border-color:#c9d6e2;box-shadow:0 4px 0 #c9d6e2;color:#16406b}#b-rad svg{fill:currentColor;stroke:none}#b-rad[aria-pressed=true]{background:#5fd45a;border-color:#2f9a37;box-shadow:0 4px 0 #2f9a37;color:#10391a}';
  var TO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.200v13.600c0 .9 1 1.400 1.700.9l9.600-6.800c.6-.4.6-1.400 0-1.800L9.700 4.300C9 3.800 8 4.300 8 5.200z"/></svg>', PA = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4.500" height="14" rx="1.500"/><rect x="13.500" y="5" width="4.500" height="14" rx="1.500"/></svg>',
    PU = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6.200v11.600c0 .8.900 1.300 1.600.8l8-5.800c.5-.4.5-1.200 0-1.600l-8-5.800C5.900 4.900 5 5.400 5 6.200z"/><rect x="16.500" y="5" width="3" height="14" rx="1.500"/></svg>', NT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4.800v9.700a3.600 3.600 0 1 0 2.200 3.300V9l7-1.600v4.900a3.600 3.600 0 1 0 2.200 3.300V4.200c0-.8-.7-1.300-1.500-1.200L10.500 4c-.9.100-1.500.4-1.500.8z"/></svg>';
  function monta() {
    var s = D.createElement('style'); s.textContent = css; D.head.appendChild(s);
    cx = D.createElement('div'); cx.id = 'jjr'; cx.setAttribute('role', 'region'); cx.setAttribute('aria-label', 'Rádio Juju');
    cx.innerHTML = '<button class="ca" type="button"><img src="/jogos/img/av-juju.webp?v=1" alt="" width="42" height="42"><span><b>Rádio Juju</b><small>Ouvir as músicas</small></span></button><button class="to" type="button"></button><button class="pu" type="button" aria-label="Próxima música">' + PU + '</button><a class="sp" href="' + SPOT + '" target="_blank" rel="noopener" aria-label="Ouvir o Juju no Spotify">Spotify</a>';
    D.body.appendChild(cx); no = cx.querySelector('small'); bt = cx.querySelector('.to');
    bt.onclick = function () { on ? para() : liga(); }; cx.querySelector('.pu').onclick = function () { vai(1); };
    cx.querySelector('.ca').onclick = function () { if (cx.classList.contains('fe')) cx.classList.remove('fe'); else if (on) cx.classList.add('fe'); else return liga(); pinta(); grava(); };
    cx.querySelector('.sp').onclick = function () { conta('spot'); para(); };
    var h = D.querySelector('#jogo .hud'), b = D.getElementById('b-som'); if (h && b) { hud = D.createElement('button'); hud.type = 'button'; hud.className = 'rd'; hud.id = 'b-rad'; hud.innerHTML = NT; hud.onclick = function () { on ? para() : liga(); }; h.insertBefore(hud, b); }
  }
  function aviso(t) { no.textContent = t; }
  function pinta() {
    if (!cx) return; var s = LISTA[ordem[i]]; cx.classList.toggle('on', on); bt.innerHTML = on ? PA : TO; bt.setAttribute('aria-label', on ? 'Pausar a Rádio Juju' : 'Tocar a Rádio Juju'); no.textContent = s && i >= 0 ? s[1] : 'Ouvir as músicas';
    cx.querySelector('.ca').setAttribute('aria-label', cx.classList.contains('fe') ? 'Abrir a Rádio Juju' : on ? 'Diminuir a Rádio Juju' : 'Tocar a Rádio Juju'); if (hud) { hud.setAttribute('aria-pressed', on); hud.setAttribute('aria-label', on ? 'Pausar a música' : 'Tocar as músicas do Juju'); }
  }
  monta(); W.jjRadio = { liga: liga, para: para, baixa: baixa, get tocando() { return on && !seg; } };
  /* mudou de página com a rádio ligada: continua de onde parou (ou no primeiro toque, se o aparelho pedir) */
  var v = le(); if (v.o && v.o.length === LISTA.length) { ordem = v.o; i = v.i; conta.l = v.l; if (v.f) cx.classList.add('fe'); }
  if (v.on && i >= 0) liga(v.t || 0, function () { var f = function (e) { removeEventListener('pointerup', f, true); if (e.target.closest && e.target.closest('#jjr,#b-rad')) return; liga(); }; addEventListener('pointerup', f, true); }); else T0 = v.t || 0;
  pinta();
})();
