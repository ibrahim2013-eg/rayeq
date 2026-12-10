/* بيحمّل كود رايق من جزئين وبيشغّله كملف واحد، عشان الترتيب يفضل زي الأصل بالظبط */
(function(){
  function get(u){return fetch(u,{cache:'force-cache'}).then(function(r){if(!r.ok)throw new Error(u);return r.text()})}
  Promise.all([get('app-a.js'),get('app-b.js')]).then(function(t){
    (0,eval)(t[0]+t[1]);
  }).catch(function(e){try{console.error('rayeq load failed',e)}catch(x){}});
})();
