var SAFETY={"text": "لو المشاعر الثقيلة (حزن، يأس، قلق) مستمرة أو بتأثر على نومك وشغلك، اتكلم مع شخص تثق فيه أو متخصص نفسي. ده من الأخذ بالأسباب مش ضعف إيمان. لو عندك أي أفكار لإيذاء نفسك، كلم حد فورًا أو اطلب طوارئ. الخط الساخن الوطني للصحة النفسية في مصر كما هو منشور على موقع منظمة الصحة العالمية لشرق المتوسط: 08008880700 (على مدار الساعة).", "url": "https://www.emro.who.int/mhps/ar/mental_health_professionals.html"};
var HAB=null,NOPEN={},ALLOpen=false,REP=false;
try{NOPEN=JSON.parse(localStorage.getItem('brain.nopen')||'{}')||{}}catch(e){NOPEN={}}
function nsave(){try{localStorage.setItem('brain.nopen',JSON.stringify(NOPEN))}catch(e){}}

/* ---------- العادات اليومية: صفحة رئيسية + مخطط زمني + تقييم ---------- */
var CHR='all',MON=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function hbBar(h){if(REP||DTSW)return h;return '<button class="hback" data-hb="hab">‹ العادات اليومية</button>'+h}
function dkey(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function tgd(ds,f){var r=T[ds+'|'+f];return r?(Number(r.v)||0):0}
function doneD(ds,id){var v=tgd(ds,id);if(id.indexOf('p_')===0)return v===1||v===2;if(isCounter(id))return v>=ctgt(id);if(isTier(id))return v>0;return v===1}
function goodIdsFor(ds){var d=new Date(ds+'T12:00:00'),t=(DTM[ds]&&DTN[DTM[ds]])?DTM[ds]:DTW[d.getDay()],o=ITEMS[t]||{},a=[],s;for(s in o)o[s].forEach(function(x){a.push(x)});return a}
function dayStat(ds){
  var ids=goodIdsFor(ds),done=0,no=0,i;
  for(i=0;i<ids.length;i++){if(doneD(ds,ids[i]))done++;else if(tgd(ds,ids[i])===-2)no++}
  var av=0,sl=0;for(i=0;i<NEG.length;i++){var v=tgd(ds,NEG[i][0]);if(v===1)av++;else if(v===-1)sl++}
  return {g:(done>0||no>0)?{done:done,tot:ids.length,rate:ids.length?done/ids.length:0}:null,b:(av+sl>0)?{av:av,sl:sl,share:av/(av+sl)}:null}}
function firstRecDate(){var min=null,k;for(k in T){var r=T[k];if(!r||!r.id||String(r.id).indexOf('cfg')===0)continue;var p=String(r.id).split('|');if(p.length<2||!/^\d{4}-\d\d-\d\d$/.test(p[0]))continue;if(!(Number(r.v)||0))continue;if(!min||p[0]<min)min=p[0]}return min}
function chDays(){
  var end=new Date();end.setHours(12,0,0,0);var out=[],n,st;
  if(CHR==='7')n=7;else if(CHR==='30')n=30;else{var f=firstRecDate();if(!f)return [];st=new Date(f+'T12:00:00');n=Math.round((end-st)/86400000)+1;if(n<1)n=1}
  for(var i=n-1;i>=0;i--){var d=new Date(end.getTime()-i*86400000);out.push(dkey(d))}
  return out}
function dLabel(ds){var p=ds.split('-');return ar(parseInt(p[2],10))+' '+MON[parseInt(p[1],10)-1]}
function mean(a){var s=0;for(var i=0;i<a.length;i++)s+=a[i];return a.length?s/a.length:0}
function dw(n){return ar(n)+' '+(n===1?'يوم':n===2?'يومين':n<=10?'أيام':'يوم')}
function pc(x){return ar(Math.round(x*100))+'٪'}
function chStats(kind,days){
  var vals=[],rec=[],i,ids={},cnt={};
  for(i=0;i<days.length;i++){var st=dayStat(days[i]),x=kind==='g'?st.g:st.b;
    if(x){rec.push(days[i]);vals.push(kind==='g'?x.rate:x.share)}else vals.push(null)}
  var R=vals.filter(function(v){return v!==null}),n=R.length,S={n:n,span:days.length,vals:vals,rec:rec};
  S.avg=mean(R);
  if(n>=6){var h=Math.floor(n/2);S.a=mean(R.slice(0,h));S.b=mean(R.slice(n-h));S.d=S.b-S.a;S.lab=S.d>=0.1?'up':(S.d<=-0.1?'down':'flat')}
  var best=0,run=0,cur=0;for(i=0;i<vals.length;i++){if(vals[i]!==null){run++;if(run>best)best=run}else run=0}
  var j=vals.length-1;if(j>=0&&vals[j]===null)j--;for(;j>=0&&vals[j]!==null;j--)cur++;
  S.longest=best;S.cur=cur;
  var tot={},tot2={};
  for(i=0;i<days.length;i++){var d=days[i];
    if(kind==='g'){goodIdsFor(d).forEach(function(id){if(doneD(d,id))tot[id]=(tot[id]||0)+1})}
    else NEG.forEach(function(g){var v=tgd(d,g[0]);if(v===-1)tot[g[0]]=(tot[g[0]]||0)+1;else if(v===1)tot2[g[0]]=(tot2[g[0]]||0)+1})}
  function top(o){var bk=null,bv=0,k;for(k in o)if(o[k]>bv){bv=o[k];bk=k}return bk?[bk,bv]:null}
  var t1=top(tot),t2=top(tot2);
  var nm=function(id){if(LAB&&LAB[id])return LAB[id][1];for(var q=0;q<NEG.length;q++)if(NEG[q][0]===id)return NEG[q][1];return id};
  if(kind==='g'){if(t1&&t1[1]>=2)S.top=[nm(t1[0]),t1[1]]}
  else{if(t1)S.slip=[nm(t1[0]),t1[1]];if(t2&&t2[1]>=2)S.best=[nm(t2[0]),t2[1]];var a=0,b=0;for(i=0;i<days.length;i++){var s2=dayStat(days[i]).b;if(s2){a+=s2.av;b+=s2.sl}}S.av=a;S.sl=b}
  return S}
function assess(kind,S){
  var L=[],g=kind==='g';
  if(S.n===0)return ['لسه مفيش تسجيل في المدة دي، فمش هقدر أقيّم. أول يوم تسجله بيبدأ الرسمة.'];
  if(S.n<3)return ['سجّلت '+dw(S.n)+' بس في المدة دي، فلسه بدري أحكم على اتجاه. كمّل كام يوم وارجع شوف الرسمة.'];
  var reg=S.n/S.span;
  L.push('سجّلت '+dw(S.n)+' من '+dw(S.span)+' ('+pc(reg)+'). '+(g?'متوسط اللي خلصته في الأيام المسجلة: '+pc(S.avg)+'.':'في الأيام دي تجنبت '+ar(S.av)+' مرة وعملت '+ar(S.sl)+' مرة (نسبة التجنب '+pc(S.avg)+').'));
  if(S.lab){var w=g?'متوسطك':'نسبة التجنب';
    if(S.lab==='up')L.push('في النص الأول '+w+' كان '+pc(S.a)+' وفي النص التاني '+pc(S.b)+'. ده تقدم حقيقي.');
    else if(S.lab==='down')L.push('في النص الأول '+w+' كان '+pc(S.a)+' وفي النص التاني '+pc(S.b)+'. نزل شوية.');
    else L.push('في النص الأول '+w+' كان '+pc(S.a)+' وفي النص التاني '+pc(S.b)+'. تقريبًا ثابت.')}
  else L.push('الأيام المسجلة لسه قليلة عشان أقول لو فيه تقدم أو تراجع. من ٦ أيام مسجلة أقدر أقارن.');
  if(S.longest>=2)L.push('أطول فترة سجّلت فيها أيام ورا بعض: '+dw(S.longest)+(S.cur>=2?'، وحاليًا ماشي في '+dw(S.cur)+' ورا بعض.':'.'));
  if(g&&S.top)L.push('أكتر عادة التزمت بيها: '+S.top[0]+' ('+ar(S.top[1])+' مرة).');
  if(!g){if(S.slip)L.push('أكتر حاجة زلّيت فيها: '+S.slip[0]+' ('+ar(S.slip[1])+' مرة).');if(S.best)L.push('وأكتر حاجة اتجنبتها: '+S.best[0]+' ('+ar(S.best[1])+' مرة).')}
  var adv;
  if(S.lab==='up')adv=g?'كمّل بنفس الإيقاع، وثبّت اللي ماشي قبل ما تزود حاجة جديدة.':'كمّل بنفس الطريقة. اللي نجح معاك لحد دلوقتي خلّيه زي ما هو.';
  else if(S.lab==='down')adv=g?'ده بيحصل لأي حد ومش معناه إنك ضيّعت اللي فات. ارجع لأصغر عادة عندك واعملها بس، والباقي هييجي واحدة واحدة.':'مفيش لوم، والزلّة مش بتمسح اللي فات. لاحظ إمتى بتحصل، وحط بديل صغير في نفس الوقت، وكمّل من بكرة.';
  else if(S.lab==='flat')adv=g?'ثابت، والثبات نفسه إنجاز. لو عايز تتحرك، اختار عادة واحدة بس وزوّدها خطوة صغيرة.':'ثابت، ودي قاعدة كويسة تبني عليها. اختار حاجة واحدة بس تحاول تقلل زلّتها الأسبوع ده.';
  else adv='كمّل تسجّل كام يوم كمان وهبقى أدق في التقييم.';
  L.push(adv);
  if(reg<0.5)L.push('ولاحظ إن التسجيل متقطع شوية، والرسمة مبنية على اللي سجلته بس. تسجيل سريع قبل النوم يكفي، وهيخلي الصورة أوضح.');
  else L.push('وشكرًا إنك بتسجّل بانتظام، ده أكبر جزء من الشغل.');
  return L}
function barsFor(kind,days,S){
  var weekly=(CHR==='all'&&days.length>45),bars=[],i;
  if(!weekly){for(i=0;i<days.length;i++){var st=dayStat(days[i]);bars.push({d:days[i],g:kind==='g'?st.g:null,b:kind==='b'?st.b:null})}
    return {bars:bars,note:'كل عمود = يوم'}}
  var blocks=[];for(i=0;i<days.length;i+=7)blocks.push(days.slice(i,i+7));
  if(blocks.length>26)blocks=blocks.slice(blocks.length-26);
  blocks.forEach(function(bl){var rs=[],av=0,sl=0;bl.forEach(function(d){var st=dayStat(d);if(kind==='g'){if(st.g)rs.push(st.g.rate)}else if(st.b){av+=st.b.av;sl+=st.b.sl}});
    if(kind==='g')bars.push({d:bl[0],g:rs.length?{rate:mean(rs)}:null});else bars.push({d:bl[0],b:(av+sl)?{share:av/(av+sl)}:null})});
  return {bars:bars,note:'كل عمود = أسبوع (متوسط الأيام المسجلة)'}}
function chartH(kind,days,S){
  var B=barsFor(kind,days,S),H=96,h='<div class="chbox">';
  B.bars.forEach(function(x){
    if(kind==='g'){var r=x.g?x.g.rate:null;h+='<div class="chc">'+(r===null?'<i class="chn"></i>':'<i class="chg" style="height:'+Math.max(5,Math.round(r*H))+'px"></i>')+'</div>'}
    else{var sh=x.b?x.b.share:null;h+='<div class="chc">'+(sh===null?'<i class="chn"></i>':'<i class="chr" style="height:'+Math.round((1-sh)*H)+'px"></i><i class="chb" style="height:'+Math.max(0,Math.round(sh*H))+'px"></i>')+'</div>'}});
  h+='</div><div class="chax"><span>'+dLabel(B.bars[0].d)+'</span><span>'+B.note+'</span><span>النهاردة</span></div>';
  h+='<div class="chlg">'+(kind==='g'?'<b style="background:#4CC38A"></b> اللي خلصته من عاداتك  <b style="background:#D8D5E6"></b> يوم من غير تسجيل':'<b style="background:#6FA8F0"></b> تجنبتها  <b style="background:#E58B8B"></b> عملتها  <b style="background:#D8D5E6"></b> يوم من غير تسجيل')+'</div>';
  return h}
function vChart(){
  var days=chDays(),h='<button class="hback" data-hb="hab">‹ العادات اليومية</button><div class="h2" style="margin:2px 0 6px">📈 المخطط الزمني</div>';
  h+='<div class="chips"><button class="chip'+(CHR==='7'?' on':'')+'" style="background:#E4E1F0" data-cr="7">آخر ٧ أيام</button><button class="chip'+(CHR==='30'?' on':'')+'" style="background:#E4E1F0" data-cr="30">آخر ٣٠ يوم</button><button class="chip'+(CHR==='all'?' on':'')+'" style="background:#E4E1F0" data-cr="all">كل المدة</button></div>';
  if(!days.length)return h+'<div class="empty"><b>📈</b>لسه مفيش أي تسجيل. سجّل أول يوم وهتبدأ الرسمة.</div>';
  ['g','b'].forEach(function(k){var S=chStats(k,days),A=assess(k,S);
    h+='<div class="chcard"><div class="chtt">'+(k==='g'?'✅ العادات الحلوة':'🌿 العادات اللي بتتجنبها')+'</div>';
    h+=S.n?chartH(k,days,S):'<div class="empty" style="padding:8px"><i>مفيش تسجيل في المدة دي</i></div>';
    h+='<div class="chas"><b>تقييمي 🤍</b>'+A.map(function(x){return '<p>'+esc(x)+'</p>'}).join('')+'</div></div>'});
  h+='<div class="dfoot">التقييم بيتحسب من اللي سجلته بس، ومش حكم عليك. الأرقام كلها من تسجيلاتك.</div>';
  return h}
function vHabHome(){
  var t=dayType(),ids=dayIds(),dn=dayDone(),a=0,r=0,i;
  for(i=0;i<NEG.length;i++){var v=tget(NEG[i][0]);if(v===1)a++;else if(v===-1)r++}
  if(SUM)return vSum(); if(NOWIN)return '<button class="hback" data-nowx="1">‹ رجوع للعادات</button>'+vNow(); return dbarH()+nowBarH()+'<div class="hbg">'
   +'<button class="hbig" style="background:#D8F1DF;color:#1F5E3C" data-hb="track"><span>✅</span>عادات حلوة / كويسة<small>'+dayWord()+': خلصت '+ar(dn)+' من '+ar(ids.length)+'</small></button>'
   +'<button class="hbig" style="background:#DDEBFF;color:#1E4E8C" data-hb="bad"><span>🌿</span>عادات بتجنبها<small>'+dayWord()+': تجنبت '+ar(a)+' من '+ar(NEG.length)+(r?' · عملت '+ar(r):'')+'</small></button>'
   +'<button class="hbig" style="background:#E7E1FF;color:#4B3F9E" data-hb="chart"><span>📈</span>مخطط زمني<small>تقدم ونزول وثبات، مع تقييمي لك</small></button>'
   +'<div class="hbrow"><button data-hnew="1">➕ عادة حلوة جديدة</button><button data-nnew="1">➕ عادة بتجنبها جديدة</button></div></div>'}
function nOpen(id){var isNew=id==='new',nm='';if(!isNew){var C=cfgGet();(C.n||[]).forEach(function(x){if(x[0]===id)nm=x[1]})}
  nEd=id;$('hq-n').value=nm;$('hq-t').textContent=isNew?'➕ عادة بتجنبها جديدة':'✏️ تعديل العادة';$('hq-del').style.display=isNew?'none':'';$('hq').style.display='flex'}
var nEd=null;
function nClose(){$('hq').style.display='none';nEd=null}
function nSave(){var nm=($('hq-n').value||'').replace(/[<>&"']/g,'').replace(/^\s+|\s+$/g,'');if(!nm||!nEd){toast('اكتب اسم العادة الأول');return}
  var C=cfgGet();C.n=C.n||[];if(nEd==='new')C.n.push(['nc_'+Date.now().toString(36),nm.slice(0,40)]);else C.n.forEach(function(x){if(x[0]===nEd)x[1]=nm.slice(0,40)});
  CFG=C;cfgSave();var was=nEd;nClose();toast(was==='new'?'اتضافت العادة':'اتحفظت')}
function nDel(){if(!nEd||nEd==='new')return;var C=cfgGet(),id=nEd,prev=JSON.stringify(C.n||[]);C.n=(C.n||[]).filter(function(x){return x[0]!==id});CFG=C;cfgSave();nClose();
  toast('اتمسحت العادة (تسجيلاتها القديمة محفوظة)',function(){var C2=cfgGet();C2.n=JSON.parse(prev);CFG=C2;cfgSave()})}

/* ---------- الشغل: دخل ومصروفات ---------- */
var wFromA=0,wsub='',wM=null,wItem='',wForm=null,MONS=MON;
function wUp(x){if(x==='brief'||x==='lg')return '';if(/^(cc|ph|gov|inv)$/.test(x))return 'inc';if(x.indexOf('x:')===0)return 'exp';return ''}
function wNum(v){v=String(v==null?'':v).replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)}).replace(/[٫]/g,'.').replace(/[٬,\s]/g,'');var n=parseFloat(v);return isFinite(n)?n:0}
function r2(n){return Math.round(n*100)/100}
function wF(n){n=r2(n||0);var neg=n<0;n=Math.abs(n);var p=String(n).split('.'),i=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,'٬');return (neg?'-':'')+ar(i)+(p[1]?'٫'+ar(p[1]):'')}
function wMon(){return wM||(wM=dkey(new Date()).slice(0,7))}
function wMShift(ym,d){var p=ym.split('-'),y=+p[0],m=+p[1]-1+d;y+=Math.floor(m/12);m=((m%12)+12)%12;return y+'-'+('0'+(m+1)).slice(-2)}
function wMName(ym){var p=ym.split('-');return MONS[+p[1]-1]+' '+ar(p[0])}
function wGet(id,def){var r=T[id];if(r&&r.x){try{var o=JSON.parse(r.x);if(o)return o}catch(e){}}return def}
window.pxStore={get:function(){return wGet('cfg|px|mk',null)},set:function(v){var r=T['cfg|px|mk']||{id:'cfg|px|mk'};r.v=1;r.x=JSON.stringify(v);r.u=Date.now();T['cfg|px|mk']=r;Tpend['cfg|px|mk']=1;tpersist();tsync()}};
function wPut(id,o){var r=T[id]||{id:id};r.v=1;r.x=JSON.stringify(o);r.u=Date.now();T[id]=r;Tpend[id]=1;tpersist();render();tsync()}
var WDEF={cc:{b:1650,d:26,t:1000,days:[4,5,6,0],raise:10,ins:234.41},qi:[],sv:{t:null},ph:{b:1200,d:26,t:1000,days:[]},gov:{max:7832,min:6515},inv:{p:40000,start:''},rent:{tot:5600,n:3},cats:[]};
function wSet(){var o=wGet('cfg|wk|set',{}),r=JSON.parse(JSON.stringify(WDEF)),k,j;for(k in o){if(r[k]&&typeof r[k]==='object'&&!Array.isArray(r[k])){for(j in o[k])r[k][j]=o[k][j]}else r[k]=o[k]}return r}
function wSetPut(st){wPut('cfg|wk|set',st)}
function wRec(ym){var r=wGet('cfg|wk|m|'+ym,null)||{};r.cc=r.cc||{sh:[]};var seedPh=(ym==='2026-11'&&(!r.ph||!r.ph.sd)&&(!r.ph||!r.ph.sh||!r.ph.sh.length));r.ph=r.ph||{sh:[]};if(seedPh){r.ph.sd=1;if(r.ph.ded==null)r.ph.ded=613}if(seedPh)r.ph.sh=[{id:'nv1',d:'2026-11-06',i:'11:39',od:'2026-11-06',to:'14:16',o:1},{id:'nv2',d:'2026-11-13',i:'11:28',od:'2026-11-13',to:'17:03',o:1},{id:'nv3',d:'2026-11-20',i:'11:30',od:'2026-11-20',to:'17:00',o:1},{id:'nv4',d:'2026-11-27',i:'11:32',od:'2026-11-27',to:'16:00',o:1}];r.gov=r.gov||{};r.inv=r.inv||{};r.cc.sh=r.cc.sh||[];r.ph.sh=r.ph.sh||[];if(ym==='2026-12'&&r.cc.pay===undefined)r.cc.pay={a:1150,d:'2026-12-01'};return r}
function wRecPut(ym,r){wPut('cfg|wk|m|'+ym,r)}
function wExp(ym){return wGet('cfg|wk|e|'+ym,[])}
function wExpPut(ym,a){wPut('cfg|wk|e|'+ym,a)}
function wid(){return 'w'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)}
function wTs(d,t){if(!d||!t)return null;var x=new Date(d+'T'+t+':00');return isNaN(x)?null:x.getTime()}
function wMin(sh){if(!sh.o||!sh.to)return null;var a=wTs(sh.d,sh.i),b=wTs(sh.od||sh.d,sh.to);if(a==null||b==null)return null;var m=Math.round((b-a)/60000);return m>0?m:null}
function t12(t){var p=String(t||'').split(':');if(p.length<2)return ar(t||'');var H=parseInt(p[0],10),M=p[1];if(isNaN(H))return ar(t);var ap=H<12?'ص':'م',h=H%12;if(h===0)h=12;return ar(h)+':'+ar(M)+' '+ap}
function wHM(m){var h=Math.floor(m/60),mm=m%60;return (h?ar(h)+' س ':'')+(mm||!h?ar(mm)+' د':'')}
function wBase(job,ym){var st=wSet(),b=st[job].b,keys=[],i;
  for(var k in T){if(k.indexOf('cfg|wk|m|')===0)keys.push(k.slice(9))}
  keys.sort();var found=null;for(i=0;i<keys.length;i++){if(keys[i]<=ym){var r=wRec(keys[i]);if(r[job]&&r[job].b!=null)found=r[job].b}}
  return found!=null?found:b}
