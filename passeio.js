var MB={"elefante":{"x":-198.9,"y":-372.8,"w":531.7,"h":378.3,"px":[404,288]},"macaco":{"x":-160.0,"y":-349.4,"w":323.3,"h":355.0,"px":[259,284]},"girafa":{"x":-165.6,"y":-561.7,"w":437.8,"h":567.8,"px":[333,432]},"moita":{"x":-475.0,"y":-356.7,"w":965.0,"h":395.0,"px":[579,237]}};
/* Passeio de barquinho do Juju: tudo que se move com a rolagem da página inicial */
(function(){
var D=document,$=function(q,r){return (r||D).querySelector(q);},$$=function(q,r){return [].slice.call((r||D).querySelectorAll(q));};
var CALMO=D.documentElement.classList.contains('calmo');
var cl=function(u){return u<0?0:u>1?1:u;},ez=function(u){u=cl(u);return u*u*(3-2*u);},mix=function(a,b,u){return a+(b-a)*u;};
var volta=function(u){u=cl(u);var c=1.7;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2);};
var T=function(e,x,y,s,r){e.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)'+(r?' rotate('+r.toFixed(3)+'rad)':'')+(s!=null?' scale('+s.toFixed(4)+')':'');};
var sec=$('.passeio'),pal=$('.palco'),barco=$('.barco'),tit=$('.titulo'),role=$('.role'),frente=$('.frente'),cam0=0;
var moitas=$$('.moita').map(function(e){return {e:e,jan:$('.janela',e),pop:$('.janela img',e),mt:$('img.mt',e),q:$('.inter',e),n:$('.janela img',e).dataset.p};});
var bichos=moitas.map(function(m){return $('.bi[data-b="'+m.n+'"]');}),SEAT=bichos.map(function(b){return [parseFloat(b.style.left),parseFloat(b.style.top)];});
var cards=$$('.cartao'),W=0,H=0,bs=0,mob=false;
function medidas(){W=pal.clientWidth;H=pal.clientHeight;mob=W<=700||H>W*1.1;
  var m=MB.moita;bs=Math.min(H*(mob?.20:.36)/m.h,(mob?W*.74:W*.30)/m.w);
  moitas.forEach(function(o){var a=MB[o.n],j=o.jan.style,p=o.pop.style;o.mt.style.cssText='width:'+m.w*bs+'px;max-width:none;left:'+m.x*bs+'px;top:'+m.y*bs+'px';
    o.ps=bs*(o.n==='girafa'?.80:.92);j.left=-m.w*bs*.7+'px';j.width=m.w*bs*1.4+'px';j.top=-H+'px';j.height=H+'px';
    p.width=a.w*o.ps+'px';p.height=a.h*o.ps+'px';p.maxWidth='none';p.left=m.w*bs*.7+a.x*o.ps+'px';p.top=H+a.y*o.ps+'px';o.q.style.top=-(m.h*bs+130)+'px';});}
/* linha do tempo do passeio: 0..1 */
var INI=.09,SEG=.235;
function cena(p,t){
  window.jjP=p;
  var cy=H*(mob?.90:.90),bank=H*(mob?.617:.760),lev=0,i;
  for(i=0;i<3;i++)lev+=ez((p-(INI+SEG*i+SEG*.56))/(SEG*.24));
  /* câmera: perto do Juju, abre nas paradas (moita livre à direita) e junta todo mundo no fim */
  var s0=Math.min(H*(mob?.36:.52)/600,mob?W/640:W/1450),sP=mob?W*mix(1.5,1.02,cl((lev-.9)/1.6))/1900:Math.min(W*.64/1900,H*.44/600),sF=Math.min(W*.955/1900,H*(H<480?.46:.62)/640);
  var a=ez((p-.03)/(INI+SEG*.30-.03)),z=ez((p-(INI+SEG*3-SEG*.06))/.09);
  var S=mix(mix(s0,sP,a),sF,z),bx=mix(mix(mob?W*.5-405*s0:W*.72-405*s0,mob?W*.985-905*sP:W*.02+900*sP,a),W*.5,z);
  var by=cy+Math.sin(t*1.9)*H*.006,rot=Math.sin(t*1.5)*.010;
  T(barco,bx,by,S,rot);frente.style.transform='translate3d('+(-((cam0*1.2+t*34)%600)).toFixed(1)+'px,'+(by+34*S).toFixed(1)+'px,0)';
  /* mundo: o rio passa, e para um pouco em cada moita */
  var alvo=mob?W*.52:W*.815,passo=W*1.25,cam=0;
  for(i=0;i<3;i++)cam+=passo*ez((p-(INI+SEG*i-SEG*.12))/(SEG*.42));
  cam+=passo*ez((p-(INI+SEG*3-SEG*.05))/(1-INI-SEG*3+.02))*.9;
  cam0=cam;
  $$('.faixa',pal).forEach(function(e){T(e,-((cam*parseFloat(e.dataset.f)+t*(e.classList.contains('ondas')?26:0))%1200),0);});
  $$('.nv',pal).forEach(function(e){var k=e.dataset,P=W+700,x=((+k.x-cam*k.f-t*6)%P+P)%P-380;T(e,x,H*k.y,+k.s);});
  $$('.ar',pal).forEach(function(e){var k=e.dataset,P=Math.max(W+500,2500),s=k.s*H/760,x=((+k.x-cam*.42)%P+P)%P-260;e.style.transformOrigin='0 100%';T(e,x,H*(mob?.51:.652)-e.height,s);});
  $$('.junco',pal).forEach(function(e){var k=e.dataset,P=Math.max(W*3,3300),s=k.s*H/(mob?1550:900),x=((+k.x-cam*1.45)%P+P)%P-300;e.style.transformOrigin='0 100%';T(e,x,H*1.03-e.height,s);});
  moitas.forEach(function(o,i){
    var q=(p-(INI+SEG*i))/SEG,x=alvo+passo*(i+1)-cam,vis=x>-W&&x<W*2;o.e.style.visibility=vis?'visible':'hidden';if(!vis&&q<.5){bichos[i].style.visibility='hidden';return;}
    var tr=q>.28&&q<.50?Math.sin(t*34)*7*Math.sin(Math.PI*cl((q-.28)/.22)):0;T(o.e,x,bank,1);T(o.mt,tr,0);
    var a=MB[o.n],sobe=volta((q-.44)/.12),alt=a.h*o.ps*(o.n==='girafa'?.46:.60);
    var esc=o.n==='girafa'?a.h*o.ps*.42:a.h*o.ps*.10;T(o.pop,0,mix(esc,-alt,sobe));
    var voa=cl((q-.60)/.24);o.pop.style.visibility=q>.36&&voa<=0?'inherit':'hidden';
    o.q.style.opacity=ez((q-.24)/.06)*(1-ez((q-.44)/.05));T(o.q,0,Math.sin(t*4)*6,mob?.62:.9);
    var b=bichos[i];b.style.visibility=voa>0?'visible':'hidden';
    if(voa>0){var e=ez(voa),sx=(x-bx)/S-SEAT[i][0],sy=(bank-alt-by)/S-SEAT[i][1],ss=o.ps/S;
      if(o.n==='girafa')b.firstElementChild.style.clipPath=voa>=1?'inset(0 0 21% 0)':'';T(b,mix(sx,0,e),mix(sy,0,e)-Math.sin(Math.PI*voa)*(H*.20/S)+(voa>=1?Math.sin(t*2.6+i*2)*7:0),mix(ss,1,e),Math.sin(Math.PI*voa)*-.25+(voa>=1?Math.sin(t*2+i)*.018:0));}
  });
  var f=ez(p/.075);tit.style.opacity=1-f;tit.style.transform='translate3d(0,'+(-f*H*.18).toFixed(1)+'px,0)';tit.style.visibility=f>=1?'hidden':'visible';role.style.opacity=1-ez(p/.03);
  cards.forEach(function(c,i){var a=i<3?INI+SEG*i+SEG*.50:INI+SEG*3+.055,z=i<3?INI+SEG*(i+1)+SEG*.02:9,v=ez((p-a)/.028)*(1-ez((p-z)/.03));
    c.style.opacity=v;c.style.visibility=v>.01?'visible':'hidden';c.style.transform='translate3d(0,'+((1-v)*46).toFixed(1)+'px,0) rotate('+((1-v)*-3).toFixed(2)+'deg)';});
}
/* rolagem suave: o valor persegue a posição real */
var alvoP=0,p=0,ligado=true;
function leP(){var r=sec.getBoundingClientRect(),d=sec.offsetHeight-H;return cl(-r.top/Math.max(1,d));}
var siri=$('.siri'),pingu=$('.pingu'),tata=$('.tata'),bf=$('.bf'),praia=$('.praia'),trilha=$('.trilha'),pes=[];
function prog(e){var r=e.getBoundingClientRect(),v=innerHeight;return cl((v-r.top)/(v+r.height));}
function pegadas(){trilha.innerHTML='';pes=[];var w=praia.clientWidth,h=praia.clientHeight,n=Math.round(h/(w<700?64:74)),L=['tartaruga','pinguim','caranguejo'];
  for(var i=0;i<n;i++){var u=i/(n-1),a=u*Math.PI*2.2,x=w*(.5+(w<700?.40:.42)*Math.sin(a)),y=190+u*(h-380),dx=Math.cos(a)*w*.42*2.2*Math.PI,dy=h,im=new Image(),pe=i%2?1:-1;
    im.src='/v2/pegada-pe.webp';im.alt='';im.style.cssText='--w:'+(w<700?44:62)+'px;--r:'+Math.atan2(dy,dx)+'rad;left:'+(x+pe*(w<700?13:18)*Math.sin(Math.atan2(dy,dx))-28)+'px;top:'+(y-pe*18*Math.cos(Math.atan2(dy,dx)))+'px';trilha.appendChild(im);pes.push([im,u]);}}
function resto(){
  var d=D.documentElement,g=scrollY/Math.max(1,d.scrollHeight-innerHeight),w=innerWidth;
  T(siri,g*(w-46),0,1);
  var q=prog(praia);pes.forEach(function(k){k[0].classList.toggle('on',q>.16+k[1]*.62);});
  T(pingu,mix(-pingu.offsetWidth*1.1,w*1.05,cl((q-.42)/.58)),0);
  var a=cl(1-tata.parentNode.getBoundingClientRect().top/innerHeight);T(tata,mix(w*.02,w*.62,a*.6),0);
  if(bf){var b=cl((innerHeight-bf.parentNode.getBoundingClientRect().top)/(innerHeight*.33));T(bf,mix(-bf.offsetWidth*.6,w*.5-bf.offsetWidth*.5,ez(b)),0);}}
function quadro(ms){
  var t=ms/1000,r=sec.getBoundingClientRect(),dentro=r.bottom>0;alvoP=leP();var d=alvoP-p;p=Math.abs(d)<.0004?alvoP:p+d*.16;
  if(dentro&&ligado)cena(p,t);resto();requestAnimationFrame(quadro);}
/* cards entram quando aparecem */
var io=window.IntersectionObserver&&!CALMO?new IntersectionObserver(function(L){L.forEach(function(x){if(x.isIntersecting){x.target.classList.add('on');io.unobserve(x.target);}});},{rootMargin:'0px 0px -8% 0px',threshold:.08}):null;
window.jjOlha=function(){$$('.rv:not(.on)').forEach(function(e){if(io)io.observe(e);else e.classList.add('on');});};jjOlha();
medidas();pegadas();
if(CALMO){cena(0,0);bichos.forEach(function(b){b.style.visibility='visible';b.style.transform='none';});bichos.forEach(function(b){if(b.dataset.b==='girafa')b.firstElementChild.style.clipPath='inset(0 0 21% 0)';});moitas.forEach(function(o){o.e.style.display='none';});cards.forEach(function(c){c.style.display='none';});}
else{p=leP();requestAnimationFrame(quadro);
  /* animações (webp) só depois que a página abriu */
  var troca=function(){if(navigator.connection&&navigator.connection.saveData)return;
    var o=new IntersectionObserver(function(L){L.forEach(function(x){if(x.isIntersecting){x.target.src=x.target.dataset.anim;o.unobserve(x.target);}});},{rootMargin:'200px'});$$('[data-anim]').forEach(function(e){o.observe(e);});};
  if(D.readyState==='complete')setTimeout(troca,300);else addEventListener('load',function(){setTimeout(troca,300);});}
var rw=innerWidth;addEventListener('resize',function(){medidas();if(innerWidth!==rw){rw=innerWidth;pegadas();}if(CALMO)cena(0,0);});
if(window.ResizeObserver)new ResizeObserver(function(){pegadas();}).observe(praia);
})();
