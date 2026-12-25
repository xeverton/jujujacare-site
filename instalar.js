/* Juju Jacaré na tela inicial do celular */
(function(){'use strict';var D=document,W=window,U=navigator.userAgent,pr=null;
var app=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;if(app)return;
var IOS=/iPhone|iPad|iPod/.test(U)||(/Macintosh/.test(U)&&navigator.maxTouchPoints>1),AND=/Android/.test(U),DENTRO=/Instagram|FBAN|FBAV|musical_ly|TikTok|BytedanceWebview|Line\//i.test(U);
var S=function(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';},
COMP=S('<path d="M12 15V3M8 6.500L12 3l4 3.500M7 10.500H5.500V21h13V10.500H17"/>'),MAIS=S('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/>'),PTS=S('<path d="M12 5.500v.01M12 12v.01M12 18.500v.01" stroke-width="4"/>'),OK=S('<path d="M5 12.500l4.500 4.500L19 7.500"/>'),SETA=S('<path d="M7 17L17 7M9 7h8v8"/>');
function passos(){
  if(DENTRO)return ['Abra no navegador primeiro',[[PTS,'Toque nos <b>três pontinhos</b> no canto da tela.'],[SETA,'Escolha <b>Abrir no navegador</b>.'],[OK,'No site, toque de novo em <b>Instalar</b>.']]];
  if(IOS)return ['No iPhone é assim',[[COMP,'Toque em <b>Compartilhar</b>. Se não aparecer, toque antes em <b>•••</b>.'],[MAIS,'Desça e escolha <b>Adicionar à Tela de Início</b>.'],[OK,'Toque em <b>Adicionar</b>. Pronto!']]];
  if(AND)return ['No Android é assim',[[PTS,'Toque no <b>menu</b> do navegador (três pontinhos).'],[MAIS,'Escolha <b>Adicionar à tela inicial</b> ou <b>Instalar app</b>.'],[OK,'Confirme. Pronto!']]];
  return ['Leve o Juju no celular',[[SETA,'No celular, abra <b>jujujacare.com.br</b>.'],[MAIS,'Toque em <b>Instalar o Juju</b>.'],[OK,'O ícone aparece na tela inicial.']]];
}
function fecha(){var d=D.getElementById('jinst');if(d)d.remove();}
function ajuda(){fecha();var p=passos(),d=D.createElement('div');d.id='jinst';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label',p[0]);d.innerHTML='<div class="jp"><button class="jx" type="button" aria-label="Fechar">×</button><img src="/icon-192.png" width="84" height="84" alt=""><h3>'+p[0]+'</h3><ol>'+p[1].map(function(x){return '<li><i>'+x[0]+'</i><span>'+x[1]+'</span></li>';}).join('')+'</ol><button class="btn grn" type="button">Entendi</button></div>';D.body.appendChild(d);d.addEventListener('click',function(e){if(e.target===d||e.target.closest('button'))fecha();});d.querySelector('.btn').focus({preventScroll:true});}
addEventListener('keydown',function(e){if(e.key==='Escape')fecha();});
function instala(){if(!pr)return ajuda();var q=pr;pr=null;q.prompt();if(q.userChoice)q.userChoice.then(function(r){if(r.outcome==='accepted')some();});}
function some(){[].forEach.call(D.querySelectorAll('.binst'),function(e){e.remove();});var b=D.getElementById('inst');if(b)b.hidden=true;}
addEventListener('beforeinstallprompt',function(e){e.preventDefault();pr=e;});addEventListener('appinstalled',some);
var c=D.createElement('section');c.className='binst';c.innerHTML='<div class="bcx"><img src="/icon-192.png" width="112" height="112" alt="Ícone do Juju Jacaré" loading="lazy"><div><h2>O Juju no seu celular</h2><p>Deixe o ícone na tela inicial e abra músicas e jogos com um toque. É grátis.</p></div><button class="btn grn" type="button">Instalar o Juju</button></div>';c.querySelector('button').onclick=instala;
var alvo=D.getElementById('clipes')||D.querySelector('.fwi')||D.querySelector('#menu footer')||D.querySelector('footer');if(alvo)alvo.parentNode.insertBefore(c,alvo);
var b=D.getElementById('inst');if(b){b.hidden=false;b.textContent='Instalar';b.onclick=instala;}
W.jjInstala=instala;
})();