function wJob(job,ym){
  var st=wSet(),r=wRec(ym)[job],b=wBase(job,ym),d=st[job].d||26,rate=b/d,min=0,n=0,i;
  for(i=0;i<r.sh.length;i++){var m=wMin(r.sh[i]);if(m){min+=m;n++}}
  var hp=r2(min/60*rate),t=(r.t!=null)?r.t:st[job].t,tu=(t==null),tr=(r.sh.length&&!tu?t:0),x=r.x||0;
  var dd=(job==='ph'&&r.ded!=null)?r.ded:0,tot0=r2(hp+tr+x),ins=(job==='cc'&&st.cc.ins!=null&&(r.sh.length||tot0>0))?st.cc.ins:0;return {b:b,d:d,rate:rate,min:min,n:n,hp:hp,t:t,tu:tu,tr:tr,x:x,gross:tot0,ins:ins,ded:dd,dedu:(job==='ph'&&r.ded==null&&r.sh.length>0),total:r2(tot0-ins-dd),sh:r.sh,raw:r}}
function wInv(ym){var r=wRec(ym).inv;return r.paid?(r.a||0):0}
function wGov(ym){return wRec(ym).gov.r||0}
function wIncome(ym){var c=wJob('cc',ym),p=wJob('ph',ym),g=wGov(ym),v=wInv(ym);var iv=wRec(ym).inv;return {cc:c.total,ph:p.total,gov:g,inv:v,part:!!((p.tu&&p.sh.length)||p.dedu||(iv.paid&&!iv.a)),total:r2(c.total+p.total+g+v)}}
var WCATS=[['fix','🏠','ثابتة (إيجار وغيره)','#FFE8D6'],['tr','🚌','مواصلات','#DDEBFF'],['fd','🍲','أكل ثابت','#DDF0D2'],['sp','🧴','مكملات','#E6DDF8'],['md','💊','أدوية','#FFE0EC'],['pc','🛒','مشتريات (حاجة حاجة)','#FFF0C4']];
function wCats(){var c=WCATS.map(function(x){return x.slice()}),st=wSet(),i,cols=['#FFF0C4','#D9F2EE','#FCE3C9','#D4EAF9'];(st.cats||[]).forEach(function(x,i2){c.push([x.id,x.e||'🧾',x.n,cols[i2%4]])});
  var ov=(st.catov||{});c.forEach(function(x){if(ov[x[0]]){if(ov[x[0]].n)x[2]=ov[x[0]].n}});return c}
function wCat(id){var c=wCats();for(var i=0;i<c.length;i++)if(c[i][0]===id)return c[i];return null}
function wExpTotal(ym,cat){var a=wExp(ym),t=0;a.forEach(function(e){if(!cat||e.c===cat)t+=e.a||0});return r2(t)}
function wMBar(){return '<div class="wmb"><button data-wk="mm:-1" aria-label="الشهر اللي قبله">›</button><b>'+wMName(wMon())+'</b><button data-wk="mm:1" aria-label="الشهر اللي بعده">‹</button></div>'}
function wBack(to,label){return '<button class="hback" data-wk="go:'+to+'">‹ '+label+'</button>'}
function wFaint(t){return '<div class="wfm">'+t+'</div>'}
function wOpenShift(job){var ym=dkey(new Date()).slice(0,7),o=null;[ym,wMShift(ym,-1)].forEach(function(mm){wRec(mm)[job].sh.forEach(function(x){if(!x.o)o=[mm,x]})});return o}
function wDoneToday(job){var n=wToday(),r=wRec(n.slice(0,7))[job],x=null,i;for(i=0;i<r.sh.length;i++){var q=r.sh[i];if(q.o&&q.to&&q.d===n&&wMin(q))x=q}if(!x)for(i=0;i<r.sh.length;i++){var q2=r.sh[i];if(q2.o&&q2.to&&q2.od===n&&wMin(q2))x=q2}return x?'خلصت النهاردة · '+t12(x.i)+' ← '+t12(x.to)+' ('+wHM(wMin(x))+')':'لسه ما دخلتش النهاردة'}
function wAttCard(){
  var h='<div class="wcard" style="background:#EAF4FF">'
   +'<div style="font-weight:800;font-size:16px;margin-bottom:2px">⏱️ الحضور والانصراف</div>';
  [['ph','🏪 صيدلية د. تامر'],['cc','🎧 الكول سنتر']].forEach(function(j){
    var o=wOpenShift(j[0]);
    h+='<div class="wkln"><div data-wk="goa:'+j[0]+'" style="flex:1;cursor:pointer"><b>'+j[1]+' ‹</b><small>'+(o?'داخل من '+t12(o[1].i)+' · '+dLabel(o[1].d):wDoneToday(j[0]))+'</small></div>'
      +(o?'<button style="background:#E8A93B;color:#2B2A3A" data-wk="out:'+j[0]+'">🏁 خرجت</button>'
         :'<button style="background:#3FA796;color:#fff" data-wk="in:'+j[0]+'">⏱️ دخلت</button>')
      +'</div>';
  });
  h+='<button class="wrow" data-wk="go:att" style="margin-top:6px"><span>📋 سجل الحضور (كل الأيام)</span><b>‹</b></button>';
  h+='<button class="wrow" data-wk="go:pay" style="margin-top:5px"><span>💵 المرتب — هاخد كام وهخصم كام</span><b>‹</b></button>';
  return h+'</div>';
}
function lgSumM(ym,cats){var t=0;lgGet().forEach(function(x){if((x.r||0)&&x.d&&String(x.d).slice(0,7)===ym&&cats.indexOf(x.c)>=0)t+=x.r});return r2(t)}
function vPay(){
  var ym=wMon(),h=wBack('','الشغل')+'<div class="h2" style="margin:0 0 6px">💵 المرتب</div>'+wMBar();
  [['ph','🏪 صيدلية د. تامر',['ph']],['cc','🎧 الكول سنتر',['cc','kpi']]].forEach(function(j){
    var job=j[0],J=wJob(job,ym),n=J.sh.length,got=lgSumM(ym,j[2]),pay=(job==='cc'?wRec(ym).cc.pay:null);
    h+='<div class="wcard"><div style="font-weight:800;font-size:16px">'+j[1]+' — '+wMName(ym)+'</div>';
    if(!n){
      h+='<div class="wfm" style="margin:6px 0 8px">مفيش حضور مسجل الشهر ده، فمفيش حاجة أحسبها. سجّل الأيام الأول.</div>'
       +'<button class="prim" style="background:#3FA796;margin:0" data-wk="go:att">⏱️ الحضور والانصراف</button>';
    }else{
      h+='<div class="pslip">'
       +'<div class="pl"><span>الأيام</span><b>'+ar(n)+' يوم</b></div>'
       +'<div class="pl"><span>الساعات</span><b>'+wHM(J.min)+'</b></div>'
       +'<div class="pl"><span>سعر الساعة ('+wF(J.b)+' ÷ '+ar(J.d)+')</span><b>'+wF(J.rate)+' ج</b></div>'
       +'<div class="pl"><span>قيمة الساعات</span><b>'+wF(J.hp)+' ج</b></div>'
       +(job==='cc'&&J.x?'<div class="pl"><span>KPIs</span><b>+ '+wF(J.x)+' ج</b></div>':'')
       +'<div class="pl"><span>بدل مواصلات</span><b>'+(J.tu?'غير محدد':'+ '+wF(J.tr)+' ج')+'</b></div>'
       +(job==='cc'?'<div class="pl"><span>تأمين (بيتخصم)</span><b>'+(J.ins?'− '+wF(J.ins)+' ج':'—')+'</b></div>':'')
       +(job==='ph'?'<div class="pl"><span>مشتريات من الصيدلية (بتتخصم)</span><b>'+(J.ded?'− '+wF(J.ded)+' ج':(J.dedu?'غير محدد':'—'))+'</b></div>':'')
       +'</div><div class="pnet">الصافي '+wF(J.total)+' ج'+(J.part?' <small>جزئي</small>':'')+'</div>';
    }
    h+='<div class="pget">اللي استلمته في '+wMName(ym)+': '+(got?wF(got)+' ج':'مفيش مسجل')
      +(job==='cc'&&pay&&pay.a!=null?' · نزل حسابك '+wF(pay.a)+' ج'+(pay.d?' ('+dLabel(pay.d)+')':''):'')+'</div>';
    h+='<button class="wrow" data-wk="go:'+job+'" style="margin-top:6px"><span>تفاصيل وحساب الشهر</span><b>‹</b></button></div>';
  });
  h+='<div class="h2" style="margin:12px 0 4px">آخر ٦ شهور</div>';
  for(var i=0;i<6;i++){var mm=wMShift(ym,-i),a=wJob('ph',mm),b=wJob('cc',mm),gp=lgSumM(mm,['ph']),gc=lgSumM(mm,['cc','kpi']);
    h+='<div class="mhist"><b>'+wMName(mm)+'</b>'
     +'<div>🏪 صيدلية: '+(a.sh.length?'محسوب '+wF(a.total)+' ج':'مفيش حضور')+' · استلمت '+(gp?wF(gp)+' ج':'—')+'</div>'
     +'<div>🎧 كول سنتر: '+(b.sh.length?'محسوب '+wF(b.total)+' ج':'مفيش حضور')+' · استلمت '+(gc?wF(gc)+' ج':'—')+'</div></div>';}
  h+='<div class="wfm">المحسوب = ساعات × سعر الساعة + بدل المواصلات − الخصومات (تأمين الكول سنتر ومشتريات الصيدلية). «استلمت» من دفتر النقدية بتاريخ القبض، مش بالضرورة مرتب نفس الشهر.</div>';
  return h}
function vAtt(){
  var ym=wMon(),h=wBack('','الشغل')+'<div class="h2" style="margin:0 0 6px">⏱️ الحضور والانصراف</div>'+wMBar();
  [['ph','🏪 صيدلية د. تامر مصطفى'],['cc','🎧 الكول سنتر']].forEach(function(j){
    var job=j[0],J=wJob(job,ym),o=wOpenShift(job),sh=J.sh.slice().sort(function(a,b){return (wTs(b.d,b.i)||0)-(wTs(a.d,a.i)||0)});
    h+='<div class="wcard"><div style="font-weight:800;font-size:16px">'+j[1]+'</div>';
    if(o)h+='<div class="wkop">داخل من '+t12(o[1].i)+' ('+dLabel(o[1].d)+')</div><button class="prim" style="background:#E8A93B;color:#2B2A3A" data-wk="out:'+job+'">🏁 خرجت دلوقتي</button>';
    else h+='<button class="prim" style="background:#3FA796;margin-top:8px" data-wk="in:'+job+'">⏱️ دخلت دلوقتي</button>';
    h+='<div class="h2" style="margin:10px 0 4px">أيام '+wMName(ym)+' ('+ar(sh.length)+')</div>';
    if(!sh.length)h+='<div class="empty"><b>🕐</b>لسه مفيش أيام مسجلة الشهر ده</div>';
    sh.forEach(function(x){var m=wMin(x);h+='<button class="wrow" data-wk="sh:'+job+':'+x.id+'"><span>'+dLabel(x.d)+' · '+t12(x.i)+' ← '+(x.o?t12(x.to):'لسه')+'</span><b>'+(m?wHM(m):(x.o?'⚠️ راجع الوقت':'شغال'))+'</b></button>'});
    h+='<button class="wrow" data-wk="addsh:'+job+'"><span>➕ ضيف يوم يدوي</span><b>‹</b></button>';
    h+='<button class="wrow" data-wk="go:'+job+'"><span>كل التفاصيل وحساب الشهر</span><b>‹</b></button>';
    h+='<div class="wfm">ساعات الشهر: '+(J.min?wHM(J.min):'٠')+'</div></div>';
  });
  return h}
