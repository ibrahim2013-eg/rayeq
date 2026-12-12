/* رايق — مشتريات الشغل (الصيدلية والكول سنتر).
   كل يوم بيتسجل لوحده (مبلغ أو «مفيش مشتريات»)، والبرنامج بيجمع الشهر لوحده
   وبيخصم المجموع من مرتب نفس الشغل. مفيش رقم تراكمي بتكتبه بإيدك.
   البيانات بتتخزن في نفس مخزن الشغل على الجهاز، فأوفلاين زي باقي التطبيق. */
(function(){
  if(window.__RYQ_BUY)return;window.__RYQ_BUY=1;
  var DAYN=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
  var JOB={ph:{nm:'صيدلية دكتور تامر مصطفى',bynm:'صيدلية دكتور تامر مصطفى',ic:'🛍️',bg:'#FFF0C4',fg:'#8A3B12',head:'🏪 صيدلية دكتور تامر مصطفى'},
           cc:{nm:'شغل الكول سنتر',bynm:'شغل الكول سنتر',ic:'🧾',bg:'#E6F0FF',fg:'#1E4E8C',head:'🎧 شغل الكول سنتر'}};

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
    return '<button class="wrow" data-wk="buy:'+job+':d:'+ds+'"><span>'+dlong(ds)+(e&&e.n?' <small style="color:#9A96B0">· '+esc(e.n)+'</small>':'')+'</span><b style="font-size:14px;'+sty+'">'+st+'</b></button>';
  }
  function vBuy(ym,job){
    var J0=JOB[job]||JOB.ph,B=bsum(ym,job),J=wJob(job,ym),h='',tdy=wToday(),e=B.map[tdy],dl,i;
    h+=wBack(job,J0.head.replace(/^\S+\s/,''))+wMBar()+'<div class="h2" style="margin:0 0 6px">'+J0.ic+' مشتريات '+J0.bynm+'</div>';
    if(tdy.slice(0,7)===ym){
      if(e){
        h+='<div class="wcard" style="background:#DDF0D2"><b>النهاردة '+dlong(tdy)+'</b><br>'+(e.a>0?('سجلت مشتريات بـ '+wF(e.a)+' ج'):'سجلت: مفيش مشتريات')+'</div>';
        h+='<button class="prim" style="background:#EFEBFC;color:#4B3F9E" data-wk="buy:'+job+':d:'+tdy+'">تعديل النهاردة</button>';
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
    return h.replace(/\s*\u270f\ufe0f/g,'').replace(/\u270f\ufe0f\s*/g,'')
            .replace(/الشغل التاني/g,'شغل الكول سنتر')
            .replace(/<span>🎧<\/span>شغل(?! الكول سنتر)/g,'<span>🎧</span>شغل الكول سنتر')
            .replace(/🎧 شغل(?! الكول سنتر)/g,'🎧 شغل الكول سنتر')
            .replace(/([\s+])شغل (?=[\u0660-\u06690-9])/g,'$1شغل الكول سنتر ')
            .replace(/صيدلية د\. تامر/g,'صيدلية دكتور تامر مصطفى')
            .replace(/الصيدلية/g,'صيدلية دكتور تامر مصطفى');
  }
  /* الشاشة */
  /* شاشة الحضور: كول سنتر الأول، وبعده الصيدلية — كل واحد بيفتح شغله */
  window.wAttCard=function(){
    var h='<div class="wcard" style="background:#EAF4FF">'
     +'<div style="font-weight:800;font-size:16px;margin-bottom:2px">\u23f1\ufe0f الحضور والانصراف</div>';
    [['cc','🎧 شغل الكول سنتر — صيدلية دكتورة نهى'],['ph','\ud83c\udfea صيدلية دكتور تامر مصطفى']].forEach(function(j){
      var o=wOpenShift(j[0]);
      h+='<div class="wkln"><div data-wk="go:'+j[0]+'" style="flex:1;cursor:pointer"><b>'+j[1]+' \u2039</b><small>'+(o?'داخل من '+t12(o[1].i)+' \u00b7 '+dLabel(o[1].d):wDoneToday(j[0]))+'</small></div>'
        +(o?'<button style="background:#E8A93B;color:#2B2A3A" data-wk="out:'+j[0]+'">\ud83c\udfc1 خرجت</button>'
           :'<button style="background:#3FA796;color:#fff" data-wk="in:'+j[0]+'">\u23f1\ufe0f دخلت</button>')
        +'</div>';
    });
    return h+'</div>';
  };
  var _vWork=window.vWork;
  window.vWork=function(){
    if(window.wsub==='lg'){window.wsub='exp';return qTop()+fixTxt(_vWork())}
    if(window.wsub==='buy')return vBuy(wMon(),'ph');
    if(window.wsub==='buycc')return vBuy(wMon(),'cc');
    var h=fixTxt(_vWork());
    if(window.wsub==='exp')h=qTop()+h;
    return h;
  };

  /* ---------- شاشة الشغل: الترتيب اللي طلبه ---------- */
  function dedsOf(ym,job){var r=wRec(ym),o=r[job]||{};return (o.deds||[]).slice()}
  function dedsSum(ym,job){var t=0;dedsOf(ym,job).forEach(function(x){t+=(x.a||0)});return r2(t)}
  function dedsPut(ym,job,arr){var r=wRec(ym);r[job]=r[job]||{};r[job].deds=arr;wRecPut(ym,r)}
  var _vJob=window.vJob;
  window.vJob=function(job,ym){
    if(!JOB[job])return fixTxt(_vJob.apply(null,arguments));
    var st=wSet(),J=wJob(job,ym),J0=JOB[job];
    var h=(window.wFromA?wBack('','الحضور والانصراف'):wBack('inc','الدخل'))+wMBar()+'<div class="h2" style="margin:0 0 6px">'+J0.head+'</div>';
    /* 1) الحضور والانصراف */
    var open=null;
    [ym,wMShift(ym,-1)].forEach(function(mm){wRec(mm)[job].sh.forEach(function(x){if(!x.o)open=[mm,x]})});
    h+='<div class="wcard" style="background:#EAF4FF"><div style="font-weight:800;font-size:15px;margin-bottom:4px">\u23f1\ufe0f الحضور والانصراف</div>';
    if(open)h+='<div class="wkop">داخل من '+t12(open[1].i)+' ('+dLabel(open[1].d)+')</div><button class="prim" style="background:#E8A93B;color:#2B2A3A" data-wk="out:'+job+'">\ud83c\udfc1 خرجت دلوقتي</button>';
    else h+='<button class="prim" style="background:#3FA796;margin-top:4px" data-wk="in:'+job+'">\u23f1\ufe0f دخلت دلوقتي</button>';
    h+='</div>';
    /* 2) ايام الحضور - الاحدث فوق */
    var sh=J.sh.slice().sort(function(a,b){return (wTs(b.d,b.i)||0)-(wTs(a.d,a.i)||0)});
    h+='<div class="h2" style="margin:12px 0 4px">أيام الحضور ('+ar(sh.length)+')</div>';
    if(!sh.length)h+='<div class="empty"><b>\ud83d\udd50</b>لسه مفيش أيام الشهر ده</div>';
    sh.forEach(function(x){var m=wMin(x);h+='<button class="wrow" data-wk="sh:'+job+':'+x.id+'"><span>'+dLabel(x.d)+' \u00b7 '+t12(x.i)+' \u2190 '+(x.o?t12(x.to):'لسه')+'</span><b>'+(m?wHM(m)+' \u00b7 '+wF(r2(m/60*J.rate))+' ج':(x.o?'\u26a0\ufe0f راجع الوقت':'شغال'))+'</b></button>'});
    h+='<button class="prim" style="background:#6C5CE7;margin-top:8px" data-wk="addsh:'+job+'">\u2795 ضيف يوم يدوي</button>';
    /* 3) اجمالي الشهر */
    h+='<div class="wtot" style="margin-top:12px"><div>إجمالي الشهر لحد دلوقتي'+(J.tu&&J.sh.length?' (جزئي)':'')+'</div><b>'+wF(J.total)+' ج</b>'+(J.tu&&J.sh.length?wFaint('جزئي: بدل المواصلات غير محدد ومش محسوب'):'')
      +wFaint('ساعات: '+(J.min?wHM(J.min):'\u0660')+' ('+ar(r2(J.min/60))+' ساعة) \u00d7 قيمة الساعة '+wF(J.rate)+' = '+wF(J.hp)+' ج')
      +wFaint('+ بدل مواصلات '+(J.tu?'غير محدد':wF(J.tr))+(job==='cc'?' + KPIs: '+wF(J.x):'')+(J.ins?' \u2212 تأمين '+wF(J.ins):''))
      +(dedsSum(ym,job)?wFaint('\u2212 خصومات '+wF(dedsSum(ym,job))+' ج'):'')
      +wFaint('الصافي = ساعات + مواصلات + KPIs \u2212 التأمين \u2212 المشتريات \u2212 الخصومات')+'</div>';
    var days=st[job].days||[];
    if(days.length){var rd=wRemDays(ym,days);
      h+='<div class="wcard" style="font-size:14px">باقي '+ar(rd)+' يوم شغل الشهر ده (أيامك: '+days.map(function(d){return DNM[d]}).join('، ')+')</div>'}
    /* 4) المشتريات */
    var B=bsum(ym,job);
    h+='<div class="h2" style="margin:14px 0 4px">المشتريات</div>';
    h+='<button class="wrow" style="background:'+J0.bg+';color:'+J0.fg+'" data-wk="go:'+(job==='cc'?'buycc':'buy')+'"><span>'+J0.ic+' مشتريات '+J0.bynm+' (يوم بيوم)</span><b>'+(B.any?('\u2212'+wF(B.total)+' ج'):'لسه ما اتسجلش')+' \u203a</b></button>';
    if(job==='ph'){var rc=(wRec(ym).ph||{}).recv;if(rc>0)h+=wFaint('استلمت من دفتر النقدية: '+wF(rc)+' ج');}
    /* 5) الخصومات */
    var DS=dedsOf(ym,job),DT=dedsSum(ym,job);
    h+='<div class="h2" style="margin:14px 0 4px">خصومات الشهر</div><div class="wcard">';
    if(!DS.length)h+='<div style="font-size:14px;color:#8C88A3;padding:2px 0 6px">مفيش خصومات مسجلة الشهر ده.</div>';
    DS.forEach(function(x){
      h+='<button class="wrow" data-wk="deds:'+job+':'+x.id+'" style="width:100%;margin-top:2px"><span>'+esc(x.n||'خصم')+(x.d?' \u00b7 '+dLabel(x.d):'')+'</span><b style="color:#8A2B2B">\u2212'+wF(x.a)+' ج</b></button>';
    });
    h+='<div style="display:flex;justify-content:space-between;padding:8px 2px 2px;font-size:15px"><b>إجمالي الخصومات</b><b>\u2212'+wF(DT)+' ج</b></div>';
    h+='<button class="prim" style="background:#F6E3E3;color:#8A2B2B;margin-top:6px" data-wk="dadd:'+job+'">\u2795 ضيف خصم</button>';
    h+=wFaint('الخصم بيتخصم من صافي الشهر. اضغط على أي خصم تعدّله أو تمسحه.');
    h+='</div>';
    /* 6) الاعدادات - زي ما هي */
    var base=fixTxt(_vJob(job,ym)),k=base.indexOf('الإعدادات (بتتعدل)');
    if(k>-1){var s0=base.lastIndexOf('<div class="h2"',k);h+=base.slice(s0>-1?s0:k)}
    return h;
  };

  /* الخصم: مجموع مشتريات الشهر بدل الرقم اليدوي */
  var _wJob=window.wJob;
  window.wJob=function(job,ym){
    var J=_wJob(job,ym);
    if(JOB[job]){
      var B=bsum(ym,job);
      if(B.any){J.ded=B.total;J.dedu=false;J.buy=B.total;J.buyN=B.n}
      var D=dedsSum(ym,job);
      if(B.any||D){J.deds=D;J.total=r2(J.hp+J.tr+J.x-J.ins-J.ded-D)}
    }
    return J;
  };

  var _wUp=window.wUp;
  window.wUp=function(x){
    if(x==='lg')return 'exp';
    if(x==='buy')return 'ph';
    if(x==='buycc')return 'cc';
    return _wUp(x);
  };

  var _wkAct=window.wkAct;
  window.wkAct=function(a){
    if(a&&a.indexOf('qi:')===0){qTap(a.slice(3));return}
    if(a&&a.indexOf('dadd:')===0){
      var jb=a.slice(5),ym0=wMon();
      wkOpen('خصم جديد',[{l:'المبلغ (جنيه)',t:'number',v:'',p:'مثال ٢٠٠'},{l:'السبب',v:'',p:'مثال: غلط في الشيفت'}],function(v){
        var amt=wNum(v[0]);if(!amt){toast('اكتب المبلغ الأول');return}
        var arr=dedsOf(ym0,jb);arr.push({id:wid(),a:r2(amt),n:String(v[1]||'').trim(),d:dkey(new Date())});
        dedsPut(ym0,jb,arr);toast('اتسجل الخصم');render();
      });
      return;
    }
    if(a&&a.indexOf('deds:')===0){
      var pp=a.split(':'),jb2=pp[1],id2=pp[2],ym2=wMon(),arr2=dedsOf(ym2,jb2),cur=null;
      arr2.forEach(function(x){if(x.id===id2)cur=x});
      if(!cur)return;
      wkOpen('الخصم',[{l:'المبلغ (جنيه)',t:'number',v:cur.a},{l:'السبب',v:cur.n||''}],function(v){
        cur.a=r2(wNum(v[0])||0);cur.n=String(v[1]||'').trim();dedsPut(ym2,jb2,arr2);toast('اتعدل');render();
      },function(){dedsPut(ym2,jb2,arr2.filter(function(x){return x.id!==id2}));toast('اتمسح');render()},'اضغط مسح لو عايز تشيله.');
      return;
    }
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
  var _vInc=window.vInc;window.vInc=function(){return fixTxt(_vInc.apply(null,arguments))};
  var _vBrief=window.vBrief;window.vBrief=function(){return fixTxt(_vBrief.apply(null,arguments))};
  var _vPay=window.vPay;window.vPay=function(){return fixTxt(_vPay.apply(null,arguments))};

  /* ---------- وقفة: خطوات بتتعلم واحدة واحدة + أكتر من مجموعة ---------- */
  var PK='rayeq_pause_v1';
  var PDEF={sets:[
    {nm:'المجموعة الأولى',steps:['قوم واقف من مكانك. ٥ ثواني، الجسم الأول.','مية باردة أو اغسل وشك بمية ساقعة.','اطلع من الأوضة وامشي ٦٠ خطوة.','قول لنفسك: «أنا مش محتاجها، أنا تعبان».']},
    {nm:'المجموعة التانية',steps:['اقفل الموبايل وحطه في أوضة تانية.','اتوضى واغسل وشك.','صلي ركعتين أو اقعد اقرا صفحة.','اتصل بأي حد واتكلم دقيقتين.']},
    {nm:'المجموعة التالتة',steps:['اقفل الشاشة وعد ٢٠ نفس عميق.','اشرب مية وافتح الشباك.','نزّل ورقة واكتب اللي مضايقك في ٣ سطور.','امشي ٦٠ خطوة وارجع.']}
  ],cur:0,done:{}};
  function pLoad(){try{var o=JSON.parse(localStorage.getItem(PK)||'null');if(o&&o.sets&&o.sets.length)return o}catch(e){}return JSON.parse(JSON.stringify(PDEF))}
  function pSave(o){try{localStorage.setItem(PK,JSON.stringify(o))}catch(e){}}
  function pDay(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function pToday(o){if(!o.done)o.done={};if(!o.done[pDay()])o.done[pDay()]=[0,0,0,0];return o.done[pDay()]}
  function pRender(){
    var o=pLoad(),t=pToday(o),s=o.sets[o.cur]||o.sets[0],i,h='';
    h+='<div class="qh" style="font-size:20px">⏸ وقفة</div>';
    h+='<div class="qs">دوس على أي خطوة خلصتها. ٩٠ ثانية وبتعدي.</div>';
    h+='<div class="pchips">';
    for(i=0;i<o.sets.length;i++)h+='<button type="button" class="pchip'+(i===o.cur?' on':'')+'" data-pset="'+i+'">'+esc(o.sets[i].nm)+'</button>';
    h+='</div>';
    for(i=0;i<s.steps.length;i++)h+='<div class="qstep pst'+(t[i]?' done':'')+'" data-pstep="'+i+'"><b>'+(t[i]?'✓':ar(i+1))+'</b><span>'+esc(s.steps[i])+'</span></div>';
    h+='<div class="prow"><button type="button" class="plink" data-pedit="1">عدّل المجموعة</button><button type="button" class="plink" data-pnew="1">➕ مجموعة جديدة</button></div>';
    h+='<button class="qbtn" id="qok" type="button">عدّت ✓</button>';
    h+='<button class="back" id="qclose" type="button" style="width:100%;margin-top:8px;padding:12px">إغلاق</button>';
    var sh=document.querySelector('#qov .sheet');if(sh)sh.innerHTML=h;
    var a=document.querySelectorAll('#qov [data-pstep]');
    for(i=0;i<a.length;i++)a[i].onclick=function(){pToggle(+this.getAttribute('data-pstep'))};
    var c=document.querySelectorAll('#qov [data-pset]');
    for(i=0;i<c.length;i++)c[i].onclick=function(){var o2=pLoad();o2.cur=+this.getAttribute('data-pset');pSave(o2);pRender()};
    var ed=document.querySelector('#qov [data-pedit]');if(ed)ed.onclick=function(){pEdit(false)};
    var nw=document.querySelector('#qov [data-pnew]');if(nw)nw.onclick=function(){pEdit(true)};
    var ok=document.getElementById('qok');
    if(ok)ok.onclick=function(){pClose();try{qAdd('w')}catch(e){}};
    var cl=document.getElementById('qclose');if(cl)cl.onclick=pClose;
  }
  function pClose(){var v=document.getElementById('qov');if(v)v.style.display='none';var f=document.getElementById('qf');if(f)f.style.display=''}
  function pToggle(i){var o=pLoad(),t=pToday(o);t[i]=t[i]?0:1;o.done[pDay()]=t;pSave(o);pRender()}
  function pEdit(isNew){
    var o=pLoad(),s=o.sets[o.cur]||o.sets[0],f=[{l:'اسم المجموعة',t:'text',v:isNew?'':s.nm}],i;
    for(i=0;i<4;i++)f.push({l:'الخطوة '+ar(i+1),t:'text',v:isNew?'':(s.steps[i]||'')});
    wkOpen(isNew?'➕ مجموعة جديدة':'تعديل المجموعة',f,function(v){
      var nm=String(v[0]||'').trim()||('مجموعة '+(o.sets.length+1)),st=[];
      for(var j=1;j<5;j++){var x=String(v[j]||'').trim();if(x)st.push(x)}
      if(!st.length){toast('اكتب خطوة واحدة على الأقل');return false}
      var o2=pLoad();
      if(isNew){o2.sets.push({nm:nm,steps:st});o2.cur=o2.sets.length-1}
      else{o2.sets[o2.cur]={nm:nm,steps:st}}
      pSave(o2);pRender();toast('اتحفظت المجموعة');
    },(!isNew&&o.sets.length>1)?function(){var o2=pLoad();o2.sets.splice(o2.cur,1);o2.cur=0;pSave(o2);pRender();toast('اتمسحت المجموعة')}:null,
    'المجموعة بتتخزن على جهازك إنت بس.');
  }
  function pOpen(){pRender();var v=document.getElementById('qov');if(v)v.style.display='flex';var f=document.getElementById('qf');if(f)f.style.display='none'}
  (function(){
    var st=document.createElement('style');
    st.textContent='#qov .qstep{cursor:pointer}#qov .qstep.done{opacity:.55}#qov .qstep.done span{text-decoration:line-through}'
      +'#qov .pchips{display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px}#qov .pchip{border:1px solid #D8D2F0;background:#fff;border-radius:99px;padding:7px 12px;font:inherit;font-size:13px;white-space:nowrap;color:#3A3552}'
      +'#qov .pchip.on{background:#4B3F9E;color:#fff;border-color:#4B3F9E}#qov .prow{display:flex;gap:8px;justify-content:space-between;margin:2px 0 8px}#qov .plink{border:0;background:none;font:inherit;font-size:12.5px;color:#6E68A8;padding:4px}';
    document.head.appendChild(st);
    setTimeout(function(){var f=document.getElementById('qf');if(f)f.onclick=pOpen},600);
  })();

  /* ---------- بنود المصروفات السريعة ---------- */
  var qCat='pc';
  function qItems(){var st=wSet();return (st.qi||[]).slice()}
  function qPut(a){var st=wSet();st.qi=a;wSetPut(st)}
  function qSorted(){return qItems().sort(function(a,b){return (b.pin?1:0)-(a.pin?1:0)||(b.u||0)-(a.u||0)||((b.t||0)-(a.t||0))})}
  function qBump(id){var a=qItems();a.forEach(function(q){if(q.id===id){q.u=(q.u||0)+1;q.t=Date.now()}});qPut(a)}
  /* تسجيل المصروف بضغطة */
  function qRecord(q){
    var ym=wMon(),d=dkey(new Date()),arr=wExp(ym);
    arr.push({id:wid(),c:q.c||'tr',n:q.n,a:r2(q.a),d:d,k:0});
    wExpPut(ym,arr);qBump(q.id);
    toast('اتسجل: '+q.n+' '+wF(q.a)+' ج');render();
  }
  function qAskAmt(q,then){
    wkOpen(q.n+' — السعر',[{l:'المبلغ (جنيه)',t:'number',v:q.a==null?'':q.a,p:'مثال ٢٢'}],function(v){
      var a=wNum(v[0]);if(!a){toast('اكتب المبلغ الأول');return false}
      var arr=qItems();arr.forEach(function(x){if(x.id===q.id)x.a=r2(a)});qPut(arr);
      q.a=r2(a);if(then)then();
    },null,'السعر بيتحفظ ويظهر على الزرار، وتقدر تغيّره في أي وقت من الرقم اللي تحته.');
  }
  function qTap(id){
    var q=null;qItems().forEach(function(x){if(x.id===id)q=x});
    if(!q)return;
    if(q.a==null){qAskAmt(q,function(){qRecord(q)});return}
    qRecord(q);
  }
  /* البنود السريعة اللي إبراهيم وافق عليها: دوسة واحدة تسجل المصروف */
  (function seedQuick(){
    try{
      var st=wSet(),qi=(st.qi||[]).slice(),ch=false;
      var DEF=[
        ['mic_zh','ميكروباص الزهراء – الحي العاشر',8,'tr',1001],
        ['uber_car','أوبر',45,'tr',1000],
        ['food_work','أكل في الشغل',40,'fd',999],
        ['supp_300','مكملات',300,'sp',998]
      ];
      DEF.forEach(function(u){
        var f=null;qi.forEach(function(q){if(q.id===u[0])f=q});
        if(!f){qi.unshift({id:u[0],n:u[1],c:u[3],a:u[2],u:u[4],t:Date.now(),pin:1});ch=true}
        else{
          if(!f.pin){f.pin=1;ch=true}
          if(f.c!==u[3]){f.c=u[3];ch=true}
          if(f.a==null||f.a===22||f.a===0){if(f.a!==u[2]){f.a=u[2];ch=true}}
        }
      });
      /* شيل بند «أوبر اسكوتر» القديم اللي كان من غير سعر */
      qi=qi.filter(function(q){return !(q.id==='uber_sco'&&(q.a==null||q.a===0))});ch=true;
      /* «أوبر عربية» تبقى «أوبر» زي ما اتقال */
      qi.forEach(function(q){if(q.id==='uber_car'&&q.n==='أوبر عربية'){q.n='أوبر';ch=true}});
      st.qi=qi;wSetPut(st);
    }catch(e){}
  })();
  /* سطرين المصروف الحقيقيين من دفتر النقدية القديم، بتاريخهم الصح */
  (function seedLedgerExp(){
    setTimeout(function(){try{
      var FL='rayeq_seed_led1';
      if(localStorage.getItem(FL))return;
      var rows=[
        ['2026-05','sd_gd1','حولت لغادة — أكل واحتياطي',2000,'2026-05-20'],
        ['2026-06','sd_gd2','حولت لغادة — تحويش اللاب',2000,'2026-06-18']
      ];
      var ch=0;
      rows.forEach(function(x){
        var arr=(wExp(x[0])||[]).slice(),has=0;
        arr.forEach(function(e){if(e&&e.id===x[1])has=1});
        if(!has){arr.push({id:x[1],c:'gd',n:x[2],a:x[3],d:x[4],k:0});wExpPut(x[0],arr);ch++}
      });
      var st=wSet(),cs=(st.cats||[]).slice(),hasC=0;
      cs.forEach(function(c){if(c&&c.id==='gd')hasC=1});
      if(!hasC){cs.push({id:'gd',e:'💸',n:'تحويلات'});st.cats=cs;wSetPut(st)}
      localStorage.setItem(FL,'1');
      if(ch)setTimeout(function(){try{render()}catch(e){}},400);
    }catch(e){}},900);
  })();
  function qTop(){
    var it=qSorted(),h='';
    h+='<div class="h2" style="margin:0 0 6px;display:flex;justify-content:space-between;align-items:center"><span> بنود سريعة</span><button type="button" class="plink" data-qmng="1" style="font-size:13px">تعديل البنود</button></div>';
    h+='<div class="qgrid">';
    it.slice(0,8).forEach(function(q){
      h+='<button type="button" class="qbtn2" data-wk="qi:'+q.id+'"'+(q.pin?' style="background:#DDEBFF;color:#1E4E8C"':'')+'><span>'+esc(q.n)+'</span><small data-qamt="'+q.id+'" style="text-decoration:underline dotted">'+(q.a==null?'حدد السعر':wF(q.a)+' ج')+'</small></button>';
    });
    h+='<button type="button" class="qbtn2" data-qadd="1" style="background:#EFEBFC;color:#4B3F9E"><span>➕ بند جديد</span><small>يتحفظ ويفضل فوق</small></button>';
    h+='</div>';
    h+=wFaint('دوسة واحدة تسجّل المصروف بالتاريخ النهاردة. دوس على السعر اللي تحت الاسم تغيّره.');
    return h;
  }
  window.__qTop=qTop;
  function qManage(){
    var d=document.getElementById('qxov');
    if(!d){d=document.createElement('div');d.id='qxov';d.className='ov';d.innerHTML='<div class="sheet"></div>';document.body.appendChild(d)}
    var it=qItems(),cats=wCats(),h='',i;
    h+='<div class="qh" style="font-size:19px">بنود المصروفات</div><div class="qs">دوس على البند تعدّله، ومسح يمسحه. البنود دي بتظهر فوق في المصروفات وتتسجل بضغطة.</div>';
    h+='<div class="lbl">البند الجديد يتحسب في:</div><div class="pchips" style="padding-bottom:6px">';
    for(i=0;i<cats.length;i++)h+='<button type="button" class="pchip'+(qCat===cats[i][0]?' on':'')+'" data-qcat="'+cats[i][0]+'">'+esc(cats[i][2])+'</button>';
    h+='</div><div id="qxrows"></div>';
    h+='<button type="button" class="prim" data-qadd="1">➕ بند جديد</button>';
    h+='<button type="button" class="back" id="qxclose" style="width:100%;margin-top:8px;padding:12px">إغلاق</button>';
    d.querySelector('.sheet').innerHTML=h;
    var rows='';
    it.forEach(function(q){
      rows+='<div class="wrow" style="display:flex;align-items:center;gap:6px;padding:6px 10px"><button type="button" class="plink" data-qed="'+q.id+'" style="flex:1;text-align:right;font-size:15px;color:#3A3552">'+esc(q.n)+' · '+(q.a==null?'—':wF(q.a)+' ج')+'</button><button type="button" class="plink" data-qdel="'+q.id+'" style="color:#C0392B;font-size:15px">مسح</button></div>';
    });
    d.querySelector('#qxrows').innerHTML=rows||'<div class="qs">لسه مفيش بنود. ضيف أول واحد.</div>';
    d.style.display='flex';
  }
  function qEdit(id){
    var it=qItems(),q=null,i;
    for(i=0;i<it.length;i++)if(it[i].id===id)q=it[i];
    if(!q)return;
    wkOpen('تعديل البند',[{l:'الاسم',v:q.n},{l:'آخر سعر (اختياري)',t:'number',v:q.a==null?'':q.a}],function(v){
      var n=String(v[0]||'').replace(/[<>&"']/g,'').trim();
      if(!n){toast('اكتب الاسم');return false}
      var a=String(v[1]).trim()===''?null:wNum(v[1]);
      var arr=qItems();arr.forEach(function(x){if(x.id===id){x.n=n;x.a=a}});qPut(arr);qManage();toast('اتعدل');
    },function(){qDel(id)},'التعديل بيظهر على طول في البنود السريعة.');
  }
  function qDel(id){
    var arr=qItems().filter(function(x){return x.id!==id});qPut(arr);
    var d=document.getElementById('qxov');if(d&&d.style.display!=='none')qManage();
    toast('اتمسح البند');
  }
  function qAdd(){
    wkOpen('➕ بند جديد',[{l:'الاسم (مثلًا: مواصلات المترو)',v:''},{l:'السعر (اختياري، بيتعدل وقت التسجيل)',t:'number',v:''}],function(v){
      var n=String(v[0]||'').replace(/[<>&"']/g,'').trim();
      if(!n){toast('اكتب الاسم');return false}
      var a=String(v[1]).trim()===''?null:wNum(v[1]);
      var arr=qItems();arr.push({id:'q'+Date.now().toString(36),n:n,c:qCat,a:a,u:1,t:Date.now()});qPut(arr);
      var d=document.getElementById('qxov');if(d&&d.style.display!=='none')qManage();
      toast('اتضاف. هتلاقيه فوق في المصروفات');
    },null,'بيتسجل في: '+(wCat(qCat)?wCat(qCat)[2]:'مشتريات'));
  }
  document.addEventListener('click',function(e){
    var t=e.target;
    while(t&&t!==document.body){
      if(t.getAttribute){
        if(t.getAttribute('data-qmng')){qManage();return}
        if(t.getAttribute('data-qadd')){qAdd();return}
        if(t.getAttribute('data-qed')){qEdit(t.getAttribute('data-qed'));return}
        if(t.getAttribute('data-qdel')){qDel(t.getAttribute('data-qdel'));return}
        if(t.getAttribute('data-qcat')){qCat=t.getAttribute('data-qcat');qManage();return}
        if(t.id==='qxclose'){var d=document.getElementById('qxov');if(d)d.style.display='none';return}
        if(t.getAttribute('data-qamt')){var qi2=t.getAttribute('data-qamt');qItems().forEach(function(x){if(x.id===qi2)qAskAmt(x,null)});e.preventDefault();e.stopImmediatePropagation();return}
      }
      t=t.parentNode;
    }
  },true);
  (function(){
    var st=document.createElement('style');
    st.textContent='.qgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 10px}'
      +'.qbtn2{border:0;border-radius:16px;background:#FFF0C4;color:#8A3B12;padding:12px 10px;font:inherit;text-align:center;box-shadow:0 1px 4px #0001}'
      +'.qbtn2 span{display:block;font-weight:800;font-size:15px;line-height:1.35}.qbtn2 small{display:block;font-size:12px;margin-top:3px;opacity:.75}';
    document.head.appendChild(st);
  })();

  /* ---------- شريط التابات: مثبّت في القاع، ومستحيل يتغطى ---------- */
  (function pinNav(){
    try{
      var st=document.createElement('style');st.id='navpin';
      st.textContent='#nav{position:fixed!important;left:0;right:0;bottom:0;z-index:1000!important;'
        +'max-width:560px;margin:0 auto;padding-bottom:calc(env(safe-area-inset-bottom,0px) + 8px)!important;'
        +'min-height:56px;flex:0 0 auto}'
        +'#main{min-height:0!important;padding-bottom:calc(var(--navh,84px) + 14px)!important}'
        +'#qf{bottom:calc(var(--navh,84px) + 14px)!important}';
      (document.head||document.documentElement).appendChild(st);
    }catch(e){}
    function syncNav(){
      try{
        var n=document.getElementById('nav');if(!n)return;
        var h=Math.round(n.getBoundingClientRect().height);
        if(h>0)document.documentElement.style.setProperty('--navh',h+'px');
      }catch(e){}
    }
    setTimeout(syncNav,200);setTimeout(syncNav,900);setTimeout(syncNav,2200);
    window.addEventListener('resize',syncNav);
    window.addEventListener('orientationchange',syncNav);
    setInterval(syncNav,2500);
  })();

  /* ---------- المشطوب عليه مبيختفيش لوحده + الحذف بإيده ---------- */
  (function keepDone(){
    try{
      window.live=function(){var a=[];for(var k in S.items){var i=S.items[k];if(i&&!i.del&&i.k!=='place'&&i.k!=='cats')a.push(i)}a.sort(function(x,y){return x.cr-y.cr});return a};
      window.liveD=function(){return window.live()};
    }catch(e){}
    function findIt(id){var f=null;for(var k in S.items){var i=S.items[k];if(i&&i.id===id)f=i}return f}
    function sheet(title,text,okLabel,onOk){
      var d=document.getElementById('tdelov');
      if(!d){d=document.createElement('div');d.id='tdelov';d.className='ov';document.body.appendChild(d)}
      d.innerHTML='<div class="sheet"><div class="qh" style="font-size:18px">'+esc(title)+'</div><div class="qs">'+esc(text)+'</div>'
        +'<button type="button" class="prim" id="tdel-ok" style="background:#F6E3E3;color:#8A2B2B">'+esc(okLabel)+'</button>'
        +'<button type="button" class="back" id="tdel-no" style="width:100%;margin-top:8px;padding:12px">إلغاء</button></div>';
      d.style.display='flex';
      d.querySelector('#tdel-ok').onclick=function(){d.style.display='none';onOk()};
      d.querySelector('#tdel-no').onclick=function(){d.style.display='none'};
    }
    function delOne(id){
      var it=findIt(id);if(!it)return;
      sheet('حذف البند','هيتحذف نهائيًا: «'+it.t+'»','احذف',function(){it.del=1;put(it);toast('اتحذف')});
    }
    function doneCount(){var n=0;for(var k in S.items){var i=S.items[k];if(i&&!i.del&&i.done&&i.k!=='place'&&i.k!=='cats')n++}return n}
    function delDone(){
      var n=doneCount();
      if(!n){toast('مفيش حاجة مشطوب عليها');return}
      sheet('حذف كل اللي تم الانتهاء منه','هيتحذف نهائيًا '+ar(n)+' بند. مش هينفع ترجعهم تاني.','احذف '+ar(n),function(){
        for(var k in S.items){var j=S.items[k];if(j&&!j.del&&j.done&&j.k!=='place'&&j.k!=='cats'){j.del=1;S.pend[j.id]=1}}
        persist();render();toast('اتحذف '+ar(n)+' بند');
      });
    }
    window.__tdelDone=delDone;window.__tdelOne=delOne;
    ['rowH','doneRowH'].forEach(function(fn){
      var base=window[fn];if(typeof base!=='function')return;
      window[fn]=function(i){
        var h=base.apply(null,arguments);
        if(!i||!i.id||typeof h!=='string')return h;
        if(h.indexOf('data-tdel="'+i.id+'"')>-1)return h;
        var b='<button class="ed" data-tdel="'+i.id+'" aria-label="حذف" style="color:#C0392B;font-size:12px;font-weight:700">حذف</button>';
        var k=h.lastIndexOf('</div>');
        return k>-1?(h.slice(0,k)+b+h.slice(k)):h;
      };
    });
    var _vWhen=window.vWhen;
    if(typeof _vWhen==='function'){
      window.vWhen=function(){
        var h=_vWhen.apply(null,arguments),n=doneCount();
        if(!n)return h;
        return h+'<button class="back" data-tdeldone="1" style="width:100%;margin:10px 0 4px;padding:12px;background:#F6E3E3;color:#8A2B2B;border-radius:14px;font-weight:700;font-size:15px">احذف كل اللي تم الانتهاء منه ('+ar(n)+')</button>'+wFaint('مفيش حاجة بتتحذف لوحدها. الشطب بيعلّم بس، والحذف بإيدك.');
      };
    }
    document.addEventListener('click',function(e){
      var t=e.target;
      while(t&&t!==document.body){
        if(t.getAttribute){
          if(t.getAttribute('data-tdel')){delOne(t.getAttribute('data-tdel'));e.preventDefault();e.stopImmediatePropagation();return}
          if(t.getAttribute('data-tdeldone')){delDone();e.preventDefault();e.stopImmediatePropagation();return}
        }
        t=t.parentNode;
      }
    },true);
  })();

  /* ---------- إسكات الشبكة: مفيش ادعاء «مفيش نت» ومفيش رسايل سيرفر حمرا ---------- */
  (function quietNet(){
    /* المزامنة بجوجل شيت مش شغالة (التوكن ممنوع)، فكل محاولة كانت بتفشل
       وتقلب علم الفشل اللي الشاشة بتقراه كأنه «مفيش نت». بنوقف المحاولات دي. */
    /* مبنلمسش hasGS: موديول الدواء/الجهات بيتحمّل من خلاله. بنسكت الرسايل بس. */
    var _toast=window.toast;
    if(typeof _toast==='function'){
      window.toast=function(m){
        var s=String(m==null?'':m);
        if(s.indexOf('مش عارف يجيب من السيرفر')>-1||s.indexOf('مفيش نت')>-1||s.indexOf('\ud83d\udcf4')>-1)return;
        return _toast.apply(null,arguments);
      };
    }
    var _render=window.render;
    if(typeof _render==='function'){
      window.render=function(){
        var r=_render.apply(null,arguments);
        try{var ob=document.getElementById('offb');if(ob){ob.style.display='none';ob.textContent=''}}catch(e){}
        return r;
      };
    }
  })();

  /* موديول الدواء بيتخزن في المتصفح، والنسخة القديمة كانت بتقرا بيانات مكسورة.
     لو النسخة المخزنة قديمة، بنمسحها عشان تتحمّل النسخة المصلّحة مرة واحدة. */
  (function fixPharmCache(){
    try{
      var k='brain.mod.pharm.v1',v=localStorage.getItem(k);
      if(v&&v.indexOf('_e?_e.textContent')<0){localStorage.removeItem(k)}
      var k2='brain.mod.cx.v23',v2=localStorage.getItem(k2);
      if(v2&&v2.indexOf('pickPhone')<0){localStorage.removeItem(k2)}
    }catch(e){}
  })();

  /* ---------- ترحيل دفتر النقدية (مرة واحدة على جهازه) ---------- */
  function migLg(){
    if(wGet('cfg|lgmig',null))return null;
    var L=null;
    try{var o=wGet('cfg|lg',null);if(o&&o.l)L=o.l}catch(e){}
    if(!L){try{L=(typeof LGS!=='undefined')?LGS.map(function(x,i){return {id:'lg'+i,d:x[0],n:x[1],r:x[2],p:x[3],c:x[4]}}):[]}catch(e){L=[]}}
    if(!L.length){wPut('cfg|lgmig',{at:Date.now(),n:0});return null}
    var bk={at:Date.now(),n:L.length,ledger:L};
    try{bk.store=localStorage.getItem('brain.track.v1')}catch(e){}
    try{localStorage.setItem('rayeq_lg_backup_v1',JSON.stringify(bk))}catch(e){}
    var paidN=0,paidSum=0,incN=0,incSum=0,phN=0,phSum=0,skipN=0,skipSum=0,i;
    for(i=0;i<L.length;i++){
      var x=L[i],d=String(x.d||''),ym=d.slice(0,7);
      if(!ym)continue;
      if((x.p||0)>0){
        var arr=wExp(ym);arr.push({id:wid(),c:'fix',n:(x.n||'من دفتر النقدية'),a:r2(x.p),d:d,k:0});wExpPut(ym,arr);
        paidN++;paidSum+=x.p;continue;
      }
      if(!((x.r||0)>0))continue;
      var r=wRec(ym),c=x.c||'oth',done=false;
      if(c==='gov'){if(!(r.gov&&r.gov.r>0)){r.gov=r.gov||{};r.gov.r=r2(x.r);wRecPut(ym,r);done=true}}
      else if(c==='inv'){if(!(r.inv&&r.inv.paid)){r.inv=r.inv||{};r.inv.paid=1;r.inv.a=r2(x.r);r.inv.d=d;wRecPut(ym,r);done=true}}
      else if(c==='cc'){if(!(r.cc&&r.cc.pay&&r.cc.pay.a)){r.cc.pay={a:r2(x.r),d:d};wRecPut(ym,r);done=true}}
      else if(c==='kpi'){if(!(r.cc&&r.cc.x>0)){r.cc=r.cc||{sh:[]};r.cc.x=r2(x.r);wRecPut(ym,r);done=true}}
      else if(c==='ph'){r.ph=r.ph||{sh:[]};r.ph.recv=r2((r.ph.recv||0)+x.r);r.ph.recvd=d;wRecPut(ym,r);phN++;phSum+=x.r;continue}
      if(done){incN++;incSum+=x.r}else{skipN++;skipSum+=x.r}
    }
    var res={at:Date.now(),n:L.length,paidN:paidN,paidSum:r2(paidSum),incN:incN,incSum:r2(incSum),phN:phN,phSum:r2(phSum),skipN:skipN,skipSum:r2(skipSum)};
    wPut('cfg|lgmig',res);
    return res;
  }
  /* عائد الـ٤٠ ألف (من دفتر النقدية) ظاهر جوه قسم الاستثمار بكل بياناته */
  function invRows(){
    var L=null;
    try{var o=wGet('cfg|lg',null);if(o&&o.l)L=o.l}catch(e){}
    if(!L){try{L=(typeof LGS!=='undefined')?LGS.map(function(x,i){return {id:'lg'+i,d:x[0],n:x[1],r:x[2],p:x[3],c:x[4]}}):[]}catch(e){L=[]}}
    var out=[];
    L.forEach(function(x){if(x.c==='inv'&&(x.r||0)>0)out.push({d:String(x.d||''),n:String(x.n||''),a:r2(x.r)})});
    out.sort(function(a,b){return a.d<b.d?-1:1});
    return out;
  }
  /* ترحيل عائد الـ٤٠ لشهوره في قسم الاستثمار — مرة واحدة، ومش بيلمس أي شهر متسجل */
  (function invMig40(){
    try{
      if(wGet('cfg|invMig40',null))return;
      var rows=invRows();if(!rows.length){wPut('cfg|invMig40',{at:Date.now(),n:0});return}
      var bk={at:Date.now(),rows:[]};
      rows.forEach(function(r){
        var ym=r.d.slice(0,7);if(!ym)return;
        var rec=wRec(ym);
        bk.rows.push({ym:ym,inv:rec.inv||null});
        if(!(rec.inv&&rec.inv.paid)){rec.inv={paid:1,a:r.a,d:r.d,n:r.n};wRecPut(ym,rec)}
      });
      try{localStorage.setItem('rayeq_inv_backup_v1',JSON.stringify(bk))}catch(e){}
      wPut('cfg|invMig40',{at:Date.now(),n:rows.length});
    }catch(e){}
  })();
  var _vInvP=window.vInvP;
  window.vInvP=function(){
    var h=_vInvP.apply(null,arguments),rows=invRows();
    if(!rows.length)return h;
    var tot=0;rows.forEach(function(r){tot+=r.a});tot=r2(tot);
    var c='<div class="h2" style="margin:12px 0 4px">عائد الـ٤٠ ألف — من دفتر النقدية</div>';
    c+='<div class="wcard">';
    rows.forEach(function(r){
      c+='<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;padding:8px 0;border-bottom:1px solid #F3F1F9">'
        +'<div style="flex:1"><b style="font-size:14.5px">'+esc(r.n)+'</b>'
        +'<div style="font-size:12.5px;color:#8C88A3;margin-top:3px">'+dLabel(r.d)+' · '+wMName(r.d.slice(0,7))+'</div></div>'
        +'<b style="white-space:nowrap">'+wF(r.a)+' ج</b></div>';
    });
    c+='<div style="display:flex;justify-content:space-between;padding:10px 0 2px"><b>إجمالي العائد المسجل</b><b>'+wF(tot)+' ج</b></div>';
    c+=wFaint('التاريخ هو يوم القبض زي ما هو في دفتر النقدية، والمبلغ هو اللي اتقبض. الأصل ٤٠٬٠٠٠ ج فوق.');
    c+='</div>';
    return h+c;
  };
  window.__lgMig=migLg;
  try{if(window.render&&document.getElementById('main'))render()}catch(e){}
})();

/* ===== سجل قانت القديم: الليالي اللي كانت في التطبيق القديم =====
   بتتحط مرة واحدة بس، ولو فيه أي سجل موجود already مش بتلمس حاجة. */
(function(){
  if(window.__RYQ_QSEED)return;window.__RYQ_QSEED=1;
  var K='rayeq_qanet_v1',G='rayeq_qanet_seed_v1';
  try{
    if(localStorage.getItem(G))return;
    var d={recs:[]};
    try{d=JSON.parse(localStorage.getItem(K)||'{"recs":[]}')||{recs:[]}}catch(e){d={recs:[]}}
    if(!d.recs)d.recs=[];
    if(d.recs.length){localStorage.setItem(G,'1');return}
    var SEED=[
      {d:'2026-07-02',segs:[[28,76,29,69]],n:129},
      {d:'2026-07-03',segs:[[30,1,30,60]],n:75,witr:1},
      {d:'2026-07-08',segs:[[31,1,31,34]],n:34},
      {d:'2026-07-15',segs:[[32,1,48,17]],n:1097},
      {d:'2026-07-29',segs:[[48,18,52,49]],n:218,witr:1}
    ];
    d.recs=SEED.concat(d.recs);
    localStorage.setItem(K,JSON.stringify(d));
    localStorage.setItem(G,'1');
  }catch(e){}
})();

/* ===== زرار الرجوع: خطوة واحدة لكل طبقة =====
   كل ضغطة رجوع بتقفل طبقة واحدة بس (شيت، أو شاشة جوه الشاشة، أو رجوع للرئيسية)،
   وبيفضل في تاريخ المتصفح خطوة احتياطية واحدة طول ما فيه طبقات مفتوحة.
   على الرئيسية مفيش خطوات، فالرجوع بيخرج من التطبيق. مفيش لوب ولا شاشة بترجع تفتح. */
(function(){
  if(window.__RYQ_NAV3)return;window.__RYQ_NAV3=1;
  var _top=window.topLayer;
  try{
    window.bkPush=function(){};
    window.topLayer=function(){return null};
    var _toast=window.toast;
    if(typeof _toast==='function'){
      window.toast=function(m){try{if(String(m).indexOf('رجوع تاني')>=0)return}catch(e){}return _toast.apply(this,arguments)};
    }
  }catch(e){}
  function ovs(){var a=[],o,i;try{o=document.querySelectorAll('.ov,#cxov,#qov,#qn')}catch(e){return a}
    for(i=0;i<o.length;i++){var sd=o[i].style.display,on=o[i].classList&&o[i].classList.contains('on');
      if((sd&&sd!=='none')||on)a.push(o[i])}return a}
  function closeOneOv(){
    var a=ovs();
    for(var i=a.length-1;i>=0;i--){
      var x=a[i],b=null;
      try{b=x.querySelector('#qcl')||x.querySelector('[id$="-x"]')}catch(e){}
      if(b){try{b.click();return true}catch(e){}}
      try{x.classList.remove('on')}catch(e){}
      x.style.display='none';return true;
    }
    return false;
  }
  /* طبقة واحدة للقفل: شيت العادة، أو نافذة مفتوحة، أو شاشة جوه أهدافي، أو شاشة جوه الشغل */
  function closer(){
    /* النوافذ الطالعة فوق كل حاجة بتتقفل الأول، مهما كانت الشاشة اللي تحتها */
    if(ovs().length)return closeOneOv;
    try{ if(typeof tab!=='undefined'&&tab==='goals'&&window.IST&&IST.sub&&IST.sub!=='hub'){return function(){IST.sub='hub';istRender()}} }catch(e){}
    try{ if(typeof tab!=='undefined'&&tab==='exp'){ if(wsub&&wsub!=='exp')return function(){wsub='exp';render()}; return function(){tab='home';wsub=null;render()} } }catch(e){}
    try{ if(typeof whEd!=='undefined'&&whEd)return function(){whEd=null;whDraw()} }catch(e){}
    try{ if(typeof SUM!=='undefined'&&SUM)return function(){SUM=false;render()} }catch(e){}
    try{ if(typeof EV!=='undefined'&&EV)return function(){EV=0;render()} }catch(e){}
    try{ if(typeof REP!=='undefined'&&REP)return function(){REP=false;render()} }catch(e){}
    try{ if(typeof HAB!=='undefined'&&HAB)return function(){HAB=null;render()} }catch(e){}
    try{ if(typeof ALLOpen!=='undefined'&&ALLOpen)return function(){ALLOpen=false;render()} }catch(e){}
    try{ if(typeof DTSW!=='undefined'&&DTSW)return function(){DTSW=0;render()} }catch(e){}
    try{ if(typeof sub!=='undefined'&&sub)return function(){sub=null;render()} }catch(e){}
    try{ if(typeof tab!=='undefined'&&tab==='work'&&wsub)return function(){wsub=wUp(wsub);render()} }catch(e){}
    try{ if(typeof tab!=='undefined'&&(tab==='track'||tab==='bad'||tab==='chart'))return function(){tab='hab';render()} }catch(e){}
    try{ if(typeof tab!=='undefined'&&tab==='when'&&whenMode==='place'&&plSel)return function(){plSel=null;render()} }catch(e){}
    try{ if(typeof tab!=='undefined'&&tab==='when'&&whenSel!==dKey(0))return function(){whenSel=dKey(0);render()} }catch(e){}
    try{ if(typeof tab!=='undefined'&&tab!=='home')return function(){tab='home';sub=null;HAB=null;render()} }catch(e){}
    if(typeof _top==='function'){try{return _top()}catch(e){}}
    return null;
  }
  var SENT=0,SKIP=0,born=Date.now();
  function deeper(){try{return !!closer()}catch(e){return false}}
  function sync(){
    if(SKIP){return}
    if(Date.now()-born<1400)return;
    if(deeper()){if(!SENT){SENT=1;try{history.pushState({ryq:1},'')}catch(e){SENT=0}}}
    else if(SENT){SENT=0;SKIP=1;try{history.back()}catch(e){SKIP=0}}
  }
  window.addEventListener('popstate',function(){
    try{BK.last=0}catch(_){}
    if(SKIP>0){SKIP--;return}
    if(!deeper()){SENT=0;return}
    var f=null;try{f=closer()}catch(e){}
    SENT=0;
    if(f){try{f()}catch(e){}}
    setTimeout(function(){ if(deeper()&&!SENT){SENT=1;try{history.pushState({ryq:1},'')}catch(e){SENT=0}} },30);
  });
  var _r=window.render;
  if(typeof _r==='function'){
    window.render=function(){var o=_r.apply(this,arguments);try{sync()}catch(e){}return o};
  }
  try{
    var tmo=null,mo=new MutationObserver(function(){
      clearTimeout(tmo);tmo=setTimeout(function(){try{sync()}catch(e){}},70);
    });
    mo.observe(document.body,{attributes:true,childList:true,subtree:true,attributeFilter:['style','class']});
  }catch(e){}
})();

/* ===== السنة في كل تاريخ =====
   كل الشاشات بتستخدم dLabel، فبنضيف السنة مرة واحدة هنا، وكمان سجل الاستغفار
   اللي كان بيطبع التاريخ خام (٢٠٢٦-١٢-١١) بقى «١١ ديسمبر ٢٠٢٦». */
(function(){
  if(window.__RYQ_YEAR)return;window.__RYQ_YEAR=1;
  var _dl=window.dLabel;
  if(typeof _dl==='function'){
    window.dLabel=function(ds){
      try{
        var p=String(ds).split('-');
        if(p.length<3||!p[0]||!p[1]||!p[2])return _dl(ds);
        return ar(parseInt(p[2],10))+' '+MON[parseInt(p[1],10)-1]+' '+ar(parseInt(p[0],10));
      }catch(e){return _dl(ds)}
    };
  }
  var _il=window.istLog;
  if(typeof _il==='function'){
    window.istLog=function(){
      var h=_il.apply(this,arguments);
      try{h=String(h).replace(/(\d{4})-(\d{2})-(\d{2})/g,function(m){return window.dLabel(m)})}catch(e){}
      return h;
    };
  }
})();

/* ===== تاب «المصروفات» لوحده =====
   بقى شاشة مستقلة في الشريط والرئيسية، واتشال من شاشة الشغل،
   ودفتر النقدية اتشال خلاص، والمصروفات بتتخصم من الدخل في تاب الدخل. */
(function(){
  if(window.__RYQ_EXPTAB)return;window.__RYQ_EXPTAB=1;
  window.vExpTab=function(){
    var ym=wMon();
    try{
      if(!wsub||wsub==='exp'||wsub===''){wsub='exp';return (window.__qTop?window.__qTop():'')+vExpHome(ym)}
      if(String(wsub).indexOf('x:')===0)return vExpCat(wsub.slice(2),ym);
    }catch(e){}
    wsub='exp';return vExpHome(ym);
  };
  var _vw=window.vWork;
  if(typeof _vw==='function'){
    window.vWork=function(){
      var h=_vw.apply(this,arguments)||'';
      try{
        h=h.replace(/<button[^>]*data-wk="go:exp"[\s\S]*?<\/button>/g,'');
        h=h.replace(/<button[^>]*data-wk="go:lg"[\s\S]*?<\/button>/g,'');
      }catch(e){}
      return h;
    };
  }
  var _vi=window.vInc;
  if(typeof _vi==='function'){
    window.vInc=function(ym,I){
      var h=_vi.apply(this,arguments)||'';
      try{
        var ex=wExpTotal(ym),inc=(I&&I.total)||0,net=Math.round((inc-ex)*100)/100;
        h+='<div class="wtot" style="margin-top:10px"><div>إجمالي الدخل</div><b>'+wF(inc)+' ج</b></div>'
          +'<div class="wtot"><div>− المصروفات</div><b style="color:#8A2B2B">'+wF(ex)+' ج</b></div>'
          +'<div class="wtot"><div>الصافي بعد المصروفات</div><b style="font-size:18px">'+wF(net)+' ج</b></div>'
          +wFaint('المصروفات من تاب «المصروفات». أي حاجة تسجلها هناك بتتخصم هنا لوحدها.');
      }catch(e){}
      return h;
    };
  }
})();

/* ===== الإيجار: ٣ بنود + نصيب كل ساكن ===== */
(function(){
  if(window.__RYQ_RENT)return;window.__RYQ_RENT=1;
  function R(){
    var o=wGet('cfg|wk|rent',null)||{};
    var mt=o.mates||[{n:'',a:0},{n:'',a:0}];
    if(!mt.length)mt=[{n:'',a:0},{n:'',a:0}];
    while(mt.length<2)mt.push({n:'',a:0});
    return {m:(o.m==null?5600:o.m),s:(o.s==null?400:o.s),g:(o.g==null?200:o.g),mates:mt};
  }
  function RS(o){wPut('cfg|wk|rent',o)}
  function RP(ym){var o=wGet('cfg|wk|rentp|'+ym,null)||{};var p=o.p||[0,0];while(p.length<2)p.push(0);return {p:p}}
  function RPS(ym,v){wPut('cfg|wk|rentp|'+ym,v)}
  function nm(m,i){return (m.n&&String(m.n).trim())||('ساكن '+(i===0?'١':'٢'))}
  function rentHTML(ym){
    var r=R(),p=RP(ym),tot=r.m+r.s+r.g,paid=(+p.p[0]||0)+(+p.p[1]||0),left=Math.round((tot-paid)*100)/100;
    var h='<div class="sec" style="display:flex;justify-content:space-between;align-items:center"><b>🏠 الإيجار</b>'
      +'<button class="back" style="background:#EFEBFC;color:#4B3F9E" data-rent="set">تعديل</button></div>';
    h+='<div class="qc" style="padding:12px">';
    h+='<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px"><b style="font-size:15px">إجمالي الشهر</b><b style="font-size:20px">'+wF(tot)+' ج</b></div>';
    [['الإيجار',r.m],['صيانة العمارة',r.s],['حارس العمارة',r.g]].forEach(function(x){
      h+='<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #F3F1F9;font-size:14px"><span style="color:#5A5575">'+x[0]+'</span><b>'+wF(x[1])+' ج</b></div>';
    });
    h+='<div style="margin:12px 0 6px;font-weight:800;font-size:14px">دفعوا معايا</div>';
    [0,1].forEach(function(i){
      var a=+p.p[i]||0;
      h+='<div style="display:flex;gap:8px;align-items:center;padding:6px 0">'
        +'<button class="wrow" style="flex:1;background:#F1EFF8;color:#3A3552;padding:9px 10px" data-rent="nm'+i+'"><span>'+esc(nm(r.mates[i],i))+'</span><b style="font-size:12px;color:#8C88A3">'+(r.mates[i].n?'تعديل الاسم':'اكتب الاسم')+'</b></button>'
        +'<button class="wrow" style="min-width:110px;background:'+(a?'#DDF0D2':'#FFF0C4')+';color:'+(a?'#1F5E3C':'#8A3B12')+'" data-rent="p'+i+'"><span>'+wF(a)+' ج</span></button>'
        +'</div>';
    });
    h+='<div style="display:flex;justify-content:space-between;margin-top:10px;padding-top:10px;border-top:1px solid #E7E4F2"><b>الباقي عليك</b><b style="font-size:18px;color:'+(left>0?'#8A2B2B':'#1F5E3C')+'">'+wF(left)+' ج</b></div>';
    h+='<div class="hint" style="margin-top:6px">الإيجار بيتغيّر مرة في السنة تقريبًا (مارس). دوس «تعديل» وغيّر الرقم، والأسماء بتتخزن على موبايلك بس.</div>';
    h+='</div>';
    return h;
  }
  window.__rentHTML=rentHTML;
  var _ve=window.vExpHome;
  if(typeof _ve==='function'){
    window.vExpHome=function(ym){
      var h=_ve.apply(this,arguments);
      try{ if(String(h).indexOf('data-rent="set"')<0) h=String(h).replace('🧾 المصروفات',rentHTML(ym)+'🧾 المصروفات') }catch(e){}
      return h;
    };
  }
  document.addEventListener('click',function(e){
    var t=e.target;
    while(t&&t!==document.body){
      if(t.getAttribute&&t.getAttribute('data-rent')){
        var k=t.getAttribute('data-rent'),r=R(),ym=wMon();
        if(k==='set'){
          wkOpen('الإيجار الشهري',[
            {l:'الإيجار (جنيه)',t:'number',v:r.m},
            {l:'صيانة العمارة',t:'number',v:r.s},
            {l:'حارس العمارة',t:'number',v:r.g}
          ],function(v){
            var m=wNum(v[0]),s=wNum(v[1]),g=wNum(v[2]);
            if(!m){toast('اكتب مبلغ الإيجار');return false}
            r.m=r2(m);r.s=r2(s||0);r.g=r2(g||0);RS(r);render();
          },null,'المجموع بيتحسب لوحده: الإيجار + الصيانة + الحارس.');
        }else if(k==='nm0'||k==='nm1'){
          var i=k==='nm0'?0:1;
          wkOpen('اسم الساكن',[{l:'الاسم',t:'text',v:r.mates[i].n||'',p:'اكتب الاسم'}],function(v){
            r.mates[i].n=String(v[0]||'').trim();RS(r);render();
          },null,'الاسم بيتخزن على موبايلك انت بس، ومش بيتبعت في أي كود.');
        }else if(k==='p0'||k==='p1'){
          var j=k==='p0'?0:1,p=RP(ym);
          wkOpen('اللي دفعه '+nm(r.mates[j],j),[{l:'المبلغ (جنيه)',t:'number',v:(+p.p[j]||0)||''}],function(v){
            var a=wNum(v[0]);p.p[j]=a?r2(a):0;RPS(ym,p);render();
          },null,'بيتسجل في شهر '+wMName(ym)+' وبيتخصم من اللي عليك.');
        }
        e.preventDefault();e.stopImmediatePropagation();return;
      }
      t=t.parentNode;
    }
  },true);
})();

/* ===== أهدافي: مركز بأبواب ===== */
(function(){
  if(window.__RYQ_GOALS)return;window.__RYQ_GOALS=1;
  function TG(){var g=Number(IST.goal||0);return g>0?g:1000000}
  window.__istGoal=TG;
  var _ic=window.istCard;
  if(typeof _ic==='function'){
    window.istCard=function(){
      var h=_ic.apply(this,arguments)||'';
      var tot=istSum(IST.days),tg=TG(),p=Math.min(100,Math.round(tot/tg*100)),left=Math.max(0,tg-tot);
      var card='<div class="gcard" style="padding:14px 14px 12px">'
        +'<div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:15px">🎯 الهدف: '+istAr(tg)+'</b><span style="font-size:12.5px;color:#8C88A3">'+istAr(p)+'٪</span></div>'
        +'<div class="gbar" style="margin:9px 0 8px"><i style="width:'+p+'%"></i></div>'
        +'<div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;color:#7A6A4A;font-weight:700"><span>فاضل '+istAr(left)+'</span>'
        +'<button class="back" style="background:#F1EFF8;color:#3A3552" data-ist="goal">تعديل الهدف</button></div></div>';
      return card+h;
    };
  }
  var _ia=window.istAct;
  window.istAct=function(a){
    if(a==='hub'){IST.sub='hub';istRender();return}
    if(a==='qanet'){
      try{
        tab='hab';render();
        setTimeout(function(){
          var b=document.getElementById('qopen');
          if(b)b.click();
          else if(window.__qanetOpen)window.__qanetOpen();
        },60);
      }catch(e){}
      return;
    }
    if(a==='goal'){
      wkOpen('هدف الاستغفار',[{l:'الهدف (استغفار)',t:'number',v:TG()}],function(v){
        var g=wNum(v[0]);if(!g){toast('اكتب رقم الهدف');return false}
        IST.goal=Math.round(g);istSave();istRender();
      },null,'الرقم اللي وصلته مش بيتغير خالص — الهدف بس هو اللي بيتغير.');
      return;
    }
    return _ia.apply(this,arguments);
  };
  function tile(sub,ic,t,s,bg,fg){
    return '<button data-ist="sub:'+sub+'" style="background:'+bg+';color:'+fg+'"><span style="display:block;font-size:26px;line-height:1.2">'+ic+'</span>'
      +'<b style="display:block;font-size:15px;margin-top:2px">'+t+'</b>'
      +'<small style="display:block;font-size:12px;font-weight:600;opacity:.7;margin-top:4px">'+s+'</small></button>';
  }
  var GENTER=0;
  window.vGoals=function(){
    if(!GENTER){GENTER=1;IST.sub='hub'}
    if(!IST.sub)IST.sub='hub';
    if(IST.sub==='ctr')istPull(0);
    var h='<div class="glt">🎯 أهدافي</div>';
    if(IST.sub==='hub'){
      var tot=istSum(IST.days),tg=TG();
      h+='<div class="hmg">';
      h+=tile('ctr','🕌','مليون استغفار',istAr(tot)+' من '+istAr(tg),'#D8F1DF','#1F5E3C');
      h+=tile('qanet','📿','قانت','سجل قيام الليل','#E7F3E9','#052b14');
      h+=tile('log','📅','سجل الاستغفار','يوم بيوم','#E7E1FF','#4B3F9E');
      h+=tile('q','🧭','خطتي','برنامجك الشخصي','#FFF1BF','#7C4A03');
      h+='</div>';
      h+='<div class="hint" style="text-align:center">دوس على أي باب، وزرار الرجوع في الموبايل بيرجعك هنا.</div>';
      return h;
    }
    h+='<button class="back" data-ist="hub" style="margin:0 0 10px;background:#F1EFF8;color:#3A3552">‹ رجوع للأهداف</button>';
    h+=IST.sub==='log'?istLog():(IST.sub==='q'?vQ():istCard());
    return h;
  };
})();
