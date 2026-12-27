/* Canal do Juju no WhatsApp: convite para pais e responsáveis.
   LINK = endereço do canal (https://whatsapp.com/channel/...). Vazio = nada aparece. */
(function(){
  var LINK='https://whatsapp.com/channel/0029VbEORWxGJP8R2SVezw04';
  if(!/^https:\/\/(www\.)?whatsapp\.com\/channel\/[\w-]+/.test(LINK))return;
  var KEY='jj_wpp',DAY=864e5,d=document;
  function get(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){return {}}}
  function set(v){try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}}
  var st=get();
  var BAL='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4 20l1.3-4A8.3 8.3 0 1 1 8.300 18.800z"/><path d="M8.500 10.500h7M8.500 13.500h4.500"/></svg>';
  var A=' href="'+LINK+'" target="_blank" rel="noopener"';
  function foi(){st.done=1;set(st)}

  /* botão fixo na página: "Siga o Juju" na inicial, rodapé nas outras */
  function fixos(){
    var g=d.querySelector('#siga .soc');
    if(g){var a=d.createElement('a');a.className='soc';a.style.cssText='--b:#1f9d55';a.href=LINK;a.target='_blank';a.rel='noopener';
      a.innerHTML='<i style="background:#25b45f">'+BAL+'</i><span>WhatsApp<small>Canal de novidades</small></span>';a.onclick=foi;g.parentNode.insertBefore(a,g)}
    else{var p=d.querySelector('footer.pe p');if(p){p.insertAdjacentHTML('beforeend',' · <a'+A+'>Canal no WhatsApp</a>');p.lastElementChild.onclick=foi}}
  }

  var css='#jjw{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(22,64,107,.5);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;transition:opacity .3s}'+
  '#jjw.on{opacity:1}#jjw .bx{position:relative;width:100%;max-width:420px;box-sizing:border-box;margin-top:80px;background:#fffbea;border:4px solid #1c84bb;border-radius:30px;box-shadow:0 8px 0 #1c84bb;padding:108px 22px 18px;text-align:center;font-family:inherit;transform:translateY(30px) scale(.94);transition:transform .45s cubic-bezier(.2,.9,.3,1.3)}'+
  '#jjw.on .bx{transform:none}#jjw img{position:absolute;left:50%;top:-86px;width:170px;height:auto;transform:translateX(-50%);animation:jjwb 1.6s ease-in-out infinite alternate}'+
  '@keyframes jjwb{to{transform:translateX(-50%) translateY(-8px) rotate(-3deg)}}@media(prefers-reduced-motion:reduce){#jjw img{animation:none}}'+
  '#jjw h2{margin:0 0 6px;font-size:26px;line-height:1.15;color:#16406b}#jjw p{margin:0 0 12px;font-size:16px;line-height:1.35;color:#24405a}'+
  '#jjw ul{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:6px;text-align:left}#jjw li{background:#e8f6ff;border-radius:14px;padding:9px 14px;font-size:16px;color:#16406b;font-weight:700}'+
  '#jjw .go{display:flex;align-items:center;justify-content:center;gap:10px;box-sizing:border-box;width:100%;padding:14px;border:4px solid #2f9a37;border-radius:999px;background:#5fd45a;color:#10391a;font-weight:800;font-size:19px;text-decoration:none;box-shadow:0 5px 0 #2f9a37}#jjw .go svg{width:26px;height:26px;flex:none}#jjw .go path{stroke:#10391a}'+
  '#jjw .go:active{transform:translateY(3px);box-shadow:0 2px 0 #2f9a37}#jjw .x{position:absolute;top:10px;right:12px;width:44px;height:44px;border:3px solid #c9d6e2;border-radius:50%;background:#fff;color:#24405a;font-size:20px;font-weight:800;cursor:pointer;line-height:1;z-index:1}'+
  '#jjw small{display:block;margin-top:14px;font-size:14px;color:#4b647c}#jjw .no{margin-top:4px;padding:8px 14px;font:inherit;font-size:15px;color:#4b647c;background:none;border:0;text-decoration:underline;cursor:pointer}';

  function open(){
    if(d.getElementById('jjw'))return;
    if(d.body.classList.contains('jogando')||(window.jjOcupado&&window.jjOcupado())){setTimeout(open,6000);return}
    var s=d.createElement('style');s.textContent=css;d.head.appendChild(s);
    var antes=d.activeElement,w=d.createElement('div');w.id='jjw';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-labelledby','jjwt');
    w.innerHTML='<div class="bx"><img src="/img/juju-news.webp?v=2" alt=""><button class="x" type="button" aria-label="Fechar">×</button>'+
      '<h2 id="jjwt">O Juju está no WhatsApp!</h2><p>Papais e mamães: entrem no canal e recebam as novidades.</p>'+
      '<ul><li>🎬 Vídeo novo</li><li>🎮 Jogo novo</li><li>🎨 Desenho para colorir</li></ul>'+
      '<a class="go"'+A+'>'+BAL+'Entrar no canal</a><small>É grátis e seu número não aparece para os outros seguidores.</small><button class="no" type="button">Agora não</button></div>';
    d.body.appendChild(w);requestAnimationFrame(function(){w.classList.add('on')});window.jjConta&&jjConta('viu');
    function close(dias){w.classList.remove('on');d.removeEventListener('keydown',esc);setTimeout(function(){w.remove();s.remove()},300);if(dias){st.snooze=Date.now()+dias*DAY;set(st)}try{antes&&antes.focus({preventScroll:true})}catch(e){}}
    function esc(e){if(e.key==='Escape')close(7)}
    d.addEventListener('keydown',esc);
    w.querySelector('.go').onclick=function(){foi();setTimeout(close,400)};
    w.querySelector('.x').onclick=function(){close(7)};w.querySelector('.no').onclick=function(){close(14)};
    w.onclick=function(e){if(e.target===w)close(7)};
    try{w.querySelector('.x').focus({preventScroll:true})}catch(e){}
  }
  fixos();
  var cw=d.getElementById('cw');if(cw)cw.addEventListener('click',foi);
  if(!st.done&&!(st.snooze>Date.now()))setTimeout(open,7000);
})();