function vWork(){
  var ym=wMon(),I=wIncome(ym),h='';
  if(!wsub){
    h+=wMBar();
    h+=wAttCard();
    h+='<div class="wtot"><div>إجمالي دخل '+wMName(ym)+'</div><b>'+wF(I.total)+' ج'+(I.part?' <small>(جزئي)</small>':'')+'</b>'+wFaint((I.part?'جزئي: فيه مبلغ غير محدد مش محسوب. ':'')+'كول سنتر '+wF(I.cc)+' + صيدلية '+wF(I.ph)+' + حكومة '+wF(I.gov)+' + استثمار '+wF(I.inv))+'</div>';
    h+='<div class="hbg"><button class="hbig" style="background:#D8F1DF;color:#1F5E3C" data-wk="go:inc"><span>💰</span>الدخل<small>الشهر ده: '+wF(I.total)+' ج</small></button>'
     +'<button class="hbig" style="background:#FFE8D6;color:#8A3B12" data-wk="go:exp"><span>🧾</span>المصروفات<small>الشهر ده: '+wF(wExpTotal(ym))+' ج</small></button></div>';
    h+='<button class="hbig" style="background:#DDF0D2;color:#1F5E3C;width:100%;margin-top:10px" data-wk="go:lg"><span>📒</span>دفتر النقدية<small>الرصيد: '+wF(lgRun().bal)+' ج</small></button>';
    h+='<button class="hbig" style="background:#E6DDF8;color:#4B3F9E;width:100%;margin-top:10px" data-wk="go:brief"><span>📊</span>ملخص الشهر والتحويش<small>داخل vs مصروف vs باقي</small></button>';
    return h}
  if(wsub==='att')return vAtt();
  if(wsub==='pay')return vPay();
  if(wsub==='inc')return vInc(ym,I);
  if(wsub==='cc'||wsub==='ph')return vJob(wsub,ym);
  if(wsub==='gov')return vGovP(ym);
  if(wsub==='inv')return vInvP(ym);
  if(wsub==='exp')return vExpHome(ym);
  if(wsub==='brief')return vBrief(ym,I);
  if(wsub==='lg')return vLg();
  if(wsub.indexOf('x:')===0)return vExpCat(wsub.slice(2),ym);
  return ''}
function vInc(ym,I){
  var h=wBack('','الشغل')+wMBar()+'<div class="h2" style="margin:0 0 6px">💰 الدخل</div><div class="hbg">';
  h+='<button class="hbig" style="background:#E6DDF8;color:#4B3F9E" data-wk="go:cc"><span>🎧</span>الكول سنتر<small>'+wF(I.cc)+' ج</small></button>';
  h+='<button class="hbig" style="background:#D4EAF9;color:#1E4E8C" data-wk="go:ph"><span>🏪</span>صيدلية د. تامر مصطفى<small>'+wF(I.ph)+' ج'+(wJob('ph',ym).tu&&wJob('ph',ym).sh.length?' · جزئي':'')+'</small></button>';
  h+='<button class="hbig" style="background:#FFF1BF;color:#7C4A0E" data-wk="go:gov"><span>🏛️</span>شغل الحكومة<small>'+(I.gov?wF(I.gov)+' ج':'لسه ما اتسجلش')+'</small></button>';
  h+='<button class="hbig" style="background:#DDF0D2;color:#1F5E3C" data-wk="go:inv"><span>📈</span>الاستثمار<small>'+(I.inv?wF(I.inv)+' ج':(wRec(ym).inv.paid?'✓ اتدفع (المبلغ مش مسجل)':'ما اتعلّمش الشهر ده'))+'</small></button></div>';
  h+='<div class="wtot"><div>إجمالي دخل '+wMName(ym)+'</div><b>'+wF(I.total)+' ج'+(I.part?' <small>(جزئي)</small>':'')+'</b>'+wFaint(wF(I.cc)+' + '+wF(I.ph)+' + '+wF(I.gov)+' + '+wF(I.inv)+(I.part?' · جزئي: فيه مبلغ غير محدد (بدل مواصلات الصيدلية أو مبلغ الاستثمار) مش محسوب':''))+'</div>';
  return h+wFaint('كل شهر مستقل عن اللي قبله.')}
function wRemDays(ym,days){
  var now=new Date(),cur=dkey(now).slice(0,7),p=ym.split('-'),y=+p[0],m=+p[1]-1,last=new Date(y,m+1,0).getDate(),c=0,start=1;
  if(ym<cur)return 0;if(ym===cur)start=now.getDate()+1;
  for(var d=start;d<=last;d++){if(days.indexOf(new Date(y,m,d).getDay())>=0)c++}return c}
var DNM=['الأحد','الاتنين','التلات','الأربع','الخميس','الجمعة','السبت'];
function vJob(job,ym){
  var st=wSet(),J=wJob(job,ym),nm=job==='cc'?'🎧 الكول سنتر':'🏪 صيدلية د. تامر مصطفى',h=(wFromA?wBack('','الحضور والانصراف'):wBack('inc','الدخل'))+wMBar()+'<div class="h2" style="margin:0 0 6px">'+nm+'</div>';
  var open=null,k;
  [ym,wMShift(ym,-1)].forEach(function(mm){wRec(mm)[job].sh.forEach(function(x){if(!x.o)open=[mm,x]})});
  if(open)h+='<div class="wcard" style="background:#FFF1BF">داخل من '+t12(open[1].i)+' ('+dLabel(open[1].d)+')<button class="prim" style="background:#E8A93B;color:#2B2A3A" data-wk="out:'+job+'">🏁 خرجت دلوقتي</button></div>';
  else h+='<button class="prim" style="background:#3FA796" data-wk="in:'+job+'">⏱️ دخلت دلوقتي</button>';
  h+='<div class="wtot"><div>إجمالي الشهر لحد دلوقتي'+(J.tu&&J.sh.length?' (جزئي)':'')+'</div><b>'+wF(J.total)+' ج</b>'+(J.tu&&J.sh.length?wFaint('جزئي: بدل المواصلات غير محدد ومش محسوب'):'')
   +wFaint('ساعات: '+(J.min?wHM(J.min):'٠')+' ('+ar(r2(J.min/60))+' ساعة) × قيمة الساعة '+wF(J.rate)+' = '+wF(J.hp)+' ج')
   +(job==='ph'&&J.ded?wFaint('بعد خصم مشتريات الصيدلية '+wF(J.ded)+' ج (ساعات + بدل مواصلات − مشتريات)'):'')
   +wFaint('+ بدل مواصلات '+(J.tu?'غير محدد':wF(J.tr))+(J.sh.length?'':' (بيتضاف أول ما تسجل أول يوم)')+(job==='cc'?' + KPIs: '+wF(J.x):''))+'</div>';
  if(job==='cc'){var pay=wRec(ym).cc.pay;
    h+='<button class="wrow" data-wk="pay:cc" style="background:#E6F7EC"><span>💵 المرتب اللي نزل فعلًا'+(pay&&pay.d?' ('+dLabel(pay.d)+')':'')+'</span><b>'+(pay&&pay.a!=null?wF(pay.a)+' ج':'لسه ما اتسجلش')+' ✏️</b></button>'
     +wFaint('ده اللي وصلك فعلًا، بيتسجل بإيدك. مش داخل في إجمالي الشهر فوق (عشان ميتحسبش مرتين) والفرق بينه وبين الإجمالي مش متفسّر هنا.');
    h+='<button class="wrow" data-wk="ins:cc"><span>🛡️ التأمين (خصم ثابت كل شهر)</span><b>'+(st.cc.ins!=null?'−'+wF(st.cc.ins)+' ج':'غير محدد')+' ✏️</b></button>'
     +wFaint('بيتخصم من إجمالي كل شهر: '+wF(J.gross)+(st.cc.ins!=null?' − '+wF(st.cc.ins)+' = '+wF(J.total)+' ج':' (التأمين غير محدد، مش متخصم)'))}
  var days=st[job].days||[];
  if(days.length){var rd=wRemDays(ym,days),avg=J.n?J.min/J.n:0;
    h+='<div class="wcard">باقي '+ar(rd)+' يوم شغل (أيامك: '+days.map(function(d){return DNM[d]}).join('، ')+') في الشهر'+(rd&&avg?'<br>'+wFaint('تقدير لوحده ومش داخل في المرتب: لو كل يوم شغل زي متوسطك ('+wHM(Math.round(avg))+'): تقريبًا '+wF(r2(rd*avg/60*J.rate))+' ج زيادة (تقدير، مش مضمون)'):'')+'</div>'}
  h+='<div class="h2" style="margin:10px 0 4px">الأيام المسجلة ('+ar(J.sh.length)+')</div>';
  var sh=J.sh.slice().sort(function(a,b){return (wTs(b.d,b.i)||0)-(wTs(a.d,a.i)||0)});
  if(!sh.length)h+='<div class="empty"><b>🕐</b>لسه مفيش أيام الشهر ده</div>';
  sh.forEach(function(x){var m=wMin(x);h+='<button class="wrow" data-wk="sh:'+job+':'+x.id+'"><span>'+dLabel(x.d)+' · '+t12(x.i)+' ← '+(x.o?t12(x.to):'لسه')+'</span><b>'+(m?wHM(m)+' · '+wF(r2(m/60*J.rate))+' ج':(x.o?'⚠️ راجع الوقت':'شغال'))+'</b></button>'});
  h+='<button class="prim" style="background:#6C5CE7;margin-top:8px" data-wk="addsh:'+job+'">➕ ضيف يوم يدوي</button>';
  h+='<div class="h2" style="margin:14px 0 4px">الإعدادات (بتتعدل)</div>';
  h+='<button class="wrow" data-wk="rate:'+job+'"><span>الأساس الشهري</span><b>'+wF(J.b)+' ج ✏️</b></button>'+wFaint('قيمة الساعة = الأساس ÷ '+ar(J.d)+' = '+wF(J.b)+' ÷ '+ar(J.d)+' = '+wF(J.rate)+' ج. التغيير بيسري من الشهر ده ولقدام، والشهور اللي فاتت زي ما هي.');
  if(job==='cc')h+='<button class="wrow" data-wk="raise:cc"><span>زيادة '+ar(st.cc.raise)+'٪ سنوية</span><b>طبّقها دلوقتي ✏️</b></button>'+wFaint('لما تدوس: '+wF(J.b)+' × '+wF(1+st.cc.raise/100)+' = '+wF(r2(J.b*(1+st.cc.raise/100)))+' ج من '+wMName(ym)+'. مش بتتطبق لوحدها.');
  if(job==='ph')h+='<button class="wrow" data-wk="ded:ph"><span>🛍️ مشتريات من الصيدلية (بتتخصم)</span><b>'+(J.dedu?'غير محدد':(J.raw.ded!=null?'−'+wF(J.raw.ded)+' ج':'لا شيء'))+' ✏️</b></button>'+wFaint(J.dedu?'المبلغ لسه ما اتحددش، فالإجمالي فوق جزئي ومش متخصم منه حاجة.':'متخصمة من إجمالي الشهر ده.');
  h+='<button class="wrow" data-wk="tr:'+job+'"><span>بدل المواصلات (ثابت)</span><b>'+(J.tu?'غير محدد':wF(J.t)+' ج')+' ✏️</b></button>';
  if(job==='cc')h+='<button class="wrow" data-wk="ex:cc"><span>KPIs (بتكتبه انت)</span><b>'+(J.x?wF(J.x)+' ج':'لسه')+' ✏️</b></button>'+wFaint('بتيجي من ١٥ لـ ٢٠ تقريبًا (حوالي ٨٠٠ لـ ١٣٠٠). انت اللي بتكتبها، ومش بتتحسب ولا بتتضاف لوحدها.');
  h+='<button class="wrow" data-wk="days:'+job+'"><span>أيام الشغل في الأسبوع</span><b>'+(days.length?days.map(function(d){return DNM[d]}).join('، '):'مش محددة')+' ✏️</b></button>';
  h+=wFaint('دي إعداد بس، لكل شغل لوحده. مش بتغيّر المرتب — المرتب بيتحسب من الحضور المسجل.');
  return h+wFaint('الدفع مرة في الشهر.')}
function vGovP(ym){var st=wSet(),g=wRec(ym).gov,h=wBack('inc','الدخل')+wMBar()+'<div class="h2" style="margin:0 0 6px">🏛️ شغل الحكومة</div>';
  h+='<div class="wtot"><div>اللي استلمته '+wMName(ym)+'</div><b>'+(g.r?wF(g.r)+' ج':'لسه')+'</b>'+wFaint('الحد الأقصى '+wF(st.gov.max)+(g.r?' − اللي اتخصم '+wF(r2(st.gov.max-g.r))+' = '+wF(g.r):'')+'. بيتسلم من ٢١ لـ ٢٤ بالكتير.')+'</div>';
  h+='<button class="prim" style="background:#E8A93B;color:#2B2A3A" data-wk="gov:'+ym+'">✏️ سجّل اللي استلمته</button>';
  h+='<button class="wrow" data-wk="govmax"><span>الحد الأقصى</span><b>'+wF(st.gov.max)+' ج ✏️</b></button>'+wFaint('أقل مبلغ استلمته قبل كده تقريبًا '+wF(st.gov.min)+' ج.');
  h+='<div class="h2" style="margin:12px 0 4px">آخر الشهور</div>';
  for(var i=0;i<6;i++){var mm=wMShift(ym,-i),v=wGov(mm);h+='<div class="wrow"><span>'+wMName(mm)+'</span><b>'+(v?wF(v)+' ج':'—')+'</b></div>'}
  return h}
function vInvP(ym){var st=wSet(),y=ym.slice(0,4),h=wBack('inc','الدخل')+'<div class="h2" style="margin:0 0 6px">📈 الاستثمار ('+wF(st.inv.p)+' ج)</div>',now=dkey(new Date()).slice(0,7),paid=[],i;
  for(var k in T){if(k.indexOf('cfg|wk|m|')===0){var mm=k.slice(9),r=wRec(mm);if(r.inv.paid)paid.push(mm)}}
  paid.sort();var last=paid.length?paid[paid.length-1]:null,late=0;
  if(last){var c=wMShift(last,1);while(c<now){late++;c=wMShift(c,1)}}
  h+='<div class="wtot"><div>آخر شهر مدفوع</div><b>'+(last?wMName(last):'لسه ما اتسجلش')+'</b>'+wFaint(last?'شهور من غير تعليم دفع بعده لحد الشهر اللي قبل الحالي: '+ar(late)+' (مش معناها متأخرة، ممكن ما اتعلّمتش بس)':'علّم الشهور اللي اتدفعت وهتتحسب المتأخرات')+'</div>';
  h+='<div class="h2" style="margin:8px 0 4px">'+ar(y)+'</div><div class="wgrid">';
  for(i=1;i<=12;i++){var m2=y+'-'+('0'+i).slice(-2),r2_=wRec(m2).inv,fut=m2>now,cls=r2_.paid?' ok':(fut?' fu':'');
    h+='<button class="wm'+cls+'" data-wk="inv:'+m2+'"><b>'+ar(i)+'</b><small>'+(r2_.paid?'✓'+(r2_.a?' '+wF(r2_.a):''):(m2===now?'الحالي':'—'))+'</small></button>'}
  h+='</div><div class="wnav"><button data-wk="yy:-1">‹ '+ar(+y-1)+'</button><button data-wk="yy:1">'+ar(+y+1)+' ›</button></div>';
  h+='<button class="wrow" data-wk="invp"><span>المبلغ المستثمر</span><b>'+wF(st.inv.p)+' ج ✏️</b></button>'+wFaint('بيتوقع يدفع ٨٠٠ أو ٨٩٠ شهريًا. كل شهر بتعلّم المبلغ اللي اتدفع فعلًا.');
  return h}
