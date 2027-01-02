/* Jogos do Juju — cenários pintados, sombra macia e câmera viva (vale para todos os jogos) */
'use strict';
function pin(n) { var o = IM[n]; return o && o.i.naturalWidth ? o.i : null; }
/* faixa pintada que se repete para os lados: y = topo, h = altura, des = quanto já andou */
function tira(n, y, h, des, larg) { var i = pin(n); if (!i) return 0; var w = larg || h * i.naturalWidth / i.naturalHeight, x = -(((des || 0) % w) + w) % w; if (x > 0) x -= w; for (; x < W; x += w) cx.drawImage(i, x, y, w + 1, h); return 1; }
/* chão pintado do y até o fim da tela: em tela alta repete espelhado para não esticar */
function piso(n, y, des, k) { var i = pin(n); if (!i) return 0; var h = i.naturalHeight * (k || 1.25), w = i.naturalWidth * (k || 1.25), falta = H + 20 - y; if (falta > h && falta < h * 1.5) { h = falta; } for (var l = 0, Y = y; Y < H; Y += h - 1, l++) { var x = -(((des || 0) % w) + w) % w; if (x > 0) x -= w; for (; x < W; x += w) { if (l % 2) { cx.save(); cx.translate(x, Y + h); cx.scale(1, -1); cx.drawImage(i, 0, 0, w + 1, h); cx.restore(); } else cx.drawImage(i, x, Y, w + 1, h); } } return 1; }
var ceu0 = ceu, repete0 = repete, morro0 = morro;
function temTinta() { return !!pin('p-ceu') || !!pin('p-noite'); }
ceu = function (a, b, y) { var n = pin('p-ceu') ? 'p-ceu' : 'p-noite'; if (!pin(n) || (J && J.semceu)) return ceu0(a, b, y); var h = max(y + 60, 330); cx.fillStyle = n === 'p-ceu' ? '#bfe7eb' : '#70609a'; cx.fillRect(0, h - 2, W, H); tira(n, 0, h, T * 5); };
repete = function (n, y, s, des, pas, k) { if (n === 'nuvem' && temTinta()) return; repete0(n, y, s, des, pas, k); };
/* o primeiro morro vira o bosque pintado de longe; os outros não precisam mais */
morro = function (y, h, cor, des, f) { var n = pin('p-longe') ? 'p-longe' : pin('p-longe-n') ? 'p-longe-n' : 0; if (!n) return morro0(y, h, cor, des, f); if (f > .0065) return; var q = 210; tira(n, y + 46 - q, q, des); cx.fillStyle = n === 'p-longe' ? '#96b042' : '#33456b'; cx.fillRect(0, y + 44, W, H); };
function grama(y, des, k) { var n = pin('p-grama') ? 'p-grama' : 'p-grama-n'; if (!pin(n)) return 0; piso(n, y, des, k); var g = cx.createLinearGradient(0, y - 14, 0, y + 30); g.addColorStop(0, n === 'p-grama' ? 'rgba(150,176,66,0)' : 'rgba(51,69,107,0)'); g.addColorStop(.35, n === 'p-grama' ? 'rgba(150,176,66,1)' : 'rgba(51,69,107,1)'); g.addColorStop(1, n === 'p-grama' ? 'rgba(150,176,66,0)' : 'rgba(51,69,107,0)'); cx.fillStyle = g; cx.fillRect(0, y - 14, W, 44); return 1; }
/* cena inteira pintada: yc = onde fica o chão na pintura (0 a 1), y = onde ele tem de cair na tela, fx = parte que importa em tela em pé */
function cena(n, yc, y, fx, ba) { var i = pin(n); if (!i) return 0; var iw = i.naturalWidth, ih = i.naturalHeight, s = max(W / iw, (H - y) / (ih * (1 - yc)), y / (ih * yc)), w = iw * s * (1 + (ba || .012)), h = ih * s * (1 + (ba || .012)), x = -(w - W) * cl((fx === undefined ? .5 : fx) + (CALMO ? 0 : .012 * sin(T * .22))); cx.drawImage(i, x, y - h * yc, w, h); return 1; }
/* sombra macia */
var SOMB = (function () { var c = document.createElement('canvas'); c.width = 128; c.height = 32; var x = c.getContext('2d'); x.scale(1, .25); var g = x.createRadialGradient(64, 64, 4, 64, 64, 63); g.addColorStop(0, 'rgba(10,26,48,1)'); g.addColorStop(.45, 'rgba(10,26,48,.72)'); g.addColorStop(1, 'rgba(10,26,48,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; })();
sombra = function (x, y, r, a) { var q = cx.globalAlpha; cx.globalAlpha = q * min(1, (a || .16) * 2.5); cx.drawImage(SOMB, x - r * 1.18, y - r * .22, r * 2.36, r * .44); cx.globalAlpha = q; };
/* câmera viva: respira devagar e dá um zoom com mola quando a criança acerta */
var ZM = 0, ZV = 0;
function camera(dt) { if (CALMO || !J || J.fixa) return; var f = -ZM * 150 - ZV * 13; ZV += f * dt; ZM += ZV * dt; var z = 1.006 + .006 * sin(T * .7) + max(-.004, ZM), x = W / 2 + W * .0025 * sin(T * .43); cx.translate(W / 2, H * .6); cx.scale(z, z); cx.translate(-x, -H * .6 + H * .002 * sin(T * .6)); }
var festa0 = festa; festa = function (x, y, n) { ZV += n > 30 ? .55 : .36; festa0(x, y, n); };
