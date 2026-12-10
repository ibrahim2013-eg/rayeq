var C='rayeq-app-v11';
var F=['./','index.html','sync.js','app-a.js','app-b.js','app-load.js','m-contacts.html','m-pharm.p1','m-pharm.p2','m-pharm.p3','manifest.webmanifest','../icon-192.png','../icon-512.png','../icon-maskable-512.png','../icon-180.png'];
function grab(c,u){
  return fetch(new Request(u,{cache:'reload'})).then(function(r){
    if(r&&r.ok)return c.put(u,r.clone());
  }).catch(function(){});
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
  if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
  if(e.request.mode==='navigate'){
    e.respondWith(fetch(e.request).then(function(res){
      if(res&&res.ok){
        var cp=res.clone();
        caches.open(C).then(function(c){c.put('index.html',cp)}).catch(function(){});
      }
      return res;
    }).catch(function(){
      return caches.open(C).then(function(c){return c.match('index.html',{ignoreSearch:true})});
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
