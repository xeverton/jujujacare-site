/* Juju vivo: o Juju desenhado em tempo real (nada de imagem). v = -1 de lado p/ esquerda .. 0 de frente .. 1 de lado p/ direita */
(function(W){'use strict';
var PI=Math.PI,TAU=2*PI,sin=Math.sin,cos=Math.cos,abs=Math.abs,max=Math.max,min=Math.min,hypot=Math.hypot,atan2=Math.atan2;
var G='#56ca2c',GS='#41a022',GL='#97e276',GD='#216b1c',GJ='#78da52',LX=1,c;
var mix=function(a,b,t){return a+(b-a)*t;},cl=function(v,a,b){a=a==null?0:a;b=b==null?1:b;return v<a?a:v>b?b:v;},ez=function(v){v=cl(v);return v*v*(3-2*v);};
var hx=function(h){return [parseInt(h.substr(1,2),16),parseInt(h.substr(3,2),16),parseInt(h.substr(5,2),16)];};
var ra=function(h,a){var r=hx(h);return 'rgba('+r[0]+','+r[1]+','+r[2]+','+a+')';};
var fil=function(h){c.fillStyle=h;c.fill();};
function curva(P,fech,novo){var n=P.length,i,a,b,d,e;if(novo!==false)c.beginPath();c.moveTo(P[0][0],P[0][1]);for(i=0;i<(fech?n:n-1);i++){a=P[fech?(i-1+n)%n:max(0,i-1)];b=P[i];d=P[(i+1)%n];e=P[fech?(i+2)%n:min(n-1,i+2)];c.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1]);}if(fech)c.closePath();}
var su=function(P){curva(P,true);},ab=function(P){curva(P,false);};
function tra(h,w){c.strokeStyle=h;c.lineWidth=w;c.stroke();}
function el(x,y,rx,ry,r,junto){if(!junto)c.beginPath();c.ellipse(x,y,max(rx,.01),max(ry,.01),r||0,0,TAU);}
function lg(x0,y0,x1,y1,S){var g=c.createLinearGradient(x0,y0,x1,y1);S.forEach(function(s){g.addColorStop(s[0],s[1]);});return g;}
function caixa(P){var a=1e9,b=1e9,d=-1e9,e=-1e9;P.forEach(function(p){a=min(a,p[0]);b=min(b,p[1]);d=max(d,p[0]);e=max(e,p[1]);});return [a,b,d,e];}
/* uma forma só: cor + sombra + luz + contorno */
function vol(cam,B,o){o=o||{};var w=o.w||7,wl=o.wl||7,ds=o.ds||[-13,-7];c.save();cam();c.clip();c.fillStyle=o.shade||GS;cam();c.fill();c.save();c.translate(ds[0]*LX,ds[1]);cam();fil(o.main||G);c.restore();
  if(o.light!==null){var L=o.light||GL,x0=B[0],y0=B[1],x1=B[2],y1=B[3],d=max(x1-x0,y1-y0),xa=LX>0?x0:x1,xb=LX>0?x1:x0;cam();tra(lg(xa,y0,xa+d*.62*(xb-xa)/d,y0+d*.72*(y1-y0)/d,[[0,ra(L,1)],[.62,ra(L,1)],[.86,ra(L,0)],[1,ra(L,0)]]),2*wl+w);}
  c.restore();if(o.ol!==false){cam();tra(o.o||GD,w+1.5);}}
function bolas(P,cor,dr,ini,fim){var n=P.length-1;c.fillStyle=cor;c.beginPath();P.forEach(function(p,i){var u=i/n;if(u>=(ini||0)&&u<=(fim||1)){var r=max(.1,p[2]+(dr||0));c.moveTo(p[0]+r,p[1]);c.arc(p[0],p[1],r,0,TAU);}});c.fill();}
function reta(a,b,wa,wb,n){n=n||14;var o=[];for(var i=0;i<=n;i++)o.push([mix(a[0],b[0],i/n),mix(a[1],b[1],i/n),mix(wa,wb,i/n)]);return o;}
/* ---- mão, braço ---- */
function mao(x,y,a,m,fase){c.save();c.translate(x,y);c.rotate(a+PI/2);var s=m.s||1,q=cl(m.lado==null?1:m.lado,-1,1),A=cl(m.abre==null?1:m.abre),on=m.onda||[0,0,0],D=[];c.scale(s,s);
  [[-.40,19,-19,-14],[-.03,25,0,-20],[.36,21,18,-14]].forEach(function(k,i){var an=k[0]*mix(.62,1,A)+on[i]*.22,L=mix(7,k[1],A)+on[i]*3;D.push([k[2],k[3],k[2]+sin(an)*L,k[3]-cos(an)*L,17]);});
  var pa=1.25,pl=mix(10,24,.8),tx=24*q;D.push([tx,6,tx+sin(pa)*pl*q,6-cos(pa)*pl*mix(.4,1,abs(q)),14.5]);
  var cap=function(k,r,h){c.beginPath();c.moveTo(k[0],k[1]);c.lineTo(k[2],k[3]+.01);tra(h,2*(k[4]+r));};
  if(fase==='o'){D.forEach(function(k){cap(k,7.5,GD);});el(0,8,43.5,40.5);fil(GD);c.restore();return;}
  D.forEach(function(k){cap(k,0,GS);});el(0,8,36,33);fil(GS);c.save();c.translate(-2.5*LX,-2);D.forEach(function(k){cap(k,-2,G);});c.restore();el(0,8,37.5,34.5);fil(G);
  var g=c.createRadialGradient(0,8,2,0,8,24);g.addColorStop(0,'rgba(165,233,138,.7)');g.addColorStop(1,'rgba(165,233,138,0)');el(0,8,24,24);fil(g);
  D.forEach(function(k,i){el(k[2]-4,k[3]-3,6,6);fil(ra(GL,.7*(i<3?1:ez((abs(q)-.6)/.4))));});
  for(var i=0;i<2;i++){var p=D[i],r=D[i+1],mx=(p[0]+r[0])/2,my=(p[1]+r[1])/2,ux=(p[2]+r[2])/2,uy=(p[3]+r[3])/2;c.beginPath();c.moveTo(mx,my+3);c.lineTo((mx+ux)/2,(my+uy)/2);tra(GD,5);}c.restore();}
