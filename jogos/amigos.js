/* Juju com Amigos: a criança chama o amiguinho por código ou link. Não tem conversa escrita nem busca de desconhecidos. */
'use strict';
var AMG = (function () {
  var URL_ = RANKING_URL ? RANKING_URL.replace(/ranking$/, 'sala') : '', box, S = null, eu = null, C = null, tela = '', visto = 0, rod = 0, oco = false, emV = 0, ouve = 0, erro = '', cont = null, teste = 0;
  var EMO = ['👏', '😂', '😮', '🎉', '💪', '❤️'], NE = ['palmas', 'risada', 'uau', 'festa', 'força', 'coração'];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function rosto(a) { return '<img src="img/av-' + RKA[cl(a | 0, 0, 6)] + '.webp?v=1" width="96" height="96" alt="">'; }
  function manda(o, seg) { o.q = codJogador(eu); o.n = eu.n; o.av = eu.a; var k = window.AbortController ? new AbortController() : null, t = setTimeout(function () { k && k.abort(); }, (seg || 9) * 1000); return fetch(URL_, { method: 'POST', body: JSON.stringify(o), signal: k && k.signal, cache: 'no-store' }).then(function (r) { clearTimeout(t); return r.json().then(function (d) { if (!r.ok) throw { erro: d.erro, k: r.status }; return d; }); }); }
  function el(h) { box.innerHTML = '<div class="rk amx">' + h + '</div>'; box.hidden = false; box.scrollTop = 0; }
  function bt(ac_, t, c, x) { return '<button type="button" class="btn ' + (c || 'grn') + '" data-x="' + ac_ + '"' + (x || '') + '>' + t + '</button>'; }
  /* ---- começo: cartão do jogador, presente do dia, criar e entrar */
  function inicio() {
    tela = 'inicio'; S = null; var c = C; el('<button type="button" class="jx" data-x="fecha" aria-label="Fechar">×</button><h2>Juju com Amigos</h2><div class="am-eu">' + rosto(eu.a) + '<div><b>' + esc(eu.n) + '</b><button type="button" data-x="troca">trocar</button></div><div class="am-pt"><b>' + (c ? c.p : '…') + '</b><span>pontos</span></div></div>' +
      '<div class="am-vd"><span><b>' + (c ? c.vi : 0) + '</b>' + (c && c.vi === 1 ? 'vitória' : 'vitórias') + '</span><span><b>' + (c ? c.em : 0) + '</b>' + (c && c.em === 1 ? 'empate' : 'empates') + '</span><span><b>' + (c ? c.de : 0) + '</b>' + (c && c.de === 1 ? 'derrota' : 'derrotas') + '</span></div>' +
      (c && c.dia ? '<button type="button" class="am-dia" data-x="dia"><i></i><span><b>Presente do dia</b>Toque e ganhe ' + c.dia + ' pontos</span></button>' : c ? '<p class="am-ja">Presente de hoje recebido. Amanhã tem mais!</p>' : '') +
      '<h3>Chamar um amigo</h3><div class="am-2">' + bt('cria1', '<b>Valendo pontos</b><small>vitória +30, empate +15, derrota +5</small>') + bt('cria0', '<b>Só brincar</b><small>sem pontos</small>', 'azu') + '</div>' +
      '<h3>Recebi um código</h3><form class="li" data-f="cod"><input id="am-c" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD" aria-label="Código de 4 letras"><button class="btn grn">Entrar</button></form><p class="am-er" role="alert">' + esc(erro) + '</p><p class="am-ob">Só entra na sala quem recebe o código. Ninguém escreve mensagem.</p>'); erro = '';
  }
  function cartao() { manda({ a: 'cartao' }).then(function (d) { C = d; if (tela === 'inicio') { var v = $('#am-c'), t = v && v.value, f = document.activeElement === v; inicio(); if (t || f) { v = $('#am-c'); v.value = t; if (f) v.focus(); } } }, function () { if (tela === 'inicio') { erro = 'Sem internet agora. Tente de novo.'; inicio(); } }); }
  function precisaNome(f) { var P = pega('jj3_eu', null); if (P && P.n) { eu = { n: P.n, a: P.a | 0 }; return f(); } quemJoga(function (Q) { eu = { n: Q.n, a: Q.a | 0 }; f(); }); }
  function abre(cod) { if (!URL_) return; ac(); precisaNome(function () { if (cod) return entra(cod); inicio(); cartao(); }); }
  function nova(d) { if (!S || S.c !== d.c) { emV = d.em.length ? d.em[d.em.length - 1][0] : 0; rod = 0; } S = d; chega(); if (!ouve) escuta(); }
  function entra(cod) { tela = 'espera'; el('<h2>Entrando…</h2><div class="am-gira"></div>'); manda({ a: 'entra', c: cod }).then(nova, falhou); }
  function falhou(e) { erro = (e && e.erro) || 'Sem internet agora. Tente de novo.'; fim_(); inicio(); cartao(); }
  /* ---- escuta a sala: o servidor responde na hora em que algo muda */
  function escuta() {
    if (!S) { ouve = 0; return; } var me = ouve = Date.now() + Math.random(), c = S.c; manda({ a: 've', c: c, v: S.v }, 32).then(function (d) { if (ouve !== me || !S || S.c !== c) return; teste = 0; if (d.v >= S.v) { S = d; chega(); } setTimeout(function () { if (ouve === me) escuta(); }, 120); }, function (e) { if (ouve !== me || !S) return; if (e && e.k === 404) return falhou(e); if (++teste > 8) return falhou(); setTimeout(function () { if (ouve === me) escuta(); }, 1500); });
  }
  function link() { return location.origin + '/jogos/?sala=' + S.c; }
  function gente() { return S.ps.map(function (p, i) { return '<li class="' + (i === S.eu ? 'eu' : '') + (p.on || i === S.eu ? '' : ' off') + '">' + rosto(p.a) + '<span>' + esc(p.n) + '</span>' + (p.w ? '<i>' + p.w + (p.w === 1 ? ' vitória' : ' vitórias') + '</i>' : '') + '</li>'; }).join(''); }
  function sala() {
    tela = 'sala'; var n = S.ps.filter(function (p, i) { return p.on || i === S.eu; }).length; el('<button type="button" class="jx" data-x="sai" aria-label="Sair da sala">×</button><h2>Sala do Chute a Gol</h2><p class="am-mo">' + (S.m ? 'Valendo pontos' : 'Só brincando, sem pontos') + '</p><div class="am-co" aria-label="Código ' + S.c.split('').join(' ') + '">' + S.c.split('').map(function (l) { return '<b>' + l + '</b>'; }).join('') + '</div><div class="am-2">' + bt('zap', 'Mandar no WhatsApp') + bt('copia', 'Copiar link', 'azu') + '</div><ul class="am-g">' + gente() + (S.ps.length < 2 ? '<li class="vz">Esperando o amiguinho…</li>' : '') + '</ul>' + (n > 1 ? bt('come', 'Começar!', 'grn am-gr') : '<p class="am-ob">Quando o amiguinho entrar, aparece o botão Começar. Cabem até 4.</p>') + '<p class="am-er" role="alert">' + esc(erro) + '</p>'); erro = '';
  }
  /* ---- o que mudou na sala */
  function chega() {
    S.em.forEach(function (e) { if (e[0] > emV) { emV = e[0]; if (e[1] !== S.eu) voa(e[2], e[1]); } });
    if (S.f === 'espera') { if (tela !== 'sala' || box.dataset.k !== chave()) { box.dataset.k = chave(); sala(); } return; }
    if (S.f === 'jogo') { if (rod !== S.r) { rod = S.r; visto = 0; oco = false; comeca(); } placar(); return segue(); }
    if (rod !== S.r) { rod = S.r; visto = S.ks.length; fimT(); return; } placar(); segue();
  }
  function chave() { return S.ps.map(function (p) { return p.n + p.a + p.on + p.w; }).join() + S.c; }
  function comeca() { tela = 'jogo'; box.hidden = true; A.jogando = 1; if (JID) fecha0(1); document.body.classList.add('com-amigo'); abrir('gol'); document.body.classList.add('com-amigo'); hud(); }
  function hud() { var h = $('#am-h'); if (!h) { h = document.createElement('div'); h.id = 'am-h'; $('#jogo').appendChild(h); h.addEventListener('click', clica); } h.innerHTML = '<div id="am-p"></div><div id="am-v" role="status"></div><div id="am-e">' + EMO.map(function (e, i) { return '<button type="button" data-x="emo" data-e="' + i + '" aria-label="Mandar ' + NE[i] + '">' + e + '</button>'; }).join('') + '</div>'; }
  function placar() {
    var p = $('#am-p'); if (!p || tela !== 'jogo') return; var P = S.ps.map(function (x, i) { var L = S.ks.slice(0, visto).filter(function (k) { return k[0] === i; }); return { s: L.reduce(function (a, k) { return a + k[3]; }, 0), L: L }; }), q = oco ? (S.ks[visto] || [-1])[0] : S.f === 'jogo' && visto === S.ks.length ? S.vez : -1;
    p.innerHTML = S.ps.map(function (x, i) { var b = ''; for (var k = 0; k < S.tot; k++) b += '<i class="' + (P[i].L[k] ? P[i].L[k][3] ? 'g' : 'x' : '') + '"></i>'; return '<div class="' + (i === q ? 'vez' : '') + (x.s || (!x.on && i !== S.eu) ? ' off' : '') + '">' + rosto(x.a) + '<span><b>' + (i === S.eu ? 'Você' : esc(x.n)) + '</b><em>' + b + '</em></span><strong>' + P[i].s + '</strong></div>'; }).join('');
    var v = $('#am-v'), x = S.ps[S.vez]; v.textContent = q === S.eu && !oco ? 'Sua vez! Toque para chutar' : ''; v.className = q === S.eu ? 'eu' : ''; if (q >= 0 && q !== S.eu && !oco) { v.textContent = x.on ? 'Vez de ' + x.n : x.n + ' saiu?'; if (!x.on) setTimeout(function () { if (S && S.f === 'jogo' && S.vez !== S.eu && !(S.ps[S.vez] || {}).on) manda({ a: 'pula', c: S.c }).then(recebe, nada); }, 6000); }
  }
  function nada() {} function recebe(d) { if (S && d.c === S.c && d.v >= S.v) { S = d; chega(); } }
  function minha() { return !!S && S.f === 'jogo' && S.vez === S.eu && visto === S.ks.length && !oco; }
  /* mostra, na ordem, os chutes que ainda não apareceram aqui */
  function segue() {
    if (tela !== 'jogo' || oco || !J || JID !== 'gol') { if (tela === 'jogo' && !oco) { clearTimeout(cont); cont = setTimeout(function () { if (S && tela === 'jogo') segue(); }, 250); } return; }
    if (visto < S.ks.length) { var k = S.ks[visto]; if (k[0] === S.eu && !k.visto && T < 1.2) { /* voltou no meio: os antigos só contam */ } oco = true; JOGOS.gol.mostra(k[1], k[2]); placar(); return; }
    placar(); if (S.f === 'fim') { clearTimeout(cont); cont = setTimeout(fimT, 700); }
  }
  /* eu chutei: vai para o servidor e eu continuo vendo o meu chute */
  function chutei(x, al) { oco = true; var k = S.ks.length, c = S.c, n = 0; S.ks.push([S.eu, x, al, 0]); (function vai() { manda({ a: 'chuta', c: c, x: x, al: al, k: k }).then(function (d) { if (S && d.c === c && d.v >= S.v) { S = d; if (!oco) chega(); } }, function (e) { if (S && ++n < 6) setTimeout(vai, 900); }); })(); }
  function acabou() { oco = false; visto++; if (S) { placar(); segue(); } }
  /* ---- fim da partida */
  function fimT() {
    if (!S || S.f !== 'fim') return; tela = 'fim'; var me = S.ps[S.eu], g = me.g, L = S.ps.map(function (p, i) { return { p: p, i: i }; }).sort(function (a, b) { return b.p.p - a.p.p; }), t = S.fim === 'saiu' ? 'O amiguinho saiu' : g === 'v' ? 'Você ganhou!' : g === 'e' ? 'Empatou!' : 'Foi por pouco!';
    el('<button type="button" class="jx" data-x="sai" aria-label="Sair da sala">×</button><h2>' + t + '</h2><ul class="am-g am-po">' + L.map(function (o) { return '<li class="' + (o.i === S.eu ? 'eu ' : '') + (o.p.g === 'v' ? 'top' : '') + '">' + rosto(o.p.a) + '<span>' + esc(o.p.n) + '</span><strong>' + o.p.p + '</strong></li>'; }).join('') + '</ul>' + (S.fim === 'saiu' ? '<p class="am-ob">Esta partida não conta.</p>' : S.m ? '<p class="am-ga">+' + { v: 30, e: 15, d: 5 }[g] + ' pontos no seu cartão</p>' : '<p class="am-ob">Partida só de brincadeira.</p>') + '<div class="am-em">' + EMO.map(function (e, i) { return '<button type="button" data-x="emo" data-e="' + i + '" aria-label="Mandar ' + NE[i] + '">' + e + '</button>'; }).join('') + '</div>' + (S.ps.filter(function (p) { return p.on && !p.s; }).length > 1 ? bt('come', 'Jogar de novo', 'grn am-gr') : '') + bt('sai', 'Sair da sala', 'azu am-gr'));
    if (S.fim === 'ok') { if (g !== 'd') { som.ganha(); festa(W * .3, H * .35, 40); festa(W * .7, H * .35, 40); } else som.certo(); }
  }
  function voa(e, i) { var d = document.createElement('div'); d.className = 'am-voa'; d.innerHTML = EMO[e] + '<small>' + esc(i === S.eu ? 'Você' : (S.ps[i] || {}).n || '') + '</small>'; d.style.left = rnd(18, 74) + '%'; document.body.appendChild(d); som.pop(); setTimeout(function () { d.remove(); }, 2400); }
  function fim_() { S = null; ouve = 0; rod = 0; oco = false; clearTimeout(cont); var j = A.jogando; A.jogando = 0; document.body.classList.remove('com-amigo'); var h = $('#am-h'); if (h) h.remove(); if (j && JID) fecha0(); }
  function sai() { if (S) manda({ a: 'sai', c: S.c }).then(nada, nada); fim_(); if (/[?&]sala=/.test(location.search)) history.replaceState(null, '', location.pathname); inicio(); cartao(); }
  function clica(e) {
    var b = e.target.closest('[data-x]'); if (!b) return; ac(); var x = b.dataset.x; som.toque();
    if (x === 'fecha') { box.hidden = true; tela = ''; if (location.hash === '#amigos') history.replaceState(null, '', location.pathname); }
    else if (x === 'troca') quemJoga(function (Q) { eu = { n: Q.n, a: Q.a | 0 }; C = null; inicio(); cartao(); });
    else if (x === 'dia') { b.disabled = true; manda({ a: 'dia' }).then(function (d) { C = d; if (d.ganhou) { som.ganha(); var y = document.createElement('div'); y.className = 'am-mais'; y.textContent = '+' + d.ganhou; inicio(); box.firstChild.appendChild(y); setTimeout(function () { y.remove(); }, 1800); } else inicio(); }, function (r) { erro = (r && r.erro) || 'Sem internet agora. Tente de novo.'; inicio(); }); }
    else if (x === 'cria1' || x === 'cria0') { b.disabled = true; manda({ a: 'cria', m: x === 'cria1' ? 1 : 0 }).then(nova, falhou); }
    else if (x === 'zap') window.open('https://wa.me/?text=' + encodeURIComponent('Vem jogar comigo no Juju Jacaré! Toque no link ou use o código ' + S.c + ': ' + link()), '_blank', 'noopener');
    else if (x === 'copia') { var f = function () { b.textContent = 'Link copiado!'; }; if (navigator.clipboard) navigator.clipboard.writeText(link()).then(f, function () { prompt('Copie o link:', link()); }); else prompt('Copie o link:', link()); }
    else if (x === 'come') { b.disabled = true; manda({ a: 'come', c: S.c }).then(recebe, function (r) { erro = (r && r.erro) || 'Tente de novo.'; if (S && S.f === 'espera') sala(); else b.disabled = false; }); }
    else if (x === 'emo') { voa(+b.dataset.e, S.eu); manda({ a: 'emo', c: S.c, e: +b.dataset.e }).then(function (d) { if (S) emV = Math.max(emV, d.em.length ? d.em[d.em.length - 1][0] : 0); }, nada); }
    else if (x === 'sai') sai();
  }
  box = document.createElement('div'); box.id = 'amg'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Juju com Amigos'); document.body.appendChild(box); box.addEventListener('click', clica);
  box.addEventListener('submit', function (e) { e.preventDefault(); ac(); var c = $('#am-c').value.toUpperCase().replace(/[^A-Z]/g, ''); if (c.length !== 4) { box.querySelector('.am-er').textContent = 'O código tem 4 letras.'; return; } entra(c); });
  /* voltar no meio da partida com amigo = sair da sala */
  var fecha0 = window.fechar; window.fechar = function (h) { if (A.jogando) return sai(); return fecha0.apply(this, arguments); };
  var abrir0 = window.abrir; window.abrir = function (id, nv) { if (id === 'amigos') return abre(); return abrir0(id, nv); }; JOGOS.amigos = { sp: [] };
  var oc = window.jjOcupado; window.jjOcupado = function () { return !box.hidden || (oc ? oc() : false); }; var pn = window.perguntaNome; window.perguntaNome = function () { if (!box.hidden || /[?&]sala=/.test(location.search) || S) return; pn(); };
  addEventListener('pagehide', function () { if (S && navigator.sendBeacon && S.f === 'espera' && S.ps.length < 2) return; });
  if (URL_) fetch(URL_).then(function (r) { if (r.status === 204) document.querySelectorAll('[data-amigos]').forEach(function (e) { e.hidden = false; }); }, function () {});
  var A = { jogando: 0, minha: minha, chutei: chutei, acabou: acabou, abre: abre, _s: function () { return { S: S, visto: visto, oco: oco, tela: tela }; } };
  var m = /[?&]sala=([A-Za-z]{4})\b/.exec(location.search); if (m && URL_) setTimeout(function () { abre(m[1].toUpperCase()); }, 50);
  return A;
})();