function wChart(vals,labels,color){var mx=0,i,tot=0,n=0,bi=0;vals.forEach(function(v,i){if(v>mx){mx=v;bi=i}tot+=v;if(v)n++});
  var h='<div class="chbox">';vals.forEach(function(v){h+='<div class="chc">'+(v?'<i style="background:'+color+';height:'+Math.max(5,Math.round(v/mx*96))+'px"></i>':'<i class="chn"></i>')+'</div>'});
  h+='</div><div class="chax"><span>'+labels[0]+'</span><span>آخر ١٢ شهر</span><span>'+labels[labels.length-1]+'</span></div>';
  if(mx)h+=wFaint('أعلى شهر: '+wF(mx)+' ج ('+labels[bi]+') · المتوسط على الشهور اللي فيها صرف: '+wF(r2(tot/n))+' ج');
  else h+=wFaint('مفيش صرف متسجل في آخر ١٢ شهر');return h}

var LGS=[["2025-07-21","مرتب شغل الحكومة",7120.0,0.0,"gov"],["2025-08-03","مرتب شغل د. تامر",2435.0,0.0,"ph"],["2025-08-20","مرتب شغل نهى kpis",1100.0,0.0,"kpi"],["2025-08-24","مرتب شغل الحكومة",7118.65,0.0,"gov"],["2025-09-01","مرتب شغل نهى",8960.0,0.0,"cc"],["2025-09-03","مرتب شغل د. تامر",2506.0,0.0,"ph"],["2025-09-20","مرتب شغل نهى kpis",1138.0,0.0,"kpi"],["2025-09-24","مرتب شغل الحكومة",7132.0,0.0,"gov"],["2025-09-26","مرتب شغل د. تامر",2038.5,0.0,"ph"],["2025-09-28","عائد ال ٤٠ من عوف شهر ٨ باقي شهر ٧",1000.0,0.0,"inv"],["2025-10-01","مرتب شغل نهى",8392.0,0.0,"cc"],["2025-10-23","مرتب شغل الحكومة",6553.0,0.0,"gov"],["2025-10-23","مرتب شغل نهى kpis",1070.0,0.0,"kpi"],["2025-10-30","مرتب شغل نهى",8124.5,0.0,"cc"],["2025-10-31","مرتب شغل د. تامر",3630.0,0.0,"ph"],["2025-11-04","عائد ال ٤٠ من عوف شهر ٩",800.0,0.0,"inv"],["2025-11-24","مرتب شغل الحكومة",6535.0,0.0,"gov"],["2025-12-01","مرتب شغل نهى",4628.0,0.0,"cc"],["2025-12-04","مرتب شغل د. تامر",3100.0,0.0,"ph"],["2025-12-24","مرتب شغل الحكومة",7117.0,0.0,"gov"],["2025-12-31","مرتب شغل نهى",5500.0,0.0,"cc"],["2026-01-03","عائد ال ٤٠ من عوف شهر ١٢/٢٠٢٥ وشهر ١/٢٠٢٦",1400.0,0.0,"inv"],["2026-01-22","مرتب شغل الحكومة",6515.0,0.0,"gov"],["2026-02-16","مرتب شغل الحكومة",7114.0,0.0,"gov"],["2026-02-17","مرتب شغل نهى kpis",985.0,0.0,"kpi"],["2026-03-01","مرتب شغل نهى",10120.0,0.0,"cc"],["2026-03-05","مرتب شغل د. تامر",2995.0,0.0,"ph"],["2026-03-16","مرتب شغل الحكومة",6525.0,0.0,"gov"],["2026-04-01","مرتب شغل نهى",10010.0,0.0,"cc"],["2026-04-02","مرتب شغل د. تامر",2542.0,0.0,"ph"],["2026-04-17","مرتب شغل نهى kpis",1230.0,0.0,"kpi"],["2026-04-19","مرتب شغل الحكومة",6810.0,0.0,"gov"],["2026-05-01","مرتب شغل د. تامر",3330.0,0.0,"ph"],["2026-05-01","مرتب شغل نهى",9110.0,0.0,"cc"],["2026-05-18","مرتب شغل نهى kpis",1275.0,0.0,"kpi"],["2026-05-19","مرتب شغل الحكومة",7114.0,0.0,"gov"],["2026-05-19","قسط الموبايل على غاده 25410 بتاريخ ٤ مايو ٢٠٢٦",3000.0,0.0,"mob"],["2026-05-20","حولت لغادة تمن أكلي و١٠٠٠ ليها احتياطي",0.0,2000.0,"gh"],["2026-06-01","مرتب شغل د. تامر",3674.0,0.0,"ph"],["2026-06-04","مرتب شغل نهى",1961.0,0.0,"cc"],["2026-06-17","قسط الموبايل على غاده 25410 بتاريخ ٤ مايو ٢٠٢٦",4000.0,0.0,"mob"],["2026-06-17","مرتب شغل الحكومة",7106.0,0.0,"gov"],["2026-06-18","حولت لغادة ٢٠٠٠ جنيه تاني عشان تحوش للاب",0.0,2000.0,"gh"],["2026-06-18","مرتب شغل نهى kpis",1225.0,0.0,"kpi"],["2026-07-03","مرتب شغل د. تامر",2986.0,0.0,"ph"],["2026-07-19","مرتب شغل نهى kpis منهم ١٣٥ push list وال kpis 590",725.0,0.0,"kpi"],["2026-07-20","مرتب شغل الحكومة",7832.0,0.0,"gov"],["2026-08-23","مرتب شغل الحكومة",7832.0,0.0,"gov"],["2026-09-01","مرتب شغل نهى",3615.0,0.0,"cc"],["2026-10-02","مرتب شغل د. تامر",2005.0,0.0,"ph"],["2026-10-19","مرتب شغل نهى kpis",1505.0,0.0,"kpi"],["2026-10-22","مرتب شغل الحكومة",6500.0,0.0,"gov"],["2026-11-01","مرتب شغل نهى",1058.0,0.0,"cc"],["2026-11-24","مرتب شغل الحكومة",7205.0,0.0,"gov"],["2026-12-01","مرتب شغل نهى",1150.0,0.0,"cc"]];
var LGL={gov:['🏛️','شغل الحكومة'],cc:['🎧','كول سنتر (نهى)'],kpi:['🎯','كول سنتر KPIs'],ph:['🏪','صيدلية د. تامر'],inv:['📈','عائد الاستثمار (ال٤٠ من عوف)'],mob:['📱','قسط الموبايل (غادة)'],gh:['💸','تحويل لغادة'],oth:['🧾','غير ذلك']},LGV='all';
function lgCat(n){var l=String(n).toLowerCase();if(n.indexOf('الحكومة')>-1)return 'gov';if(l.indexOf('kpis')>-1&&n.indexOf('نهى')>-1)return 'kpi';if(n.indexOf('نهى')>-1)return 'cc';if(n.indexOf('تامر')>-1)return 'ph';if(n.indexOf('عائد')>-1)return 'inv';if(n.indexOf('قسط الموبايل')>-1)return 'mob';if(n.indexOf('حولت لغادة')>-1)return 'gh';return 'oth'}
function lgGet(){var o=wGet('cfg|lg',null);if(o&&o.l)return o.l;return LGS.map(function(x,i){return {id:'lg'+i,d:x[0],n:x[1],r:x[2],p:x[3],c:x[4]}})}
function lgPut(l){wPut('cfg|lg',{l:l})}
function lgRun(){var l=lgGet().map(function(x,i){x.__i=i;return x}).sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:a.__i-b.__i}),bal=0,R=0,P=0;
  l.forEach(function(x){R+=x.r||0;P+=x.p||0;bal=r2(bal+(x.r||0)-(x.p||0));x.bal=bal});return {l:l,R:r2(R),P:r2(P),bal:r2(R-P)}}
function lgD(d){var p=d.split('-');return ar(+p[2])+' '+MONS[+p[1]-1]+' '+ar(p[0])}
function vLg(){
  var g=lgRun(),h=wBack('','الشغل')+'<div class="h2" style="margin:0 0 6px">📒 دفتر النقدية</div>';
  h+='<div class="wtot"><div>الرصيد الحالي</div><b>'+wF(g.bal)+' ج</b>'+wFaint('مستلم '+wF(g.R)+' − مدفوع '+wF(g.P)+' · '+ar(g.l.length)+' حركة · الرصيد الافتتاحي ٠')+'</div>';
  h+='<div class="chips" style="margin:6px 0">'+[['all','كل الحركات'],['mon','كل شهر'],['src','حسب المصدر']].map(function(v){return '<button class="chip'+(LGV===v[0]?' on':'')+'" style="background:#E4E1F0" data-wk="lgv:'+v[0]+'">'+v[1]+'</button>'}).join('')+'</div>';
  h+='<button class="prim" style="background:#3FA796" data-wk="lgadd">➕ سجّل حركة</button>';
  if(LGV==='all'){g.l.slice().reverse().forEach(function(x){var L=LGL[x.c]||LGL.oth;
    h+='<button class="wrow" data-wk="lge:'+x.id+'" style="align-items:flex-start"><span style="flex:1">'+L[0]+' '+esc(x.n)+'<br><small style="color:#6B6880">'+lgD(x.d)+' · رصيد '+wF(x.bal)+'</small></span><b style="color:'+(x.r?'#1F6B45':'#B3261E')+'">'+(x.r?'+'+wF(x.r):'−'+wF(x.p))+'</b></button>'})}
  else if(LGV==='mon'){var M={};g.l.forEach(function(x){var m=x.d.slice(0,7);M[m]=M[m]||{r:0,p:0,s:{}};M[m].r+=x.r||0;M[m].p+=x.p||0;var k=x.c;M[m].s[k]=(M[m].s[k]||0)+(x.r||0)-(x.p||0)});
    Object.keys(M).sort().reverse().forEach(function(m){var o=M[m];h+='<div class="wcard"><b>'+wMName(m)+'</b><br>مستلم <b style="color:#1F6B45">'+wF(r2(o.r))+'</b>'+(o.p?' · مدفوع <b style="color:#B3261E">'+wF(r2(o.p))+'</b>':'')+'<div style="margin-top:6px;font-size:14.5px">'+Object.keys(o.s).map(function(k){var L=LGL[k]||LGL.oth;return L[0]+' '+L[1]+': '+(o.s[k]<0?'−':'')+wF(Math.abs(r2(o.s[k])))}).join('<br>')+'</div></div>'})}
  else{var S={};g.l.forEach(function(x){S[x.c]=S[x.c]||{r:0,p:0,n:0};S[x.c].r+=x.r||0;S[x.c].p+=x.p||0;S[x.c].n++});
    Object.keys(LGL).forEach(function(k){var o=S[k];if(!o)return;var L=LGL[k];h+='<div class="wrow" style="cursor:default"><span>'+L[0]+' '+L[1]+'<br><small style="color:#6B6880">'+ar(o.n)+' حركة</small></span><b style="color:'+(o.r?'#1F6B45':'#B3261E')+'">'+(o.r?'+'+wF(r2(o.r)):'−'+wF(r2(o.p)))+'</b></div>'});
    h+=wFaint('المجموع: مستلم '+wF(g.R)+' − مدفوع '+wF(g.P)+' = '+wF(g.bal))}
  return h+wFaint('الملاحظات زي ما اتكتبت في الدفتر الأصلي (٢١ يوليو ٢٠٢٥ لـ ١ ديسمبر ٢٠٢٦).')}
function lgForm(x){var isN=!x;x=x||{d:wToday(),n:'',r:'',p:'',c:''};
  wkOpen(isN?'➕ حركة جديدة':'✏️ تعديل الحركة',[{l:'التاريخ',t:'date',v:x.d},{l:'الملحوظة',v:x.n},{l:'مستلم',t:'number',v:x.r||''},{l:'مدفوع',t:'number',v:x.p||''},{l:'المصدر (اختياري: حكومة، نهى، KPIs، تامر، عائد، موبايل، غادة)',v:x.c&&LGL[x.c]&&!isN?LGL[x.c][1]:''}],function(v){
    var n=v[1].trim(),r=String(v[2]).trim()===''?0:wNum(v[2]),p=String(v[3]).trim()===''?0:wNum(v[3]);if(!v[0]||!n){toast('اكتب التاريخ والملحوظة');return false}if(!(r>0||p>0)||(r>0&&p>0)){toast('اكتب مستلم أو مدفوع (واحد بس)');return false}
    var src=v[4].trim(),c=lgCat(n+' '+src);if(src){var kk;for(kk in LGL){if(LGL[kk][1]===src)c=kk}}
    var l=lgGet();if(isN)l.push({id:'lg'+Date.now().toString(36),d:v[0],n:n,r:r,p:p,c:c});else l.forEach(function(q){if(q.id===x.id){q.d=v[0];q.n=n;q.r=r;q.p=p;q.c=c}});lgPut(l)},
    isN?null:function(){lgPut(lgGet().filter(function(q){return q.id!==x.id}));toast('اتمسحت الحركة')},'الرصيد بيتحسب لوحده من كل الحركات.')}
function wDim(ym){var p=ym.split('-');return new Date(+p[0],+p[1],0).getDate()}
function vBrief(ym,I){
  var st=wSet(),E=wExpTotal(ym),cur=(wToday().slice(0,7)===ym),i,n=0,sum=0,avg=null;
  for(i=1;i<=3;i++){var t=wExpTotal(wMShift(ym,-i));if(t>0){sum+=t;n++}}if(n)avg=r2(sum/n);
  var h=wBack('','الشغل')+wMBar()+'<div class="h2" style="margin:0 0 6px">📊 ملخص '+wMName(ym)+'</div>';
  var left=r2(I.total-E),part=I.part?' <small>(جزئي)</small>':'';
  h+='<div class="wtot"><div>داخل الشهر ده'+(I.part?' (جزئي)':'')+'</div><b>'+wF(I.total)+' ج</b>'+wFaint('من شاشة الدخل، وهي تقدير من الساعات المسجلة'+(I.part?' وفيه مبلغ غير محدد مش محسوب':''))+'</div>';
  h+='<div class="wtot"><div>اتصرف لحد دلوقتي</div><b style="color:#B45309">'+wF(E)+' ج</b></div>';
  h+='<div class="wtot"><div>الباقي (داخل − مصروف)'+(I.part?' (جزئي)':'')+'</div><b style="color:'+(left<0?'#B3261E':'#1F5E3C')+'">'+wF(left)+' ج</b></div>';
  if(avg!=null){var rem=r2(avg-E);
    h+='<div class="wcard">المفروض يكفيك الشهر: حوالي <b>'+wF(avg)+' ج</b>'+wFaint('تقدير = متوسط مصروف آخر '+ar(n)+' شهر سجّلتهم. مش رقم مضمون.')
     +'باقي من التقدير: <b>'+wF(rem)+' ج</b>'+(cur&&rem>0?wFaint('يعني تقريبًا '+wF(r2(rem/Math.max(1,wDim(ym)-new Date().getDate()+1)))+' ج في اليوم لباقي الشهر (تقدير)'):'')+'</div>'}
  else h+='<div class="wcard">المفروض يكفيك الشهر: <b>لسه غير محدد</b>'+wFaint('محتاج مصروف شهر واحد على الأقل مسجّل قبل ده عشان أحسب تقدير.')+'</div>';
  h+='<div class="h2" style="margin:14px 0 6px">🐖 التحويش</div>';
  var rs=wRec(ym),base=(avg!=null?Math.max(avg,E):E),spare=r2(I.total-base);
  h+='<button class="wrow" data-wk="svt"><span>هدفك الشهري</span><b>'+(st.sv.t!=null?wF(st.sv.t)+' ج':'لسه ما اتحددش')+' ✏️</b></button>';
  h+='<button class="wrow" data-wk="svm"><span>اللي حوّشته الشهر ده</span><b>'+(rs.sv!=null?wF(rs.sv)+' ج':'لسه')+' ✏️</b></button>';
  h+='<div class="wcard" style="background:#F4F0FF"><b>💡 اقتراح (مش حقيقة)</b>';
  if(I.total>0){
    h+=wFaint('بناءً على دخل '+wF(I.total)+' ج'+(I.part?' (جزئي)':'')+' ومصروف '+(avg!=null?'مقدّر ':'')+wF(base)+' ج:')
     +'<div style="margin:6px 0">• ١٠٪ = <b>'+wF(r2(I.total*0.10))+' ج</b> (الحد الأدنى في «أغنى رجل في بابل»)<br>• ٢٠٪ = <b>'+wF(r2(I.total*0.20))+' ج</b> (نسبة التحويش في ٥٠/٣٠/٢٠)</div>'
     +'الفايض بعد المصروف: <b>'+wF(spare)+' ج</b>.<br>';
    if(spare>=I.total*0.2)h+='<b>تقييم:</b> ٢٠٪ ممكنة على الورق الشهر ده.';
    else if(spare>=I.total*0.1)h+='<b>تقييم:</b> ١٠٪ مناسبة، و٢٠٪ هتضغط عليك الشهر ده.';
    else if(spare>0)h+='<b>تقييم:</b> الفايض أقل من ١٠٪. ابدأ بمبلغ صغير ثابت (حتى '+wF(r2(spare*0.5))+' ج) وزوّده لما الدخل يثبت.';
    else h+='<b>تقييم:</b> مفيش فايض بعد المصروف الشهر ده، فالتحويش هنا معناه تقليل بند مش خصم من عجز.';
    h+=wFaint('دخلك متغيّر على حسب الساعات، فالأرقام دي تقديرية. حوّش من اللي وصلك فعلًا مش من التقدير.')}
  else h+=wFaint('محتاج دخل مسجّل الشهر ده عشان أحسب اقتراح. لسه غير محدد.');
  h+='</div>';
  h+='<div class="wcard"><b>📚 الطرق المعروفة</b><div style="margin-top:6px;font-size:14.5px;line-height:1.6">'
   +'• <b>ادفع لنفسك الأول:</b> حوّش أول ما المرتب ينزل قبل ما تصرف. «أغنى رجل في بابل» (جورج كلاسون): «جزء مما تكسبه ملكك، مش أقل من العُشر مهما كان قليل».<br>'
   +'• <b>٥٠/٣٠/٢٠:</b> ٥٠٪ احتياجات، ٣٠٪ رغبات، ٢٠٪ تحويش وسداد ديون. «All Your Worth» (إليزابيث وارن وأميليا وارن تياجي).<br>'
   +'• <b>التحويش الأوتوماتيك:</b> ثبّت التحويل من أول الشهر عشان ميبقاش قرار كل مرة. فكرة «The Automatic Millionaire» (ديفيد باخ).</div>'
   +wFaint('دي أفكار عامة من كتب معروفة، مش نصيحة مالية متخصصة. أنسب شيء ليك غالبًا: نسبة صغيرة ثابتة من اللي وصلك فعلًا، وتزوّدها بالتدريج.')+'</div>';
  return h}
