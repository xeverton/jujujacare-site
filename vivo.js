/* O Juju vivo do site: barquinho, "Brinque com o Juju" e quem mais estiver na página. Precisa de juju.js */
(function(){'use strict';
var J=window.JujuDesenho;if(!J)return;var D=document,PI=Math.PI,TAU=2*PI,sin=Math.sin,cos=Math.cos,abs=Math.abs,max=Math.max,min=Math.min,rnd=Math.random,mix=J.mix,cl=J.cl,ez=J.ez;
var CALMO=D.documentElement.classList.contains('calmo'),DPR=min(2,window.devicePixelRatio||1),DP0=DPR,QL=1,med=0,nq=0,BOCA={"oi":"099877966722686643100","nariz":"0995139559895437875444345797200561767689868857533245200","pique":"0059979758992179885690086048650599888673000","conta":"000499964100000000049999543443000004999756419963456668743079997631000000000000479933999999987876532100000","atras":"000000000000000000000000000000000","riso":"30000000000000000000006","dupla1":"0009987752000000598645697840009977678610004998787310000298687887478885888877679730","dupla2":"0699767520000099656799855554699910045861000000049976661000009977698443887767870028878400","dupla3":"0079987653000002995566989975685546965200989865576520000078997875200000876678896696662006756556875420","voce":"770799996599999983334899964463000007966888899999975432210000089828996556659999999999999999876540000000","danca":"00087875741688777986555228855103676119755574754535976542121000000000028767576039999998863004776543579854963009766765698875633000000002887765454560444649987644100167644458787831187457519998852000000000000000000000000000000000000000000002359772133589743444587762100"};
/* ---------- som ---------- */
var AC=null,SOM={},mudo=false,tocando=null;try{mudo=localStorage.getItem('jj_mudo')==='1';}catch(e){}
function ac(){if(!AC){var K=window.AudioContext||window.webkitAudioContext;if(!K)return null;AC=new K();}if(AC.state==='suspended')AC.resume();return AC;}
function carrega(n){if(SOM[n])return SOM[n];return SOM[n]=fetch('/vivo/'+n+'.mp3?v=2').then(function(r){return r.arrayBuffer();}).then(function(b){return new Promise(function(ok,no){AC.decodeAudioData(b,ok,no);});}).catch(function(){SOM[n]=null;return null;});}
function para(){if(tocando){try{tocando.f.stop();}catch(e){}tocando=null;}}
function fala(n,fim){if(!ac())return;para();var senha=fala.n=(fala.n||0)+1;carrega(n).then(function(b){if(!b||senha!==fala.n)return;var f=AC.createBufferSource(),g=AC.createGain();f.buffer=b;g.gain.value=mudo?0:1;f.connect(g);g.connect(AC.destination);f.start();!mudo&&window.jjRadio&&jjRadio.baixa(b.duration);tocando={n:n,f:f,g:g,t:AC.currentTime};f.onended=function(){if(tocando&&tocando.f===f){tocando=null;fim&&fim();}};});}
function boca(){if(!tocando)return 0;var s=BOCA[tocando.n]||'',i=Math.floor((AC.currentTime-tocando.t)/.05);return i<s.length&&i>=0?s.charCodeAt(i)/9-48/9:0;}
function nota(f0,f1,d,g,tp){if(mudo||!ac())return;var o=AC.createOscillator(),v=AC.createGain(),t=AC.currentTime;o.type=tp||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g||.18,t+.015);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v);v.connect(AC.destination);o.start(t);o.stop(t+d+.02);}
var SX={boing:function(){nota(180,520,.16,.2);setTimeout(function(){nota(420,240,.18,.14);},120);},risada:function(){[0,110,220,330,440].forEach(function(m,i){setTimeout(function(){nota(520-i*25,680-i*30,.08,.12,'triangle');},m);});},palma:function(){nota(900,1500,.07,.16,'triangle');setTimeout(function(){nota(1300,1900,.1,.12);},70);},pulo:function(){nota(240,620,.2,.16);},folha:function(){nota(300,140,.12,.1,'triangle');},gira:function(){nota(300,900,.45,.12);}};
/* ---------- molas e poses ---------- */
function Mola(x,k,d){this.x=this.a=x;this.v=0;this.k=k||170;this.d=d||20;}
Mola.prototype.p=function(dt){var n=max(1,Math.ceil(dt/.009)),h=dt/n;while(n-->0){this.v+=(this.k*(this.a-this.x)-this.d*this.v)*h;this.x+=this.v*h;}return this.x;};
var P=function(){return [].slice.call(arguments);},esq=function(p){return [760-p[0],p[1],760-p[2],p[3],PI-p[4],p[5],p[6],p[7]];};
var PS={baixo:P(212,552,196,645,1.75,.6,1,0),aceno:P(196,452,146,374,4.3,1,1,0),ombro:P(196,500,140,452,3.75,1,1,0),cima:P(188,440,128,348,4.2,1,1,0),peito:P(215,560,276,508,.6,.5,1,0),olhos:P(120,372,262,196,5.48,.25,1.5,1),abraco:P(160,500,104,424,4.25,1,1.1,0),tras:P(200,482,158,526,2.0,.6,1,0),frente:P(262,556,338,560,-.05,.7,1,0),longe:P(566,492,622,440,-.8,1,1,0),longet:P(528,545,520,610,1.7,.6,1,0)};
/* ---------- o boneco ---------- */
function Boneco(){var z=this;z.v=new Mola(0,150,24.6);z.E=PS.baixo.map(function(x){return new Mola(x,150,19);});z.D=esq(PS.baixo).map(function(x){return new Mola(x,150,19);});z.lx=new Mola(0,200,24);z.ly=new Mola(0,200,24);z.tilt=new Mola(0,140,15);z.incl=new Mola(0,110,13);z.sq=new Mola(0,420,16);z.quad=new Mola(0,150,14);z.pu=0;z.vp=0;z.arr=new Mola(0,220,22);z.fel=new Mola(.15,160,20);z.b=new Mola(0,900,50);z.cach=new Mola(0,60,5);z.ven=new Mola(0,50,6);z.rab=new Mola(.3,80,8);z.olhos=0;z.fecha=new Mola(0,500,38);z.an=new Mola(0,200,26);z.ph=.1;z.dan=0;z.acena=0;z.t=rnd()*20;z.pis=z.t+2;z.pol=[0,0];z.pm=[new Mola(-1,600,44),new Mola(1,600,44)];z.solo=0;z.passo=0;}
Boneco.prototype.pose=function(e,d){var z=this,a=typeof e==='string'?PS[e]:e,b=d===undefined?esq(a):typeof d==='string'?esq(PS[d]):d;if(a)a.forEach(function(x,i){z.E[i].a=x;});if(b)b.forEach(function(x,i){z.D[i].a=x;});};
Boneco.prototype.olha=function(x,y){this.lx.a=cl(x,-.85,.85);this.ly.a=cl(y,-.7,.8);};
Boneco.prototype.pula=function(f){if(this.pu<=0){this.vp=f||620;this.sq.v-=2.4;}};
Boneco.prototype.anima=function(dt,vel){var z=this,t=z.t+=dt,V=z.v.x,b=t/.42,B=sin(b*PI),i;vel=vel||0;
  z.v.p(dt);if(z.v.a===0&&abs(z.v.x)<.004&&abs(z.v.v)<.05)z.v.x=z.v.v=0;var gv=z.v.v;if(z.vp||z.pu>0){z.pu+=z.vp*dt;z.vp-=2300*dt;if(z.pu<=0){z.pu=0;z.vp=0;z.sq.v+=3.2;}}
  z.an.a=cl(abs(vel)/70)*cl(abs(V)*1.5);z.an.p(dt);z.ph+=abs(vel)*dt/250;
  z.quad.a=z.dan*24*B;z.quad.p(dt);z.incl.p(dt);z.tilt.p(dt);z.sq.p(dt);z.arr.p(dt);z.fel.p(dt);z.b.p(dt);z.lx.p(dt);z.ly.p(dt);z.fecha.a=z.olhos;z.fecha.p(dt);
  z.cach.a=-gv*.10-z.incl.x*1.2-z.an.x*V*.16+.03*sin(t*1.9);z.cach.p(dt);z.ven.a=-z.an.x*V*.35-gv*.1;z.ven.p(dt);z.rab.a=.3+.35*sin(t*3.6)+z.dan*.5*B;z.rab.p(dt);
  for(i=0;i<8;i++){z.E[i].p(dt);z.D[i].p(dt);}
  if(t>z.pis+.2)z.pis=t+1.6+rnd()*2.6;};
