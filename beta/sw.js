/* رايق — أوفلاين أول. أول رسم بييجي من الكاش على طول، والسيرفر بيتحدث في الخلفية. */
var C='rayeq-app-v20';
var F=['./','index.html','sync.js','app-a.js','app-b.js','app-load.js','w-extra.js','m-contacts.html','m-pharm.p1','m-pharm.p2','m-pharm.p3','manifest.webmanifest','../icon-192.png','../icon-512.png','../icon-maskable-512.png','../icon-180.png'];
/* NET: 'ok' عادي · 'off' السيرفر مش متاح · 'slow' السيرفر بطيء — للاختبار بس */
var NET='ok';
self.addEventListener('message',function(e){var d=e.data||{};if(d&&d.rayeqNet){NET=d.rayeqNet}});
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function grab(c,u){
  return fetch(new Request(u,{cache:'reload'})).then(function(r){
    if(r&&r.ok)return c.put(u,r.clone());
  }).catch(function(){});
}
function offlinePage(){
  return new Response('<!doctype html><html lang="ar" dir="rtl"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;background:#F3F0FA;color:#2B2A3A;font:17px system-ui,Tahoma;display:flex;align-items:center;justify-content:center;height:100vh;text-align:center;padding:24px;line-height:2">📴 مفيش نت ومفيش نسخة محفوظة.<br>افتح رايق لما النت يرجع.</body></html>',{headers:{'Content-Type':'text/html; charset=utf-8'}});
}
self.addEventListener('install',function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(function(c){
    return Promise.all(F.map(function(u){return grab(c,u)}));
  }));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==C&&k.indexOf('rayeq-app-')===0}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}).then(function(){
    return self.clients.matchAll({type:'window'}).then(function(cs){
      return Promise.all(cs.map(function(cl){try{return cl.navigate(cl.url)}catch(e){return null}}));
    });
  }));
});
self.addEventListener('fetch',function(e){
  var u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  if(u.hostname==='script.google.com'||u.hostname==='script.googleusercontent.com'){
    if(NET==='off'){e.respondWith(Promise.reject(new Error('server-unreachable')));return}
    if(NET==='slow'){e.respondWith(sleep(20000).then(function(){return fetch(e.request)}));return}
    return;
  }
  if(u.origin!==self.location.origin)return;
  if(e.request.mode==='navigate'){
    /* الشبكة الأول (بمهلة قصيرة) عشان أي نشر جديد يبان من أول فتحة،
       والكاش بديل لما النت يقطع أو يتأخر. */
    e.respondWith(caches.open(C).then(function(c){
      var netP=fetch(e.request).then(function(res){
        if(res&&res.ok){try{c.put('index.html',res.clone())}catch(_){}}
        return res;
      });
      var cacheP=c.match('index.html',{ignoreSearch:true});
      var slow=new Promise(function(r){setTimeout(function(){r('slow')},2500)});
      return Promise.race([netP,slow]).then(function(w){
        if(w&&w!=='slow')return w;
        return cacheP.then(function(hit){return hit||netP}).catch(function(){return netP});
      }).catch(function(){
        return cacheP.then(function(hit){return hit||offlinePage()});
      });
    }));
    return;
  }
  e.respondWith(caches.open(C).then(function(c){
    return c.match(e.request,{ignoreSearch:true}).then(function(hit){
      var net=fetch(e.request).then(function(res){
        if(res&&res.ok)c.put(e.request,res.clone());
        return res;
      }).catch(function(){return null});
      return hit||net;
    });
  }));
});
