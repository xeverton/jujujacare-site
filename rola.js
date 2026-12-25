/* Juju Jacaré — movimento ligado à rolagem no celular (página inicial e páginas internas) */
(function(){
'use strict';
var D=document,R=D.documentElement;
/* aparelho com "reduzir movimento": página parada, com um botão para ligar as animações */
if(R.classList.contains('calmo')){
  var a=D.createElement('div');a.className='ligar';a.innerHTML='<span>Seu aparelho está com o movimento reduzido.</span><button type="button">Ligar animações</button>';
  a.lastChild.onclick=function(){try{localStorage.setItem('jj_anima','1');}catch(e){}location.reload();};
  var alvo=D.querySelector('.titulo .ctas')||D.querySelector('.cab');if(alvo)alvo.insertAdjacentElement('afterend',a);return;}
if(matchMedia('(prefers-reduced-motion: reduce)').matches){var pe=D.querySelector('footer'),b=D.createElement('button');b.type='button';b.className='deslig';b.textContent='Desligar animações';b.onclick=function(){try{localStorage.removeItem('jj_anima');}catch(e){}location.reload();};if(pe)pe.appendChild(b);}
if(innerWidth>760)return;
R.classList.add('rola');
var $=function(q){return D.querySelector(q);},$$=function(q,r){return [].slice.call((r||D).querySelectorAll(q));};
var cl=function(u){return u<0?0:u>1?1:u;},mix=function(a,b,u){return a+(b-a)*u;},suave=function(u){u=cl(u);return u*u*(3-2*u);},volta=function(u){u=cl(u);var c=1.5;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2);};
var HOME=!!$('.passeio'),VH=innerHeight,W=innerWidth,MAXS=1,y=scrollY,L=[],trem=null;
function topo(e){var t=0;while(e){t+=e.offsetTop;e=e.offsetParent;}return t;}
function tr(e,x,y,r,s){e.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) rotate('+r.toFixed(2)+'deg) scale('+s.toFixed(3)+')';}

/* ---- como cada coisa entra (u: 0 fora da tela .. 1 no lugar) */
var ENT={
  lado:function(i,u,o){var d=o.i%2?1:-1,q=volta(u);tr(i,d*(1-q)*W*.42,(1-q)*40,d*(1-q)*9,mix(.82,1,q));},
  sobe:function(i,u){var q=volta(u);tr(i,0,(1-q)*80,0,mix(.88,1,q));},
  gira:function(i,u,o){var d=o.i%2?1:-1,q=volta(u);tr(i,d*(1-q)*46,(1-q)*110,d*(1-q)*-12,mix(.72,1,q));},
  salta:function(i,u,o){var q=volta(u);tr(i,0,(1-q)*60,(o.i%2?1:-1)*(1-q)*4,mix(.55,1,q));}
};
function junta(q,tipo,op){$$(q).forEach(function(e,i){if(e._r)return;e._r=1;L.push({e:e,f:ENT[tipo],i:i,d:(op&&op.d)||.40,extra:op&&op.extra,at:op&&op.col?(i%op.col)*.07:0});});medir();}
function coleta(){
  junta('h2.rv,main.pg h2','salta',{d:.26});junta('p.sub.rv,.allbtn.rv','sobe',{d:.24});junta('.comp','gira');junta('.porta','lado',{d:.5,extra:function(e,u){var g=e.querySelector('.fig img');if(g)g.style.transform='translateY('+((1-volta(u*1.15-.15))*78).toFixed(1)+'%)';}});
  junta('.lt','lado',{d:.2});junta('#sucessos li','gira',{d:.34,col:2});junta('.feat','sobe',{d:.42,col:2,extra:function(e,u){var g=e.querySelector('img');g.style.transform='translateY('+((1-volta(u*1.3-.3))*62).toFixed(1)+'%) scale('+mix(.7,1,suave(u)).toFixed(3)+')';}});junta('.soc','lado',{d:.22});
  junta('.jg','gira',{d:.36,extra:function(e,u,p){var g=e.querySelector('.cap img');g.style.transform='scale(1.18) translateY('+((.5-p)*13).toFixed(2)+'%)';}});
  junta('.lista li','gira',{d:.32,col:2});junta('.cd','sobe',{d:.3,col:2,extra:function(e,u,p,i){var g=e.querySelector('.cor'),q=suave((p-.34-(i%2)*.05)/.26)*(1-suave((p-.93)/.1));g.style.clipPath='circle('+(q*150).toFixed(1)+'% at 12% 88%)';}});
  junta('main.pg .cx,main.pg .letra,main.pg .ficha,main.pg .vid,main .cx','sobe',{d:.3});junta('.lk .btn','lado',{d:.2});
  junta('.short','sobe',{d:.3,extra:function(e,u,p,i){}});
}
function medir(){VH=innerHeight;W=innerWidth;MAXS=Math.max(1,R.scrollHeight-VH);L.forEach(function(o){o.t=topo(o.e);o.h=o.e.offsetHeight;});if(trem)trem.mede();}

/* ---- passeio dos clipes: a tela para e os clipes navegam de lado, com o barquinho cruzando o rio */
function montaTrem(){
  var g=$('#grid');if(!g||VH<560)return;var box=D.createElement('div'),pane=D.createElement('div'),cab=[],e=g.previousElementSibling;while(e&&cab.length<3){cab.unshift(e);e=e.previousElementSibling;}
  box.className='trem';pane.className='tremp';g.parentNode.insertBefore(box,g);box.appendChild(pane);cab.forEach(function(c){c._r=1;pane.appendChild(c);});pane.appendChild(g);
  var rio=D.createElement('div');rio.className='riot';rio.setAttribute('aria-hidden','true');rio.innerHTML='<img class="nvt" src="/v2/nuvem.webp" alt=""><img class="nvt" src="/v2/nuvem.webp" alt=""><i class="mt1"></i><i class="ag1"></i><img class="bq" src="/v2/barco-cheio.webp?v=4" data-anim="/v2/barco-cheio-v.webp?v=4" alt=""><i class="ag2"></i>';pane.appendChild(rio);
  var bq=rio.querySelector('.bq'),a1=rio.querySelector('.ag1'),a2=rio.querySelector('.ag2'),m1=rio.querySelector('.mt1'),nv=rio.querySelectorAll('.nvt'),larg=0,top_=0,solto=false,x=0;
  trem={mede:function(){if(solto)return;larg=Math.max(0,g.scrollWidth-W);box.style.height=(pane.offsetHeight+larg*.92)+'px';top_=topo(box);},
    anda:function(t){if(solto||y<top_-VH*1.2||y>top_+box.offsetHeight+80)return;var q=cl((y-top_)/Math.max(1,box.offsetHeight-pane.offsetHeight)),ent=cl((y+VH-top_)/VH);x=larg*q;
      g.style.transform='translate3d('+(-x+(1-volta(ent))*W*.7).toFixed(1)+'px,0,0)';
      [].forEach.call(g.children,function(c){if(c.hidden)return;var k=(c.offsetLeft+c.offsetWidth/2-x-W/2)/W;if(k<-1.3||k>1.3)return;var b=Math.abs(k);c.style.transform='translateY('+(b*b*34).toFixed(1)+'px) rotate('+(k*7).toFixed(2)+'deg) scale('+(1-Math.min(.16,b*.15)).toFixed(3)+')';});
      var w=bq.offsetWidth;bq.style.transform='translate3d('+mix(-w*.35,W-w*.72,q).toFixed(1)+'px,'+(Math.sin(t*2)*4).toFixed(1)+'px,0) rotate('+(Math.sin(t*1.6)*1.6).toFixed(2)+'deg)';
      a1.style.backgroundPositionX=(-x*.35-t*14)+'px';a2.style.backgroundPositionX=(-x*.7-t*24)+'px';m1.style.backgroundPositionX=(-x*.12)+'px';
      nv[0].style.transform='translateX('+(W*.62-x*.05).toFixed(1)+'px)';nv[1].style.transform='translateX('+(W*1.25-x*.09).toFixed(1)+'px) scale(.7)';},
    solta:function(){solto=true;box.classList.add('solto');box.style.height='';g.style.transform='';[].forEach.call(g.children,function(c){c.style.transform='';});rio.remove();medir();}};
  /* arrastar de lado também anda */
  var tx=0,ty=0,lado=0;pane.addEventListener('touchstart',function(e){tx=e.touches[0].clientX;ty=e.touches[0].clientY;lado=0;},{passive:true});
  pane.addEventListener('touchmove',function(e){if(solto)return;var a=e.touches[0].clientX,b=e.touches[0].clientY;if(!lado&&Math.abs(a-tx)+Math.abs(b-ty)>8)lado=Math.abs(a-tx)>Math.abs(b-ty)?1:-1;if(lado===1)scrollBy({top:(tx-a)*1.15,behavior:'instant'});if(lado)tx=a;},{passive:true});
  var mais=$('#mais');if(mais)mais.addEventListener('click',function(){setTimeout(function(){trem.solta();var v=g.children[12];if(v)scrollTo({top:topo(v)-90,behavior:'instant'});},0);});
  if(window.ResizeObserver)new ResizeObserver(function(){medir();}).observe(g);
}

/* ---- enfeites que andam com a rolagem nas páginas internas */
var siri=null,nuv=[],bicho=null,bf=null,cab=null,cortes=$$('.corte'),jj=$('.siga .jj'),palm=$('.enfeite');
function enfeites(){
  if(HOME)return;var nav=$('.topo');if(nav){siri=D.createElement('div');siri.className='siri';siri.setAttribute('aria-hidden','true');siri.innerHTML='<img src="/v2/caranguejo.webp?v=3" data-anim="/v2/caranguejo-v.webp?v=3" alt="">';nav.appendChild(siri);}
  cab=$('.cab');if(cab){[[.08,14,.5],[.55,58,.36],[.8,20,.3]].forEach(function(k){var i=new Image();i.src='/v2/nuvem.webp';i.alt='';i.className='nvc';i.style.width=k[2]*100+'%';i.style.top=k[1]+'%';cab.insertBefore(i,cab.firstChild);nuv.push([i,k[0],k[2]]);});bicho=cab.querySelector('.bicho,#oi');if(bicho)bicho.classList.remove('boia');}
  var f=$('footer.pe');if(f){var w=D.createElement('div');w.className='fwi';w.setAttribute('aria-hidden','true');w.innerHTML='<img src="/v2/barco-cheio.webp?v=4" data-anim="/v2/barco-cheio-v.webp?v=4" alt="">';f.parentNode.insertBefore(w,f);bf=w.firstChild;}
  if(!D.documentElement.classList.contains('calmo')&&window.IntersectionObserver&&!(navigator.connection&&navigator.connection.saveData)){var viva=function(){var o=new IntersectionObserver(function(X){X.forEach(function(x){if(x.isIntersecting){x.target.src=x.target.dataset.anim;o.unobserve(x.target);}});},{rootMargin:'120px'});$$('[data-anim]').forEach(function(e){o.observe(e);});};if(D.readyState==='complete')setTimeout(viva,300);else addEventListener('load',function(){setTimeout(viva,300);});}
}
function quadro(ms){
  requestAnimationFrame(quadro);var t=ms/1000,d=scrollY-y;y=Math.abs(d)<.4?scrollY:y+d*.24;
  for(var k=0;k<L.length;k++){var o=L[k],a=o.t-y;if(a>VH*1.15||a+o.h<-60){if(o.on!==(a>0?0:2)){o.on=a>0?0:2;o.f(o.e,a>0?0:1,o);}continue;}
    o.on=1;var alcance=Math.max(60,Math.min(VH*o.d,MAXS+VH-o.t-4)),u=cl((VH-a)/alcance-o.at*2),p=cl((VH-a)/(VH+o.h));if(u!==o.u){o.u=u;o.f(o.e,u,o);o.e.style.opacity=u>=1?'':cl(.15+u*2.2);}if(o.extra)o.extra(o.e,u,p,o.i);}
  if(trem)trem.anda(t);
  $$S.forEach(function(s){var c=s.i%2,p=(s.t-y)/VH;if(p>-1&&p<1.4)s.e.style.translate='0 '+((p-.4)*(c?-46:46)).toFixed(1)+'px';});
  cortes.forEach(function(c){var r=c._t===undefined?(c._t=topo(c.parentNode)):c._t,p=(r-y)/VH;if(p>-.2&&p<1.2)c.style.transform='translateX('+((p-.5)*W*.5).toFixed(1)+'px) scaleX(1.6)';});
  if(jj){var q=cl((VH-(jj._t===undefined?(jj._t=topo(jj)):jj._t)+y)/(VH*.6));jj.style.transform='translateY('+((1-volta(q))*120).toFixed(1)+'px) scale('+mix(.6,1,volta(q)).toFixed(3)+')';}
  if(palm)palm.style.rotate=(Math.sin(y*.006)*5).toFixed(2)+'deg';
  if(siri)siri.style.transform='translate3d('+(cl(scrollY/MAXS)*(W-46)).toFixed(1)+'px,0,0)';
  if(cab&&y<500){nuv.forEach(function(n){n[0].style.transform='translate3d('+(W*n[1]-y*n[2]*.9+Math.sin(t*.3+n[1]*9)*10).toFixed(1)+'px,'+(y*n[2]*.5).toFixed(1)+'px,0)';});if(bicho)bicho.style.transform='translate3d('+(y*.10).toFixed(1)+'px,'+(-y*.16+Math.sin(t*2)*5).toFixed(1)+'px,0) rotate('+(Math.min(14,y*.04)+Math.sin(t*1.7)*1.5).toFixed(2)+'deg)';}
  if(bf){var g=cl((y+VH-(MAXS+VH-520))/520);bf.style.transform='translate3d('+mix(-bf.offsetWidth,W*.5-bf.offsetWidth*.5,suave(g)).toFixed(1)+'px,'+(Math.sin(t*2)*3).toFixed(1)+'px,0)';}
}
var $$S=[];function curtinhos(){$$S=$$('.short').map(function(e,i){return {e:e,i:i,t:topo(e)};});}
montaTrem();enfeites();coleta();
var velho=window.jjOlha;window.jjOlha=function(){if(velho)velho();coleta();curtinhos();};
function tudo(){medir();curtinhos();cortes.forEach(function(c){c._t=undefined;});if(jj)jj._t=undefined;}
addEventListener('resize',function(){if(innerWidth!==W||Math.abs(innerHeight-VH)>140)tudo();});addEventListener('load',function(){tudo();setTimeout(tudo,1500);});
if(window.ResizeObserver)new ResizeObserver(tudo).observe(D.body);
$$('.ch').forEach(function(b){b.addEventListener('click',function(){setTimeout(tudo,0);});});
tudo();requestAnimationFrame(quadro);
})();