function vExpHome(ym){var h=wBack('','الشغل')+wMBar()+'<div class="h2" style="margin:0 0 6px">🧾 المصروفات</div><div class="hbg">';
  wCats().forEach(function(c){h+='<button class="hbig" style="background:'+c[3]+';color:#3A3552;padding:14px" data-wk="go:x:'+c[0]+'"><span style="font-size:28px">'+c[1]+'</span>'+esc(c[2])+'<small>الشهر ده: '+wF(wExpTotal(ym,c[0]))+' ج</small></button>'});
  h+='</div><button class="prim" style="background:#6C5CE7" data-wk="newcat">➕ فئة جديدة</button>';
  h+='<div class="wtot"><div>إجمالي مصروفات '+wMName(ym)+'</div><b>'+wF(wExpTotal(ym))+' ج</b>'+wFaint(wCats().map(function(c){return esc(c[2])+' '+wF(wExpTotal(ym,c[0]))}).join(' + '))+'</div>';
  var vals=[],labs=[];for(var i=11;i>=0;i--){var mm=wMShift(ym,-i);vals.push(wExpTotal(mm));labs.push(MONS[+mm.slice(5)-1])}
  return h+'<div class="chcard"><div class="chtt">كل المصروفات</div>'+wChart(vals,labs,'#E8A93B')+'</div>'}
function vExpCat(cid,ym){var c=wCat(cid),st=wSet();if(!c)return wBack('exp','المصروفات');
  var h=wBack('exp','المصروفات')+wMBar()+'<div class="h2" style="margin:0 0 6px;display:flex;justify-content:space-between"><span>'+c[1]+' '+esc(c[2])+'</span><button class="back" data-wk="catedit:'+cid+'" style="padding:6px 12px">✏️ الاسم</button></div>';
  var a=wExp(ym).filter(function(e){return e.c===cid}).sort(function(x,y){return (y.d||'')>(x.d||'')?1:-1});
  h+='<div class="wtot"><div>مجموع '+wMName(ym)+'</div><b>'+wF(wExpTotal(ym,cid))+' ج</b>'+wFaint(a.length?a.map(function(e){return e.a==null?'؟':wF(e.a)}).join(' + ')+(a.some(function(e){return e.a==null})?' · جزئي: فيه حاجة من غير مبلغ مش محسوبة':''):'لسه مفيش')+'</div>';
  h+='<button class="prim" style="background:#3FA796" data-wk="addx:'+cid+'">➕ سجّل مصروف'+(cid==='tr'?' مواصلات':'')+'</button>';
  var qs=(st.qi||[]).filter(function(q){return q.c===cid});
  if(qs.length){h+='<div class="lbl" style="margin-top:6px">⚡ بنود متكررة (السعر = آخر سعر، بتعدّله وقت التسجيل)</div><div class="chips">';qs.forEach(function(q){h+='<button class="chip" style="background:#FFF0C4;font-size:16px;padding:10px 14px" data-wk="qi:'+q.id+'">'+esc(q.n)+' · '+(q.a==null?'؟':wF(q.a))+'</button>'});h+='</div>'}
  h+='<button class="wrow" data-wk="qnew:'+cid+'"><span>➕ بند متكرر جديد (زي مواصلة معروفة)</span><b>＋</b></button>';
  if(cid==='pc')h+=wFaint('كل حاجة بتشتريها بتتسجل لوحدها، والدايرة جنبها بتعلّم عليها ✓ لما تراجعها. المبلغ اختياري.');
  if(cid==='fix')h+='<button class="prim" style="background:#E8A93B;color:#2B2A3A" data-wk="rent">🏠 سجّل الإيجار ('+wF(r2(st.rent.tot/st.rent.n))+' ج)</button>'+wFaint('الإيجار '+wF(st.rent.tot)+' ÷ '+ar(st.rent.n)+' أوض = '+wF(r2(st.rent.tot/st.rent.n))+' ج (بتتعدل وقت التسجيل)')+'<button class="wrow" data-wk="rentset"><span>إعداد الإيجار</span><b>✏️</b></button>';
  if(!a.length)h+='<div class="empty"><b>🧾</b>لسه مفيش في الشهر ده</div>';
  a.forEach(function(e){h+='<div style="display:flex;align-items:center;gap:6px"><button data-wk="xk:'+e.id+'" aria-label="علّم" style="flex:0 0 46px;height:46px;border-radius:50%;border:2px solid '+(e.k?'#2E9C6A':'#B9B4D0')+';background:'+(e.k?'#2E9C6A':'#fff')+';color:#fff;font-size:22px;font-weight:700">'+(e.k?'✓':'')+'</button><button class="wrow" data-wk="xe:'+e.id+'" style="'+(e.k?'opacity:.6':'')+'"><span>'+dLabel(e.d||ym+'-01')+' · '+esc(e.n||c[2])+'</span><b>'+(e.a==null?'غير محدد':wF(e.a)+' ج')+'</b></button></div>'});
  var names={},i;for(i=0;i<12;i++){wExp(wMShift(ym,-i)).forEach(function(e){if(e.c===cid&&e.n)names[e.n]=1})}
  var nk=Object.keys(names);h+='<div class="chcard"><div class="chtt">رسم آخر ١٢ شهر</div>';
  if(nk.length){h+='<div class="chips"><button class="chip'+(!wItem?' on':'')+'" style="background:#E4E1F0" data-wk="item:">الكل</button>';nk.forEach(function(n,ix){h+='<button class="chip'+(wItem===n?' on':'')+'" style="background:#E4E1F0" data-wk="item:'+ix+'">'+esc(n)+'</button>'});h+='</div>';
    window.__wnames=nk}
  var vals=[],labs=[];for(i=11;i>=0;i--){var mm=wMShift(ym,-i),t=0;wExp(mm).forEach(function(e){if(e.c===cid&&(!wItem||e.n===wItem))t+=e.a||0});vals.push(r2(t));labs.push(MONS[+mm.slice(5)-1])}
  return h+wChart(vals,labs,'#3FA796')+'</div>'}
/* forms */
function wDayIdx(t){
  var s=String(t||'').trim().replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/اء/g,'ا').replace(/\s+/g,'');
  if(!s)return -1;
  if(/^[0-9٠-٩]$/.test(s)){var n=wNum(s);return (n>=0&&n<=6)?n:-1}
  s=s.replace(/^ال/,'');
  var M={'احد':0,'حد':0,'اتنين':1,'اثنين':1,'تنين':1,'تلات':2,'ثلاث':2,'ثلاثا':2,'اربع':3,'اربعا':3,'خميس':4,'جمعه':5,'سبت':6};
  if(M[s]!==undefined)return M[s];
  for(var k in M){if(s.indexOf(k)===0)return M[k]}
  return -1;
}
function wDaysForm(job){
  var st=wSet(),cur=(st[job].days||[]).slice(),sel={},i;
  cur.forEach(function(d){sel[d]=1});
  wkOpen('أيام الشغل في الأسبوع',[],function(){
    var out=[],cs=document.querySelectorAll('#wk-b .dchip');
    for(i=0;i<cs.length;i++){if(cs[i].className.indexOf('on')>-1){var d=+cs[i].getAttribute('data-dd');if(out.indexOf(d)<0)out.push(d)}}
    $('wdd').value.split(/[\s,،؛\/]+/).forEach(function(w){var d=wDayIdx(w);if(d>=0&&out.indexOf(d)<0)out.push(d)});
    out.sort(function(a,b){return a-b});
    var s4=wSet();s4[job].days=out;wSetPut(s4);
    toast(out.length?('أيام الشغل: '+out.map(function(d){return DNM[d]}).join('، ')):'اتشالت أيام الشغل');
  },null,'دوس على اليوم اللي بتشتغل فيه. وتقدر كمان تكتب الأسماء (جمعة، الثلاثاء) أو الأرقام (٠ الأحد ... ٦ السبت).');
  var h='<div class="dchips">';
  for(i=0;i<7;i++){h+='<button class="dchip'+(sel[i]?' on':'')+'" data-dd="'+i+'">'+DNM[i]+'</button>'}
  h+='</div><div class="lbl">أو اكتب الأيام</div><input id="wdd" placeholder="مثال: الجمعة، الثلاثاء">';
  $('wk-b').innerHTML=h;
  var cs2=$('wk-b').querySelectorAll('.dchip');
  for(i=0;i<cs2.length;i++){(function(x){x.onclick=function(){x.className=x.className.indexOf(' on')>-1?x.className.replace(' on',''):x.className+' on'}})(cs2[i])}
}
function wkClose(){$('wkov').style.display='none';wForm=null}
function wkOpen(title,fields,onSave,onDel,foot){
  wForm={fields:fields,save:onSave,del:onDel};$('wk-t').textContent=title;$('wk-f').textContent=foot||'';
  var h='';fields.forEach(function(f,i){h+='<div class="lbl">'+f.l+'</div><input id="wkf'+i+'" type="'+(f.t==='number'?'text':(f.t||'text'))+'"'+(f.t==='number'?' inputmode="decimal"':'')+' value="'+esc(f.v==null?'':f.v)+'" placeholder="'+esc(f.p||'')+'">'});
  $('wk-b').innerHTML=h;$('wk-del').style.display=onDel?'':'none';$('wkov').style.display='flex'}
$('wk-ok').onclick=function(){if(!wForm)return;var vals=wForm.fields.map(function(f,i){return $('wkf'+i).value}),fn=wForm.save;var res=fn(vals);if(res!==false)wkClose()};
$('wk-del').onclick=function(){if(wForm&&wForm.del){var f=wForm.del;wkClose();f()}};
function wToday(){return dkey(new Date())}
function wNowT(){var d=new Date();return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)}
function wShiftForm(job,ym,sid){
  var rec=wRec(ym),x=null;rec[job].sh.forEach(function(s){if(s.id===sid)x=s});
  var isNew=!x;x=x||{d:wToday(),i:'',od:wToday(),to:''};
  wkOpen(isNew?'➕ يوم جديد':'✏️ تعديل اليوم',[{l:'تاريخ الدخول',t:'date',v:x.d},{l:'وقت الدخول',t:'time',v:x.i},{l:'تاريخ الخروج',t:'date',v:x.od||x.d},{l:'وقت الخروج',t:'time',v:x.to}],function(v){
    if(!v[0]||!v[1]){toast('اكتب تاريخ ووقت الدخول');return false}
    var s={id:x.id||wid(),d:v[0],i:v[1],od:v[2]||v[0],to:v[3],o:v[3]?1:0};if(s.o&&!wMin(s)){toast('وقت الخروج لازم يبقى بعد الدخول');return false}
    var m=s.d.slice(0,7),r=wRec(m);r[job].sh=r[job].sh.filter(function(q){return q.id!==s.id});
    if(!isNew&&ym!==m){var r0=wRec(ym);r0[job].sh=r0[job].sh.filter(function(q){return q.id!==s.id});wRecPut(ym,r0);r=wRec(m)}
    r[job].sh.push(s);wRecPut(m,r)},isNew?null:function(){var r=wRec(ym);r[job].sh=r[job].sh.filter(function(q){return q.id!==x.id});wRecPut(ym,r);toast('اتمسح اليوم')},
    'الساعات بتتحسب من الفرق بين الدخول والخروج.')}