Boneco.prototype.des=function(cx,x,y,s,sombra){var z=this,t=z.t,V=cl(z.v.x,-1,1),b=t/.42,B=sin(b*PI),e=z.E.map(function(m){return m.x;}),d=z.D.map(function(m){return m.x;}),w=z.an.x*ez(abs(V)*1.3),i;
  if(w>.01){var u=.5-.5*cos(z.ph*TAU),a=PS.tras.map(function(q,i){return mix(q,PS.frente[i],u);}),l=PS.longe.map(function(q,i){return mix(q,PS.longet[i],u);});a[3]+=34*sin(u*PI);l[3]+=20*sin(u*PI);if(V<0){var k=esq(l);l=esq(a);a=k;}a[4]+=TAU*Math.round((e[4]-a[4])/TAU);l[4]+=TAU*Math.round((d[4]-l[4])/TAU);for(i=0;i<8;i++){e[i]=mix(e[i],a[i],w);d[i]=mix(d[i],l[i],w);}}
  e[2]+=z.acena*22*sin(t*13);e[4]+=z.acena*.42*sin(t*13-.6);[[e,1],[d,-1]].forEach(function(k){var q=k[0],g=k[1];q[3]+=z.dan*24*B*g-6*sin(t*2.1)*(q[7]<.5?1:0);q[1]+=z.dan*9*B*g;q[4]+=z.dan*.2*sin(t*7-.8);});
  z.pol=[J.polegar(e[4],-1,V,z.pol[0]),J.polegar(d[4],1,V,z.pol[1])];z.pm[0].a=z.pol[0];z.pm[1].a=z.pol[1];z.pm[0].p(1/60);z.pm[1].p(1/60);
  var f=function(q,j){return {cot:[q[0],q[1]],pun:[q[2],q[3]],a:q[4],abre:cl(q[5]),s:q[6],cima:q[7],lado:cl(z.pm[j].x,-1,1),onda:[0,1,2].map(function(k){return (z.acena*(j?0:1)+z.dan*.4)*sin(t*13-.9-k*.55)+.1*sin(t*1.7+k*.9);})};};
  var pis=max(cl(1.15-abs(t-z.pis)/.1),cl(abs(z.v.v)/9-.55),cl(z.fecha.x)),pu=z.pu+z.dan*abs(B)*14,m=cl(z.b.x);z.mao=[[x+(e[2]-380)*s,y-(794-e[3]+pu)*s],[x+(d[2]-380)*s,y-(794-d[3]+pu)*s]];
  J.desenha(cx,x,y,s,t,V,f(e,0),f(d,1),{anda:cl(z.an.x),ph:z.ph,m:m,larg:.35*sin(t*9)*(m>.1?1:0),look:[z.lx.x,z.ly.x],pisca:pis,yaw:(1-abs(V))*(.16*sin(t*1.4)+z.dan*.22*B+z.lx.x*.45),pitch:-.12*m+z.ly.x*.25,tilt:z.tilt.x+.03*sin(t*2.3)+z.dan*.05*B,incl:z.incl.x-z.dan*.05*B+z.an.x*V*.045,resp:.5+.5*sin(t*2.1),sq:cl(z.sq.x,-.16,.2),rab:z.rab.x,cach:z.cach.x,vento:z.ven.x,quad:z.quad.x,bate:z.dan?[max(0,B)*z.dan,max(0,-B)*z.dan]:[0,0],arreg:z.arr.x,feliz:cl(z.fel.x),boch:cl(z.fel.x*.8+.15*m),pulo:pu,sombra:sombra!==false});};