function pinta(P,ini,fim,k_){bolas(P,GS,0,ini,fim);var n=P.length-1;c.fillStyle=G;c.beginPath();P.forEach(function(p,i){var u=i/n;if(u>=ini&&u<=fim){var k=k_(u),r=p[2]-4.5*k+1.5*(1-k),x=p[0]-4*k*LX,y=p[1]-5*k;c.moveTo(x+r,y);c.arc(x,y,r,0,TAU);}});c.fill();}
function braco(om,m){var cot=m.cot,pun=m.pun,a=atan2(pun[1]-cot[1],pun[0]-cot[0]),ma=m.a==null?a:m.a,d1=atan2(cot[1]-om[1],cot[0]-om[0]),r1=min(46,.4*hypot(cot[0]-om[0],cot[1]-om[1])),r2=min(46,.4*hypot(pun[0]-cot[0],pun[1]-cot[1]));
  var A=[cot[0]-cos(d1)*r1,cot[1]-sin(d1)*r1],B=[cot[0]+cos(a)*r2,cot[1]+sin(a)*r2],arc=[],i,u;for(i=1;i<13;i++){u=i/13;arc.push([(1-u)*(1-u)*A[0]+2*u*(1-u)*cot[0]+u*u*B[0],(1-u)*(1-u)*A[1]+2*u*(1-u)*cot[1]+u*u*B[1],mix(41,38,u)]);}
  var mx=pun[0]+cos(ma)*16,my=pun[1]+sin(ma)*16,U=reta(om,A,46,41).concat(arc.slice(0,6)),F=arc.slice(5).concat(reta(B,pun,38,33),reta(pun,[mx,my],33,32,6)),z=function(){return 0;},kF=function(u){return ez((u-.12)/.25)*(1-ez((u-.62)/.25));};
  bolas(U,GD,7.5);el(om[0]+(om[0]<380?8:-8),om[1]+3,49,50);fil(G);pinta(U,0,1,z);bolas(F,GD,7.5);mao(mx,my,ma,m,'o');pinta(U,.62,1,z);mao(mx,my,ma,m,'o');pinta(F,0,1,kF);mao(mx,my,ma,m,'f');
  var nx=sin(a),ny=-cos(a);if(nx*-.6+ny*-.8<0){nx=-nx;ny=-ny;}c.beginPath();var n=F.length-1,p1=0;F.forEach(function(p,i){if(i/n>.3&&i/n<.72){var X=p[0]+nx*(p[2]-9),Y=p[1]+ny*(p[2]-9);p1++?c.lineTo(X,Y):c.moveTo(X,Y);}});tra(ra(GL,.85),6);}