function wkAct(a){
  var p=a.split(':'),k=p[0],ym=wMon(),st,r;
  if(k==='goa'){wFromA=1;wsub=p[1];render();var mm=$('main');if(mm)mm.scrollTop=0;return}
  if(k==='go'){wFromA=0;wsub=p.slice(1).join(':');render();return}
  if(k==='mm'){wM=wMShift(ym,+p[1]);render();return}
  if(k==='yy'){wM=(+ym.slice(0,4)+ +p[1])+'-'+ym.slice(5);render();return}
  if(k==='in'||k==='out'){var job=p[1],n=wToday(),t=wNowT();
    if(k==='in'){r=wRec(n.slice(0,7));r[job].sh.push({id:wid(),d:n,i:t,o:0});wRecPut(n.slice(0,7),r);toast('اتسجل دخولك الساعة '+t12(t));return}
    var done=false;[n.slice(0,7),wMShift(n.slice(0,7),-1)].forEach(function(mm){if(done)return;var rr=wRec(mm);rr[job].sh.forEach(function(s){if(!s.o&&!done){s.o=1;s.od=n;s.to=t;done=true;if(!wMin(s)){s.o=0;s.od='';s.to='';toast('الخروج لازم يبقى بعد الدخول');done=true;return}wRecPut(mm,rr);toast('اتسجل خروجك الساعة '+t12(t))}})});return}
  if(k==='addsh'){wShiftForm(p[1],ym,null);return}
  if(k==='sh'){wShiftForm(p[1],ym,p[2]);return}
  if(k==='rate'){var job2=p[1];st=wSet();wkOpen('الأساس الشهري',[{l:'الأساس (جنيه) — بيتقسم على '+ar(st[job2].d),t:'number',v:wBase(job2,ym)},{l:'المقسوم عليه',t:'number',v:st[job2].d}],function(v){var b=wNum(v[0]),d=wNum(v[1])||26;if(b<=0){toast('اكتب رقم صح');return false}
      var rr=wRec(ym);rr[job2].b=b;wRecPut(ym,rr);var s2=wSet();s2[job2].d=d;wSetPut(s2)},null,'التغيير من '+wMName(ym)+' ولقدام.');return}
  if(k==='raise'){st=wSet();var cur=wBase('cc',ym),nb=r2(cur*(1+st.cc.raise/100));
    wkOpen('تطبيق الزيادة السنوية',[{l:'نسبة الزيادة ٪',t:'number',v:st.cc.raise},{l:'الأساس الجديد',t:'number',v:nb}],function(v){var pc2=wNum(v[0]),nb2=wNum(v[1]);if(nb2<=0){toast('اكتب رقم صح');return false}
      var rr=wRec(ym);rr.cc.b=nb2;wRecPut(ym,rr);var s3=wSet();s3.cc.raise=pc2;wSetPut(s3)},null,'الأساس الحالي '+wF(cur)+' × ١٫١٠ (بتقدر تغيّر الرقم الجديد بإيدك). من '+wMName(ym)+'.');return}
  if(k==='tr'){var job3=p[1];wkOpen('بدل المواصلات (ثابت كل شهر)',[{l:'المبلغ (سيبه فاضي لو مش محدد)',t:'number',v:wJob(job3,ym).t==null?'':wJob(job3,ym).t}],function(v){var rr=wRec(ym);rr[job3].t=String(v[0]).trim()===''?null:wNum(v[0]);wRecPut(ym,rr)},null,'التغيير للشهر ده بس.');return}
  if(k==='lgv'){LGV=p[1];render();return}
  if(k==='lgadd'){lgForm(null);return}
  if(k==='lge'){var q9=null;lgGet().forEach(function(q){if(q.id===p[1])q9=q});if(q9)lgForm(q9);return}
  if(k==='qnew'){var qc=p[1];wkOpen('➕ بند متكرر',[{l:'الاسم (مثلًا: أوبر من البيت للشغل)',v:''},{l:'السعر المبدئي (اختياري)',t:'number',v:''}],function(v){var n=v[0].replace(/[<>&"']/g,'').trim();if(!n){toast('اكتب الاسم');return false}var a=String(v[1]).trim()===''?null:wNum(v[1]);var s1=wSet();s1.qi=s1.qi||[];s1.qi.push({id:'q'+Date.now().toString(36),n:n,c:qc,a:a});wSetPut(s1)},null,'بيظهر فوق كزرار سريع. وقت ما تضغط عليه بتعدّل السعر وبيتحفظ كآخر سعر.');return}
  if(k==='qi'){st=wSet();var q0=null;(st.qi||[]).forEach(function(q){if(q.id===p[1])q0=q});if(!q0)return;
    wkOpen('⚡ '+q0.n,[{l:'السعر النهارده (آخر سعر: '+(q0.a==null?'مفيش':wF(q0.a))+')',t:'number',v:q0.a!=null?q0.a:''},{l:'التاريخ',t:'date',v:wToday().slice(0,7)===ym?wToday():ym+'-01'}],function(v){var a=String(v[0]).trim()===''?null:wNum(v[0]);if(a!=null&&a<=0){toast('اكتب رقم صح أو سيبه فاضي');return false}
      var d=v[1]||wToday(),m6=d.slice(0,7),arr=wExp(m6);arr.push({id:wid(),c:q0.c,n:q0.n,a:a,d:d,k:0});wExpPut(m6,arr);if(a!=null){var s2=wSet();(s2.qi||[]).forEach(function(q){if(q.id===q0.id)q.a=a});wSetPut(s2)}},
      function(){var s3=wSet();s3.qi=(s3.qi||[]).filter(function(q){return q.id!==q0.id});wSetPut(s3);toast('اتمسح البند المتكرر (المصاريف اللي اتسجلت زي ما هي)')},'زرار «مسح» هنا بيمسح البند المتكرر بس.');return}
  if(k==='svt'){st=wSet();wkOpen('🐖 هدف التحويش الشهري',[{l:'المبلغ (سيبه فاضي لو لسه ما قررتش)',t:'number',v:st.sv.t!=null?st.sv.t:''}],function(v){var s4=wSet();s4.sv=s4.sv||{};s4.sv.t=String(v[0]).trim()===''?null:wNum(v[0]);wSetPut(s4)},null,'قرارك انت. الاقتراحات تحت مجرد مرجع.');return}
  if(k==='svm'){var rs=wRec(ym);wkOpen('🐖 اللي حوّشته فعلًا — '+wMName(ym),[{l:'المبلغ (سيبه فاضي لو لسه)',t:'number',v:rs.sv!=null?rs.sv:''}],function(v){var rr=wRec(ym);rr.sv=String(v[0]).trim()===''?null:wNum(v[0]);wRecPut(ym,rr)},null,'مبلغ بتكتبه انت.');return}
  if(k==='ded'){var rd0=wRec(ym).ph;wkOpen('🛍️ مشتريات الصيدلية — '+wMName(ym),[{l:'المبلغ المتخصم (سيبه فاضي لو لسه مش محدد)',t:'number',v:rd0.ded!=null?rd0.ded:''}],function(v){var rr=wRec(ym);rr.ph.ded=String(v[0]).trim()===''?null:wNum(v[0]);wRecPut(ym,rr)},null,'مبلغ بتكتبه انت، بيتخصم من إجمالي الشهر ده بس.');return}
  if(k==='pay'){var pr=wRec(ym).cc.pay||{};wkOpen('💵 المرتب اللي نزل — '+wMName(ym),[{l:'المبلغ اللي وصلك (سيبه فاضي لو لسه)',t:'number',v:pr.a!=null?pr.a:''},{l:'تاريخ النزول',t:'date',v:pr.d||''}],function(v){var rr=wRec(ym);rr.cc.pay={a:String(v[0]).trim()===''?null:wNum(v[0]),d:v[1]||''};wRecPut(ym,rr)},null,'مبلغ فعلي بتكتبه انت.');return}
  if(k==='ins'){st=wSet();wkOpen('🛡️ التأمين الشهري (ثابت)',[{l:'المبلغ (سيبه فاضي لو مش محدد)',t:'number',v:st.cc.ins!=null?st.cc.ins:''}],function(v){var s0=wSet();s0.cc.ins=String(v[0]).trim()===''?null:wNum(v[0]);wSetPut(s0)},null,'بيتخصم كل شهر من إجمالي الكول سنتر، من الشهر ده ولقدام والشهور اللي فاتت كمان.');return}
  if(k==='xk'){var arrk=wExp(ym);arrk.forEach(function(e){if(e.id===p[1])e.k=e.k?0:1});wExpPut(ym,arrk);return}
  if(k==='ex'){wkOpen('KPIs',[{l:'المبلغ',t:'number',v:wJob('cc',ym).x||''}],function(v){var rr=wRec(ym);rr.cc.x=wNum(v[0]);wRecPut(ym,rr)});return}
  if(k==='days'){wDaysForm(p[1]);return}
  if(k==='gov'){var g=wRec(p[1]).gov;wkOpen('اللي استلمته من الحكومة',[{l:'المبلغ الفعلي',t:'number',v:g.r||''},{l:'تاريخ الاستلام (اختياري)',t:'date',v:g.dt||''}],function(v){var rr=wRec(p[1]);rr.gov.r=wNum(v[0]);rr.gov.dt=v[1];wRecPut(p[1],rr)},g.r?function(){var rr=wRec(p[1]);rr.gov={};wRecPut(p[1],rr)}:null,'بيتسلم من ٢١ لـ ٢٤.');return}
  if(k==='govmax'){st=wSet();wkOpen('الحد الأقصى',[{l:'المبلغ',t:'number',v:st.gov.max}],function(v){var s5=wSet();s5.gov.max=wNum(v[0]);wSetPut(s5)});return}
  if(k==='invp'){st=wSet();wkOpen('المبلغ المستثمر',[{l:'المبلغ',t:'number',v:st.inv.p}],function(v){var s6=wSet();s6.inv.p=wNum(v[0]);wSetPut(s6)});return}
  if(k==='inv'){var m3=p[1],ri=wRec(m3).inv;wkOpen('الاستثمار — '+wMName(m3),[{l:'اتدفع كام؟ (اختياري، سيبه فاضي لو مش عارف)',t:'number',v:ri.paid&&ri.a?ri.a:''}],function(v){var a=String(v[0]).trim()===''?0:wNum(v[0]);var rr=wRec(m3);rr.inv={paid:1,a:a};wRecPut(m3,rr)},ri.paid?function(){var rr=wRec(m3);rr.inv={};wRecPut(m3,rr)}:null,'اضغط مسح لو علّمته غلط.');return}
  if(k==='addx'||k==='rent'){var cid=k==='rent'?'fix':p[1];st=wSet();var def=k==='rent'?r2(st.rent.tot/st.rent.n):'',pcf=(cid==='pc'),d0=wToday().slice(0,7)===ym?wToday():ym+'-01';
    var fA={l:'المبلغ'+(k==='rent'?'':' (اختياري، سيبه فاضي لو مش عارف)'),t:'number',v:def},fN={l:'الاسم'+(pcf?' (إيه اللي اشتريته)':' (اختياري)'),v:k==='rent'?'إيجار':''},fD={l:'التاريخ',t:'date',v:d0};
    wkOpen(k==='rent'?'🏠 إيجار':'➕ مصروف',pcf?[fN,fA,fD]:[fA,fN,fD],function(v){var vn=pcf?v[0]:v[1],va=pcf?v[1]:v[0];if(pcf&&!vn.trim()){toast('اكتب إيه اللي اشتريته');return false}
      var a=String(va).trim()===''?null:wNum(va);if(a!=null&&a<=0){toast('اكتب رقم صح أو سيبه فاضي');return false}if(a==null&&k==='rent'){toast('اكتب المبلغ');return false}
      var d=v[2]||wToday(),m4=d.slice(0,7),arr=wExp(m4);arr.push({id:wid(),c:cid,n:vn.trim(),a:a,d:d,k:0});wExpPut(m4,arr);if(a!=null){var s5=wSet(),ch=0;(s5.qi||[]).forEach(function(q){if(q.c===cid&&q.n===vn.trim()){q.a=a;ch=1}});if(ch)wSetPut(s5)}},null,k==='rent'?wF(st.rent.tot)+' ÷ '+ar(st.rent.n)+' = '+wF(def)+' (غيّر الرقم لو الحصة مختلفة)':'');return}
  if(k==='xe'){var e0=null;wExp(ym).forEach(function(e){if(e.id===p[1])e0=e});if(!e0)return;
    wkOpen('✏️ تعديل',[{l:'المبلغ (سيبه فاضي لو مش عارف)',t:'number',v:e0.a!=null?e0.a:''},{l:'الاسم',v:e0.n||''},{l:'التاريخ',t:'date',v:e0.d||ym+'-01'}],function(v){var a=String(v[0]).trim()===''?null:wNum(v[0]);if(a!=null&&a<=0){toast('اكتب رقم صح أو سيبه فاضي');return false}
      var d=v[2]||e0.d,m5=d.slice(0,7);var arr=wExp(ym).filter(function(e){return e.id!==e0.id});if(m5===ym){arr.push({id:e0.id,c:e0.c,n:v[1].trim(),a:a,d:d,k:e0.k||0});wExpPut(ym,arr)}else{wExpPut(ym,arr);var arr2=wExp(m5);arr2.push({id:e0.id,c:e0.c,n:v[1].trim(),a:a,d:d,k:e0.k||0});wExpPut(m5,arr2)}},function(){wExpPut(ym,wExp(ym).filter(function(e){return e.id!==e0.id}));toast('اتمسح')});return}
  if(k==='rentset'){st=wSet();wkOpen('إعداد الإيجار',[{l:'إجمالي الإيجار',t:'number',v:st.rent.tot},{l:'مقسوم على كام',t:'number',v:st.rent.n}],function(v){var s7=wSet();s7.rent.tot=wNum(v[0]);s7.rent.n=wNum(v[1])||1;wSetPut(s7)});return}
  if(k==='item'){wItem=p[1]===''?'':(window.__wnames||[])[+p[1]]||'';render();return}
  if(k==='newcat'){wkOpen('➕ فئة مصروفات جديدة',[{l:'الاسم',v:''}],function(v){var n=v[0].replace(/[<>&"']/g,'').trim();if(!n){toast('اكتب الاسم');return false}var s8=wSet();s8.cats=s8.cats||[];s8.cats.push({id:'u'+Date.now().toString(36),n:n,e:'🧾'});wSetPut(s8)});return}
  if(k==='catedit'){var c=wCat(p[1]);wkOpen('اسم الفئة',[{l:'الاسم',v:c[2]}],function(v){var n=v[0].replace(/[<>&"']/g,'').trim();if(!n){toast('اكتب الاسم');return false}var s9=wSet();s9.catov=s9.catov||{};if(p[1].charAt(0)==='u'){(s9.cats||[]).forEach(function(x){if(x.id===p[1])x.n=n})}else s9.catov[p[1]]={n:n};wSetPut(s9)});return}
}

function ncount(sec){var a=0,i;for(i=0;i<NEG.length;i++)if(NEG[i][2]===sec&&tget(NEG[i][0])===1)a++;return a}
function ntotal(sec){var a=0,i;for(i=0;i<NEG.length;i++)if(NEG[i][2]===sec)a++;return a}
function nsecH(){
  var h='';
  for(var s=0;s<NSEC.length;s++){
    var k=NSEC[s][0],nm=NSEC[s][1],op=NOPEN[k]!==false;
    h+='<div class="nbox"><button class="nhd" data-nsec="'+k+'"><span>'+nm+'</span><span class="arc">'+ar(ncount(k))+' / '+ar(ntotal(k))+'</span><span class="cv">'+(op?'▴':'▾')+'</span></button>';
    h+='<div class="nbody'+(op?' open':'')+'">';
    for(var i=0;i<NEG.length;i++){
      if(NEG[i][2]!==k)continue;
      var id=NEG[i][0],v=tget(id);
      h+='<div class="brow"><button class="hnm" data-hab="'+id+'">'+NEG[i][1]+'</button>'
       +'<div class="bb"><button class="bg'+(v===1?' on':'')+'" data-av="'+id+'">ما عملتهاش، الحمد لله</button>'
       +'<button class="br'+(v===-1?' on':'')+'" data-sl="'+id+'">عملتها، للأسف</button></div></div>';
    }
    h+='</div></div>';
  }
  return h;
}
function ngroupH(){
  return '<div class="grp">عادات بشتغل على تجنبها<span>بالراحة، عادة عادة. مفيش لوم لو زلّيت</span></div>'+nsecH();
}
var QF=0;
function qfont(){if(QF)return;QF=1;try{var l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Amiri+Quran&display=swap';document.head.appendChild(l)}catch(e){}}
function dqH(arr){
  var h='',i;
  for(i=0;i<arr.length;i++)h+='<div class="dq">«'+arr[i][0]+'»<span class="dsrc">'+arr[i][1]+'</span>'+(arr[i][2]?'<a class="plink" target="_top" href="'+arr[i][2]+'">'+(arr[i][3]||'المصدر')+'</a>':'')+'</div>';
  return h;
}
function tsetx(f,v,x){var id=tid(f),o=T[id]||{id:id};o.v=v;o.x=x;o.u=Date.now();T[id]=o;Tpend[id]=1;tpersist();tsync()}
function lastStop(){var best=null,k,td=vkey();for(k in T){if(k.slice(-5)==='|wird'&&k.slice(0,10)<td&&T[k].x){if(!best||k>best.k)best={k:k,x:T[k].x,v:T[k].v}}}return best}
function vQiyam(){
  var q=tget('qiyam'),w=T[tid('wird')]||{},ls=lastStop(),h='',i,opts=[2,4,6,8,10,12];
  h+='<button class="hback" data-habclose="1">‹ رجوع</button><div class="dwrap"><div class="dttl">🌙 قيام الليل</div>';
  h+='<div class="dwhy">ركعتين كفاية، والمهم الاستمرار.<br>'+HAD.qiy+'</div>';
  h+='<div class="dsec"><b>كام ركعة؟ (أقل حاجة ركعتين)</b><div class="chips" style="margin-top:6px">';
  for(i=0;i<opts.length;i++)h+='<button class="chip'+(q===opts[i]?' on':'')+'" style="background:#EDEAFB;font-size:17px;padding:10px 16px" data-tier="qiyam" data-v="'+opts[i]+'">'+ar(opts[i])+'</button>';
  h+='</div><input class="qin" id="qr" type="number" inputmode="numeric" min="2" placeholder="رقم تاني" value="'+(q>0?q:2)+'"><button class="allt" data-qrok="1">سجّل القيام ✓</button></div>';
  h+='<div class="dsec"><b>ورد القرآن في القيام (اختياري)</b>';
  if(ls)h+='<div class="dmo" style="margin-top:6px"><b>كمّل من:</b>'+esc(ls.x)+(ls.v?' · قريت '+ar(ls.v)+' آية':'')+'</div>';
  else h+='<div class="dline" style="margin-top:6px">لسه مفيش وقفة متسجلة. سجّل النهاردة وبكرة هيفكرك تكمل منين.</div>';
  h+='<input class="qin" id="wv" type="number" inputmode="numeric" min="0" placeholder="كام آية قريت؟" value="'+(w.v>0?w.v:'')+'">';
  h+='<input class="qin" id="wx" type="text" placeholder="وقفت عند (مثال: البقرة آية ٢٥٠)" value="'+esc(w.x||'')+'">';
  h+='<button class="allt" data-wsave="1">احفظ الورد ✓</button></div></div>';
  return h;
}
function vDuha(){
  var q=tget('duha_pr'),h='',i,opts=[2,4,6,8];
  h+='<button class="hback" data-habclose="1">‹ رجوع</button><div class="dwrap"><div class="dttl">☀️ صلاة الضحى</div>';
  h+='<div class="dwhy">أقلها ركعتان، وورد في الصحيح أربع وثمان. ركعتين كفاية والمهم الاستمرار.</div>';
  h+='<div class="dsec"><b>صليتها؟ كام ركعة؟</b><div class="chips" style="margin-top:6px">';
  for(i=0;i<opts.length;i++)h+='<button class="chip'+(q===opts[i]?' on':'')+'" style="background:#FFF1D0;font-size:17px;padding:10px 18px" data-tier="duha_pr" data-v="'+opts[i]+'">'+ar(opts[i])+'</button>';
  h+='</div><div class="dline" style="margin-top:6px">دوس على الرقم تسجّلها. لو دست عليه تاني بيتشال.</div></div>';
  h+='<div class="dsec"><b>من السنة الصحيحة</b>';
  h+='<div class="dq">«أوصاني خليلي ﷺ بثلاث: صيام ثلاثة أيام من كل شهر، وركعتي الضحى، وأن أوتر قبل أن أنام»<span class="dsrc">صحيح البخاري ١٩٨١</span><a class="plink" target="_top" href="https://sunnah.com/bukhari:1981">اقرأ الحديث</a></div>';
  h+='<div class="dq">«ويجزئ من ذلك ركعتان يركعهما من الضحى»<span class="dsrc">صحيح مسلم ٧٢٠ (حديث أبي ذر)</span><a class="plink" target="_top" href="https://sunnah.com/muslim:720">اقرأ الحديث</a></div>';
  h+='<div class="dq">عائشة رضي الله عنها: كان النبي ﷺ يصلي الضحى أربع ركعات ويزيد ما شاء الله<span class="dsrc">صحيح مسلم ٧١٩ (بمعنى الحديث)</span><a class="plink" target="_top" href="https://sunnah.com/muslim:719">اقرأ الحديث</a></div>';
  h+='<div class="dq">أم هانئ رضي الله عنها: صلى النبي ﷺ ثماني ركعات يوم فتح مكة<span class="dsrc">صحيح البخاري ١١٧٦ (بمعنى الحديث)</span><a class="plink" target="_top" href="https://sunnah.com/bukhari:1176">اقرأ الحديث</a></div>';
  h+='</div></div>';
  return h;
}
function vHab(id){
  if(id==='duha_pr')return vDuha();
  if(id==='qiyam')return vQiyam();
  var g=HD[id]||{nm:id,st:[],q:[],s:[],sl:[],ru:[]},h='',i;
  h+='<button class="hback" data-habclose="1">‹ رجوع للمتابعة</button>';
  h+='<div class="dwrap"><div class="dttl">'+g.nm+'</div>';
  if(g.why)h+='<div class="dwhy">'+g.why+'</div>';
  if(g.st&&g.st.length){h+='<div class="dsec"><b>خطوات عملية</b><ul class="dlist">';for(i=0;i<g.st.length;i++)h+='<li>'+g.st[i]+'</li>';h+='</ul></div>'}
  if(g.mo)h+='<div class="dmo"><b>اللحظة اللي بتحصل فيها</b>'+g.mo+'</div>';
  if(g.q&&g.q.length){qfont();h+='<div class="dsec"><b>من القرآن</b>'+dqH(g.q)+'</div>';}
  if(g.s&&g.s.length)h+='<div class="dsec"><b>من السنة الصحيحة</b>'+dqH(g.s)+'</div>';
  if(g.sl&&g.sl.length){h+='<div class="dsec"><b>من السلف والتزكية</b>';for(i=0;i<g.sl.length;i++)h+='<div class="dline">'+g.sl[i]+'</div>';h+='</div>'}
  if(g.ru&&g.ru.length){h+='<div class="dsec"><b>أحكام معاصرة</b>';for(i=0;i<g.ru.length;i++)h+='<div class="dru"><b>'+g.ru[i][0]+'</b>'+g.ru[i][1]+'</div>';h+='</div>'}
  if(g.sf&&SAFETY&&SAFETY.text)h+='<div class="dsafe">'+SAFETY.text+'</div>';
  if(g.neg){
    var v=tget(id);
    h+='<div class="dbtns"><button class="hb av'+(v===1?' on':'')+'" data-av="'+id+'">ما عملتهاش، الحمد لله</button>'
     +'<button class="hb sl'+(v===-1?' on':'')+'" data-sl="'+id+'">عملتها، للأسف</button></div>';
  }
  h+='</div>';
  h+='<div class="dfoot">المحتوى من القرآن والسنة الصحيحة بس، ومن كلام أهل العلم. لو حديث مش متأكد منه، مش موجود هنا.</div>';
  return h;
}
var CMID=null;
function isCnt2(id){return isCounter(id)||(isTier(id)&&id!=='gym')}
function cmVal(){var n=parseInt(String($('cm-n').value||'0').replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)}),10);return isFinite(n)&&n>0?Math.min(99999,n):0}
function cmDsc(id){var el=$('cm-d');if(el)el.textContent='اكتب العدد اللي عملته. لما يوصل '+ar(ctgt(id))+' يتحسب خلصت.'}
function cmTg(id){
  var box=$('cm-tg');if(!box)return;
  var tg=ctgt(id);
  box.innerHTML=[100,300,500,1000].map(function(x){var on=(x===tg);return '<button class="btn '+(on?'b-done':'b-later')+'" id="cmg'+x+'" style="padding:8px 4px;font-size:15px">'+ar(x)+'</button>'}).join('');
  [100,300,500,1000].forEach(function(x){var b=$('cmg'+x);if(b)b.onclick=function(){ctQ(id,x);var tv=$('cm-tv');if(tv)tv.value=x;cmTg(id);cmDsc(id)}});
  var tv=$('cm-tv');
  if(tv){tv.value=tg;tv.oninput=function(){var n=Math.round(Number(tv.value)||0);if(n>=1){ctQ(id,n);cmDsc(id)}}}
}
function cmOpen(id){CMID=id;var l=LAB[id]||['•',id],v=tget(id);
  $('cm-t').textContent=l[0]+' '+l[1]+' · '+dayWord()+(VD?' ('+WDN[vday().getDay()]+' '+dLabel(vkey())+')':'');
  $('cm-d').textContent=isCounter(id)?('اكتب العدد اللي عملته. لما يوصل '+ar(ctgt(id))+' يتحسب خلصت.'):'اكتب الرقم. أي رقم أكبر من صفر يتحسب خلصت.';
  cmTg(id);
  $('cm-n').value=v>0?v:'';$('cmov').style.display='flex'}
function cmClose(){$('cmov').style.display='none';CMID=null}
function cmWire(){
  $('cm-x').onclick=cmClose;
  $('cm-m').onclick=function(){$('cm-n').value=Math.max(0,cmVal()-10)||''};
  $('cm-p').onclick=function(){$('cm-n').value=Math.min(99999,cmVal()+10)};
  $('cm-h').onclick=function(){$('cm-n').value=Math.min(99999,cmVal()+100)};
  $('cm-z').onclick=function(){if(CMID){var id=CMID;cmClose();tset(id,0);toast('اتصفّر العدد')}};
  $('cm-ok').onclick=function(){if(!CMID)return;var id=CMID,n=cmVal();cmClose();tset(id,n);toast(n?'اتسجل العدد: '+ar(n)+' ✓':'اتصفّر العدد')};
}
function tsetAv(id,val){
  var cur=tget(id);
  tset(id,cur===val?0:val);
  if(val===1&&cur!==1)toast('ربنا يقويك. خطوة صغيرة كل يوم أحسن من كتير مرة واحدة 🌿');
  if(val===-1&&cur!==-1)toast('مفيش لوم. باب التوبة مفتوح، والنهاردة لسه فيها وقت. قوم تاني 🤍');
}
/* ---------- wiring ---------- */
function bind(){
  var q=function(sel,fn){var n=document.querySelectorAll('#main '+sel+',#hs-b '+sel);for(var i=0;i<n.length;i++)(function(el){el.onclick=function(){fn(el)}})(n[i])};
  q('[data-gyt]',function(e){gyAct('t',e.getAttribute('data-gyt'))});q('[data-gye]',function(e){gyAct('e',e.getAttribute('data-gye'))});q('[data-gya]',function(e){gyAct('a')});q('[data-gyr]',function(e){gyAct('r')});
  q('[data-wm]',function(e){whenMode=e.getAttribute('data-wm');plSel=null;render()});
  q('[data-ps]',function(e){plSel=e.getAttribute('data-ps')||null;render()});
  q('[data-pnew]',function(e){openPq('new')});
  q('[data-whm]',function(e){whEd=null;$('wh').style.display='flex';whDraw()});
  q('[data-pedit]',function(e){openPq(e.getAttribute('data-pedit'))});
  q('[data-fin]',function(e){finish(e.getAttribute('data-fin'))});
  q('[data-unfin]',function(e){unfinish(e.getAttribute('data-unfin'))});
  q('[data-grid]',function(e){GRID=e.getAttribute('data-grid')==='1'?1:0;render()});
  q('[data-gs]',function(e){gset(e.getAttribute('data-gs'),parseInt(e.getAttribute('data-gv'),10))});
  q('[data-five]',function(e){openTimer(e.getAttribute('data-five'))});
  q('[data-snz]',function(e){snooze(e.getAttribute('data-snz'))});
  q('[data-edit]',function(e){openEd(e.getAttribute('data-edit'))});
  q('[data-pick]',function(){pickOther()});
  q('[data-go]',function(){tab='when';whenMode='time';whenSel=dKey(0);render()});
  q('[data-ws]',function(e){whenSel=e.getAttribute('data-ws');render()});
  q('[data-sub]',function(e){sub=e.getAttribute('data-sub')||null;render()});
  q('[data-pl]',function(e){openPl(e.getAttribute('data-pl'))});
  q('[data-pe]',function(e){openPe(e.getAttribute('data-pe'))});
  q('[data-room]',function(){roomPreset()});
  q('[data-yes]',function(e){var f=e.getAttribute('data-yes');tset(f,tget(f)===1?0:1)});
  q('[data-cnt]',function(e){var f=e.getAttribute('data-cnt'),d=parseInt(e.getAttribute('data-d'),10)||0;tset(f,Math.max(0,Math.min(1000,tget(f)+d)))});
  q('[data-cntbig]',function(e){cntBump(e.getAttribute('data-cntbig'),1)});
  q('[data-cntopen]',function(e){cntOpen(e.getAttribute('data-cntopen'))});
  q('[data-tier]',function(e){var f=e.getAttribute('data-tier'),v=parseInt(e.getAttribute('data-v'),10),cur=tget(f);tset(f,cur===v?0:v);if(v===-1&&cur!==-1)toast('تمام، مش النهاردة. مفيش لوم، بكرة يوم جديد 🤍')});
  q('[data-p]',function(e){var f='p_'+e.getAttribute('data-p'),v=parseInt(e.getAttribute('data-v'),10);tset(f,tget(f)===v?0:v)});
  q('[data-rep]',function(){REP=true;render();pushTab()});
  q('[data-hed]',function(){hOpen()});
  q('[data-wk]',function(e){wkAct(e.getAttribute('data-wk'))});
  q('[data-wt]',function(e){wtAct(e.getAttribute('data-wt'))});
  q('[data-vd]',function(e){VD=parseInt(e.getAttribute('data-vd'),10)||0;render()});
  q('[data-vdn]',function(e){var n=parseInt(e.getAttribute('data-vdn'),10)||0;VD=Math.max(0,VD+n);render()});
  q('[data-ev]',function(){EV=1;tab='track';render()});
  q('[data-evx]',function(){EV=0;render()});
  q('[data-er]',function(e){ER=parseInt(e.getAttribute('data-er'),10)||0;render()});
  q('[data-gn]',function(e){var id=e.getAttribute('data-gn');if(isCnt2(id))cmOpen(id)});
  q('[data-hb]',function(e){tab=e.getAttribute('data-hb');REP=false;EV=0;DTSW=0;render();pushTab()});
  q('[data-cr]',function(e){CHR=e.getAttribute('data-cr');render()});
  q('[data-hnew]',function(){hForm('new')});
  q('[data-nnew]',function(){nOpen('new')});
  q('[data-nedit]',function(e){nOpen(e.getAttribute('data-nedit'))});
  q('[data-hef]',function(e){hForm(e.getAttribute('data-hef'))});
  q('[data-repclose]',function(){REP=false;render()});
  q('[data-si]',function(e){toggleItem(e.getAttribute('data-si'));});
  q('[data-cntedit]',function(e){cntEdit(e.getAttribute('data-cntedit'))});
  q('[data-slot]',function(e){SLOT=e.getAttribute('data-slot');render()});
  q('[data-dtsw]',function(e){DTSW=e.getAttribute('data-dtsw')==='1'?1:0;render()});
  q('[data-dtset]',function(e){DTSW=0;setDayType(e.getAttribute('data-dtset'))});
  q('[data-allt]',function(e){ALLOpen=e.getAttribute('data-allt')==='1';render()});
  q('[data-gotrack]',function(){tab='track';SLOT=curSlot();render();pushTab()});
  q('[data-nsec]',function(e){var k=e.getAttribute('data-nsec');NOPEN[k]=(NOPEN[k]===false);nsave();render()});
  q('[data-export]',function(){doExport()});
  q('[data-svc]',function(e){var v=e.getAttribute('data-svc');SVC=(SVC===v)?'':v;render()});
  q('[data-svf]',function(e){SVF=e.getAttribute('data-svf');render()});
  q('[data-cats]',function(){catsPanel()});
  q('[data-rcat]',function(e){moveCatPanel(e.getAttribute('data-rcat'))});
  q('[data-svsave]',function(){svSave()});
  q('[data-svpaste]',function(){svPaste()});
  q('[data-offmain]',function(){offApp()});
  q('[data-hgo]',function(e){tab=e.getAttribute('data-hgo');if(tab==='when')whenSel=dKey(0);sub=null;HAB=null;render();pushTab()});
  q('#hm-merge',function(){offMerge()});q('#hm-ref',function(){hmRefresh()});q('#hm-done',function(){offDone()});q('#hm-dl',offSave);q('#hm-cp',cpUrl);
  (function(){var u=$('sv-u'),n=$('sv-n');if(u)u.oninput=function(){SVU=u.value};if(n)n.oninput=function(){SVN=n.value}})();
  q('[data-lock]',function(){lkSettings()});
  q('[data-sum]',function(){SUM=true;render();bkPush()});
  q('[data-sumclose]',function(){SUM=false;render()});q('[data-nowin]',function(){NOWIN=true;render();bkPush()});q('[data-nowx]',function(){NOWIN=false;render()});
  q('[data-qrok]',function(){var n=parseInt($('qr').value,10);if(!(n>=2))n=2;if(n>40)n=40;tset('qiyam',n);toast('اتسجل قيام الليل: '+ar(n)+' ركعة 🌙')});
  q('[data-wsave]',function(){var n=parseInt($('wv').value,10)||0,x=($('wx').value||'').replace(/^\s+|\s+$/g,'');tsetx('wird',n,x);toast('اتحفظ الورد. بكرة هفكرك تكمل من: '+(x||'—'));render()});
  q('[data-tmw]',function(){var el=$('tmw');addTomorrow(el.value);});
  var _tm=$('tmw');if(_tm)_tm.onkeydown=function(ev){if(ev.key==='Enter'){ev.preventDefault();addTomorrow(_tm.value)}};
  q('[data-hab]',function(e){HAB=e.getAttribute('data-hab');render();pushTab()});
  q('[data-habclose]',function(){HAB=null;render()});
  q('[data-av]',function(e){tsetAv(e.getAttribute('data-av'),1)});
  q('[data-sl]',function(e){tsetAv(e.getAttribute('data-sl'),-1)});
  q('[data-miss]',function(e){var f=e.getAttribute('data-miss');var cur=tget(f);tset(f,cur===-1?0:-1);if(cur!==-1)toast('تمام، مش النهاردة. مفيش لوم، بكرة يوم جديد 🤍')});
}

$('xlh').onclick=function(){exportTab(tab)};$('rfsh').onclick=rfNow;
$('homeb').onclick=function(){SUM=false;tab='home';sub=null;HAB=null;REP=false;EV=0;render();pushTab()};
var navb=document.querySelectorAll('#nav button');
for(var ni=0;ni<navb.length;ni++)navb[ni].onclick=function(){SUM=false;tab=this.getAttribute('data-t');if(tab==='when')whenSel=dKey(0);sub=null;HAB=null;REP=false;EV=0;wsub='';wFromA=0;wM=null;wItem='';wForm=null;LGV='all';ALLOpen=false;plSel=null;try{wkClose()}catch(x){}try{['pl','pe'].forEach(function(i){var e=$(i);if(e)e.style.display='none'})}catch(x){}render();try{var mm=$('main');if(mm)mm.scrollTop=0}catch(x){}pushTab()};

/* ---------- ترتيب الشريط التحتاني (ضغط مطوّل وسحب) ---------- */
var NAVDEF=TABS.slice(),NAVDRAG=0;
function navCur(){return [].map.call(document.querySelectorAll('#nav button'),function(b){return b.getAttribute('data-t')})}
function navWant(){var o=wGet('cfg|nav',null),r=[],i;if(!o||!o.length||o.join()==='when,hab,where,ppl,rx,work,wt')return NAVDEF.slice();for(i=0;i<o.length;i++)if(NAVDEF.indexOf(o[i])>-1&&r.indexOf(o[i])<0)r.push(o[i]);for(i=0;i<NAVDEF.length;i++)if(r.indexOf(NAVDEF[i])<0)r.push(NAVDEF[i]);return r}
function navApply(){
  if(NAVDRAG)return;var w=navWant(),c=navCur(),nv=$('nav'),i;
  if(w.join()!==c.join()){for(i=0;i<w.length;i++)nv.appendChild(nv.querySelector('[data-t="'+w[i]+'"]'))}
  TABS.length=0;for(i=0;i<w.length;i++)TABS.push(w[i])}
function navSave(){var o=T['cfg|nav']||{id:'cfg|nav'};o.v=1;o.x=JSON.stringify(navCur());o.u=Date.now();T['cfg|nav']=o;Tpend['cfg|nav']=1;tpersist();tsync()}
(function(){
  var nv=$('nav'),tm=null,drag=null,sx=0,sy=0,swallow=0,moved=0;
  nv.addEventListener('contextmenu',function(e){e.preventDefault()});
  nv.addEventListener('click',function(e){if(swallow){swallow=0;e.stopPropagation();e.preventDefault()}},true);
  nv.addEventListener('pointerdown',function(e){
    var b=e.target.closest&&e.target.closest('#nav button');if(!b)return;sx=e.clientX;sy=e.clientY;
    clearTimeout(tm);tm=setTimeout(function(){drag=b;NAVDRAG=1;b.style.transform='scale(1.15)';b.style.background='#DDD0F8';b.style.touchAction='none';
      try{b.setPointerCapture(e.pointerId)}catch(x){}try{navigator.vibrate&&navigator.vibrate(25)}catch(x){}},450)});
  nv.addEventListener('pointermove',function(e){
    if(!drag){if(Math.abs(e.clientX-sx)>10||Math.abs(e.clientY-sy)>10){moved=1;clearTimeout(tm)}return}
    if(Math.abs(e.clientX-sx)>6||Math.abs(e.clientY-sy)>6)moved=1;
    e.preventDefault();var t=document.elementFromPoint(e.clientX,Math.min(e.clientY,nv.getBoundingClientRect().bottom-4));
    var ob=t&&t.closest?t.closest('#nav button'):null;
    if(ob&&ob!==drag){var r=ob.getBoundingClientRect(),dr=drag.getBoundingClientRect();
      if(dr.left<r.left)nv.insertBefore(drag,ob.nextSibling);else nv.insertBefore(drag,ob)}});
  function end(cx){clearTimeout(tm);if(!drag)return;var b=drag,mv=moved;drag=null;moved=0;b.style.transform='';b.style.background='';b.style.touchAction='';NAVDRAG=0;
    if(!mv&&!cx){swallow=1;setTimeout(function(){swallow=0},350);navApply();try{if(b.onclick)b.onclick.call(b);else b.click()}catch(x){}return}
    swallow=1;setTimeout(function(){swallow=0},400);
    if(navCur().join()!==navWant().join()){navSave();toast('اتحفظ ترتيب الشريط ✓')}navApply();render()}
  nv.addEventListener('pointerup',function(){end(0)});nv.addEventListener('pointercancel',function(){end(1)});
  var gt=null,gd=null,gx=0,gy=0,gsw=0,gmv=0;
  document.addEventListener('contextmenu',function(e){if(e.target.closest&&e.target.closest('.hmg'))e.preventDefault()});
  document.addEventListener('click',function(e){if(gsw&&e.target.closest&&e.target.closest('.hmg')){gsw=0;e.stopPropagation();e.preventDefault()}},true);
  document.addEventListener('pointerdown',function(e){var b=e.target.closest&&e.target.closest('.hmg button');if(!b)return;gx=e.clientX;gy=e.clientY;clearTimeout(gt);
    gt=setTimeout(function(){gd=b;NAVDRAG=1;b.style.transform='scale(1.08)';b.style.boxShadow='0 6px 16px #0003';b.style.touchAction='none';b.style.zIndex=5;try{b.setPointerCapture(e.pointerId)}catch(x){}try{navigator.vibrate&&navigator.vibrate(25)}catch(x){}},450)});
  document.addEventListener('pointermove',function(e){
    if(!gd){if(Math.abs(e.clientX-gx)>10||Math.abs(e.clientY-gy)>10){gmv=1;clearTimeout(gt)}return}
    if(Math.abs(e.clientX-gx)>6||Math.abs(e.clientY-gy)>6)gmv=1;
    e.preventDefault();var t=document.elementFromPoint(e.clientX,e.clientY),ob=t&&t.closest?t.closest('.hmg button'):null;
    if(ob&&ob!==gd){var g=gd.parentNode,kids=[].slice.call(g.children),a=kids.indexOf(gd),b2=kids.indexOf(ob);if(a<b2)g.insertBefore(gd,ob.nextSibling);else g.insertBefore(gd,ob)}});
  document.addEventListener('touchmove',function(e){if(gd||drag)e.preventDefault()},{passive:false});
  function gend(cx){clearTimeout(gt);if(!gd)return;var b=gd,mv=gmv;gd=null;gmv=0;b.style.transform='';b.style.boxShadow='';b.style.touchAction='';b.style.zIndex='';NAVDRAG=0;
    if(!mv&&!cx){gsw=1;setTimeout(function(){gsw=0},350);navApply();try{if(b.onclick)b.onclick.call(b);else b.click()}catch(x){}return}
    gsw=1;setTimeout(function(){gsw=0},400);
    var ord=[].map.call(document.querySelectorAll('.hmg button'),function(x){return x.getAttribute('data-hgo')}).filter(function(k){return NAVDEF.indexOf(k)>-1});
    if(ord.length===NAVDEF.length&&ord.join()!==navWant().join()){var o=T['cfg|nav']||{id:'cfg|nav'};o.v=1;o.x=JSON.stringify(ord);o.u=Date.now();T['cfg|nav']=o;Tpend['cfg|nav']=1;tpersist();tsync();toast('اتحفظ الترتيب ✓')}
    navApply();render()}
  document.addEventListener('pointerup',function(){gend(0)});document.addEventListener('pointercancel',function(){gend(1)});
})();
document.addEventListener('click',function(e){var t=e.target;if(!t)return;if(t.classList&&t.classList.contains('ov')){t.style.display='none';return}if(t.id==='cntov'){var cx2=document.getElementById('cnt-x');if(cx2)cx2.click()}},true);

window.addEventListener('online',function(){if(window.CX)CX.retry()});
function growIn(){var t=$('in');if(!t)return;t.style.height='auto';var h=t.scrollHeight||0;t.style.height=Math.min(h,160)+'px'}
$('in').addEventListener('input',growIn);$('in').addEventListener('focus',growIn);
$('go').onclick=function(){var v=$('in').value;$('in').value='';addText(v);$('in').focus();growIn()};
$('in').onkeydown=function(ev){if(ev.key==='Enter'&&!ev.shiftKey){ev.preventDefault();$('go').onclick()}};
document.addEventListener('visibilitychange',function(){if(!document.hidden){if(hasGS())google.script.run.withSuccessHandler(function(r){if(r&&r.ok){merge(r.items||[]);setDot(true);render()}}).getAll()}});
window.addEventListener('online',function(){TFAIL=false;sync();tsync();render()});
window.addEventListener('offline',function(){render()});
setInterval(function(){try{if(Object.keys(Tpend).length)tsync();if(Object.keys(S.pend).length)sync()}catch(e){}},20000);
setTimeout(function(){try{tsync();sync()}catch(e){}},3000);
tloadLS();cfgApply();load();try{offSeed()}catch(e){}seedPlaces();lkLoad();if(LK&&LK.on)lkShow();wtLoad();
$('pl-x').onclick=function(){$('pl').style.display='none'};
var EIDK='brain.eid.v1',EIDC=[['girls','بنات (FF)'],['boys','شباب / رجالة'],['doc','دكاترة وأساتذة (رسمي)'],['friends','أصحاب']];
function eidGet(){try{return JSON.parse(localStorage.getItem(EIDK)||'{}')||{}}catch(e){return {}}}
function eidOpen(){var o=eidGet(),h='';EIDC.forEach(function(c){h+='<div style="margin:8px 0"><div class="lbl">'+c[1]+'</div><textarea data-eidk="'+c[0]+'" rows="3" style="width:100%;box-sizing:border-box;border:2px solid #E4DEF8;border-radius:12px;padding:10px;font:inherit;font-size:15px">'+esc(o[c[0]]||'')+'</textarea></div>'});h+='<button class="pact" id="eid-save" style="background:#DDF0D2;width:100%">💾 حفظ الرسائل</button>';$('eid-b').innerHTML=h;$('eid-save').onclick=function(){var o2={};[].forEach.call($('eid-b').querySelectorAll('textarea'),function(t){o2[t.getAttribute('data-eidk')]=t.value});try{localStorage.setItem(EIDK,JSON.stringify(o2))}catch(e){}toast('اتحفظت رسائل العيد ✓');$('eid').style.display='none'};$('eid').style.display='flex'}
$('eid-x').onclick=function(){$('eid').style.display='none'};
$('eidb').onclick=eidOpen;
$('pe-x').onclick=function(){$('pe').style.display='none'};
$('pe-ok').onclick=function(){var t=$('pe-t').value.trim();if(!t)return;var x;
  if(plEd==='new'){var n=placesAll().length;x={id:'pl_'+nid(),k:'place',ic:'📍',cr:Date.now(),del:0,done:0}}else{x=S.items[plEd]}
  if(!x)return;x.t=t;x.g=$('pe-g').value.trim();x.a=$('pe-r').value.trim();var _oq=x.q||'',_nq=$('pe-q').value.trim(),_np=$('pe-pn').value.trim();x.q=_nq;if(_np!==(x.pn||'')){x.pn=_np;x.pk=_np?'user':'';}else if(_nq!==_oq&&x.pk!=='user'){x.pn='';x.pk='';delete x.ll}put(x);$('pe').style.display='none';
  if(!x.q)toast('اتحفظ المكان. ضيف لينك أو إحداثيات عشان أوبر يفتح بالوجهة');else if(!pC(x)){var xx=x;toast('اتحفظ. بجيب الإحداثيات من اللينك…');try{google.script.run.withSuccessHandler(function(r){if(r&&/^-?\d+\.\d+,-?\d+\.\d+$/.test(r)){xx.ll=r;put(xx);toast('تمام ✅ جبت موقع «'+xx.t+'» من اللينك')}else toast('اتحفظ. بس معرفتش أجيب إحداثيات من اللينك ده. الصق لينك طويل أو إحداثيات.')}).withFailureHandler(function(){toast('اتحفظ. معرفتش أجيب إحداثيات دلوقتي. جرب تاني بعدين.')}).resolveLink(xx.q)}catch(e){}}else if(false)toast('اتحفظ. بس اللينك ده مالوش إحداثيات، فأوبر هيفتح من غير وجهة. الصق لينك طويل أو إحداثيات.')};
$('pe-del').onclick=function(){var x=S.items[plEd];$('pe').style.display='none';if(!x)return;var prev=JSON.stringify(x);x.del=1;put(x);
  toast('اتمسح المكان',function(){var p=JSON.parse(prev);p.u=Date.now();S.items[p.id]=p;S.pend[p.id]=1;persist();render();sync()})};
/* ---------- فاكر مكانك بعد التحديث ---------- */
var LOCK='brain.loc.v1',LOCSC=0,LOCOK=false;
function locSave(){if(!LOCOK)return;try{var m=document.getElementById('main');localStorage.setItem(LOCK,JSON.stringify({u:Date.now(),tab:tab,sub:sub,whenSel:whenSel,whenMode:whenMode,wmv:2,plSel:plSel,wsub:wsub,wM:wM,wItem:wItem,LGV:LGV,HAB:HAB,ALLOpen:ALLOpen,sc:m?m.scrollTop:0}))}catch(e){}}
function locScroll(){try{var o=JSON.parse(localStorage.getItem(LOCK)||'null');if(!o)return;var m=document.getElementById('main');if(m)o.sc=m.scrollTop;o.u=Date.now();localStorage.setItem(LOCK,JSON.stringify(o))}catch(e){}}
function locRestore(){var o=null;try{o=JSON.parse(localStorage.getItem(LOCK)||'null')}catch(e){}
  if(o&&o.tab&&(o.tab==='when'||o.tab==='home'||TABS.indexOf(o.tab)>=0||/^(track|bad|chart)$/.test(o.tab))){
    try{tab='home';sub=null;whenSel=(o.whenSel&&o.whenSel!=='inbox')?(wMap(o.whenSel)||dKey(0)):dKey(0);whenMode=(o.wmv===2&&o.whenMode)?o.whenMode:'place';plSel=o.plSel||null;wsub=o.wsub||'';if(o.wM!=null)wM=null;wItem=o.wItem||'';if(o.LGV)LGV=o.LGV;HAB=o.HAB||null;ALLOpen=!!o.ALLOpen;LOCSC=0}catch(e){}}
  LOCOK=true}
(function(){var _r=render;render=function(){var r=_r.apply(this,arguments);locSave();return r}})();
(function(){var t=null,m=document.getElementById('main');if(m)m.addEventListener('scroll',function(){clearTimeout(t);t=setTimeout(locScroll,250)},{passive:true})})();
function locApplyScroll(){if(!LOCSC)return;var m=document.getElementById('main');if(m&&m.scrollHeight>=LOCSC)m.scrollTop=LOCSC}
/* ---------- تحميل الموديولات عند الحاجة (تاب الدواء) ---------- */
var MODL={Pharm:'brain.mod.pharm.v1',Contacts:'brain.mod.cx.v23'};
var MODG={Pharm:'PH',Contacts:'CX'};
function modOk(name){ return !!(window[MODG[name]||name]); }
function injectMod(html){
  var tmp=document.createElement('div'); tmp.innerHTML=html;
  var scripts=[];
  [].slice.call(tmp.querySelectorAll('script')).forEach(function(s){
    var ty=(s.getAttribute('type')||'').toLowerCase();
    if(ty===''||ty==='text/javascript'){scripts.push(s.textContent);s.parentNode.removeChild(s)}
  });
  while(tmp.firstChild)document.body.appendChild(tmp.firstChild);
  scripts.forEach(function(c){var n=document.createElement('script');n.textContent=c;document.body.appendChild(n)});
}
function loadMod(name,cb){
  if(modOk(name)){cb(true);return}
  var key=MODL[name]||('brain.mod.'+name);
  var cached=null;try{cached=localStorage.getItem(key)}catch(e){}
  if(cached){try{injectMod(cached);if(modOk(name)){cb(true);return}}catch(e){}}
  if(!hasGS()){cb(false);return}
  google.script.run.withSuccessHandler(function(r){
    if(r&&r.ok&&r.html){try{localStorage.setItem(key,r.html)}catch(e){}try{injectMod(r.html)}catch(e){}cb(modOk(name))}
    else cb(false);
  }).withFailureHandler(function(){cb(false)}).getModule(name);
}
locRestore();render();locApplyScroll();setTimeout(locApplyScroll,400);setTimeout(function(){locApplyScroll();LOCSC=0},1500);
try{mergeStart()}catch(e){}
if(hasGS()){google.script.run.withSuccessHandler(function(r){if(r&&r.ok){merge(r.items||[]);if(r.logs&&r.logs.length)tmerge(r.logs);if(r.wt){WT=(r.wt||[]).filter(function(x){return !x.del});wtPersist()}setDot(true);render();if(Object.keys(S.pend).length)sync();if(Object.keys(Tpend).length)tsync()}}).withFailureHandler(function(){setDot(false)}).getBoot()}
document.addEventListener('visibilitychange',function(){if(!document.hidden&&hasGS())google.script.run.withSuccessHandler(function(r){if(r&&r.ok){tmerge(r.logs||[]);render()}}).getTrack()});