window.JujuBoneco=Boneco;window.JujuPoses={p:PS,esq:esq};
/* ---------- quem está olhando / tocando ---------- */
var DEDO={x:0,y:0,t:-1e9};['pointermove','pointerdown'].forEach(function(n){addEventListener(n,function(e){DEDO.x=e.clientX;DEDO.y=e.clientY;DEDO.t=performance.now();},{passive:true});});
var LACO=[],ult=0,vivo=false;function roda(ms){var dt=max(.001,min(.05,(ms-ult)/1000||.016));var bruto=ms-ult;ult=ms;if(bruto>0&&bruto<400){med=med?med*.93+bruto*.07:bruto;if(++nq>45){nq=0;if(med>27&&QL>.8){QL=.75;DPR=DP0*QL;}}}var tem=false;LACO.forEach(function(o){if(o.vis){tem=true;o.f(dt,ms);}});if(tem)requestAnimationFrame(roda);else vivo=false;}
function liga(){if(!vivo){vivo=true;ult=performance.now();requestAnimationFrame(roda);}}
function entra(el,f){var o={vis:false,f:f};LACO.push(o);if(CALMO){f(.3,0);var fim=0;el.addEventListener('click',function(){o.vis=true;liga();clearTimeout(fim);fim=setTimeout(function(){o.vis=false;},el.id==='campo'?20000:el.id==='maquina'?16000:4000);},true);return o;}new IntersectionObserver(function(L){o.vis=L[L.length-1].isIntersecting;if(o.vis)liga();},{rootMargin:el.id==='maquina'?'-25% 0px':'60px'}).observe(el);return o;}
/* toques que valem para qualquer Juju */
function parte(b,px,py,x,y,s){var u=(px-x)/s,w=(y-py)/s,i;for(i=0;i<2;i++)if(b.mao&&Math.hypot(px-b.mao[i][0],py-b.mao[i][1])<74*s)return i?'maod':'maoe';if(abs(u-b.v.x*150)<135&&w>455&&w<620)return 'nariz';if(abs(u)<235&&w>=430&&w<800)return 'cabeca';if(abs(u)<200&&w>0&&w<430)return 'corpo';return '';}
/* ---------- Juju avulso (barquinho, "Siga o Juju", páginas internas) ---------- */
function avulso(img,o){var cv=D.createElement('canvas'),cx=cv.getContext('2d'),b=new Boneco(),W=o.w,H=o.h,q=0,ac_='',fim=0,prox=3;cv.className=img.className;cv.setAttribute('role','img');cv.setAttribute('aria-label',img.alt||'Juju Jacaré');cv.style.cssText=img.style.cssText+';cursor:pointer;touch-action:pan-y;'+(o.css||'');cv.id=img.id;
  b.pose('aceno','baixo');b.fel.a=.35;
  function mede(){var r=cv.getBoundingClientRect(),k=cl(r.width/W*DPR,.35,2);if(abs(k-q)>.06){q=k;cv.width=Math.round(W*q);cv.height=Math.round(H*q);}}
  function faz(n,d){ac_=n;fim=b.t+d;}
  function toque(e){var r=cv.getBoundingClientRect(),k=W/r.width,p=parte(b,(e.clientX-r.left)*k,(e.clientY-r.top)*k,o.x,o.y,o.s);ac();if(p==='nariz'){SX.boing();b.sq.v+=3;faz('ri',1.3);}else if(p==='corpo'){SX.risada();faz('cocega',1.5);}else{SX.pulo();b.pula(620);faz('pula',1);}liga();}
  cv.addEventListener('click',toque);
  img.parentNode.replaceChild(cv,img);var cq=0;
  entra(cv,function(dt){if(cq--<=0){mede();cq=20;}var t=b.t,on=t<fim?ac_:'',r;b.olhos=0;b.acena=0;b.arr.a=0;b.fel.a=.35;b.tilt.a=0;b.b.a=0;
    if(on==='ri'){b.olhos=1;b.fel.a=1;b.b.a=.55;b.tilt.a=.05*sin(t*18);b.pose('peito');}else if(on==='cocega'){b.olhos=1;b.fel.a=1;b.b.a=.6+.2*sin(t*30);b.tilt.a=.09*sin(t*20);b.pose('peito');}else if(on==='pula'){b.pose('cima');b.fel.a=.6;b.b.a=.6;}
    else{var ag=performance.now(),rec=ag-DEDO.t<2600;r=cv.getBoundingClientRect();var hx=r.left+r.width*(o.x/W),hy=r.top+r.height*((o.y-600*o.s)/H),un=r.width/W*770*o.s;
      if(o.guia&&o.guia(b)){}
      else if(rec){var dx=(DEDO.x-hx)/un,dy=(DEDO.y-hy)/un;b.v.a=abs(dx)<.55?0:dx>0?1:-1;b.olha(dx*(b.v.a?.55:1.3),dy*1.1);b.pose('baixo');if(!b.v.a){b.pose('aceno','baixo');b.acena=1;}}
      else{b.v.a=sin(t*.5)>.72?(o.lado||1):0;b.olha(.35*sin(t*.7),0);b.pose('aceno','baixo');b.acena=sin(t*.9)>-.2?1:0;b.b.a=0;}}
    b.anima(dt,0);cx.setTransform(q,0,0,q,0,0);cx.clearRect(0,0,W,H);b.des(cx,o.x,o.y,o.s,o.sombra);});return b;}
