/* رايق — عامل الخدمة بتاع لينك الأيقونة المثبتة (نطاق /rayeq/).
   بيخزّن التطبيق اللي في beta/ ويقدّمه من الكاش على طول، والتحديث في الخلفية. */
var C='rayeq-root-v6';
var D='/rayeq/beta/';
var F=['/rayeq/','/rayeq/index.html','/rayeq/manifest.webmanifest','/rayeq/icon-192.png','/rayeq/icon-512.png','/rayeq/icon-maskable-512.png','/rayeq/icon-180.png',D+'index.html',D+'sync.js',D+'app-a.js',D+'app-b.js',D+'app-load.js'];
var NET='ok'; /* ok | off | slow — للاختبار بس */
self.addEventListener('message',function(e){var d=e.data||{};if(d&&d.rayeqNet)NET=d.rayeqNet});
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function grab(c,u){return fetch(new Request(u,{cache:'reload'})).then(function(r){if(r&&r.ok)return c.put(u,r.clone())}).catch(function(){})}
function off(){return new Response('<!doctype html><html lang="ar" dir="rtl"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;background:#F3F0FA;color:#2B2A3A;font:17px system-ui,Tahoma;display:flex;align-items:center;justify-content:center;height:100vh;text-align:center;padding:24px;line-height:2">📴 مفيش نت ومفيش نسخة محفوظة.<br>افتح رايق لما النت يرجع.</body></html>',{headers:{'Content-Type':'text/html; charset=utf-8'}})}
self.addEventListener('install',function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(function(c){return Promise.all(F.map(function(u){return grab(c,u)}))}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==C&&k.indexOf('rayeq-root-')===0}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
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
  var p=u.pathname;
  if(e.request.mode==='navigate'){
    var key=null;
    if(p==='/rayeq'||p==='/rayeq/'||p==='/rayeq/index.html')key='/rayeq/index.html';
    else if(p.indexOf(D)===0)key=D+'index.html';
    if(!key)return;
    e.respondWith(caches.open(C).then(function(c){
      /* الشبكة الأول للتنقل: أي تحديث يوصل من أول فتحة. الكاش بس لو النت قطع. */
      var net=fetch(e.request).then(function(r){if(r&&r.ok){var cp=r.clone();c.put(key,cp).catch(function(){})}return r});
      return Promise.race([net,new Promise(function(res){setTimeout(function(){res(null)},3000)})]).then(function(r){
        if(r)return r;
        return c.match(key,{ignoreSearch:true}).then(function(h2){return h2||off()});
      }).catch(function(){return c.match(key,{ignoreSearch:true}).then(function(h2){return h2||off()})});
    }));
    return;
  }
  e.respondWith(caches.open(C).then(function(c){
    /* الشبكة الأول لأي ملف: التحديث يوصل من أول فتحة، والكاش بديل لو النت قطع. */
    var net=fetch(e.request).then(function(r){if(r&&r.ok)c.put(e.request,r.clone());return r}).catch(function(){return null});
    return Promise.race([net,new Promise(function(res){setTimeout(function(){res(null)},2500)})]).then(function(r){
      if(r)return r;
      return c.match(e.request,{ignoreSearch:true}).then(function(hit){return hit||net});
    }).catch(function(){return c.match(e.request,{ignoreSearch:true})});
  }));
});
