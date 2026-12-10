self.addEventListener('install',function(e){self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});
self.addEventListener('fetch',function(e){if(new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).catch(function(){return new Response('',{status:200})}));});