/* ---------- Brinque com o Juju ---------- */
function campo(cv){var cx=cv.getContext('2d'),b=new Boneco(),W=0,H=0,s=.5,chao=0,fundo=null,x=0,tx=0,acao='',t0=0,nar=0,ocio=0,part=[],GR=[],jogo=null,LN='theo murilo chico felipe liz lizp'.split(' '),DU=[['theo','murilo'],['chico','felipe'],['liz','lizp']],NM={theo:'Theo',murilo:'Murilo',chico:'Chico',felipe:'Felipe',liz:'Liz Santana',lizp:'Liz Pinho'},IMG={},T=0,aviso=D.getElementById('campo-fala'),bot=D.querySelectorAll('[data-faz]'),primeiro=true,nuv=0,dq=0;
  ['moita','nuvem'].forEach(function(n){var i=new Image();i.src='/v2/'+n+'.webp?v=2';IMG[n]=i;});LN.forEach(function(n){['f','a'].forEach(function(q){var i=new Image();i.src='/v2/'+n+'-'+q+'.webp?v=7';IMG[n+q]=i;});});
  var moi=[0,1].map(function(i){return {lado:i,sc:new Mola(1,190,17),tr:0,quem:null,h:new Mola(0,150,14),fora:0};}),fila=[];
  function diz(tx_){if(aviso.textContent!==tx_){aviso.textContent=tx_;aviso.classList.remove('pp');void aviso.offsetWidth;aviso.classList.add('pp');}}
  function mx(i){return W*(i?.835:.165);}
  function pinta(){fundo=D.createElement('canvas');fundo.width=cv.width;fundo.height=cv.height;var f=fundo.getContext('2d');f.scale(DPR,DPR);var hz=chao-H*.21,g=f.createLinearGradient(0,0,0,hz);g.addColorStop(0,'#8fd6ff');g.addColorStop(1,'#eaf8ff');f.fillStyle=g;f.fillRect(0,0,W,H);
    [['#cfeed0',.6,.13,.0046],['#b4e3a4',2.4,.085,.0066]].forEach(function(m){f.fillStyle=m[0];f.beginPath();f.moveTo(0,H);for(var i=0;i<=W+12;i+=12)f.lineTo(i,hz-H*m[2]*(.5+.5*sin(i*m[3]*900/max(W,600)+m[1])));f.lineTo(W,H);f.fill();});
    [[.07,.5],[.93,.62],[.36,.38],[.66,.42]].forEach(function(a){var X=W*a[0],k=a[1]*H/560;f.fillStyle='#d8b98a';f.fillRect(X-9*k,hz-110*k,18*k,120*k);f.fillStyle='#a5dc86';[[-46,-120,52],[46,-120,52],[0,-172,64]].forEach(function(q){f.beginPath();f.arc(X+q[0]*k,hz+q[1]*k,q[2]*k,0,TAU);f.fill();});f.fillStyle='#93cf74';[[-50,-112,26],[26,-158,24]].forEach(function(q){f.beginPath();f.arc(X+q[0]*k,hz+q[1]*k,q[2]*k,0,TAU);f.fill();});});
    g=f.createLinearGradient(0,hz,0,H);g.addColorStop(0,'#bfe052');g.addColorStop(1,'#86c238');f.fillStyle=g;f.fillRect(0,hz,W,H-hz);
    var k=H/760;f.fillStyle='#e6cfa2';f.fillRect(0,hz-20*k,W,12*k);f.fillRect(0,hz+14*k,W,12*k);for(var X=14*k;X<W+20;X+=56*k){f.beginPath();f.moveTo(X-14*k,hz+46*k);f.lineTo(X-14*k,hz-44*k);f.lineTo(X,hz-62*k);f.lineTo(X+14*k,hz-44*k);f.lineTo(X+14*k,hz+46*k);f.closePath();f.fillStyle='#fff6e0';f.fill();f.strokeStyle='#c9a873';f.lineWidth=2.6*k;f.lineJoin='round';f.stroke();}
    var r=7;function rr(){r=(r*16807)%2147483647;return r/2147483647;}f.strokeStyle='#6fae2c';f.lineWidth=3.6*k;f.lineCap='round';for(var i=0;i<W/22;i++){var gx=rr()*W,gy=hz+60*k+rr()*(H-hz-70*k);[-1,0,1].forEach(function(d){f.beginPath();f.moveTo(gx+d*5*k,gy);f.lineTo(gx+d*10*k,gy-13*k);f.stroke();});}
    [['#ff8cc0',.045,.93],['#ffffff',.33,.96],['#ff9f43',.955,.95],['#b48cff',.70,.965]].forEach(function(q){var X=W*q[1],Y=H*q[2],z=.8*k;f.strokeStyle='#5aa53a';f.lineWidth=7*z;f.beginPath();f.moveTo(X,Y);f.lineTo(X+2*z,Y-46*z);f.stroke();f.fillStyle=q[0];for(var j=0;j<5;j++){f.beginPath();f.arc(X+2*z+17*z*cos(j*TAU/5-PI/2),Y-50*z+17*z*sin(j*TAU/5-PI/2),12.5*z,0,TAU);f.fill();}f.fillStyle='#ffd23f';f.beginPath();f.arc(X+2*z,Y-50*z,10*z,0,TAU);f.fill();});}
  function mede(){var r=cv.getBoundingClientRect(),w=Math.round(r.width),h=Math.round(r.height);if(!w||(w===W&&h===H&&DPR===dq))return;dq=DPR;var k=W?x/W:.5;W=w;H=h;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);chao=H*.885;s=min(H*.62/770,W/1080);x=tx=W*k;pinta();}
  function solta(X,Y,n,cor,f){for(var i=0;i<n;i++){var a=rnd()*TAU,v=(120+rnd()*300)*(f||1);part.push({x:X,y:Y,vx:cos(a)*v,vy:sin(a)*v-180,t:0,d:.9+rnd()*.7,c:cor[i%cor.length],r:rnd()*6,k:rnd()<.5});}if(part.length>160)part.splice(0,part.length-160);}
  var FOL=['#58b947','#3f9d33','#8cc63a','#ff8cc0'],FES=['#ff5a6e','#ffd23f','#3fc1ff','#5fc04f','#ff8cc0'];
  function faz(n){acao=n;t0=T;ocio=T+6;}
  var DUR={nariz:1.15,cocega:1.6,cabeca:1.2,toca:1.1,girar:1.75,pular:1.1,procura:1.3,acena:2.4,olhar:2.6,festa:5.2};
  /* ---- pique-esconde ---- */
  function comeca(){if(jogo)return acaba();para();part=[];tx=W*.5;jogo={f:'vai',t:T,ac:[],r:0};moi.forEach(function(m){m.quem=null;m.h.a=0;m.sc.a=1;m.fora=0;});GR=LN.map(function(n,i){return {n:n,x0:W*[.36,.64,.27,.73,.18,.82][i],l:i%2?1:0,t:1e9};});faz('');diz('Vamos brincar de pique-esconde!');marca();}
  function acaba(){para();jogo=null;GR=[];moi.forEach(function(m){m.quem=null;m.h.a=0;m.sc.a=1;m.fora=0;});faz('');diz('Toque no nariz dele!');marca();}
  function marca(){bot.forEach(function(e){if(e.dataset.faz==='pique')e.querySelector('span').textContent=jogo?'Parar':'Pique-esconde';});}
  function rodada(){var g=DU[jogo.r],v=rnd()<.5?1:0;jogo.f='procura';jogo.t=T;jogo.dica=T+4.5;moi.forEach(function(m,i){m.quem=g[i^v];m.sc.a=1;m.fora=0;m.h.a=0;});diz(jogo.r?'Quem será agora? Toque numa moita!':'Tem dois escondidos! Toque numa moita!');faz('');}
  function achou(){var g=DU[jogo.r];jogo.f='achou';jogo.t=T;moi.forEach(function(m){m.sc.a=0;m.h.a=1;m.pula=T;solta(mx(m.lado),chao-110*s,26,FOL);});b.v.a=0;b.pula(560);faz('achei');jogo.ac=jogo.ac.concat(g);SX.folha();fala('dupla'+(jogo.r+1));diz(['Achei! É o Theo e o Murilo!','Achei! É o Chico e o Felipe!','Achei! São as duas Liz!'][jogo.r]);setTimeout(function(){solta(W/2,H*.2,40,FES,1.3);},900);}
  function toque(px,py){ac();ocio=T+7;if(primeiro){primeiro=false;'nariz conta dupla1 dupla2 dupla3 voce atras danca'.split(' ').forEach(carrega);}
    var i,m;for(i=0;i<2;i++){m=moi[i];if(abs(px-mx(i))<290*s&&py>chao-250*s&&py<chao+30&&!(abs(px-x)<150*s)){
      if(jogo&&jogo.f==='procura'){if(m.quem)achou();else{solta(px,py,14,FOL);SX.folha();m.tr=1;b.v.a=i?1:-1;faz('procura');diz('Aqui não tem ninguém…');}return;}
      if(!jogo||(jogo.f!=='conta'&&jogo.f!=='vai')){solta(px,py,12,FOL);SX.folha();m.tr=1;if(!jogo){var livre=LN.filter(function(n){return moi[0].quem!==n&&moi[1].quem!==n;});m.quem=livre[Math.floor(rnd()*livre.length)];m.h.a=1;m.some=T+2.6;fala('riso');b.v.a=i?1:-1;faz('procura');diz('Olha '+(m.quem.slice(0,3)==='liz'?'a ':'o ')+NM[m.quem]+' ali!');}}return;}}
    var p=parte(b,px,py,x,chao,s);if(jogo&&(jogo.f==='vai'||jogo.f==='conta'||jogo.f==='achou'||jogo.f==='fim'))return;
    if(p==='nariz'){if(T-nar<.55){nar=0;fala('danca',function(){if(acao==='dancar')faz('');});faz('dancar');diz('Dança com o Juju!');}else{nar=T;SX.boing();b.sq.v+=3.4;faz('nariz');solta(px,py,6,FES,.6);diz('Hihihi! Agora toque duas vezes, bem rápido!');}}
    else if(p==='corpo'){SX.risada();faz('cocega');diz('Cosquinha não vale!');}
    else if(p==='cabeca'){SX.palma();faz('cabeca');diz('Carinho! Que gostoso!');}
    else if(p==='maoe'||p==='maod'){SX.palma();faz('toca');solta(px,py,12,FES,.8);diz('Toca aqui!');}
    else{tx=cl(px,W*.2,W*.8);if(acao!=='dancar'){faz('');diz('Lá vou eu!');}}}
  function comando(n){ac();if(n==='pique'){if(primeiro){primeiro=false;'conta dupla1 dupla2 dupla3 voce atras'.split(' ').forEach(carrega);}return comeca();}if(jogo)acaba();if(n==='dancar'){fala('danca',function(){if(acao==='dancar')faz('');});faz('dancar');diz('Dança com o Juju!');}else if(n==='girar'){SX.gira();faz('girar');b.pula(420);diz('Uuuuh, girou!');}else if(n==='pular'){SX.pulo();faz('pular');b.pula(820);diz('Pula, pula!');}liga();}
  bot.forEach(function(e){e.addEventListener('click',function(){var n=e.dataset.faz;if(n==='som'){mudo=!mudo;try{localStorage.setItem('jj_mudo',mudo?'1':'0');}catch(x_){}if(tocando)tocando.g.gain.value=mudo?0:1;e.setAttribute('aria-pressed',mudo);e.querySelector('span').textContent=mudo?'Ligar o som':'Desligar o som';}else comando(n);});});
  var bs=D.querySelector('[data-faz=som] span');if(bs&&mudo)bs.textContent='Ligar o som';
  cv.addEventListener('click',function(e){var r=cv.getBoundingClientRect();toque(e.clientX-r.left,e.clientY-r.top);liga();});
  /* ---- cérebro ---- */
  function pensa(dt){var u=T-t0,r=cv.getBoundingClientRect(),rec=performance.now()-DEDO.t<2600,px=DEDO.x-r.left,py=DEDO.y-r.top,perto=rec&&px>-60&&px<W+60&&py>-40&&py<H+40,vel=0;if(DUR[acao]&&u>DUR[acao]){acao='';b.v.a=0;}
    b.olhos=0;b.acena=0;b.arr.a=0;b.fel.a=.2;b.tilt.a=0;b.incl.a=0;b.dan=mix(b.dan,acao==='dancar'||acao==='festa'?1:0,.12);if(b.dan<.02)b.dan=0;b.b.a=boca();
    if(abs(tx-x)>5&&acao!=='conta'){var v=360*s,dx=tx-x,q=min(1,abs(dx)/(60*s));vel=(dx>0?1:-1)*v*max(.35,q);if(abs(b.v.x)<.4&&!acao)vel*=.25;x+=min(abs(vel*dt),abs(dx))*(dx>0?1:-1);if(!acao){b.v.a=dx>0?1:-1;b.olha(b.v.a*.4,0);b.pose('baixo');}}
    else if(!acao){if(perto){var ex=(px-x)/(770*s),ey=(py-(chao-600*s))/(770*s);b.v.a=abs(ex)<.42?0:ex>0?1:-1;b.olha(ex*(b.v.a?.6:1.5),ey*1.2);b.pose('baixo');}
      else if(jogo&&jogo.f==='procura'){var g=sin(T*1.3);b.v.a=g>.25?1:g<-.25?-1:0;b.olha(g*.6,0);b.pose(b.v.a>0?'tras':b.v.a<0?esq(PS.longe):'ombro',b.v.a>0?PS.longe:b.v.a<0?esq(PS.tras):'ombro');}
      else{b.v.a=0;b.olha(.3*sin(T*.7),0);b.pose('baixo');if(T>ocio&&!jogo){var o=['acena','olhar','pular','acena','girar'][Math.floor(rnd()*5)];faz(o);if(o==='pular')b.pula(560);if(o==='girar')b.pula(360);if(o==='acena')diz(['Toque no nariz dele!','Toque na grama e ele anda até lá!','Vamos brincar de pique-esconde?'][Math.floor(rnd()*3)]);}}}
    if(acao==='nariz'){b.v.a=0;b.olhos=u<.8?1:0;b.fel.a=1;b.b.a=max(.5*(u<.8),b.b.a);b.tilt.a=.05*sin(T*19);b.pose('peito');}
    else if(acao==='cocega'){b.v.a=0;b.olhos=1;b.fel.a=1;b.b.a=.55+.25*sin(T*30);b.tilt.a=.10*sin(T*19);b.incl.a=.04*sin(T*19+1);b.pose('peito');}
    else if(acao==='cabeca'){b.v.a=0;b.olhos=1;b.fel.a=1;b.tilt.a=.12*sin(u*5);b.pose('baixo');}
    else if(acao==='toca'){b.v.a=0;b.fel.a=.7;b.b.a=.6;b.pose('cima');b.arr.a=.4;}
    else if(acao==='girar'){b.v.a=u<.4?1:u<.85?-1:u<1.3?1:0;b.pose('ombro');b.fel.a=.6;b.b.a=.5;}
    else if(acao==='pular'){b.v.a=0;b.pose('cima');b.fel.a=.6;b.b.a=.6;b.arr.a=.4;}
    else if(acao==='procura'){b.pose('ombro');b.arr.a=.4;b.olha(b.v.a*.5,.2);}
    else if(acao==='acena'){b.v.a=0;b.acena=u>.25&&u<2.1?1:0;b.pose('aceno','baixo');b.fel.a=.4;}
    else if(acao==='olhar'){b.v.a=u<1.1?1:u<2.2?-1:0;b.pose('baixo');b.olha(b.v.a*.5,0);}
    else if(acao==='dancar'){var k=Math.floor(T/.84)%8;b.v.a=k===2||k===3?.85:k===6||k===7?-.85:0;b.pose(k<4?'ombro':'cima');b.fel.a=.45;if(T>nuv){nuv=T+.42;solta(W*(.15+.7*rnd()),H*.12,3,FES,.5);}if(u>14)faz('');}
    else if(acao==='conta'){b.v.a=0;if(u<3.7){b.pose('olhos');b.olhos=u>.25?1:0;b.fel.a=0;}else{b.pose('cima');if(b.f_!==jogo){b.f_=jogo;b.pula(640);}b.fel.a=.5;}}
    else if(acao==='achei'){b.pose('abraco');b.arr.a=u<.7?.9:.2;b.fel.a=.6;if(u>5.1){faz('');b.v.a=0;}}
    else if(acao==='festa'){b.v.a=0;b.pose(u<1.6?'ombro':'cima');b.fel.a=.6;b.arr.a=u<1.6?.4:.2;}
    if(jogo){var j=jogo,w=T-j.t;if(j.f==='vai'){if(abs(tx-x)<=5&&w>.9){j.f='conta';j.t=T;GR.forEach(function(g,i){g.t=T+.3+i*.34;});faz('conta');fala('conta');diz('Não conta pro Juju! Olha onde a turma se esconde…');}}
      else if(j.f==='conta'&&w>5.4){GR=[];rodada();}
      else if(j.f==='procura'){moi.forEach(function(m,i){if(m.quem){var c=(w+i*.5)%2.1;m.tr=max(m.tr,c<.55?1:0);m.h.a=c>1&&c<1.85&&w>1.2?.42:0;}});if(T>j.dica){j.dica=T+7;fala('atras');diz('Atrás de você, Juju!');}}
      else if(j.f==='achou'){if(w>5)moi.forEach(function(m){if(m.quem&&!m.fora)m.fora=T;});if(w>6){j.r++;if(j.r<3)rodada();else{j.f='fim';j.t=T;tx=W*.5;faz('festa');fala('voce');moi.forEach(function(m){m.quem=null;m.sc.a=0;m.h.a=0;m.fora=0;});GR=LN.map(function(n,i){return {n:n,fim:1,x0:W*[.07,.93,.2,.8,.33,.67][i],b:i>3?1:0};});diz('Falta achar mais um…');setTimeout(function(){if(jogo===j){diz('É VOCÊ!');solta(W*.3,H*.2,40,FES,1.4);solta(W*.7,H*.2,40,FES,1.4);b.pula(700);}},2000);}}}
      else if(j.f==='fim'&&w>7.5)acaba();}
    else moi.forEach(function(m){if(m.quem&&T>m.some){m.h.a=0;if(m.h.x<.03)m.quem=null;}});
    return vel/s;}
  /* folha "f": de frente, acenando e piscando (5x3); folha "a": andando de lado (6x2) */
  function menino(n,X,Y,k,al,anda){var i=IMG[n+(anda?'a':'f')];if(!i.complete||!i.naturalWidth)return;var c=anda?6:5,l=anda?2:3,fw=i.naturalWidth/c,fh=i.naturalHeight/l,q=anda?Math.floor(T*15)%12:Math.floor(T*6.25+n.length*3)%15,h=575*s*k*fh/(anda?280:362),w=h*fw/fh;cx.save();if(al!=null)cx.globalAlpha=al;cx.translate(X,Y);if(anda<0)cx.scale(-1,1);cx.drawImage(i,q%c*fw,Math.floor(q/c)*fh,fw,fh,-w/2,-h,w,h);cx.restore();}
  entra(cv,function(dt){mede();if(!W)return;T+=dt;var vel=pensa(dt);b.anima(dt,vel);cx.setTransform(DPR,0,0,DPR,0,0);cx.drawImage(fundo,0,0,W,H);
    [[.12,.13,.5],[.55,.09,.36],[.86,.2,.44]].forEach(function(q){var i=IMG.nuvem;if(i.complete&&i.naturalWidth){var w=367*q[2]*H/560,P_=W+w*2;cx.drawImage(i,((q[0]*W+T*7*q[2])%P_)-w,H*q[1],w,w*.523);}});
    GR.slice().sort(function(p,q){return (q.b||0)-(p.b||0);}).forEach(function(g){if(g.fim){menino(g.n,g.x0,chao-(g.b?70:34)*s+6-abs(sin(T*7+g.x0))*46*s,W<600?.66:.9);return;}var q=cl((T-g.t)/1.7),X=mix(g.x0,mx(g.l),ez(q)),al=1-cl((q-.86)/.14);if(q<1)menino(g.n,X,chao-46*s,.86,al,mx(g.l)>=g.x0?1:-1);});
    moi.forEach(function(m,i){m.sc.p(dt);m.h.p(dt);m.tr=max(0,m.tr-dt*2.2);var X=mx(i),Y=chao-6*s,k=max(0,m.sc.x);
      if(m.quem&&(m.h.x>.02||m.sc.x<.5)){var h=cl(m.h.x),pu=m.sc.a===0?abs(sin((T-(m.pula||0))*7))*52*s*(m.fora?.6:1):0,f=m.fora?ez((T-m.fora)/.85):0,XX=X+(i?1:-1)*f*W*.45;cx.save();if(m.sc.x>.5){cx.beginPath();cx.rect(0,0,W,Y);cx.clip();}menino(m.quem,XX,m.sc.x>.5?Y+555*s*.9*(1-h*.86):Y-pu,.9);cx.restore();}
      var g=IMG.moita;if(k>.02&&g.complete&&g.naturalWidth){var w=600*s,hh=w*237/579;cx.save();cx.translate(X+sin(T*36)*9*s*cl(m.tr*1.4),Y+8*s);cx.scale(k*(1+.03*sin(T*2+i)),k);cx.drawImage(g,-w/2,-hh,w,hh);cx.restore();}});
    b.des(cx,x,chao+10*s,s);
    part=part.filter(function(p){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=520*dt;p.vx*=.985;if(p.t>p.d)return false;cx.save();cx.translate(p.x,p.y);cx.rotate(p.r+p.t*6);cx.globalAlpha=cl((p.d-p.t)*3);cx.fillStyle=p.c;cx.beginPath();if(p.k)cx.ellipse(0,0,8,5,0,0,TAU);else cx.rect(-7,-4.5,14,9);cx.fill();cx.restore();return true;});
    if(jogo&&jogo.f==='conta'){var n=[0,.86,1.62,2.04,2.48,3.3],e=T-t0-.1,i_=-1;n.forEach(function(q,i){if(e>=q)i_=i;});if(i_>=0&&i_<5){var pz=1+.35*(1-cl((e-n[i_])/.2)),z=min(130*H/600,W*.24);cx.save();cx.translate(min(x+330*s,W-z*.5),chao-600*s);cx.scale(pz,pz);cx.font='800 '+z+'px "Baloo 2",sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';cx.lineWidth=z*.2;cx.strokeStyle='#fff';cx.strokeText(i_+1,0,0);cx.lineWidth=z*.09;cx.strokeStyle='#331f47';cx.strokeText(i_+1,0,0);cx.fillStyle=FES[i_];cx.fillText(i_+1,0,0);cx.restore();}}
  });
  window.jjOcupado=function(){var r=cv.getBoundingClientRect();return r.top<innerHeight*.75&&r.bottom>innerHeight*.2;};
  window.jjVel=function(){return {med:med,QL:QL};};
  window.jjCampo={bon:b,estado:function(){return {acao:acao,jogo:jogo&&jogo.f,r:jogo&&jogo.r,x:x,W:W,H:H,s:s,chao:chao,moi:moi.map(function(m){return m.quem;}),v:b.v.x,mao:b.mao};},toque:toque,comando:comando};
}
/* ---------- A Máquina do Juju: o antigo entra, o 2.0 sai ---------- */
function maquina(cv){var cx=cv.getContext('2d'),b=new Boneco(),W=0,H=0,k=1,dq=0,T=0,CH=0,velho=new Image(),part=[],fum=0,pano=0,som=false,ja={},A='#ffb52e',AS='#ea8f12',AO='#b8650a',AZ='#3fa9f5',AZO='#1f6fb0',VM='#ff5a6e',VMO='#b32a40',RX='#8a63e8',RXO='#5936ad',FE=['#ff5a6e','#ffd23f','#3fc1ff','#5fc04f','#ff8cc0'],F=430;velho.src='/v2/juju-antigo.webp?v=1';
  var FIM=5.5,S=.42;b.v.x=b.v.a=1;b.pose('baixo');b.fel.a=.3;
  function nt(a,c,d,g,t){if(som&&AC&&AC.state==='running')nota(a,c,d,g,t);}
  function uma(n,f){if(!ja[n]){ja[n]=1;f();}}
  function mede(){var r=cv.getBoundingClientRect(),w=Math.round(r.width),h=Math.round(r.height);if(!w||(w===W&&h===H&&DPR===dq))return;dq=DPR;W=w;H=h;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);k=min(H/672,W/600);pano=cl((1000-W/k)/300);CH=H-66*k;}
  function rr(x,y,w,h,r){cx.beginPath();if(cx.roundRect)cx.roundRect(x,y,w,h,r);else{cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath();}}
  function pt(c,o,l){cx.fillStyle=c;cx.fill();if(o){cx.strokeStyle=o;cx.lineWidth=l||6;cx.lineJoin='round';cx.stroke();}}
  function bola(x,y,r,c,o,l){cx.beginPath();cx.arc(x,y,r,0,TAU);pt(c,o,l);}
  function eng(x,y,r,n,a,c,o){cx.beginPath();for(var i=0;i<n*4;i++){var q=a+i*TAU/(n*4),R=i%4<2?r:r*.8;cx.lineTo(x+R*cos(q),y+R*sin(q));}cx.closePath();pt(c,o,6);bola(x,y,r*.34,'#fff3d6',o,5);}
  function txt(s_,x,y,z,c,o,l){cx.font='800 '+z+'px "Baloo 2",sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';if(o){cx.strokeStyle=o;cx.lineWidth=l;cx.strokeText(s_,x,y);}cx.fillStyle=c;cx.fillText(s_,x,y);}
  function antigo(x,y,h,fr,sil){if(!velho.complete||!velho.naturalWidth)return;var e=h/388;cx.drawImage(velho,(fr%8)*F,0,F,F,x-235*e,y-416*e,F*e,F*e);}
  function boca(l,frente){cx.save();cx.translate(l*196,-178);cx.scale(l,1);cx.beginPath();if(frente){cx.ellipse(0,0,40,176,0,PI/2,PI*1.5);cx.lineTo(0,-150);cx.ellipse(0,0,24,150,0,PI*1.5,PI/2,true);cx.closePath();}else{cx.ellipse(0,0,40,176,0,0,TAU);pt(VMO,null);cx.beginPath();cx.ellipse(0,0,26,152,0,0,TAU);pt('#4a2a18',null);cx.beginPath();cx.ellipse(0,0,40,176,0,-PI/2,PI/2);cx.lineTo(0,150);cx.ellipse(0,0,24,150,0,PI/2,-PI/2,true);cx.closePath();pt(VM,VMO,6);cx.restore();return;}pt(VM,VMO,6);cx.restore();}
  function solta(x,y,n,c,f){for(var i=0;i<n;i++){var a=rnd()*TAU,v=(130+rnd()*340)*(f||1);part.push({x:x,y:y,vx:cos(a)*v,vy:sin(a)*v-220,t:0,d:1+rnd()*.8,c:c[i%c.length],r:rnd()*6,s:rnd()<.4});}}
  function reinicia(){T=0;ja={};part=[];b.v.x=b.v.a=1;b.pu=0;b.vp=0;b.acena=0;}
  cv.addEventListener('click',function(){ac();som=true;if(T>FIM+3.2||T<.2)reinicia();else if(T>FIM+1.6){SX.pulo();b.pula(620);}liga();});
  var bt=D.getElementById('maq-de-novo');if(bt)bt.addEventListener('click',function(){ac();som=true;reinicia();cv.scrollIntoView({block:'center',behavior:CALMO?'auto':'smooth'});liga();});
  function desenho(dt){T+=dt;var t=T,lig=cl((t-2.35)/.3)*(1-cl((t-FIM+.25)/.3)),tr=lig*(2+3.2*cl((t-3)/2)),cam=pano*mix(mix(-210,0,ez((t-1.9)/1)),245,ez((t-FIM+.1)/1.1)),i,x;
    /* fundo */
    cx.setTransform(DPR,0,0,DPR,0,0);var g=cx.createLinearGradient(0,0,0,CH);g.addColorStop(0,'#cfe8ff');g.addColorStop(1,'#eaf5ff');cx.fillStyle=g;cx.fillRect(0,0,W,H);
    cx.save();cx.translate(W/2-cam*k,CH);cx.scale(k,k);var L=W/k/2+Math.abs(cam)+260;
    cx.fillStyle='rgba(255,255,255,.55)';for(x=-Math.ceil(L/150)*150;x<L;x+=150)for(i=0;i<4;i++){cx.beginPath();var X=x+(i%2)*75,Y=-90-i*135;for(var j=0;j<10;j++){var q=j*PI/5-PI/2,R=j%2?7:16;cx.lineTo(X+R*cos(q),Y+R*sin(q));}cx.fill();}
    cx.fillStyle='#e2b67a';cx.fillRect(-L,-26,2*L,200);cx.fillStyle='#f3cf98';cx.fillRect(-L,-40,2*L,18);cx.strokeStyle='#cf9f60';cx.lineWidth=4;for(x=-Math.ceil(L/170)*170;x<L;x+=170){cx.beginPath();cx.moveTo(x*.94,-22);cx.lineTo(x*1.1,120);cx.stroke();}
    cx.fillStyle='rgba(110,70,30,.22)';cx.beginPath();cx.ellipse(0,8,250,20,0,0,TAU);cx.fill();
    var sx=tr*sin(t*61)*.9,sy=tr*sin(t*47)*.6,inc=1+.012*lig*sin(t*24);
    /* parte de trás */
    cx.save();cx.translate(sx,sy);cx.scale(2-inc,inc);
    var vg=lig>0?t*3.4:t*.25;eng(-128,-430,58,9,vg,RX,RXO);eng(-48,-468,36,7,-vg*1.55+.3,'#5fc04f','#2f7f2b');
    rr(70,-520,62,130,14);pt(AZ,AZO,6);rr(58,-534,86,26,13);pt(VM,VMO,6);
    boca(-1,false);boca(1,false);cx.restore();
    [-1,1].forEach(function(l){cx.beginPath();cx.moveTo(l*330,4);cx.lineTo(l*206,-30);cx.lineTo(l*180,-30);cx.lineTo(l*180,4);cx.closePath();pt(RX,RXO,6);});
    /* juju antigo entrando */
    var oy=function(d){return 2-34*cl((330-d)/124);};
    var ox=min(-90,-640+225*t);if(t<2.7){cx.save();cx.beginPath();cx.rect(-L,-700,L-196,900);cx.ellipse(-196,-178,24,150,0,-PI/2,PI/2);cx.clip();cx.fillStyle='rgba(110,70,30,.22)';cx.beginPath();cx.ellipse(ox,oy(-ox-20),92,12,0,0,TAU);cx.fill();antigo(ox,oy(-ox-20),318,Math.floor(((ox+640)/165%1)*8));cx.restore();}
    /* juju 2.0 saindo */
    var vel=0;if(t>FIM-.1){var alvo=372,u=t-FIM;x=min(alvo,95+215*max(0,u));vel=x<alvo&&u>0?215/S:0;b.t=t+7;b.pis=b.t<b.pis-3?b.t+1:b.pis;b.olhos=0;b.b.a=0;b.acena=0;b.arr.a=0;b.fel.a=.35;
      if(vel){b.v.a=1;b.pose('baixo');b.olha(.4,0);}else{uma('fim',function(){b.pula(700);solta(372,-420,46,FE,1.15);[523,659,784,1047].forEach(function(f,i){setTimeout(function(){nt(f,f,.22,.16,'triangle');},i*110);});});b.v.a=0;var w=t-FIM-1.2;b.olha(.2*sin(t*.8),0);if(w<1.9){b.pose('cima');b.b.a=.6;b.fel.a=.6;b.arr.a=.3;}else{b.pose('aceno','baixo');b.acena=sin(t*.9)>-.5?1:0;b.b.a=0;}}
      b.anima(dt,vel);cx.save();if(x<330){cx.beginPath();cx.rect(196,-700,L,900);cx.ellipse(196,-178,24,150,0,PI/2,PI*1.5);cx.clip();}cx.restore();
      cx.save();if(x<300){cx.beginPath();cx.moveTo(L,-700);cx.lineTo(196,-700);cx.lineTo(196,-328);cx.ellipse(196,-178,24,150,0,-PI/2,PI/2,true);cx.lineTo(196,200);cx.lineTo(L,200);cx.closePath();cx.clip();}b.des(cx,x,oy(x+20)+(x<alvo?0:0),S);cx.restore();}
    /* corpo da máquina */
    cx.save();cx.translate(sx,sy);cx.scale(2-inc,inc);
    [-140,140].forEach(function(q){rr(q-34,-30,68,36,12);pt(RX,RXO,6);});
    rr(-196,-404,392,384,46);g=cx.createLinearGradient(-196,0,196,0);g.addColorStop(0,'#ffc857');g.addColorStop(.6,A);g.addColorStop(1,AS);pt(g,AO,7);
    cx.fillStyle='rgba(255,255,255,.45)';rr(-168,-386,190,13,7);cx.fill();
    boca(-1,true);boca(1,true);
    /* janela redonda */
    var wy=-212,fz=cl((t-2.9)/.3)*(1-cl((t-4.95)/.25));bola(0,wy,106,AZ,AZO,7);cx.save();cx.beginPath();cx.arc(0,wy,84,0,TAU);cx.clip();cx.fillStyle='#d9f3ff';cx.fillRect(-90,wy-90,180,180);
    if(t>2.3&&t<3.25){antigo(-22,wy+250,390,0);}
    if(fz>0){cx.globalAlpha=fz;for(i=0;i<10;i++){cx.beginPath();cx.moveTo(0,wy);cx.arc(0,wy,120,t*7+i*TAU/10,t*7+(i+1)*TAU/10);cx.closePath();cx.fillStyle=FE[i%5];cx.fill();}cx.globalAlpha=1;
      cx.save();cx.translate(0,wy);var gz=1-.12*sin(t*30);cx.scale(cos(t*(6+5*cl((t-3)/2)))*gz,gz);if(sin(t*(9+12*cl((t-3)/2)))>1-2*cl((t-3)/1.9)*1.05)J.desenha(cx,0,262,.45,t,0,novo[0],novo[1],{pisca:1,feliz:1,sombra:false});else antigo(-20,245,370,2);cx.restore();}
    if(t>=4.95&&t<FIM)J.desenha(cx,0,wy+270,.47,t,0,novo[0],novo[1],{m:.5,feliz:.4,sombra:false});
    cx.fillStyle='rgba(255,255,255,.5)';cx.beginPath();cx.ellipse(-36,wy-48,30,13,-.6,0,TAU);cx.fill();cx.restore();
    cx.beginPath();cx.arc(0,wy,84,0,TAU);cx.strokeStyle=AZO;cx.lineWidth=6;cx.stroke();for(i=0;i<8;i++)bola(95*cos(i*TAU/8+.39),wy+95*sin(i*TAU/8+.39),5,'#d9f3ff',AZO,2.5);
    /* visor, relógio, luzes */
    var vs=t<2.6?'1.0':t>5?'2.0':'1.'+Math.floor((t-2.6)/2.4*10);rr(-78,-376,156,52,14);pt('#23405e','#142a40',6);txt(vs,0,-347,44,t>5?'#7dff8a':'#ffe066');
    bola(-128,-318,27,'#fff',AZO,6);cx.save();cx.translate(-128,-318);cx.rotate(-2.2+4.2*cl((t-2.4)/2.6)*(1-cl((t-FIM)/1.5))+.12*lig*sin(t*40));cx.beginPath();cx.moveTo(0,0);cx.lineTo(0,-19);cx.strokeStyle=VM;cx.lineWidth=6;cx.lineCap='round';cx.stroke();cx.restore();
    bola(128,-318,20,t>5?'#5fe04f':lig&&sin(t*22)>0?'#ff4d4d':'#ffd9d9',t>5?'#2f7f2b':VMO,6);
    for(i=0;i<7;i++){var on=t>5.2?Math.floor(t*4+i)%2:lig>0?Math.floor(t*11)%7===i||Math.floor(t*11+3)%7===i:0;bola(-108+i*36,-72,11,on?FE[i%5]:'#fff0cf',AO,4);}
    rr(-64,-52,128,22,11);pt('#fff0cf',AO,4);rr(-61,-49,122*cl((t-2.5)/2.5)+.01,16,8);cx.fillStyle='#5fc04f';cx.fill();
    cx.restore();
    /* fumaça, estouro e confete */
    if(lig>0&&t>fum){fum=t+.11;part.push({x:101+rnd()*16-8,y:-545,vx:rnd()*60-30,vy:-90-rnd()*50,t:0,d:1.3,f:16+rnd()*14});}if(t<.1)fum=0;
    if(t>2.35)uma('liga',function(){nt(120,240,.5,.2,'sawtooth');});for(i=0;i<11;i++)if(t>2.8+i*.2)uma('b'+i,function(){nt(260+i*38,330+i*46,.12,.09,'triangle');});
    if(t>5.2)uma('ding',function(){nt(1320,1318,.5,.25);solta(0,-560,14,['#fff','#ffe066'],.7);});
    if(t>FIM)uma('porta',function(){for(i=0;i<9;i++)part.push({x:215,y:-40-rnd()*250,vx:70+rnd()*150,vy:-30+rnd()*40,t:0,d:.9,f:24+rnd()*18});nt(300,700,.25,.16);});
    part=part.filter(function(p){p.t+=dt;if(p.t>p.d)return false;p.x+=p.vx*dt;p.y+=p.vy*dt;var u=p.t/p.d;if(p.f){cx.globalAlpha=(1-u)*.85;bola(p.x,p.y,p.f*(.7+u),'#fff');cx.globalAlpha=1;return true;}p.vy+=620*dt;p.vx*=.985;cx.save();cx.translate(p.x,p.y);cx.rotate(p.r+p.t*6);cx.globalAlpha=cl((1-u)*3);cx.fillStyle=p.c;cx.beginPath();if(p.s)for(var j=0;j<10;j++){var q=j*PI/5,R=j%2?6:14;cx.lineTo(R*cos(q),R*sin(q));}else cx.rect(-9,-6,18,12);cx.fill();cx.restore();return true;});
    if(t>FIM+1.25){var e=t-FIM-1.25,pz=e<.35?1.25*ez(e/.35)-.25*ez((e-.2)/.15):1;cx.save();cx.translate(mix(410,345,pano),-452+4*sin(t*2));cx.scale(pz,pz);cx.rotate(-.03);txt('VERSÃO 2.0!',0,0,pano?58:72,'#fff','#fff',30);txt('VERSÃO 2.0!',0,0,pano?58:72,'#ffb52e','#5a2f00',14);cx.restore();}
    cx.restore();}
  var novo=[{cot:[188,440],pun:[128,348],a:4.2,abre:1,s:1,cima:0,lado:1},{cot:[572,440],pun:[632,348],a:PI-4.2,abre:1,s:1,cima:0,lado:-1}];
  if(CALMO)T=1.4;entra(cv,function(dt){mede();if(W)desenho(min(dt,CALMO&&T===1.4?.01:dt));});
  window.jjMaq={t:function(x){if(x!=null){reinicia();while(T<x)desenho(1/60);}return T;}};}
/* ---------- liga tudo ---------- */
function inicio(){var i=D.querySelector('.passeio .jb'),c=D.getElementById('campo');
  if(i&&!CALMO)avulso(i,{w:588,h:565,x:285,y:560,s:.70,sombra:false,lado:1,guia:function(b){var p=window.jjP||0;if(p<.03||p>.95)return false;b.v.a=1;b.olha(.5,-.1);b.pose(PS.tras,PS.longe);b.tilt.a=.03*sin(b.t*2);return true;}});
  D.querySelectorAll('.siga .jj,.bicho.boia,#oi img').forEach(function(e){if(CALMO)return;var w=442,h=460;avulso(e,{w:w,h:h,x:245,y:448,s:.56,sombra:false,lado:-1,css:'aspect-ratio:442/460;'});});
  if(c)campo(c);c=D.getElementById('maquina');if(c)maquina(c);}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',inicio);else inicio();
})();