/* barra de baixo no celular, como num aplicativo */
(function(){var D=document;if(D.querySelector('.abas'))return;var P=location.pathname,I=function(d){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';},B=[['/','Início',I('<path d="M4 11.500L12 4.500l8 7V19a1.500 1.500 0 0 1-1.500 1.500h-4V15h-5v5.500h-4A1.500 1.500 0 0 1 4 19z"/>')],['/#clipes','Clipes',I('<rect x="3" y="5" width="18" height="14" rx="4"/><path class="c" d="M10 9v6l5-3z"/>')],['/jogos/','Jogos',I('<path d="M7.500 7h9A5.500 5.500 0 0 1 22 12.500c0 3-1.300 5-3 5-1.500 0-2.200-1-3-2H8c-.8 1-1.500 2-3 2-1.700 0-3-2-3-5A5.500 5.500 0 0 1 7.500 7z"/><path class="t" d="M8 9.800v4M6 11.800h4"/><circle class="c" cx="15.200" cy="13" r="1.200"/><circle class="c" cx="17.600" cy="10.700" r="1.200"/>')],['/colorir/','Colorir',I('<path d="M12 3.500a8.500 8.500 0 1 0 0 17c1.500 0 2-1 1.600-2.200-.5-1.500.3-2.600 1.900-2.600h1.900c2 0 3.100-1.300 3.100-3.400C20.500 7.300 16.700 3.500 12 3.500z"/><circle class="c" cx="8" cy="11" r="1.400"/><circle class="c" cx="11" cy="7.600" r="1.400"/><circle class="c" cx="15.500" cy="8.600" r="1.400"/>')],['/#turma','Turma',I('<circle cx="8.500" cy="8.500" r="3.700"/><circle cx="16.800" cy="9.500" r="2.900"/><path d="M2 19.500c0-3.700 2.800-6 6.500-6s6.500 2.300 6.500 6z"/><path d="M16.800 13.800c2.900 0 5.200 1.900 5.200 4.900h-5.200z"/>')]],n=D.createElement('nav');n.className='abas';n.setAttribute('aria-label','Menu principal');
n.innerHTML=B.map(function(b){var on=b[0]===P||(b[0].length>2&&b[0].indexOf('#')<0&&P.indexOf(b[0])===0);return '<a href="'+b[0]+'"'+(on?' aria-current="page"':'')+'>'+b[2]+'<span>'+b[1]+'</span></a>';}).join('');D.body.appendChild(n);
if(P==='/'){var L=[].slice.call(n.children),C=D.getElementById('clipes'),U=D.getElementById('turma'),t=0,f=function(){t=0;var m=innerHeight*.5,q=0;if(U&&U.getBoundingClientRect().top<m)q=4;if(C&&C.getBoundingClientRect().top<m)q=C.getBoundingClientRect().bottom>m?1:0;L.forEach(function(a,i){if(i===q)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});};addEventListener('scroll',function(){if(!t)t=setTimeout(f,140);},{passive:true});}})();