/* ---- rabo ---- */
function tubo(P,n){var m=P.length-1,o=[],i,k,f,u,h=function(a,b,d,e){return .5*((2*b)+(-a+d)*f+(2*a-5*b+4*d-e)*f*f+(-a+3*b-3*d+e)*f*f*f);};for(i=0;i<=n;i++){u=i/n*m;k=min(Math.floor(u),m-1);f=u-k;var a=P[max(k-1,0)],b=P[k],d=P[k+1],e=P[min(k+2,m)];o.push([h(a[0],b[0],d[0],e[0]),h(a[1],b[1],d[1],e[1]),mix(b[2],d[2],f)]);}return o;}
function rabo(t,bal,y){var P=[[265,662,58],[192,670,47],[126,646,33],[78,616,18],[36,578,4]].map(function(p,i){var f=i/4;return [p[0],p[1]+y-bal*46*Math.pow(f,1.6)-7*f*sin(t*2.2-f*2.2),p[2]];}),B=tubo(P,44),n=B.length-1;
  [.44,.72].forEach(function(u){var L=tubo(P,30),k=Math.floor(u*28.5),q=L[k],r=L[max(k-5,0)],lado=function(j){var a=L[max(j-1,0)],b=L[min(j+1,30)],dx=b[0]-a[0],dy=b[1]-a[1],d=hypot(dx,dy)||1;return [L[j][0]-dy/d*L[j][2],L[j][1]+dx/d*L[j][2]];},p1=lado(k),p2=lado(max(k-5,0)),s=.8+.5*(1-u);c.save();c.translate((p1[0]+p2[0])/2,(p1[1]+p2[1])/2);c.rotate(atan2(p2[1]-p1[1],p2[0]-p1[0]));
    vol(function(){c.beginPath();c.moveTo(-24*s,8);c.bezierCurveTo(-14*s,-8*s,-6*s,-24*s,s,-35*s);c.bezierCurveTo(12*s,-24*s,20*s,-8*s,25*s,8);c.closePath();},[-24*s,-35*s,25*s,8],{main:'#2f9a58',shade:'#22773f',light:'#58bd80',w:6,ds:[-6,-2]});c.restore();});
  bolas(B,GD,8);bolas(B,GS);c.beginPath();c.fillStyle=G;B.forEach(function(p){var r=p[2]*.8,x=p[0]+p[2]*.05,yy=p[1]-p[2]*.24;c.moveTo(x+r,yy);c.arc(x,yy,r,0,TAU);});c.fill();c.beginPath();var k=0;
  B.forEach(function(p,i){if(i/n>.32&&i/n<.93){var b=B[min(i+1,n)],a=B[i-1],dx=b[0]-a[0],dy=b[1]-a[1],d=hypot(dx,dy)||1,q=p[2]-min(8,p[2]*.5),X=p[0]-dy/d*q,Y=p[1]+dx/d*q;k++?c.lineTo(X,Y):c.moveTo(X,Y);}});tra(GL,7);}
/* ---- cabeça ---- */
function dente(x,y,w,h,r){c.save();c.translate(x,y);c.rotate(r||0);c.beginPath();c.moveTo(-w,0);c.bezierCurveTo(-w*.8,h*.6,-w*.3,h*.95,0,h);c.bezierCurveTo(w*.3,h*.95,w*.8,h*.6,w,0);c.closePath();tra('#a9aebb',5);fil('#fff');c.restore();}
function olho(x,y,rx,ry,look,pis,arr,fel){rx*=1+.05*arr;ry*=1+.07*arr;el(x,y,rx+3,ry+3);tra(GD,9);c.save();el(x,y,rx,ry);c.clip();el(x,y,rx,ry);fil('#cfd5e2');el(x+5*LX,y-6,rx,ry);fil('#fff');
  var ix=x+look[0]*rx*.42,iy=y+4+look[1]*ry*.36,ir=mix(39,34,arr)*rx/62,iv=ir*1.08;el(ix,iy,ir,iv);fil('#5a2d13');c.save();el(ix,iy,ir,iv);c.clip();c.beginPath();c.moveTo(ix-ir,iy+iv*.32);c.bezierCurveTo(ix-ir*.4,iy+iv*.02,ix+ir*.4,iy+iv*.02,ix+ir,iy+iv*.32);c.lineTo(ix+ir,iy+iv);c.lineTo(ix-ir,iy+iv);c.closePath();fil('#b1682f');c.restore();
  el(ix+1,iy,ir*.62,iv*.62);fil('#160316');el(ix-ir*.33*LX,iy-iv*.42,ir*.34,ir*.34);fil('#fff');el(ix+ir*.32*LX,iy+iv*.24,ir*.155,ir*.155);fil('#fff');
  if(fel*cl(pis)>.55){c.restore();el(x,y,rx+8.5,ry+8.5);fil(G);c.beginPath();c.moveTo(x-rx*.66,y+16);c.bezierCurveTo(x-rx*.42,y-26,x+rx*.42,y-26,x+rx*.66,y+16);tra(GD,13);return;}
  var p=cl(pis),vb=mix(24*(p-.25),-34*p,fel),yb;if(p>.01){yb=y-ry-6+(2*ry*.8+6)*p;c.beginPath();c.moveTo(x-rx-9,y-ry-14);c.lineTo(x+rx+9,y-ry-14);c.lineTo(x+rx+9,yb-10*p);c.bezierCurveTo(x+rx*.5,yb+vb,x-rx*.5,yb+vb,x-rx-9,yb-10*p);c.closePath();fil(G);tra(GD,8);}
  var f=max(fel*.42,p*.25);if(f>.12){yb=y+ry+16-2*ry*f*.62;c.beginPath();c.moveTo(x-rx-9,y+ry+14);c.lineTo(x+rx+9,y+ry+14);c.lineTo(x+rx+9,yb+12);c.bezierCurveTo(x+rx*.5,yb-13,x-rx*.5,yb-13,x-rx-9,yb+12);c.closePath();fil(G);tra(GD,7);}c.restore();}
