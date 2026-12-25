/* Newsletter do Juju Jacaré — popup de inscrição para pais/responsáveis */
(function(){
  var FORM_URL = 'https://018319d9.sibforms.com/serve/MUIFAK0LA-WjlfwhORilxyZlH3iwGC5tpErqEBFedoDQYuKERMehFhCanNO6pXn8CdzfY2Q1I7GdtHU0jvLcb5ugRzJWCLyjxzrN8zlAoOTVONfQ4uFTLsqvmmlHOj4EEJsifa5ZKFntS99TfFk7UI42WLBY9CeADsUuDJ4HNcbM8kU8e1hyJBYj55Q8Llvsf00dzrZnqrce2e9j4A=='; // URL do formulário Brevo (sibforms.com/serve/...) — preenchida na configuração
  var KEY='jj_news', DAY=864e5;
  function get(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return {}}}
  function set(v){try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}}
  var st=get();
  var css='#jjn{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(22,64,107,.5);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;transition:opacity .3s}'+
  '#jjn.on{opacity:1}#jjn .bx{position:relative;width:100%;max-width:420px;background:#fffbea;border:4px solid #1c84bb;border-radius:30px;box-shadow:0 8px 0 #1c84bb;padding:112px 24px 22px;text-align:center;font-family:inherit;transform:translateY(30px) scale(.94);transition:transform .45s cubic-bezier(.2,.9,.3,1.3)}'+
  '#jjn.on .bx{transform:none}#jjn img.jj{position:absolute;left:50%;top:-86px;width:170px;height:auto;transform:translateX(-50%);animation:jjb 1.6s ease-in-out infinite alternate}'+
  '@keyframes jjb{to{transform:translateX(-50%) translateY(-8px) rotate(-3deg)}}'+
  '#jjn h2{margin:0 0 6px;font-size:26px;line-height:1.15;color:#16406b}#jjn p{margin:0 0 14px;font-size:16px;color:#24405a}'+
  '#jjn input[type=email],#jjn input[type=text]{width:100%;box-sizing:border-box;margin:0 0 10px;padding:13px 16px;border:3px solid #9fc4dd;border-radius:16px;font:inherit;font-size:17px;background:#fff}'+
  '#jjn label{display:flex;gap:8px;align-items:flex-start;text-align:left;font-size:13px;color:#24405a;margin:4px 0 14px}#jjn label input{margin-top:3px;width:18px;height:18px;flex:none}'+
  '#jjn button.go{width:100%;padding:14px;border:4px solid #2f9a37;border-radius:999px;background:#5fd45a;color:#10391a;font:inherit;font-weight:800;font-size:19px;box-shadow:0 5px 0 #2f9a37;cursor:pointer}'+
  '#jjn button.go:active{transform:translateY(3px);box-shadow:0 2px 0 #2f9a37}#jjn .x{position:absolute;top:10px;right:12px;width:38px;height:38px;border:3px solid #c9d6e2;border-radius:50%;background:#fff;font-size:20px;font-weight:800;cursor:pointer;line-height:1}'+
  '#jjn .no{display:inline-block;margin-top:10px;font-size:14px;color:#4b647c;background:none;border:0;text-decoration:underline;cursor:pointer;font:inherit}#jjn .ok{font-size:18px;color:#1d6b33;font-weight:800}#jjn .err{color:#c0392b;font-size:14px;min-height:18px;margin:-4px 0 8px}';
  function open(force){
    if(document.getElementById('jjn'))return;
    if(document.body.classList.contains('jogando')||(window.jjOcupado&&window.jjOcupado())){setTimeout(open,6000);return}
    var s=document.createElement('style');s.textContent=css;document.head.appendChild(s);
    var d=document.createElement('div');d.id='jjn';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Receba as novidades do Juju Jacaré');
    d.innerHTML='<div class="bx"><img class="jj" src="/img/juju-news.webp?v=2" alt=""><button class="x" aria-label="Fechar">×</button>'+
      '<h2>Clipe novo do Juju no seu e-mail! 💌</h2><p>Papais e mamães: avisamos sempre que sair música nova do Juju Jacaré. Sem spam, só alegria. 🐊</p>'+
      '<form novalidate><input type="text" name="NOME" placeholder="Seu nome" autocomplete="given-name">'+
      '<input type="email" name="EMAIL" placeholder="Seu melhor e-mail" autocomplete="email" required>'+
      '<label><input type="checkbox" id="jjok" required> Sou maior de 18 anos (pai, mãe ou responsável) e aceito receber e-mails do Juju Jacaré. Posso sair quando quiser. <a href="/privacidade.html" target="_blank">Privacidade</a></label>'+
      '<div class="err" aria-live="polite"></div><button class="go" type="submit">Quero receber! 🎉</button></form>'+
      '<button class="no" type="button">Agora não</button></div>';
    document.body.appendChild(d);requestAnimationFrame(function(){d.classList.add('on')});
    function close(snooze){d.classList.remove('on');setTimeout(function(){d.remove()},300);if(snooze){st.snooze=Date.now()+snooze*DAY;set(st)}}
    d.querySelector('.x').onclick=function(){close(7)};d.querySelector('.no').onclick=function(){close(14)};
    d.addEventListener('click',function(e){if(e.target===d)close(7)});
    var f=d.querySelector('form'),er=d.querySelector('.err');
    f.onsubmit=function(e){e.preventDefault();var em=f.EMAIL.value.trim();
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){er.textContent='Confere o e-mail? 🙂';return}
      if(!f.querySelector("#jjok").checked){er.textContent='Marque a caixinha para confirmar que você é o responsável.';return}
      er.textContent='';var b=f.querySelector('.go');b.disabled=true;b.textContent='Enviando...';
      var fd=new FormData(f);fd.append('email_address_check','');fd.append('locale','pt');
      var done=function(){st.done=1;set(st);f.parentNode.querySelector('p').remove();f.outerHTML='<p class="ok">Prontinho! 🎉 Enviamos um e-mail de confirmação. Clique no link dele para começar a receber as novidades do Juju.</p>';d.querySelector('.no').textContent='Fechar';d.querySelector('.no').onclick=function(){close(0)}};
      if(!FORM_URL){done();return}
      fetch(FORM_URL,{method:'POST',body:fd,mode:'no-cors'}).then(done,function(){b.disabled=false;b.textContent='Quero receber! 🎉';er.textContent='Ops, tente de novo em instantes.'});
    };
    setTimeout(function(){try{f.EMAIL.focus({preventScroll:true})}catch(e){}},400);
  }
  window.jjNews=function(){open(true)};
  if(!st.done&&!(st.snooze>Date.now())){
    var t=setTimeout(function(){open()},7000);
    addEventListener('scroll',function sc(){if(scrollY>600){clearTimeout(t);open();removeEventListener('scroll',sc)}},{passive:true});
  }
})();
