/* بيحمّل كود رايق من جزئين وبيشغّله كملف واحد، عشان الترتيب يفضل زي الأصل بالظبط.
   الشبكة الأول ورقم نسخة في اللينك: أي نشر جديد بيوصل على طول، والكاش بديل لو النت قطع. */
(function(){
  var VER='25';
  var TIMEOUT=6000;
  function withTimeout(p,ms,label){
    return new Promise(function(res,rej){
      var t=setTimeout(function(){rej(new Error('timeout:'+label))},ms);
      p.then(function(v){clearTimeout(t);res(v)},function(e){clearTimeout(t);rej(e)});
    });
  }
  function fromCache(u){
    if(!window.caches||!caches.match)return Promise.resolve(null);
    return caches.match(u,{ignoreSearch:true}).then(function(r){return r?r.text():null}).catch(function(){return null});
  }
  function get(u){
    var vu=u+'?v='+VER;
    return withTimeout(fetch(vu,{cache:'no-store'}).then(function(r){
      if(!r||!r.ok)throw new Error('http:'+vu);
      return r.text();
    }),TIMEOUT,u).catch(function(){return fromCache(u)});
  }
  function showErr(){
    var m=document.getElementById('bootmsg');
    if(!m){m=document.createElement('div');m.id='bootmsg';var c=document.getElementById('main');if(c)c.appendChild(m)}
    m.innerHTML='<div style="padding:26px 14px;text-align:center;line-height:2">⚠️ مش قادر أفتح التطبيق دلوقتي.<br>بياناتك محفوظة على الجهاز.<br><button id="bootretry" style="margin-top:12px;border:0;border-radius:16px;padding:14px 22px;font:inherit;font-weight:700;background:#DDF0D2;color:#1F5E3C">جرّب تاني</button></div>';
    var b=document.getElementById('bootretry');
    if(b)b.onclick=function(){location.reload()};
  }
  function run(){
    Promise.all([get('app-a.js'),get('app-b.js')]).then(function(t){
      if(!t[0]||!t[1])throw new Error('empty-module');
      var m=document.getElementById('bootmsg');if(m&&m.parentNode)m.parentNode.removeChild(m);
      (0,eval)(t[0]+t[1]);
      return get('w-extra.js').then(function(x){if(x)(0,eval)(x)}).catch(function(){});
    }).catch(function(e){
      try{console.error('rayeq load failed',e)}catch(x){}
      showErr();
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();