var A_=function(P){return P.map(function(p){return [1.015*p[0]-3,1.015*p[1]+1];});},M=function(F,S,v){return F.map(function(p,i){return [mix(p[0],S[i][0],v),mix(p[1],S[i][1],v)];});};
var CAM=A_([[403,47],[407,43],[424,30],[455,22],[492,42],[512,90],[513,132],[515,146],[528,185],[526,240],[512,292],[478,325],[430,346],[370,362],[310,364],[252,348],[207,315],[187,262],[196,205],[224,157],[229,140],[227,88],[254,45],[304,24],[362,38],[398,46]]),
LIP=A_([[303,247],[328,274],[365,289],[410,289],[450,299],[490,305],[530,297],[565,292],[598,282]]),TOP=A_([[619,248],[612,203],[586,179],[553,181],[505,163],[425,195],[345,222]]),PON=A_([[457,246],[446,224],[452,206],[470,199],[492,205],[528,196],[562,189],[581,180],[600,186],[613,206],[618,238]]);
function cabeca(v,o){var m=o.m,lar=o.larg||0,X=380,f=1-v,yw=(o.yaw||0)*f,ye=yw*15,ys=yw*44,yn=yw*56,pt=o.pitch||0,pe=pt*5,ps=pt*13,pn=pt*18,bo=o.boch||0,bx=bo*6,lw=1+.05*lar,q=m*46,mx=function(a,b){return mix(a,b,v);},i;
  var F=[[X+ye*.8,53],[X+3+ye*.8,50],[X+32+ye,30],[X+74+ye,23],[X+122+ye,42],[X+148+ye,90],[X+142+ye*.8,146],[X+145+ye*.7,154],[X+180+ye*.3+bx,190],[X+199+bx,250],[X+184+bx,306],[X+140,352],[X+72,378],[X,384],[X-72,378],[X-140,352],[X-184-bx,306],[X-199-bx,250],[X-180+ye*.3-bx,190],[X-145+ye*.7,154],[X-142+ye*.8,146],[X-148+ye,90],[X-122+ye,42],[X-74+ye,23],[X-32+ye,30],[X-3+ye*.8,50]];
  var C=M(F,CAM,v).map(function(p,i){return [p[0],p[1]+(i<8||i>18?pe:0)];}),cam=function(){su(C);};
  var qx=X+ys*.55,qy=382+q*.8+ps*.6,w=110*lw,d=25*m,Cq=M([[qx-w*1.02,360],[qx-w*.86,374+q*.42],[qx-w*.52,qy-3],[qx,qy+8],[qx+w*.52,qy-3],[qx+w*.86,374+q*.42],[qx+w*1.02,360]],A_([[250,347],[292,363+.25*d],[345,370+.75*d],[410,370+d],[468,360+d],[511,331+.8*d],[533,297]]),v);
  var QP=Cq.concat(M([[qx+w,300],[qx,270],[qx-w,300]],A_([[520,270],[420,270],[290,290]]),v)),queixo=function(){su(QP);};
  var lx=X+ys,ly=ps,cy=258-bo*5,cw=(129+5*lar)*(1-.02*m),e0=[X-cw+ys*.3,cy+ps*.4],e8=[X+cw+ys*.3,cy+ps*.4],lipF=[e0,[lx-108*lw,288+ly],[lx-78*lw,314+ly],[lx-38,322+ly],[lx,313+ly],[lx+38,322+ly],[lx+78*lw,314+ly],[lx+108*lw,288+ly],e8],SL=LIP.map(function(p,i){return [p[0],p[1]+ly*.8*min(1,i/3)-bo*3*(i===0)];}),lip=M(lipF,SL,v),eL=lip[0],eR=lip[8],nx=X+yn,ny=ps+pn*.3;
  var top=M([[X+118+yn*.4,238+ly],[X+92+yn*.6,221+ny],[X+50+yn,214+ny],[nx,213+ny],[X-50+yn,214+ny],[X-92+yn*.6,221+ny],[X-118+yn*.4,238+ly]],TOP.map(function(p){return [p[0],p[1]+ny];}),v),BP=lip.concat(top),bico=function(){su(BP);};
  vol(queixo,caixa(QP),{main:GJ,shade:'#5fc53a',light:null,ds:[-6,-12]});cam();tra(GD,17);bico();tra(GD,17);vol(cam,caixa(C),{ds:[-22,-10],wl:6,ol:false});
  [[LX>0?1:ez(v/.3),mx(X-147+yw*8,246),1],[LX>0?0:1-ez(v/.3),X+147+yw*8,-1]].forEach(function(k){if(k[0]>0){var hy=mx(200,212);el(k[1],hy,19,12,-.42*k[2]);fil(ra(GL,.9*k[0]));el(k[1]+24*k[2],hy+8,5,4);fil(ra(GL,.9*k[0]));}});
  var Ey=[[mx(X-63+ye*1.25,325),mx(115,129)+pe*1.2,mx(62*(1-.13*max(0,-yw)),57),mx(66,64)],[mx(X+63+ye*1.25,458),mx(115,115)+pe*1.2,mx(62*(1-.13*max(0,yw)),42),mx(66,57)]];
  Ey.forEach(function(E,k){if(k&&v>=.5)return;var x=E[0],y=E[1],z=E[2]*.84;c.beginPath();c.moveTo(x-z,y+67-6*v);c.bezierCurveTo(x-z*.48,y+83-6*v,x+z*.48,y+83-6*v,x+z,y+67-v*10);tra(GS,k?12*(1-2*v):mx(12,8));});
  var BX=M([e0].concat(lipF.slice(1,8),[e8,[qx+w*1.06,320],[qx+w,352]]),SL.slice(0,8).concat(A_([[556,284],[546,292],[538,296]])),v).concat(Cq.slice(1,6).reverse(),M([[qx-w,352],[qx-w*1.06,320]],A_([[272,326],[276,286]]),v));su(BX);fil(lg(0,280,0,Cq[3][1],[[0,GJ],[1,'#6bd043']]));ab(Cq);tra(GD,8.5);
  var A=cl(m*1.05);if(A>.03){var by=318+ly+4+70*A*.95-A*4,bw=mix(60,92,cl(.5+.5*lar))*mix(.74,1,min(1,A*1.6)),bm=(lx+qx)/2,bs=306+62*A,B=M([[lx-bw,308+ly],[lx-bw*.5,326+ly],[lx-bw*.3,322+ly],[lx,313+ly],[lx+bw*.3,322+ly],[lx+bw*.5,326+ly],[lx+bw,308+ly],[bm+bw*.92,by-14*A],[bm+bw*.52,by],[bm,by],[bm-bw*.52,by],[bm-bw*.92,by-14*A],[lx-bw,308+ly]],A_([[314,258],[338,278],[362,288],[410,288],[445,297],[480,304],[512,300],[510,300+38*A],[482,bs],[425,bs],[372,bs],[328,290+22*A],[314,258]]).map(function(p,i){return [p[0],p[1]+ly*.8*(i>0&&i<12)];}),v),boca=function(){c.beginPath();c.moveTo(B[0][0],B[0][1]);for(var i=1;i<11;i+=3)c.bezierCurveTo(B[i][0],B[i][1],B[i+1][0],B[i+1][1],B[i+2][0],B[i+2][1]);c.closePath();},bX=B[9][0];by=B[9][1];
    boca();fil('#a3293e');c.save();boca();c.clip();var ty=by+30-44*A;su([[bX-62,ty+30],[bX-48,ty-14],[bX-20,ty-26],[bX,ty-19],[bX+20,ty-26],[bX+48,ty-14],[bX+62,ty+30],[bX,ty+60]]);fil('#e85a6c');el(bX-22*LX,ty-9,16,7,-.2*LX);fil('rgba(245,140,152,.8)');c.beginPath();c.moveTo(bX,ty-12);c.lineTo(bX,ty+18);tra('#cf4459',4);
    dente(bX+mx(-36,-26),by+3,9,-20*min(1,A*1.4));dente(bX+mx(36,56),by+3-v*6,9,-20*min(1,A*1.4));c.restore();boca();tra(GD,9);dente(mx(lx-54,473),mx(317,304)+ly,mx(10,11),mx(20,23)*min(1,.35+A),.05*f);if(f>.25)dente(mx(lx+54,515),mx(317,300)+ly,10*min(1,f*1.6),20*min(1,.35+A)*min(1,f*1.6),-.05);}
  dente(mx(lx-97*lw,368),mx(297,291)+ly,9.5,mx(27,20),.1*f);dente(mx(lx+97*lw,582),mx(297,287)+ly,mx(9.5,12),mx(27,29),-.1*f);
  c.save();bico();c.clip();bico();fil(G);if(v>.02){ab(lip.concat(top.slice(0,2)));tra(ra(GS,ez((v-.02)/.4)),25);}ab(lip);tra(GS,25);c.restore();
  if(v>.3){c.save();bico();c.clip();ab(top.slice(0,5).reverse());var al=ez((v-.3)/.4)*(LX>0?.95:.45);tra(lg(505,0,560,0,[[0,ra(GL,0)],[1,ra(GL,al)]]),20);c.restore();}
  [-1,1].forEach(function(sx){var x=mx(X+sx*(153+bx)+yw*10,sx<0?250:545),y=mx(250,240)-bo*6,fa=(1-cl(yw*sx*1.5))*(sx>0?1-cl(v*4):1);if(fa<.02)return;var r=37+bo*5,g=c.createRadialGradient(x,y,3,x,y,r);g.addColorStop(0,'rgba(232,117,90,'+.95*fa+')');g.addColorStop(.45,'rgba(220,125,80,'+.68*fa+')');g.addColorStop(1,'rgba(232,117,90,0)');el(x,y,r+1,r+1);fil(g);});
  [[eL,1],[eR,-1]].forEach(function(k){var e=k[0],s=k[1];if(s>0||v<.45){var z=s>0?1:1-v/.45;ab([[e[0]-11*s*z,e[1]+13*z],[e[0]-7*s*z,e[1]+3],[e[0]+2*s,e[1]-3],[e[0]+16*s*z,e[1]-2]]);tra(GD,8);}});
  ab([[eL[0]-5,eL[1]+1]].concat(lip.slice(1,8),[[eR[0]+5*f,eR[1]+1]]));tra(GD,9.5);
  if(v>.25){c.save();cam();c.rect(-300,-300,1500,1500);c.clip('evenodd');bico();tra(GD,8.5);c.restore();}
  var P=M([[nx-84,262+ny],[nx-87,240+ny],[nx-74,226+ny],[nx-55,225+ny],[nx-36,229+ny],[nx,224.5+ny],[nx+36,229+ny],[nx+55,225+ny],[nx+74,226+ny],[nx+87,240+ny],[nx+84,262+ny]],PON.map(function(p){return [p[0],p[1]+ny];}),v);
  c.save();bico();c.clip();c.translate(3*LX,6);ab(P.slice(1,10));tra(GL,7);c.restore();ab(v<.5?P:P.slice(0,9));tra(GD,mx(8,7));
  var a=[mx(X-45+(ye+yn)/2,398),mx(207,196)],b=[mx(X+45+(ye+yn)/2,512),mx(207,170)];c.beginPath();c.moveTo(a[0],a[1]);c.bezierCurveTo(mix(a[0],b[0],.3),mix(a[1],b[1],.3)-9-8*v,mix(a[0],b[0],.7),mix(a[1],b[1],.7)-9-4*v,b[0],b[1]);tra(GS,4.5+1.5*v);
  [[-1,481,232,13,10,.5],[1,586,211,8,13,.25]].forEach(function(k){var sx=k[0],fx=1-.13*max(0,yw*sx),x=mx(nx+sx*57,k[1]),y=mx(253,k[2])+ny,rx=mx(10*fx,k[3]),ry=mx(14,k[4]),ro=mx(-sx*.42,k[5]);el(x,y,rx,ry,ro);fil(GD);el(x-sx*f,y+2.5,rx*.55,ry*.6,ro);fil('#123f10');});
  var pz=Array.isArray(o.pisca)?o.pisca:[o.pisca||0,o.pisca||0];[1,0].forEach(function(k){olho(Ey[k][0],Ey[k][1],Ey[k][2],Ey[k][3],o.look||[0,0],pz[k],o.arreg||0,o.feliz||0);});}
