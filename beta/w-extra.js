/* رايق — مشتريات الشغل (الصيدلية والكول سنتر).
   كل يوم بيتسجل لوحده (مبلغ أو «مفيش مشتريات»)، والبرنامج بيجمع الشهر لوحده
   وبيخصم المجموع من مرتب نفس الشغل. مفيش رقم تراكمي بتكتبه بإيدك.
   البيانات بتتخزن في نفس مخزن الشغل على الجهاز، فأوفلاين زي باقي التطبيق. */
(function(){
  if(window.__RYQ_BUY)return;window.__RYQ_BUY=1;
  var DAYN=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
  var JOB={ph:{nm:'صيدلية دكتور تامر مصطفى',bynm:'صيدلية دكتور تامر مصطفى',ic:'🛍️',bg:'#FFF0C4',fg:'#8A3B12',head:'🏪 صيدلية دكتور تامر مصطفى'},
           cc:{nm:'شغل',bynm:'الشغل',ic:'🧾',bg:'#E6F0FF',fg:'#1E4E8C',head:'🎧 شغل'}};

  function bmap(ym,job){var r=wRec(ym),o=r[job]||{};return o.buy||{}}
  function bsum(ym,job){
    var m=bmap(ym,job),t=0,n=0,any=false,k,e;
    for(k in m){e=m[k];if(!e)continue;any=true;if(e.a>0){t+=e.a;n++}}
    return {total:r2(t),n:n,any:any,map:m};
  }
  function dnm(ds){var p=ds.split('-');return DAYN[new Date(+p[0],+p[1]-1,+p[2]).getDay()]}
  function dlong(ds){return dnm(ds)+' '+dLabel(ds)}
  function setDay(ym,job,ds,a,note){
    var r=wRec(ym);r[job]=r[job]||{sh:[]};r[job].buy=r[job].buy||{};
    if(a===null){delete r[job].buy[ds]}
    else{var e={};if(a>0)e.a=r2(a);else e.z=1;if(note)e.n=note;r[job].buy[ds]=e}
    wRecPut(ym,r);
  }
  function daysOf(ym,job){
    var m=bmap(ym,job),sh=(wRec(ym)[job]||{}).sh||[],set={},i,d,ds,
        y=+ym.slice(0,4),mo=+ym.slice(5,7),
        last=new Date(y,mo,0).getDate(),
        wd=((wSet()[job]||{}).days||[]);
    for(d=1;d<=last;d++){ds=ym+'-'+('0'+d).slice(-2);
      if(wd.length&&wd.indexOf(new Date(y,mo-1,d).getDay())>-1)set[ds]=1;
      else if(!wd.length&&new Date(y,mo-1,d).getDay()===5)set[ds]=1}
    for(i=0;i<sh.length;i++){if(sh[i].d&&sh[i].d.slice(0,7)===ym)set[sh[i].d]=1}
    for(var k in m){if(k.slice(0,7)===ym)set[k]=1}
    if(wToday().slice(0,7)===ym)set[wToday()]=1;
    return Object.keys(set).sort();
  }
  function row(ds,m,job){
    var e=m[ds],st,sty;
    if(e&&e.a>0){st='−'+wF(e.a)+' ج';sty='color:#8A3B12'}
    else if(e){st='مفيش مشتريات';sty='color:#6B6880'}
    else{st='لسه ما اتسجلش';sty='color:#A9A5BC'}
    return '<button class="wrow" data-wk="buy:'+job+':d:'+ds+'"><span>'+dlong(ds)+(e&&e.n?' <small style="color:#9A96B0">· '+esc(e.n)+'</small>':'')+'</span><b style="font-size:14px;'+sty+'">'+st+' ✏️</b></button>';
  }
  function vBuy(ym,job){
    var J0=JOB[job]||JOB.ph,B=bsum(ym,job),J=wJob(job,ym),h='',tdy=wToday(),e=B.map[tdy],dl,i;
    h+=wBack(job,J0.head.replace(/^\S+\s/,''))+wMBar()+'<div class="h2" style="margin:0 0 6px">'+J0.ic+' مشتريات '+J0.bynm+'</div>';
    if(tdy.slice(0,7)===ym){
      if(e){
        h+='<div class="wcard" style="background:#DDF0D2"><b>النهاردة '+dlong(tdy)+'</b><br>'+(e.a>0?('سجلت مشتريات بـ '+wF(e.a)+' ج'):'سجلت: مفيش مشتريات')+'</div>';
        h+='<button class="prim" style="background:#EFEBFC;color:#4B3F9E" data-wk="buy:'+job+':d:'+tdy+'">✏️ تعديل النهاردة</button>';
      }else{
        h+='<div class="wcard" style="background:'+J0.bg+'"><b>النهاردة '+dlong(tdy)+'</b><br>فيه مشتريات النهاردة؟</div>';
        h+='<button class="prim" data-wk="buy:'+job+':d:'+tdy+'">➕ أيوه، سجّل مشتريات النهاردة</button>';
        h+='<button class="prim" style="background:#DDF0D2;color:#1F5E3C" data-wk="buy:'+job+':n:'+tdy+'">✅ مفيش مشتريات النهاردة</button>';
      }
    }
    h+='<div class="wtot"><div>إجمالي مشتريات '+wMName(ym)+'</div><b>'+wF(B.total)+' ج</b>'
      +wFaint(B.any
        ?('مجموع '+ar(B.n)+' يوم فيها مشتريات · بيتخصم من مرتب '+J0.bynm+'، فالصافي '+wF(J.total)+' ج')
        :'لسه مفيش أي يوم متسجل. سجّل مشتريات كل يوم، والبرنامج هيجمعها لوحده.')
      +'</div>';
    dl=daysOf(ym,job);
    h+='<div class="h2" style="font-size:15px;margin:12px 2px 2px">أيام الشهر</div>';
    for(i=0;i<dl.length;i++)h+=row(dl[i],B.map,job);
    h+='<button class="wrow" style="background:#EFEBFC;color:#4B3F9E" data-wk="buy:'+job+':add"><span>➕ يوم تاني مش في القايمة</span><b>›</b></button>';
    h+=wFaint('كل يوم بيتسجل لوحده، والمبلغ اللي فوق هو مجموع الأيام، مش رقم بتكتبه بإيدك.');
    return h;
  }
  function buyDay(ds,ym,job){
    var m=bmap(ym,job),e=m[ds]||{};
    wkOpen(JOB[job].ic+' مشتريات '+dlong(ds),[
      {l:'المبلغ بالجنيه — سيبه فاضي لو مفيش مشتريات',t:'number',v:(e.a>0?e.a:''),p:'مثال ١٥٠'},
      {l:'ملاحظة (اختياري)',t:'text',v:e.n||''}
    ],function(v){
      var a=String(v[0]==null?'':v[0]).trim(),n=String(v[1]==null?'':v[1]).trim(),x;
      if(a===''){setDay(ym,job,ds,0,n);toast('اتسجل: مفيش مشتريات');render();return}
      x=wNum(a);
      if(!(x>0)){toast('المبلغ مش مفهوم، اكتب رقم');return false}
      setDay(ym,job,ds,x,n);toast('اتسجل '+wF(x)+' ج');render();
    },m[ds]?function(){setDay(ym,job,ds,null,null);toast('اتمسح');render()}:null,
    'المبلغ بيتجمع مع باقي أيام الشهر، وبيتخصم من مرتب '+JOB[job].bynm+' آخر الشهر.');
  }
  function addDay(ym,job){
    var last=new Date(+ym.slice(0,4),+ym.slice(5,7),0).getDate();
    wkOpen('➕ يوم تاني في '+wMName(ym),[{l:'رقم اليوم في الشهر (١ – '+ar(last)+')',t:'number',v:'',p:'مثال ١٢'}],function(v){
      var d=Math.round(wNum(v[0]));
      if(!(d>=1&&d<=last)){toast('اليوم لازم يكون بين ١ و '+ar(last));return false}
      var ds=ym+'-'+('0'+d).slice(-2);
      setTimeout(function(){buyDay(ds,ym,job)},0);
      return false;
    },null,'بتختار اليوم اللي عايز تسجل فيه مشتريات.');
  }
  function entryBtn(job){
    var J0=JOB[job],B=bsum(wMon(),job);
    return '<button class="hbig" style="background:'+J0.bg+';color:'+J0.fg+'" data-wk="go:'+(job==='cc'?'buycc':'buy')+'"><span>'+J0.ic+'</span>مشتريات '+J0.bynm
      +'<small style="display:block;font-size:13px;font-weight:600;color:'+J0.fg+'">'+(B.any?('الشهر ده: '+wF(B.total)+' ج'):'اضغط وسجّل مشتريات النهاردة')+'</small></button>';
  }


  /* تسميات الشغل: «الشغل التاني» بقت «شغل»، و«الصيدلية» بقت «صيدلية دكتور تامر مصطفى» */
  function fixTxt(h){
    if(typeof h!=='string'||!h)return h;
    return h.replace(/الشغل التاني/g,'شغل')
            .replace(/صيدلية د\. تامر/g,'صيدلية دكتور تامر مصطفى')
            .replace(/الصيدلية/g,'صيدلية دكتور تامر مصطفى');
  }
  /* الشاشة */
  var _vWork=window.vWork;
  window.vWork=function(){
    if(window.wsub==='buy')return vBuy(wMon(),'ph');
    if(window.wsub==='buycc')return vBuy(wMon(),'cc');
    var h=fixTxt(_vWork());
    if(!window.wsub){
      h='<div class="hbg" style="padding:0 0 10px">'+entryBtn('ph')+entryBtn('cc')+'</div>'+h;
    }
    return h;
  };

  /* زر الدخول من شاشة كل شغل */
  var _vJob=window.vJob;
  window.vJob=function(job,ym){
    var h=fixTxt(_vJob(job,ym));
    if(JOB[job]){
      var J0=JOB[job],B=bsum(ym,job);
      var btn='<button class="wrow" style="background:'+J0.bg+';color:'+J0.fg+'" data-wk="go:'+(job==='cc'?'buycc':'buy')+'"><span>'+J0.ic+' مشتريات '+J0.bynm+' (يوم بيوم)</span><b>'+(B.any?('−'+wF(B.total)+' ج'):'لسه ما اتسجلش')+' ›</b></button>'
        +wFaint('سجّل مشتريات كل يوم، والبرنامج بيجمعها لوحده وبيخصمها من مرتب الشهر.');
      var anchor='<div class="h2" style="margin:0 0 6px">'+J0.head+'</div>';
      if(h.indexOf(anchor)>-1)h=h.replace(anchor,anchor+btn);else h+=btn;
      if(job==='ph'&&B.any){
        h=h.replace(/<button class="wrow" data-wk="ded:ph">[\s\S]*?<\/button>/,'<button class="wrow" style="background:#FFF0C4" data-wk="go:buy"><span>🛍️ مشتريات من الصيدلية (بتتخصم)</span><b>−'+wF(B.total)+' ج ›</b></button>');
      }
    }
    return h;
  };

  /* الخصم: مجموع مشتريات الشهر بدل الرقم اليدوي */
  var _wJob=window.wJob;
  window.wJob=function(job,ym){
    var J=_wJob(job,ym);
    if(JOB[job]){
      var B=bsum(ym,job);
      if(B.any){
        J.ded=B.total;J.dedu=false;J.buy=B.total;J.buyN=B.n;
        J.total=r2(J.hp+J.tr+J.x-J.ins-J.ded);
      }
    }
    return J;
  };

  var _wUp=window.wUp;
  window.wUp=function(x){
    if(x==='buy')return 'ph';
    if(x==='buycc')return 'cc';
    return _wUp(x);
  };

  var _wkAct=window.wkAct;
  window.wkAct=function(a){
    if(a&&a.indexOf('buy:')===0){
      var p=a.split(':'),ym=wMon(),job=p[1];
      if(!JOB[job])return;
      if(p[2]==='d'){buyDay(p[3],ym,job);return}
      if(p[2]==='n'){setDay(ym,job,p[3],0,'');toast('اتسجل: مفيش مشتريات');render();return}
      if(p[2]==='add'){addDay(ym,job);return}
    }
    return _wkAct(a);
  };

  var _vAtt=window.vAtt;window.vAtt=function(){return fixTxt(_vAtt.apply(null,arguments))};
  var _vPay=window.vPay;window.vPay=function(){return fixTxt(_vPay.apply(null,arguments))};
  try{if(window.render&&document.getElementById('main'))render()}catch(e){}
})();
