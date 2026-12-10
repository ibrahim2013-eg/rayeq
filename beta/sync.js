/* رايق - جسر التشغيل من غير نت: بيخلي الأبلكيشن يكلّم نفس سيرفر جوجل القديم، وبيوضح حالة المزامنة */
(function(){
  var EXEC='https://script.google.com/macros/s/AKfycbxPD4X07gvaFG4ZS3tauKPZAjpXO6INi82TourQy5X6kEqsOvp9jU6A6rScLT_Ft81QIw/exec';
  var KEY='096d51a6ddf070c97a234917';
  var MAXURL=3600, TIMEOUT=12000;
  var MODS={Contacts:['m-contacts.html'],Pharm:['m-pharm.p1','m-pharm.p2','m-pharm.p3']};
  window.__EXEC=EXEC;

  var seq=0, inflight=0, lastOk=0, lastErr=0;
  function ar(n){try{return Number(n).toLocaleString('ar-EG')}catch(e){return String(n)}}
  function cbName(){seq++;return 'rsq'+seq+'_'+(Date.now()%1000000)}
  function enc(o){return encodeURIComponent(JSON.stringify(o))}

  function jsonp(url,ok,fail){
    var nm=cbName(), el=document.createElement('script'), done=false, t;
    function clean(){if(done)return;done=true;clearTimeout(t);try{delete window[nm]}catch(e){window[nm]=null}if(el&&el.parentNode)el.parentNode.removeChild(el)}
    window[nm]=function(r){clean();ok(r)};
    t=setTimeout(function(){clean();fail({message:'timeout'})},TIMEOUT);
    el.onerror=function(){clean();fail({message:'offline'})};
    el.src=url+'&callback='+nm;
    document.head.appendChild(el);
  }

  function callOne(fn,args,ok,fail){
    inflight++;paint();
    var url=EXEC+'?api=call&fn='+encodeURIComponent(fn)+'&k='+encodeURIComponent(KEY)+'&a='+enc(args);
    var soft=(fn==='makeOffline'||fn==='makeOfflineApp'||fn==='getOfflineHtml'||fn==='exportAll');
    jsonp(url,function(r){
      inflight--;
      if(r&&r.ok){lastOk=Date.now();lastErr=0}else if(!soft){lastErr=Date.now()}
      paint();ok(r);
    },function(e){
      inflight--;if(!soft)lastErr=Date.now();paint();fail(e);
    });
  }

  function callChunked(fn,args,ok,fail){
    var arr=args[0]||[], rest=args.slice(1), pieces=[], cur=[];
    for(var i=0;i<arr.length;i++){
      var cand=cur.concat([arr[i]]);
      if(cur.length && enc([cand].concat(rest)).length>MAXURL){pieces.push(cur);cur=[arr[i]]}
      else cur=cand;
    }
    if(cur.length)pieces.push(cur);
    if(!pieces.length){ok({ok:true,n:0});return}
    var last=null, idx=0;
    (function step(){
      if(idx>=pieces.length){ok(last);return}
      callOne(fn,[pieces[idx]].concat(rest),function(r){
        if(!r||!r.ok){fail({message:'server'});return}
        last=r;idx++;step();
      },fail);
    })();
  }

  function call(fn,args,ok,fail){
    var a0=args[0];
    if(a0 && Object.prototype.toString.call(a0)==='[object Array]' && enc(args).length>MAXURL){callChunked(fn,args,ok,fail);return}
    callOne(fn,args,ok,fail);
  }

  function fetchTxt(f,cb,err){
    var x=new XMLHttpRequest();
    x.open('GET',f,true);
    x.onload=function(){if(x.status>=200&&x.status<300){cb(x.responseText)}else{err()}};
    x.onerror=err;
    x.send();
  }
  function getMod(name,ok,fail){
    var fs=MODS[name];
    if(!fs){ok({ok:false,err:'bad_module'});return}
    var out=[],i=0;
    (function step(){
      if(i>=fs.length){var h=out.join('');ok({ok:true,html:h,n:h.length});return}
      fetchTxt(fs[i],function(t){out.push(t);i++;step()},function(){fail({message:'module'})});
    })();
  }

  function chain(ok,fail){
    return new Proxy({},{get:function(t,p){
      if(p==='withSuccessHandler')return function(f){return chain(f,fail)};
      if(p==='withFailureHandler')return function(f){return chain(ok,f)};
      if(typeof p!=='string'||p==='then'||p==='constructor'||p==='toJSON')return undefined;
      return function(){
        var args=Array.prototype.slice.call(arguments);
        var S=ok||function(){}, F=fail||function(){};
        if(p==='getModule'){getMod(args[0],S,F);return}
        call(p,args,S,F);
      };
    }});
  }
  window.google=window.google||{};
  window.google.script={run:chain(null,null),host:{close:function(){}},url:{getLocation:function(f){try{f({parameter:{}})}catch(e){}}}};

  function pendCount(){
    var n=0;
    try{var s=JSON.parse(localStorage.getItem('brain.v1')||'{}');if(s&&s.pend)n+=Object.keys(s.pend).length}catch(e){}
    return n;
  }

  var pill=null,txtEl=null,curText='';
  function ensure(){
    if(pill&&pill.parentNode)return;
    if(!document.body)return;
    pill=document.createElement('div');
    pill.id='ofb';
    pill.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(74px + env(safe-area-inset-bottom));z-index:99999;pointer-events:none;background:rgba(59,53,96,.93);color:#fff;font:600 12.5px/1.25 system-ui,sans-serif;padding:7px 14px;border-radius:14px;box-shadow:0 4px 14px rgba(0,0,0,.2);opacity:0;transition:opacity .25s ease;max-width:92vw;text-align:center;white-space:nowrap';
    txtEl=document.createElement('span');
    pill.appendChild(txtEl);
    document.body.appendChild(pill);
  }
  function setPill(t){
    ensure();
    if(!pill)return;
    var tt=document.getElementById('toast');
    var vis=!!(tt&&tt.style&&tt.style.display!=='none'&&tt.offsetHeight>0);
    pill.style.bottom=vis?'calc(152px + env(safe-area-inset-bottom))':'calc(74px + env(safe-area-inset-bottom))';
    if(t!==curText){curText=t;txtEl.textContent=t}
    pill.style.opacity=t?'1':'0';
  }
  function paint(){
    if(!document.body)return;
    var off=(navigator.onLine===false);
    var p=pendCount();
    if(inflight){setPill('⏳ بيزامن…');return}
    if(off){setPill(p?('📴 أوفلاين · '+ar(p)+' تعديل مستني النت'):'📴 أوفلاين، شغال عادي');return}
    if(p){setPill('⏳ '+ar(p)+' تعديل مستني النت');return}
    if(lastErr&&(!lastOk||lastErr>lastOk)){setPill('⚠️ مش قادر يوصل للسيرفر، تعديلاتك محفوظة');return}
    if(lastOk&&Date.now()-lastOk<9000){
      var d=new Date(lastOk),h,m;
      try{h=d.toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'})}catch(e){h=d.getHours()+':'+d.getMinutes()}
      setPill('✅ اتزامن '+h);return;
    }
    setPill('');
  }
  setInterval(paint,1500);
  window.addEventListener('online',paint);
  window.addEventListener('offline',paint);
  document.addEventListener('DOMContentLoaded',paint);

  window.addEventListener('beforeinstallprompt',function(e){try{e.preventDefault()}catch(_){}
    window.__bip=e;try{localStorage.setItem('rayeq.bip',String(Date.now()))}catch(_){}
  });
  if('serviceWorker' in navigator){
    window.addEventListener('load',function(){
      try{localStorage.setItem('rayeq.v','v7')}catch(e){}
      navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(function(){});
    });
  }
})();
