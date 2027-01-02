/* Ranking online de cada jogo, igual para todo mundo. No aplicativo Android (ou sem internet) fica so neste aparelho */
'use strict';
var RANKING_URL = (function () { try { if (/^android-app:/.test(document.referrer)) sessionStorage.setItem('jj_app', 1); if (sessionStorage.getItem('jj_app')) return ''; } catch (e) {} return 'https://juju-admin.xeverton.workers.dev/ranking'; })();
var RKN = { gol: 'Chute a Gol do Chico', patinete: 'Patinete do Felipe', corre: 'Corre, Juju!', barco: 'Passeio de Barquinho', pinguim: 'Escorrega, Pinguim!', banho: 'Banho do Elefante' };
var RKA = ['juju', 'theo', 'murilo', 'chico', 'felipe', 'liz', 'lizp'], RKS = { j: '', q: 'hoje', d: null, pts: 0, eu: null }, RKFORA = false;
(function () {
  function hoje() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function ord(L) { return L.sort(function (a, b) { return b.p - a.p || (a.t || 0) - (b.t || 0); }); }
  function um(L) { var v = {}; return ord(L).filter(function (e) { var k = e.n.toLowerCase() + e.a; if (v[k]) return false; return v[k] = 1; }); }
  function aqui(j) { if (j === 'geral') return { hoje: soma('hoje'), geral: soma('geral') }; var L = pega('jj3_rk_' + j, []); return { hoje: um(L.filter(function (e) { return e.d === hoje(); })).slice(0, 20), geral: um(L.slice()).slice(0, 20) }; }
  /* guarda o melhor de cada um para sempre e o melhor de hoje: quem joga muito nao apaga os outros */
  function guardaAqui(j, e) { var L = pega('jj3_rk_' + j, []), h = hoje(); L.push(e); var F = um(L.slice()).slice(0, 200); um(L.filter(function (q) { return q.d === h; })).slice(0, 200).forEach(function (q) { if (F.indexOf(q) < 0) F.push(q); }); guarda('jj3_rk_' + j, F); }
  /* ranking geral: soma o recorde de cada um em todos os jogos */
  function soma(q) { var S = {}; Object.keys(RKN).forEach(function (j) { var L = pega('jj3_rk_' + j, []), h = hoje(); if (q === 'hoje') L = L.filter(function (e) { return e.d === h; }); um(L.slice()).forEach(function (e) { var k = e.n.toLowerCase() + e.a; if (S[k]) { S[k].p += e.p; S[k].t = Math.max(S[k].t, e.t || 0); } else S[k] = { n: e.n, a: e.a, p: e.p, t: e.t || 0 }; }); }); return ord(Object.keys(S).map(function (k) { return S[k]; })).slice(0, 20); }
  function rede(o) { var c = window.AbortController ? new AbortController() : null, t = setTimeout(function () { c && c.abort(); }, 7000); return fetch(RANKING_URL + (o.q || ''), { method: o.b ? 'POST' : 'GET', body: o.b, signal: c && c.signal, cache: 'no-store' }).then(function (r) { clearTimeout(t); return r.json().then(function (d) { if (!r.ok) throw d; return d; }); }); }
  function busca(j) { if (!RANKING_URL) return Promise.resolve(aqui(j)); return rede({ q: '?jogo=' + j }).then(function (d) { RKFORA = false; return d; }, function () { RKFORA = true; return aqui(j); }); }
  /* nome: so letras, uma ou duas palavras curtas, sem palavrao */
  var RUIM = /por(a|r)|caralh|merd|bost|put[ao]|fod|cuz|bucet|viad|bich[ao]|penis|xota|xana$|cacet|aromb|idiot|imbecil|bur[oa]|otari|sex|nazi|hitler|fdp|vsf|pqp|krl|corn[oa]|vagab|piranh|safad|tesao|peid|coco|xixi|bund|diab|capet|satan|mata|mor[rt]|^cu$/;
  function limpa(n) { n = n.replace(/\s+/g, ' ').trim().slice(0, 12); if (n.length < 2 || !/^[A-Za-zÀ-ÖØ-öø-ÿ]+( [A-Za-zÀ-ÖØ-öø-ÿ]+)?$/.test(n)) return ''; var s = n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ /g, '').replace(/(.)\1+/g, '$1'); if (RUIM.test(s)) return ''; return n.toLowerCase().replace(/(^| )(.)/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function rosto(a) { return '<img src="img/av-' + RKA[a] + '.webp?v=1" width="96" height="96" alt="">'; }
  function lista() {
    var L = (RKS.d && RKS.d[RKS.q]) || [], h = '', eu = RKS.eu; document.querySelectorAll('#rank .ab button').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.q === RKS.q); });
    if (!RKS.d) h = '<li class="vz">Carregando…</li>'; else if (!L.length) h = '<li class="vz">' + (RKS.q === 'hoje' ? 'Ninguém jogou hoje ainda. Seja o primeiro!' : 'O ranking está vazio. Seja o primeiro!') + '</li>';
    L.slice(0, 20).forEach(function (e, i) { h += '<li class="' + (i < 3 ? 'm' + (i + 1) : '') + (eu && eu.n === e.n && eu.a === e.a ? ' eu' : '') + '"><b>' + (i + 1) + 'º</b>' + rosto(cl(e.a | 0, 0, 6)) + '<span>' + esc(e.n) + '</span><i>' + (e.p | 0) + '</i></li>'; }); $('#r-l').innerHTML = h; var m = $('#r-l .eu'); if (m) m.scrollIntoView({ block: 'nearest' });
    $('#r-o').textContent = !RANKING_URL ? 'Ranking deste aparelho' : RKFORA ? 'Sem internet: mostrando o ranking deste aparelho' : 'Ranking de todo mundo que joga no site';
  }
  function carregaL() { RKS.d = null; lista(); var j = RKS.j; busca(j).then(function (d) { if (RKS.j !== j) return; RKS.d = d; if (RKS.pts) recado(); lista(); var P = eu(); if (RKS.pts && P && !RKS.eu) salva(P); }); }
  function recado() { var g = (RKS.d.geral[0] || {}).p || 0, h = (RKS.d.hoje[0] || {}).p || 0, p = RKS.pts, r = $('#r-m'); r.textContent = p > g ? 'Novo recorde do jogo!' : p > h ? 'Recorde de hoje!' : 'Falta' + (h - p + 1 === 1 ? '' : 'm') + ' ' + (h - p + 1) + ' pontos para o 1º lugar de hoje'; if (!RKS.dito) { RKS.dito = 1; if (p > g || p > h) { depois('rank_novo'); som.ganha(); } } }
  function abas(ver) { var e = $('#r-j'); e.innerHTML = ver ? '<select aria-label="Escolha o jogo">' + ['geral'].concat(Object.keys(RKN)).map(function (k) { return '<option value="' + k + '"' + (k === RKS.j ? ' selected' : '') + '>' + (RKN[k] || 'Ranking geral (todos os jogos)') + '</option>'; }).join('') + '</select>' : ''; if (ver) e.firstChild.onchange = function () { RKS.j = this.value; carregaL(); }; }
  function avatares(s) { $('#r-av').innerHTML = RKA.map(function (n, i) { return '<button type="button" role="radio" data-a="' + i + '" aria-checked="' + (i === s) + '" aria-label="' + n + '">' + rosto(i) + '</button>'; }).join(''); }
  /* quem esta jogando neste aparelho */
  function eu() { var P = pega('jj3_eu', null); return P && P.n ? { n: P.n, a: P.a | 0 } : null; }
  function entra(P) { guarda('jj3_eu', P); var L = pega('jj3_quem', []).filter(function (q) { return q.n !== P.n || q.a !== P.a; }); L.unshift(P); guarda('jj3_quem', L.slice(0, 8)); chip(); try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) {} }
  function chip() { var P = eu(), b = $('#b-eu'); if (!b) return; b.innerHTML = P ? rosto(P.a) + '<span>' + esc(P.n) + '</span><small>trocar</small>' : '<span>Quem vai jogar?</span>'; b.setAttribute('aria-label', P ? 'Jogando: ' + P.n + '. Trocar' : 'Escolher quem vai jogar'); }
  var QA = 0, QV = null, PULOU = false;
  function carinhas() { $('#q-av').innerHTML = RKA.map(function (n, i) { return '<button type="button" role="radio" data-a="' + i + '" aria-checked="' + (i === QA) + '" aria-label="' + n + '">' + rosto(i) + '</button>'; }).join(''); }
  window.quemJoga = function (volta) {
    QV = volta || null; var P = eu(), L = pega('jj3_quem', []); if (P && !L.some(function (q) { return q.n === P.n && q.a === P.a; })) L.unshift(P);
    $('#q-l').innerHTML = L.map(function (q, i) { return '<button type="button" data-i="' + i + '"' + (P && P.n === q.n && P.a === q.a ? ' class="eu"' : '') + '>' + rosto(cl(q.a | 0, 0, 6)) + '<span>' + esc(q.n) + '</span></button>'; }).join(''); $('#q-l').hidden = !L.length; $('#q-ou').hidden = !L.length; $('#q-ap').hidden = !L.length; $('#q-l')._L = L;
    QA = 0; carinhas(); $('#q-n').value = ''; $('#q-e').textContent = 'Só o primeiro nome ou o apelido. Ele aparece no ranking do site.'; $('#q-e').className = ''; $('#q-nao').textContent = P ? 'Voltar' : 'Jogar sem nome'; $('#quem').hidden = false; $('#quem').scrollTop = 0;
  };
  function sou(P) { entra(P); if (window.jjJogador) jjJogador.sou(P); $('#quem').hidden = true; som.ganha(); if (QV) { var f = QV; QV = null; f(P); } }
  /* apagar: tira o nome do aparelho e do painel da equipe */
  $('#q-ap').onclick = function () { if (!this.dataset.s) { this.dataset.s = 1; this.textContent = 'Toque de novo para apagar'; return; } delete this.dataset.s; this.textContent = 'Apagar meu nome'; if (window.jjJogador) jjJogador.apaga(); try { localStorage.removeItem('jj3_eu'); localStorage.removeItem('jj3_quem'); localStorage.removeItem('jj3_subiu'); Object.keys(RKN).forEach(function (j) { localStorage.removeItem('jj3_rk_' + j); }); } catch (e) {} chip(); quemJoga(QV); };
  $('#q-av').onclick = function (e) { var b = e.target.closest('button'); if (b) { QA = +b.dataset.a; carinhas(); } };
  $('#q-l').onclick = function (e) { var b = e.target.closest('button'); if (b) { ac(); sou(this._L[+b.dataset.i]); } };
  $('#q-f').onsubmit = function (e) { e.preventDefault(); ac(); var n = limpa($('#q-n').value); if (!n) { $('#q-e').textContent = 'Escreva só o primeiro nome ou o apelido, com letras.'; $('#q-e').className = 'er'; return; } $('#q-n').blur(); sou({ n: n, a: QA }); };
  /* jogar sem nome: ganha um nome sorteado (User + 6 numeros) e o personagem escolhido */
  $('#q-nao').onclick = function () { ac(); if (eu()) { PULOU = true; QV = null; $('#quem').hidden = true; return; } var a = new Uint32Array(1); crypto.getRandomValues(a); sou({ n: 'User' + (100000 + a[0] % 900000), a: QA }); };
  $('#b-eu').onclick = function () { ac(); quemJoga(); };
  /* entrou na tela de jogos sem nome: pergunta uma vez */
  window.perguntaNome = function () { if (!JID && !PULOU && !eu() && $('#rank').hidden) quemJoga(); };
  var fecha0 = window.fechar; window.fechar = function () { fecha0.apply(this, arguments); setTimeout(perguntaNome, 60); };
  /* codigo sorteado de cada jogador deste aparelho (o mesmo da contagem) */
  function cod(P) { var M = {}, k = P.n + '|' + (P.a | 0); try { M = JSON.parse(localStorage.getItem('jj3_cod') || '{}'); } catch (e) {} if (!M[k]) { var a = new Uint8Array(8); crypto.getRandomValues(a); M[k] = Array.from(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); try { localStorage.setItem('jj3_cod', JSON.stringify(M)); } catch (e) {} } return M[k]; }
  window.codJogador = cod;
  function corpo(j, x) { return JSON.stringify({ j: j, n: x.n, a: x.a, p: x.p, q: cod(x) }); }
  /* recordes que ja estavam neste aparelho entram uma vez no ranking de todos */
  function sobe() { var P = eu(); if (!RANKING_URL || !P || pega('jj3_subiu', '') === P.n + P.a) return Promise.resolve(); var L = Object.keys(RKN).map(function (j) { var m = um(pega('jj3_rk_' + j, []).filter(function (e) { return e.n === P.n && (e.a | 0) === P.a && e.p > 0; }))[0]; return m && rede({ b: corpo(j, m) }); }).filter(Boolean); return Promise.all(L).then(function () { guarda('jj3_subiu', P.n + P.a); }, function () {}); }
  function salva(P) {
    var x = { n: P.n, a: P.a, p: RKS.pts, d: hoje(), t: Date.now() }, j = RKS.j; RKS.eu = x; $('#r-f').hidden = true; guardaAqui(j, x);
    var ok = function (d) { if (RKS.j !== j) return; RKS.d = d; RKS.q = d.hoje.some(function (q) { return q.n === x.n && q.a === x.a; }) ? 'hoje' : 'geral'; lista(); };
    if (!RANKING_URL) return ok(aqui(j)); rede({ b: corpo(j, x) }).then(function (d) { RKFORA = false; ok(d); }, function () { RKFORA = true; ok(aqui(j)); });
  }
  window.fimDeJogo = function (modo) {
    $('#fim').classList.remove('on'); RKS.j = JID; RKS.q = 'hoje'; RKS.pts = PTS; RKS.eu = null; RKS.dito = 0; var P = pega('jj3_eu', { n: '', a: 0 }); $('#r-t').textContent = modo === 'vidas' ? 'Fim de jogo!' : modo === 'tempo' ? 'O tempo acabou!' : 'Você parou aqui'; $('#r-p').innerHTML = PTS + ' pontos' + (J && J.conta ? '<small style="display:block;font-size:.6em;color:#16406b">' + J.conta() + '</small>' : ''); $('#r-m').textContent = ''; $('#r-n').value = P.n; RKS.a = P.a; avatares(P.a); $('#r-f').hidden = PTS < 1 || !!eu(); $('#r-e').textContent = 'Só o primeiro nome ou o apelido. Ele aparece no ranking do site.'; $('#r-e').className = ''; abas(0); $('#r-b').hidden = false; $('#rank').hidden = false; $('#rank').scrollTop = 0; if (modo === 'vidas') falar('fim_jogo'); if (modo === 'tempo') falar('tempo_fim'); carregaL();
  };
  window.verRanking = function (j) { RKS.j = j; RKS.q = 'geral'; RKS.pts = 0; RKS.eu = eu(); $('#r-t').textContent = 'Ranking'; $('#r-p').textContent = ''; $('#r-m').textContent = ''; $('#r-f').hidden = true; $('#r-b').hidden = true; abas(1); $('#rank').hidden = false; carregaL(); };
  $('#r-av').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; RKS.a = +b.dataset.a; avatares(RKS.a); };
  document.querySelector('#rank .ab').onclick = function (e) { var b = e.target.closest('button'); if (b) { RKS.q = b.dataset.q; lista(); } };
  $('#r-f').onsubmit = function (e) {
    e.preventDefault(); var n = limpa($('#r-n').value), er = $('#r-e'); if (!n) { er.textContent = 'Escreva só o primeiro nome ou o apelido, com letras.'; er.className = 'er'; return; } var x = { n: n, a: RKS.a || 0, p: RKS.pts, d: hoje(), t: Date.now() }, bt = this.querySelector('.grn'); guarda('jj3_eu', { n: n, a: x.a }); entra({ n: n, a: x.a }); if (window.jjJogador) jjJogador.sou({ n: n, a: x.a }); RKS.eu = x; $('#r-n').blur();
    var ok = function (d) { bt.disabled = false; $('#r-f').hidden = true; RKS.d = d; RKS.q = d.hoje.some(function (q) { return q.n === n && q.a === x.a; }) ? 'hoje' : 'geral'; lista(); falar('rank_ok'); festa(W / 2, H * .3, 30); };
    guardaAqui(RKS.j, x); if (!RANKING_URL) return ok(aqui(RKS.j)); bt.disabled = true;
    rede({ b: corpo(RKS.j, x) }).then(function (d) { RKFORA = false; ok(d); }, function (r) { bt.disabled = false; if (r && r.erro) { er.textContent = r.erro; er.className = 'er'; return; } RKFORA = true; ok(aqui(RKS.j)); });
  };
  $('#r-x').onclick = function () { if (JID) fechar(); else $('#rank').hidden = true; }; $('#r-ou').onclick = function () { fechar(); }; $('#r-de').onclick = function () { ac(); var j = JID; $('#rank').hidden = true; if (J && J.sai) J.sai(); abrir(j); };
  /* 1o lugar em cada cartao */
  window.lideres = function () { var poe = function (D) { document.querySelectorAll('[data-ld]').forEach(function (e) { var l = D[e.dataset.ld]; e.innerHTML = l ? '1º ' + esc(l.n) + ' · ' + (l.p | 0) : ''; }); }; if (RANKING_URL) rede({ q: '?jogo=todos' }).then(poe, function () {}); else { var D = {}; Object.keys(RKN).forEach(function (j) { var l = aqui(j).geral[0]; if (l) D[j] = l; }); poe(D); } };
  /* o aviso de e-mail espera enquanto uma destas janelas esta aberta */
  var oc = window.jjOcupado; window.jjOcupado = function () { return !$('#quem').hidden || !$('#rank').hidden || (oc ? oc() : false); };
  chip(); addEventListener('load', function () { var P = eu(); if (P && window.jjJogador) jjJogador.sou(P); sobe().then(function () { lideres(); }); });
})();
