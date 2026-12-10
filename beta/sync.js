/* رايق - جسر التشغيل من غير نت: بيخلي الأبلكيشن يكلّم نفس سيرفر جوجل القديم، وبيوضح حالة المزامنة */
(function(){
  var CID='251467305438-m39k94eidgsgavp53gjcnaaslsh1psqt.apps.googleusercontent.com';
  var SID='1jPfZZnsE9tpyIzCLTPzkytyEPR292iPN0as-IAbosno';
  var SCOPE='https://www.googleapis.com/auth/spreadsheets';
  var BASE='https://sheets.googleapis.com/v4/spreadsheets/'+SID;
  var MODS={Contacts:['m-contacts.html'],Pharm:['m-pharm.p1','m-pharm.p2','m-pharm.p3']};

  var inflight=0,lastOk=0,lastErr=0;
  var tok=null,tokExp=0,needAuth=false,tc=null,gisState=0,authBusy=false,waiters=[],wantInteractive=false;
  function ar(n){try{return Number(n).toLocaleString('ar-EG')}catch(e){return String(n)}}
  try{var sv=JSON.parse(localStorage.getItem('rayeq.gt')||'null');if(sv&&sv.t&&sv.exp>Date.now()+60000){tok=sv.t;tokExp=sv.exp}}catch(e){}

  function flush(err){
    var w=waiters;waiters=[];
    for(var i=0;i<w.length;i++){try{err?w[i].fail({message:'auth'}):w[i].ok(tok)}catch(e){}}
  }
  function onTok(r){
    authBusy=false;
    if(r&&r.access_token){
      var was=needAuth||wantInteractive;
      tok=r.access_token;tokExp=Date.now()+Math.max(60,(Number(r.expires_in)||3600)-120)*1000;
      try{localStorage.setItem('rayeq.gt',JSON.stringify({t:tok,exp:tokExp}))}catch(e){}
      needAuth=false;flush(false);paint();
      if(wantInteractive){wantInteractive=false;
        var last=0;try{last=Number(sessionStorage.getItem('rayeq.rl')||0)}catch(e){}
        if(Date.now()-last>20000){try{sessionStorage.setItem('rayeq.rl',String(Date.now()))}catch(e){}setTimeout(function(){location.reload()},300)}
      }
    }else{needAuth=true;wantInteractive=false;flush(true);paint()}
  }
  function onErr(){authBusy=false;needAuth=true;wantInteractive=false;flush(true);paint()}
  function loadGis(cb){
    if(gisState===2){cb();return}
    if(gisState===1){setTimeout(function(){loadGis(cb)},300);return}
    gisState=1;
    var s=document.createElement('script');
    s.src='https://accounts.google.com/gsi/client';s.async=true;
    s.onload=function(){
      try{tc=google.accounts.oauth2.initTokenClient({client_id:CID,scope:SCOPE,callback:onTok,error_callback:onErr});gisState=2;cb()}
      catch(e){gisState=0;onErr()}
    };
    s.onerror=function(){gisState=0;onErr()};
    document.head.appendChild(s);
  }
  function requestTok(interactive){
    if(authBusy)return;
    loadGis(function(){
      if(authBusy)return;
      authBusy=true;wantInteractive=!!interactive;
      try{tc.requestAccessToken({prompt:interactive?'':'none'})}catch(e){onErr()}
    });
  }
  function getToken(ok,fail){
    if(tok&&tokExp>Date.now()){ok(tok);return}
    if(!navigator.onLine){fail({message:'offline'});return}
    if(needAuth&&!authBusy){fail({message:'auth'});return}
    waiters.push({ok:ok,fail:fail});
    requestTok(false);
  }
  window.__rayeqSignIn=function(){requestTok(true)};
  setInterval(function(){if(tok&&tokExp-Date.now()<300000&&!needAuth&&!authBusy&&navigator.onLine)requestTok(false)},60000);
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&(!tok||tokExp<=Date.now())&&!authBusy&&navigator.onLine)requestTok(false)});

  function api(method,path,body,ok,fail,retried){
    getToken(function(t){
      var x=new XMLHttpRequest();
      x.open(method,BASE+path,true);
      x.setRequestHeader('Authorization','Bearer '+t);
      if(body)x.setRequestHeader('Content-Type','application/json');
      x.timeout=20000;
      x.onload=function(){
        var j=null;try{j=JSON.parse(x.responseText)}catch(e){}
        if(x.status>=200&&x.status<300){ok(j||{});return}
        if(x.status===401&&!retried){tok=null;tokExp=0;try{localStorage.removeItem('rayeq.gt')}catch(e){}api(method,path,body,ok,fail,true);return}
        if(x.status===401||x.status===403){needAuth=true;fail({message:'auth',status:x.status});return}
        fail({message:'http'+x.status,status:x.status,body:j});
      };
      x.onerror=function(){fail({message:'offline'})};
      x.ontimeout=function(){fail({message:'timeout'})};
      x.send(body?JSON.stringify(body):null);
    },fail);
  }
  function enc(s){return encodeURIComponent(s)}
  function ensureTab(tab,ok,fail){
    api('POST',':batchUpdate',{requests:[{addSheet:{properties:{title:tab}}}]},function(){
      api('PUT','/values/'+enc(tab+'!A1:C1')+'?valueInputOption=RAW',{values:[['id','u','json']]},function(){ok()},fail);
    },function(e){
      var m=JSON.stringify((e&&e.body)||'');
      if(m.indexOf('already exists')>=0)ok();else fail(e);
    });
  }
  function readTab(tab,ok,fail){
    api('GET','/values/'+enc(tab+'!A2:C')+'?valueRenderOption=UNFORMATTED_VALUE',null,function(j){ok(j.values||[])},function(e){
      if(e&&e.status===400){ensureTab(tab,function(){ok([])},fail)}else fail(e);
    });
  }
  function parse(rows){var o=[];for(var i=0;i<rows.length;i++){try{if(rows[i]&&rows[i][2])o.push(JSON.parse(rows[i][2]))}catch(e){}}return o}
  function mergeSave(tab,ops,ok,fail){
    readTab(tab,function(rows){
      var pos={},i;
      for(i=0;i<rows.length;i++)pos[String(rows[i][0])]={r:i+2,u:Number(rows[i][1])||0,i:i};
      var upd=[],app=[];
      for(var k=0;k<(ops||[]).length;k++){
        var it;try{it=JSON.parse(ops[k])}catch(e){continue}
        if(!it||!it.id)continue;
        var p=pos[String(it.id)];
        if(p){
          if(Number(it.u)>p.u){upd.push({range:tab+'!B'+p.r+':C'+p.r,values:[[Number(it.u),ops[k]]]});rows[p.i]=[it.id,Number(it.u),ops[k]];p.u=Number(it.u)}
        }else{
          app.push([it.id,Number(it.u),ops[k]]);rows.push([it.id,Number(it.u),ops[k]]);pos[String(it.id)]={r:-1,u:Number(it.u),i:rows.length-1};
        }
      }
      function doApp(){
        if(!app.length){ok(rows);return}
        api('POST','/values/'+enc(tab+'!A1:C1')+':append?valueInputOption=RAW&insertDataOption=INSERT_ROWS',{values:app},function(){ok(rows)},fail);
      }
      if(upd.length)api('POST','/values:batchUpdate',{valueInputOption:'RAW',data:upd},function(){doApp()},fail);
      else doApp();
    },fail);
  }

  function run(fn,args,ok,fail){
    var a0=args[0];
    function wrap(f){return function(r){f(r)}}
    if(fn==='getAll')return readTab('items',function(r){var it=parse(r);ok({ok:true,items:it,n:it.length})},fail);
    if(fn==='getTrack')return readTab('track',function(r){var it=parse(r);ok({ok:true,logs:it,n:it.length})},fail);
    if(fn==='getWt')return readTab('wt',function(r){var it=parse(r).filter(function(o){return o&&!o.del});it.sort(function(a,b){var x=String(a.d)+' '+(a.t||''),y=String(b.d)+' '+(b.t||'');return x<y?-1:x>y?1:0});ok({ok:true,list:it,n:it.length})},fail);
    if(fn==='getBoot'){
      readTab('items',function(r1){
        readTab('track',function(r2){
          readTab('wt',function(r3){ok({ok:true,items:parse(r1),logs:parse(r2),wt:parse(r3)})},fail);
        },fail);
      },fail);return;
    }
    if(fn==='save')return mergeSave('items',a0,function(r){var it=parse(r);ok({ok:true,items:it,n:it.length})},fail);
    if(fn==='saveTrack')return mergeSave('track',a0,function(r){var it=parse(r);ok({ok:true,logs:it,n:it.length})},fail);
    if(fn==='saveWt')return mergeSave('wt',a0,function(r){var it=parse(r).filter(function(o){return o&&!o.del});ok({ok:true,list:it,n:it.length})},fail);
    ok({ok:false,err:'unsupported'});
  }
  function callOne(fn,args,ok,fail){
    var real=(fn==='getAll'||fn==='getTrack'||fn==='getWt'||fn==='getBoot'||fn==='save'||fn==='saveTrack'||fn==='saveWt');
    if(!real){ok({ok:false,err:'unsupported'});return}
    inflight++;paint();
    run(fn,args,function(r){inflight--;lastOk=Date.now();lastErr=0;paint();ok(r)},function(e){inflight--;lastErr=Date.now();paint();fail(e)});
  }
  function call(fn,args,ok,fail){callOne(fn,args,ok,fail)}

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
    pill.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(74px + env(safe-area-inset-bottom));z-index:99999;pointer-events:none;background:rgba(59,53,96,.93);color:#fff;font:600 12.5px/1.25 system-ui,sans-serif;padding:7px 14px;border-radius:14px;box-shadow:0 4px 14px rgba(0,0,0,.2);opacity:0;transition:opacity .25s ease;max-width:92vw;text-align:center;white-space:normal;width:max-content';
    txtEl=document.createElement('span');
    pill.appendChild(txtEl);
    document.body.appendChild(pill);
  }
  function setPill(t,clk){
    ensure();
    if(!pill)return;
    var tt=document.getElementById('toast');
    var vis=!!(tt&&tt.style&&tt.style.display!=='none'&&tt.offsetHeight>0);
    pill.style.bottom=vis?'calc(152px + env(safe-area-inset-bottom))':'calc(74px + env(safe-area-inset-bottom))';
    if(t!==curText){curText=t;txtEl.textContent=t}
    pill.style.opacity=t?'1':'0';pill.style.pointerEvents=(t&&clk)?'auto':'none';pill.style.cursor=clk?'pointer':'default';pill.onclick=clk?function(){window.__rayeqSignIn()}:null;
  }
  function paint(){
    if(!document.body)return;
    var off=(navigator.onLine===false);
    var p=pendCount();
    if(inflight){setPill('⏳ بيزامن…');return}
    if(off){setPill(p?('📴 أوفلاين · '+ar(p)+' تعديل مستني النت'):'📴 أوفلاين، شغال عادي');return}
    if(needAuth){setPill('🔑 دوس هنا وسجّل دخول جوجل عشان المزامنة ترجع. تعديلاتك محفوظة'+(p?(' ('+ar(p)+' مستني)'):''),true);return}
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
