/* Juju Jacaré – contagem anônima de visitas. Sem nome, sem IP, sem anúncio. O código é sorteado no aparelho e troca todo mês. */
(function () {
  var URL_ = 'https://juju-admin.xeverton.workers.dev/conta'; /* endereço do Juju Admin (…/conta). Vazio = desligado */
  var app = /^android-app:/.test(document.referrer) || (window.matchMedia && matchMedia('(display-mode:standalone)').matches);
  if (!URL_ || app || navigator.doNotTrack === '1' || navigator.globalPrivacyControl || /bot|crawl|spider|headless/i.test(navigator.userAgent)) return;
  function id() { var m = new Date().toISOString().slice(0, 7), k = null; try { k = JSON.parse(localStorage.getItem('jj_conta')); } catch (e) {} if (!k || k.m !== m) { var a = new Uint8Array(8); crypto.getRandomValues(a); k = { m: m, v: Array.from(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('') }; try { localStorage.setItem('jj_conta', JSON.stringify(k)); } catch (e) {} } return k.v; }
  var V = id(), ult = '', L = Math.min(screen.width, screen.height), AP = !('ontouchstart' in window) ? 'computador' : L >= 600 ? 'tablet' : 'celular';
  function video() { var tv = document.getElementById('tv'); if (tv && tv.classList.contains('on') && window.TV && TV[window.tvI]) return TV[tvI].id; var f = document.querySelectorAll('iframe[src*="youtube"]'), r = ''; f.forEach(function (x) { var m = x.src.match(/embed\/([\w-]{11})/), b = x.getBoundingClientRect(); if (m && b.width > 40 && b.bottom > 0 && b.top < innerHeight) r = r || m[1]; }); return r; }
  function pag() { return location.pathname.replace(/index\.html$/, '').replace(/^\/|\/$/g, '').slice(0, 40) || 'inicio'; }
  function manda(sai) { var d = { v: V, p: pag(), j: (typeof JID === 'string' && JID) || '', y: video(), a: AP }; ult = d.p + d.j + d.y; if (sai) d.x = 1; d = JSON.stringify(d); if (navigator.sendBeacon) navigator.sendBeacon(URL_, d); else fetch(URL_, { method: 'POST', body: d, keepalive: true }).catch(function () {}); }
  function ve() { if (document.hidden) return; var d = pag() + ((typeof JID === 'string' && JID) || '') + video(); if (d !== ult) manda(); }
  /* canal do WhatsApp: quem viu o convite e quem tocou para entrar (o WhatsApp não diz quem seguiu) */
  window.jjConta = function (w, o) { var d = JSON.stringify({ v: V, a: AP, w: w, o: o || '' }); if (!(navigator.sendBeacon && navigator.sendBeacon(URL_, d))) fetch(URL_, { method: 'POST', body: d, keepalive: true }).catch(function () {}); };
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href*="whatsapp.com/channel/"]'); if (a) jjConta('foi', a.closest('#jjw') ? 'convite' : a.closest('#siga') ? 'siga' : a.closest('footer') ? 'rodape' : 'bio'); }, true);
  manda(); setInterval(function () { if (!document.hidden) manda(); }, 60000); setInterval(ve, 3000); addEventListener('pagehide', function () { manda(1); }); document.addEventListener('visibilitychange', function () { manda(document.hidden ? 1 : 0); });
})();