/* ---- corpo, pernas ---- */
var CO=A_([[380,408],[280,420],[243,490],[221,580],[216,655],[262,700],[380,702],[470,686],[514,640],[527,555],[522,480],[498,422]]);
function eixo(v,h,p3){var fx=p3[0],fy=p3[1],ro=p3[2],ax=fx-10*v+sin(ro)*26*v,ay=fy-mix(54,64,v)+(1-cos(ro))*10,kx=(h[0]+ax)/2+v*(10+abs(ro)*22),ky=(h[1]+ay)/2,o=[];for(var i=0;i<23;i++){var u=i/22;o.push([(1-u)*(1-u)*h[0]+2*u*(1-u)*kx+u*u*ax,(1-u)*(1-u)*h[1]+2*u*(1-u)*ky+u*u*ay,mix(mix(59,66,v),mix(59,46,v),u)]);}return o;}
function dobra(v,h,p3){var k=cl((v-.12)/.5);if(k<=0)return;var P=eixo(v,h,p3),u0=mix(.95,.22,ez(k)),n=P.length-1;c.fillStyle=GD;c.beginPath();for(var i=0;i<=90;i++){var u=mix(u0,1,i/90)*n,a=min(Math.floor(u),n-1),f=u-a,x=mix(P[a][0],P[a+1][0],f),y=mix(P[a][1],P[a+1][1],f),w=mix(P[a][2],P[a+1][2],f),dx=P[a+1][0]-P[a][0],dy=P[a+1][1]-P[a][1],d=hypot(dx,dy)||1,X=x+dy/d*(w+3.5),Y=y-dx/d*(w+3.5),r=4.3*min(1,.12+i/33);c.moveTo(X+r,Y);c.arc(X,Y,r,0,TAU);}c.fill();}
function perna(v,h,p3,fase,masc){var P=eixo(v,h,p3),fx=p3[0],fy=p3[1],ro=p3[2],rx=mix(80,68,v),ry=mix(42,36,v),pt=function(){c.translate(fx+16*v,fy-40+5*v);c.rotate(ro);},SP=[[-rx,4],[-rx*.72,-ry*.72],[0,-ry],[rx*.72,-ry*.72],[rx,6],[rx*.76,ry*.8],[0,ry],[-rx*.76,ry*.8]],sola=function(){su(SP);};
  if(fase==='o'){bolas(P,GD,7.5,0,.82);c.save();pt();sola();tra(GD,17);c.restore();return;}
  var cor=function(h){return masc?lg(0,masc[0],0,masc[1],[[0,ra(h,0)],[1,ra(h,1)]]):h;},n=P.length-1;bolas(P,cor(GS));c.fillStyle=cor(G);c.beginPath();P.forEach(function(p,i){var u=i/n,k=ez(u*1.6)*(1-ez((u-.55)/.35)),r=p[2]-6*k+1.5*(1-min(1,k*3)),x=p[0]-7*LX*k,y=p[1]-2*k;c.moveTo(x+r,y);c.arc(x,y,r,0,TAU);});c.fill();dobra(v,h,p3);
  c.save();pt();sola();tra(GD,17);vol(sola,[-rx,-ry,rx,ry],{ds:[-6,-10],ol:false});c.restore();
  c.save();pt();su([[-rx+9,2],[-rx*.68,-ry*.5],[0,-ry*.6],[rx*.68,-ry*.5],[rx-9,2],[rx*.6,ry*.3],[0,ry*.45],[-rx*.6,ry*.3]]);c.rect(-300,-600,600,600);c.rotate(-ro);c.translate(-fx-16*v,-(fy-40+5*v));c.clip();bolas(P,G,1.4,.72);c.restore();
  c.save();pt();[-1,0,1].forEach(function(i){var tx=mix(i*37,[-12,20,50][i+1],v),ty=mix(18,[12,11,7][i+1],v);el(tx,ty,15,mix(12,13,v));fil('#c9b45f');el(tx-1.5,ty-2,13.5,mix(10,11,v));fil('#f4ed9e');});c.restore();}
