/* Ranking de cada jogo. RANKING_URL = endereco do ranking.php; vazio = guarda so neste aparelho */
'use strict';
var RANKING_URL = '';
var RKN = { gol: 'Chute a Gol do Chico', patinete: 'Patinete do Felipe', estrelas: 'Estrelas do Murilo', corre: 'Corre, Juju!', barco: 'Passeio de Barquinho', pinguim: 'Escorrega, Pinguim!', esconde: 'Cadê a Turma?', pegadas: 'Quem Passou Aqui?', banho: 'Banho do Elefante', macaco: 'Macaco Comilão', bolhas: 'Bolhas do Juju', memoria: 'Jogo da Memória', quebra: 'Quebra-cabeça' };
var RKA = ['juju', 'theo', 'murilo', 'chico', 'felipe', 'liz', 'lizp'], RKS = { j: '', q: 'hoje', d: null, pts: 0, eu: null }, RKFORA = false;
(function () {
  function hoje() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function ord(L) { return L.sort(function (a, b) { return b.p - a.p || (a.t || 0) - (b.t || 0); }); }
  function um(L) { var v = {}; return ord(L).filter(function (e) { var k = e.n.toLowerCase() + e.a; if (v[k]) return false; return v[k] = 1; }); }
  function aqui(j) { var L = pega('jj3_rk_' + j, []); return { hoje: um(L.filter(function (e) { return e.d === hoje(); })).slice(0, 20), geral: um(L.slice()).slice(0, 20) }; }
  function guardaAqui(j, e) { var L = pega('jj3_rk_' + j, []); L.push(e); guarda('jj3_rk_' + j, ord(L).slice(0, 80)); }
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
  function carregaL() { RKS.d = null; lista(); var j = RKS.j; busca(j).then(function (d) { if (RKS.j !== j) return; RKS.d = d; if (RKS.pts) recado(); lista(); }); }
  function recado() { var g = (RKS.d.geral[0] || {}).p || 0, h = (RKS.d.hoje[0] || {}).p || 0, p = RKS.pts, r = $('#r-m'); r.textContent = p > g ? 'Novo recorde do jogo!' : p > h ? 'Recorde de hoje!' : 'Falta' + (h - p + 1 === 1 ? '' : 'm') + ' ' + (h - p + 1) + ' pontos para o 1º lugar de hoje'; if (!RKS.dito) { RKS.dito = 1; if (p > g || p > h) { depois('rank_novo'); som.ganha(); } } }
  function abas(ver) { var e = $('#r-j'); e.innerHTML = ver ? '<select aria-label="Escolha o jogo">' + Object.keys(RKN).map(function (k) { return '<option value="' + k + '"' + (k === RKS.j ? ' selected' : '') + '>' + RKN[k] + '</option>'; }).join('') + '</select>' : ''; if (ver) e.firstChild.onchange = function () { RKS.j = this.value; carregaL(); }; }
  function avatares(s) { $('#r-av').innerHTML = RKA.map(function (n, i) { return '<button type="button" role="radio" data-a="' + i + '" aria-checked="' + (i === s) + '" aria-label="' + n + '">' + rosto(i) + '</button>'; }).join(''); }
  window.fimDeJogo = function (modo) {
    $('#fim').classList.remove('on'); RKS.j = JID; RKS.q = 'hoje'; RKS.pts = PTS; RKS.eu = null; RKS.dito = 0; var P = pega('jj3_eu', { n: '', a: 0 }); $('#r-t').textContent = modo === 'vidas' ? 'Fim de jogo!' : modo === 'tempo' ? 'O tempo acabou!' : 'Você parou aqui'; $('#r-p').innerHTML = PTS + ' pontos' + (J && J.conta ? '<small style="display:block;font-size:.6em;color:#16406b">' + J.conta() + '</small>' : ''); $('#r-m').textContent = ''; $('#r-n').value = P.n; RKS.a = P.a; avatares(P.a); $('#r-f').hidden = PTS < 1; $('#r-e').textContent = 'Use um apelido. Não escreva o nome completo.'; $('#r-e').className = ''; abas(0); $('#r-b').hidden = false; $('#rank').hidden = false; $('#rank').scrollTop = 0; if (modo === 'vidas') falar('fim_jogo'); if (modo === 'tempo') falar('tempo_fim'); carregaL();
  };
  window.verRanking = function (j) { RKS.j = j; RKS.q = 'geral'; RKS.pts = 0; RKS.eu = null; $('#r-t').textContent = 'Ranking'; $('#r-p').textContent = ''; $('#r-m').textContent = ''; $('#r-f').hidden = true; $('#r-b').hidden = true; abas(1); $('#rank').hidden = false; carregaL(); };
  $('#r-av').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; RKS.a = +b.dataset.a; avatares(RKS.a); };
  document.querySelector('#rank .ab').onclick = function (e) { var b = e.target.closest('button'); if (b) { RKS.q = b.dataset.q; lista(); } };
  $('#r-f').onsubmit = function (e) {
    e.preventDefault(); var n = limpa($('#r-n').value), er = $('#r-e'); if (!n) { er.textContent = 'Escreva um apelido, só com letras.'; er.className = 'er'; return; } var x = { n: n, a: RKS.a || 0, p: RKS.pts, d: hoje(), t: Date.now() }, bt = this.querySelector('.grn'); guarda('jj3_eu', { n: n, a: x.a }); RKS.eu = x; $('#r-n').blur();
    var ok = function (d) { bt.disabled = false; $('#r-f').hidden = true; RKS.d = d; RKS.q = d.hoje.some(function (q) { return q.n === n && q.a === x.a; }) ? 'hoje' : 'geral'; lista(); falar('rank_ok'); festa(W / 2, H * .3, 30); };
    guardaAqui(RKS.j, x); if (!RANKING_URL) return ok(aqui(RKS.j)); bt.disabled = true;
    rede({ b: JSON.stringify({ j: RKS.j, n: n, a: x.a, p: x.p }) }).then(function (d) { RKFORA = false; ok(d); }, function (r) { bt.disabled = false; if (r && r.erro) { er.textContent = r.erro; er.className = 'er'; return; } RKFORA = true; ok(aqui(RKS.j)); });
  };
  $('#r-x').onclick = function () { if (JID) fechar(); else $('#rank').hidden = true; }; $('#r-ou').onclick = function () { fechar(); }; $('#r-de').onclick = function () { ac(); var j = JID; $('#rank').hidden = true; if (J && J.sai) J.sai(); abrir(j); };
  /* 1o lugar em cada cartao */
  window.lideres = function () { var poe = function (D) { document.querySelectorAll('[data-ld]').forEach(function (e) { var l = D[e.dataset.ld]; e.innerHTML = l ? '1º ' + esc(l.n) + ' · ' + (l.p | 0) : ''; }); }; if (RANKING_URL) rede({ q: '?jogo=todos' }).then(poe, function () {}); else { var D = {}; Object.keys(RKN).forEach(function (j) { var l = aqui(j).geral[0]; if (l) D[j] = l; }); poe(D); } };
})();
