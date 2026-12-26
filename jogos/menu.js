/* menu, botões e endereços (#barco, #memoria…) */
'use strict';
(function () {
  var ANT = { cores: 'bolhas', formas: 'bolhas', contar: 'macaco', mat: 'macaco', lixo: 'esconde', sombras: 'pegadas', piano: 'banda' };
  document.querySelectorAll('.jg').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); ac(); som.toque(); abrir(a.dataset.j); }); });
  $('#b-sai').onclick = function () { som.toque(); fechar(); }; $('#f-sai').onclick = function () { ac(); if (EDUCA[JID]) fechar(); else fimDeJogo('parou'); }; $('#b-som').onclick = function () { ac(); mudo(); if (!MUDO && J && J.fala) falar(J.fala, J.fala2 && J.fala2()); };
  $('#f-prox').onclick = function () { ac(); abrir(JID, min(30, NV + 1)); }; $('#b-rank').onclick = function () { ac(); verRanking('geral'); };
  var o = $('#oi'), im = o.firstChild, bk = im.getAttribute('src'); o.onclick = function () { ac(); falar('oi2'); im.src = im.dataset.an; VZ.addEventListener('ended', function f() { im.src = bk; VZ.removeEventListener('ended', f); }); };
  function rota() { var h = location.hash.slice(1), m = h.split('='); h = ANT[m[0]] || m[0]; if (m[0] === 'pintar' && m[1]) { guarda('jj2_abre', m[1]); history.replaceState(null, '', '#pintar'); } if (JOGOS[h] && h[0] !== '_') { if (JID !== h) { if (J) fechar(1); if (h !== m[0]) history.replaceState(null, '', '#' + h); abrir(h); } } else if (JID) fechar(1); }
  addEventListener('popstate', rota); lideres(); rota(); perguntaNome();
  function nao(e) { e.preventDefault(); } document.addEventListener('gesturestart', nao, { passive: false }); document.addEventListener('contextmenu', function (e) { if (!e.target.closest('input,textarea')) e.preventDefault(); }); document.addEventListener('dragstart', nao);
  if ('serviceWorker' in navigator) addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
})();