function passo(ph,A,alt){var p=((ph%1)+1)%1,ap=.56,u;if(p<ap){u=p/ap;return [A*(1-2*u),0,-.3*(1-ez(u/.18))+.34*ez((u-.72)/.28)];}u=(p-ap)/(1-ap);return [-A+2*A*ez(u),alt*Math.pow(sin(PI*u),.9),mix(.34+.35*sin(PI*min(1,u*1.6)),-.3,ez(u))];}
function cachecol(v,ang,y,yw,vento){var R='#ff4058',S='#d72c47',L='#ff8896',O='#a81a35',x=yw*8,P=M([[250+x,350],[241+x,395],[252,438],[306,456],[380,463],[454,456],[508,438],[519+x,395],[510+x,350],[380,340]],A_([[248,345],[240,378],[248,402],[300,430],[380,442],[455,438],[500,418],[506,392],[498,350],[380,335]]),v).map(function(p){return [p[0],p[1]+y];});
  vol(function(){su(P);},caixa(P),{main:R,shade:S,light:L,o:O,w:6,ds:[-4,-16]});[[[290,398],[310,414],[345,424],[372,425]],[[420,414],[448,412],[472,402],[488,388]]].forEach(function(a){var yy=y-14*v;c.beginPath();c.moveTo(a[0][0],a[0][1]+yy);c.bezierCurveTo(a[1][0],a[1][1]+yy,a[2][0],a[2][1]+yy,a[3][0],a[3][1]+yy);tra(S,4.5);});
  c.save();c.translate(mix(380+24*LX,466,v),mix(440,422,v)+y);c.rotate(ang);var n=8,E=[],D=[],i,f;for(i=0;i<=n;i++){f=i/n;var dx=LX*48*f*(1-v)+f*14*v+vento*26*f*f*sin(f*2.4),dy=128*f;E.push([-27+dx,-6+dy]);D.push([27+dx,-12+dy]);}
  var Q=E.concat(D.slice().reverse()),fita=function(){c.beginPath();Q.forEach(function(p,i){i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);});c.closePath();};vol(fita,caixa(Q),{main:R,shade:S,light:L,o:O,w:6,ds:[-7,-3]});c.save();fita();c.clip();c.lineCap='butt';
  [.36,.68].forEach(function(f){var k=f*n,i=Math.floor(k),g=k-i;c.beginPath();c.moveTo(mix(E[i][0],E[i+1][0],g)-6,mix(E[i][1],E[i+1][1],g));c.lineTo(mix(D[i][0],D[i+1][0],g)+6,mix(D[i][1],D[i+1][1],g));tra('#ffcb1f',13);});c.lineCap='round';c.restore();c.restore();}
/* ---- boneco inteiro ---- */
function esp(b){var d={};for(var k in b)d[k]=b[k];d.cot=[760-b.cot[0],b.cot[1]];d.pun=[760-b.pun[0],b.pun[1]];if(b.a!=null)d.a=PI-b.a;d.lado=-(b.lado==null?1:b.lado);return d;}
function polegar(a,tela,v,antes){var dx=((1-min(1,abs(v)))*-tela+v)*.75,q=-sin(a)*dx-cos(a);return antes&&abs(q)<.22?antes:q>0?1:-1;}
function desenha(ctx,x,y,s,t,v,be,bd,o){c=ctx;c.lineJoin=c.lineCap='round';o=o||{};var e=v<0;v=min(1,abs(v));LX=e?-1:1;var k=LX,mx=function(a,b){return mix(a,b,v);},an=o.anda||0,ph=o.ph||0,pu=o.pulo||0,sq=o.sq||0,ba=o.bate||[0,0],pis=o.pisca;
  if(o.sombra!==false){c.save();c.translate(x,y);c.scale(s,s);var q=1-.25*min(1,pu/60);el(0,2,205*q,23*q);fil(o.corSombra||'rgba(20,70,20,.22)');c.restore();}
  c.save();c.translate(x,y-pu*s);c.scale(k*s*(1+.35*sq),s*(1-sq));c.translate(-380,-794);
  if(e){var z=esp(bd);bd=esp(be);be=z;ba=[ba[1],ba[0]];if(Array.isArray(pis))pis=[pis[1],pis[0]];}
  var look=[(o.look?o.look[0]:0)*k,o.look?o.look[1]:0],yaw=(o.yaw||0)*k,tilt=(o.tilt||0)*k,incl=(o.incl||0)*k,cach=(o.cach||0)*k,ven=(o.vento||0)*k,quad=(o.quad||0)*k,r=(o.resp||0)*3,bob=an*7*cos(ph*2*TAU+.6),pes=[],i;
  [[285,322],[475,408]].forEach(function(p,i){var a=an>0?passo(ph+i*.5,70*an,27*an):[0,0,0];pes.push([mx(p[0],p[1])+a[0]*v,794-a[1]-ba[i]*12,a[2]*an*v]);});
  var hips=[[mx(285,310)+quad*.6,mx(668,650)+bob],[mx(475,412)+quad*.6,mx(668,640)+bob]],tl=e?mix(-1,1,ez(v/.45)):1;
  c.save();c.translate(380+quad*.6,bob);c.scale(abs(tl)>.02?tl:.02,1);c.translate(-380,0);rabo(t,o.rab||0,-14*v);c.restore();
  var far=v>.5,tor=function(f){c.save();c.translate(380,740+bob);c.rotate(incl);c.translate(-380+quad,-740);f();c.restore();},om=[[mx(279,288),mx(436,446)-r],[mx(483,488),mx(446,440)-r]];
  if(far){perna(v,hips[1],pes[1],'o');perna(v,hips[1],pes[1],'f');tor(function(){braco(om[1],bd);});}
  var L=far?[0]:[0,1];L.forEach(function(i){perna(v,hips[i],pes[i],'o');});
  var b=(o.resp||0)*4,C=M([[380,418],[262,432],[222,500],[196-b,592],[212-b,672],[268,728],[380,740],[492,728],[548+b,672],[564+b,592],[538,500],[498,432]],CO,v),cam=function(){su(C);};
  tor(function(){cam();tra(GD,16);vol(cam,caixa(C),{ds:[-24,-10],ol:false});});
  L.forEach(function(i){perna(v,hips[i],pes[i],'f',[mx(690,560)+bob,mx(728,575)+bob]);c.save();c.beginPath();c.save();c.translate(380,740+bob);c.rotate(incl);c.translate(-380+quad,-740);curva(C,true,false);c.restore();c.rect(-3000,-3000,8000,8000);c.clip('evenodd');c.beginPath();c.rect(-900,mx(676,640)+bob,3000,900);c.clip();perna(v,hips[i],pes[i],'f');c.restore();});
  tor(function(){c.save();cam();c.clip();var X=mx(380,438),Y=mx(590,570),rx=mx(113,92)+b*.6,ry=mx(129,130);el(X,Y,rx,ry);tra('#c2aa55',13);vol(function(){el(X,Y,rx,ry);},[X-rx,Y-ry,X+rx,Y+ry],{main:'#f5eaa7',shade:'#e6d27f',light:'#fdf9dc',w:.01,ds:[-9,-9],ol:false});el(X,Y,rx,ry);c.clip();
    [494,529,572,613,662].forEach(function(yy){yy-=18*v;c.beginPath();c.moveTo(X-130,yy-8-2*v);c.bezierCurveTo(X-60,yy+5+b*.4+4*v,X+60,yy+5+b*.4+6*v,X+130,yy-8+4*v);tra('#ccb768',5.5);});c.restore();});
  c.save();c.translate(380,740+bob);c.rotate(incl);c.translate(-380+quad,-740);[be,bd].forEach(function(z,i){if(!(far&&i))braco(om[i],z);});cachecol(v,cach,-r,yaw*(1-v),ven);
  c.save();c.translate(380,400);c.rotate(tilt);c.translate(-380,-400-r);cabeca(v,{m:cl(o.m||0),larg:o.larg,look:look,pisca:pis,yaw:yaw,pitch:o.pitch,arreg:o.arreg,feliz:o.feliz,boch:o.boch});c.restore();
  [be,bd].forEach(function(z,i){if(z.cima>.12){c.save();c.beginPath();c.rect(-900,-900,2600,1254);c.clip();braco(om[i],z);c.restore();}});c.restore();c.restore();LX=1;}
W.JujuDesenho={desenha:desenha,esp:esp,polegar:polegar,mix:mix,cl:cl,ez:ez};
})(window);
