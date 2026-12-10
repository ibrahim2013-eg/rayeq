
var DKEYS=['sun','mon','tue','wed','thu','fri','sat'];
function dKey(add){var d=new Date();d.setDate(d.getDate()+(add||0));return DKEYS[d.getDay()]}
var WHEN=[['sat','السبت','#FFD3CC'],['sun','الأحد','#FFE3C2'],['mon','الاثنين','#FFF2B8'],['tue','الثلاثاء','#CDEFD9'],['wed','الأربعاء','#D9F2EE'],['thu','الخميس','#D4EAF9'],['fri','الجمعة','#E6DDF8'],['nw','الأسبوع الجاي','#FFE0EC'],['nm','الشهر الجاي','#FFF0C4'],['ny','السنة القادمة','#E9D9F7'],['y5','بعد 5 سنين','#CFE3F8'],['y10','بعد 10 سنين','#DCD8EE']];
function wMap(k){if(k==='today')return dKey(0);if(k==='tomorrow')return dKey(1);if(k==='week')return 'nw';if(k==='month')return 'nm';if(k==='nextyear')return 'ny';if(k==='later')return 'y5';return k||''}
var CTX=[['buyCairo','🛒','أشتريه من القاهرة','#FFE0EC'],['buyKafr','🛍️','أشتريه من كفر الشيخ','#FCE3C9'],['takeKafr','🎒','آخده من البيت لكفر الشيخ','#DDF0D2'],['takeCairo','🧳','أرجّعه القاهرة','#D4EAF9'],['work','💼','وأنا في الشغل','#E6DDF8'],['home','🏠','لما أرجع الشقة','#FFF0C4'],['morning','🌅','بعد ما أصحى','#FFE8D6'],['room','🧹','الأوضة','#D9F2EE']];
var KIND=[['task','مهمة'],['link','لينك / كورس'],['maybe','ممكن أشتريه']];
var LS='brain.v1';
var S={items:{},pend:{}};var tab='home',sub=null,whenSel=dKey(0),editId=null,undoFn=null,toastT=null,tmr=null,tmId=null,syncing=false;

function $(i){return document.getElementById(i)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function nid(){return 'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function find(a,k){for(var i=0;i<a.length;i++)if(a[i][0]===k)return a[i];return null}
function wLabel(k){var x=find(WHEN,k);return x?x[1]:''}
function cLabel(k){var x=find(CTX,k);return x?x[1]+' '+x[2]:''}

/* ---------- storage + sync ---------- */
function load(){try{var j=JSON.parse(localStorage.getItem(LS)||'null');if(j&&j.items){S=j;S.pend=S.pend||{}}}catch(e){}}
function persist(){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}}
function put(it){it.u=Date.now();if(it.w==='tomorrow'){if(!it.tmAt)it.tmAt=Date.now()}else if(it.tmAt){delete it.tmAt}S.items[it.id]=it;S.pend[it.id]=1;persist();render();sync()}
function setDot(ok){$('sync').className=ok?'ok':''}
function merge(list){
  for(var i=0;i<list.length;i++){var r=list[i];if(!r||!r.id)continue;var l=S.items[r.id];
    if(!l||(r.u>l.u&&!S.pend[r.id])){S.items[r.id]=r}}
  persist();
}
function hasGS(){return window.google&&google.script&&google.script.run}
function sync(){
  if(!hasGS()){setDot(false);return}
  if(syncing){return}
  syncing=true;
  var ids=Object.keys(S.pend);var ops=ids.map(function(id){return JSON.stringify(S.items[id])});
  var sent={};ids.forEach(function(id){sent[id]=S.items[id].u});
  google.script.run.withSuccessHandler(function(res){
    syncing=false;
    if(res&&res.ok){
      ids.forEach(function(id){if(S.items[id]&&S.items[id].u===sent[id])delete S.pend[id]});
      merge(res.items||[]);setDot(true);render();
      if(Object.keys(S.pend).length)sync();
    }else setDot(false);
  }).withFailureHandler(function(){syncing=false;setDot(false)}).save(ops);
}

/* ---------- smart routing (rules, no AI key) ---------- */
function norm(s){return String(s).toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')}
function has(n,arr){for(var i=0;i<arr.length;i++)if(n.indexOf(arr[i])>-1)return true;return false}
function classify0(text){
  var n=' '+norm(text)+' ';var r={k:'task',w:'',c:'',n:''};
  var isUrl=/https?:\/\/|www\./.test(n);
  var maybe=has(n,['ممكن اشتري','ممكن اشتر','ممكن اجيب','يمكن اشتري','نفسي اشتري','نفسي في','احتمال اشتري','هفكر اشتري','لو اشتريت','اشتريه بعدين','اشتريها بعدين','اشتري بعدين']);
  var media=has(n,['كورس','course','فيديو','يوتيوب','youtube','محاضره','حلقه','بودكاست','مقال','اتفرج','سلسله','playlist']);
  if(isUrl||media){r.k='link'}
  else if(maybe){r.k='maybe'}
  if(has(n,['النهارده','دلوقتي','حالا','اليوم','ضروري','مستعجل','اهم حاجه','today','urgent','asap']))r.w='today';
  else if(has(n,['بكره','بكرا','tomorrow','غدا']))r.w='tomorrow';
  else if(has(n,['الاسبوع','اسبوع','الجمعه','السبت','الاحد','الاتنين','الاثنين','التلات','الثلاثاء','الاربع','الخميس','الويكند','weekend','week']))r.w='week';
  else if(has(n,['الشهر','شهر','month']))r.w='month';
  else if(has(n,['سنه','يوم ما','بعدين','مستقبلا','لاحقا','someday','later','طويل المدي']))r.w='later';
  if(r.k==='maybe'||r.k==='link'){ if(r.k==='maybe'&&r.w){r.n=wLabel(r.w);r.w=''} return finishRoute(r,text,n)}
  if(!r.w&&has(n,['بعد ما اطلع من الشغل','بعد الشغل','بعد ما اخلص شغل','لما اطلع من الشغل','لما اروح البيت','لما اروح الشقه','لما اوصل البيت','لما ارجع الشقه','لما ارجع البيت']))r.w='today';
  var buy=has(n,['اشتري','اشتر','هشتري','اجيب','هجيب','شراء','ناقص','خلص عندي','محتاج اشتري','عايز اشتري','لازم اشتري']);
  var kafr=has(n,['كفر الشيخ','كفرالشيخ','البلد','عند اهلي']);
  var cairo=has(n,['القاهره','مدينه نصر','مدينة نصر','الازهر','نصر']);
  var take=has(n,['خد ','اخد','هاخد','معايا','الشنطه','شنطه','احط في الشنطه','اجهز']);
  var back=has(n,['ارجع','رجع','هرجع','ارجّع','اجيبه تاني','اجيبها تاني','ارجع بيه','ارجع بيها']);
  if(buy&&kafr)r.c='buyKafr';
  else if(buy)r.c='buyCairo';
  else if((back||take)&&kafr&&back&&!has(n,['ارجع اشتري']))r.c=(has(n,['من كفر الشيخ','من كفرالشيخ','من البلد'])||cairo)?'takeCairo':'takeKafr';
  else if(take&&(kafr||has(n,['من البيت','من الشقه'])))r.c='takeKafr';
  else if(back&&cairo)r.c='takeCairo';
  else if(has(n,['بعد ما اطلع من الشغل','بعد الشغل','بعد ما اخلص شغل','لما اطلع من الشغل','لما اروح البيت','لما اروح الشقه','لما اوصل البيت']))r.c='home';
  else if(has(n,['الشغل','شغل','الشركه','المكتب','office','work','الميتنج','اجتماع','ايميل','email']))r.c='work';
  else if(has(n,['اوضه','الاوضه','ترتيب','رتب','نضف','نظف','غسيل','مواعين','زباله','كنس','مسح','دولاب','سرير']))r.c='room';
  else if(has(n,['اصحي','الصبح','الفجر','فطار','اول ما','صحيان','منبه','اتوضا','اسنان','دش']))r.c='morning';
  else if(has(n,['الشقه','البيت','لما ارجع','لما اروح','في البيت']))r.c='home';
  return finishRoute(r,text,n);
}
function finishRoute(r,text,n){r.s=suggestStep(n);return r}
/* ---------- time words + place triggers (voice typing) ---------- */
function nrm1(s){return String(s).replace(/[\u064B-\u0652\u0640]/g,'').toLowerCase()}
function norm1(s){return s.replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')}
var TW=[['nextyear','(?:السنه|العام|السنة)\\s+(?:القادمه|القادم|الجايه|الجاي|اللي\\s+جايه|اللي\\s+جاي|الجديده)'],
 ['month','(?:هذا\\s+)?الشهر\\s+(?:ده|دا|دي|دة|الحالي|هذا)|هذا\\s+الشهر'],
 ['week','(?:هذا\\s+)?الاسبوع\\s+(?:ده|دا|دي|دة|الحالي|هذا)|هذا\\s+الاسبوع'],
 ['tomorrow','بكره|بكرا|بكرة|غدا|غداً'],
 ['today','النهارد[هاي]|النهارضه|انهارد[هاي]|اليوم']];
function timeWord(text){
  var t=nrm1(text),n=norm1(t);
  for(var i=0;i<TW.length;i++){var re=new RegExp('(^|\\s)('+TW[i][1]+')(?=$|[\\s.,،؛!؟])');var m=re.exec(n);
    if(m){var st=m.index+m[1].length,en=st+m[2].length;return {w:TW[i][0],st:st,en:en,t:t}}}
  return null}
function stripTime(text){
  var tw=timeWord(text);if(!tw)return {w:'',t:text};
  var t=tw.t,pre=t.slice(0,tw.st).replace(/[\s.,،؛]+$/,''),post=t.slice(tw.en).replace(/^[\s.,،؛]+/,'');
  var out='';
  if(!pre)out=post;else if(!post)out=pre;else out='';
  if(out&&out.replace(/\s/g,'').length>=2)return {w:tw.w,t:out};
  return {w:tw.w,t:text}}
var PLB=['#FFE0EC','#FCE3C9','#DDF0D2','#D4EAF9','#E6DDF8','#FFF0C4','#D9F2EE','#FFE8D6'];
var PLE=['🏠','🏡','🏢','🏛️','🎧','🏪','🛒','🏫','🕌','🚗','📍','🧹'];
var PLSEED=[{n:'البيت في البلد (جمجمون)',e:'🌾',a:['البيت في البلد','بيت البلد','البلد','جمجمون']},
 {n:'السكن (الزهراء مدينة نصر)',e:'🏢',a:['السكن','سكن الزهراء','الزهراء']},
 {n:'البيت',e:'🏠',a:['البيت']},
 {n:'شغل الحكومة',e:'🏛️',a:['شغل الحكومه','الحكومه','شغل حكومه']},
 {n:'الكول سنتر',e:'🎧',a:['الكول سنتر','كول سنتر']},
 {n:'شغل صيدلية دكتور تامر',e:'🏪',a:['شغل صيدليه دكتور تامر','صيدليه دكتور تامر','صيدليه د تامر','صيدليه تامر','شغل الصيدليه','الصيدليه']}];
var CTX0=null;
function plCfg(){var r=S.items['cfg_pl'];return (r&&!r.del)?r:{pl:[],ov:{}}}
function plList(){return plCfg().pl||[]}
function plSave(pl,ov){var o=S.items['cfg_pl']||{id:'cfg_pl',k:'cats',t:'places',cr:1,del:0,done:0};o.pl=pl;o.ov=ov||(plCfg().ov)||{};o.del=0;put(o)}
var PLSD=[['pl_sd1','🏢','لما أوصل الشقة',['الشقة']],['pl_sd2','🌾','لما أروح البيت في البلد',['البيت في البلد','بيت البلد','البلد','جمجمون']],['pl_sd3','🎧','لما أروح الكول سنتر',['الكول سنتر','كول سنتر']],['pl_sd4','🏪','لما أروح صيدلية د. تامر مصطفى',['صيدلية تامر','صيدلية د تامر','تامر مصطفي']],['pl_sd5','📍','لما أروح دسوق',['دسوق']],['pl_sd6','🏛️','لما أروح شغل الحكومة',['شغل الحكومة','الحكومة']]];
function mergeHome(){var r=S.items['cfg_pl'];if(!r||!r.sd)return;
  if(!(r.ov&&r.ov.home&&r.ov.home.hide)){if(!r.mh){r.ov=JSON.parse(JSON.stringify(r.ov||{}));r.ov.home=Object.assign({},r.ov.home||{},{hide:1});r.mh=1;r.u=Date.now();S.pend['cfg_pl']=1;persist()}else return}
  var ch=0;Object.keys(S.items).forEach(function(k){var x=S.items[k];if(x&&x.c==='home'&&!x.del&&x.k!=='cats'){x.c='pl_sd1';x.u=Date.now();S.pend[k]=1;ch++}});
  if(ch){persist();setTimeout(function(){render();sync()},0)}}
function seedPlSd(){var r=S.items['cfg_pl'];if(r&&r.sd)return;var ks=Object.keys(S.items);if(!ks.length)return;
  var cf=plCfg(),pl=(cf.pl||[]).slice();
  PLSD.forEach(function(d){var ex=false;pl.forEach(function(p){if(p.id===d[0])ex=true});if(ex)return;
    pl.push({id:d[0],n:d[2],e:d[1],a:d[3].map(function(x){return norm1(nrm1(x))}).concat([norm1(nrm1(d[2]))])})});
  var o=S.items['cfg_pl']||{id:'cfg_pl',k:'cats',t:'places',cr:1,del:0,done:0};o.pl=pl;o.ov=o.ov||{};o.del=0;o.sd=1;S.items['cfg_pl']=o;o.u=Date.now();S.pend['cfg_pl']=1;persist();sync()}
var WHEN0=null,WHB=['#FFE0EC','#DDF0D2','#D4EAF9','#E6DDF8','#FFF0C4','#D9F2EE'];
function whCfg(){var r=S.items['cfg_wh'];return (r&&!r.del)?r:{add:[],ov:{}}}
function whSave(add,ov){var o=S.items['cfg_wh']||{id:'cfg_wh',k:'cats',t:'whens',cr:1,del:0,done:0};o.add=add;o.ov=ov;o.del=0;put(o)}
function applyWhen(){if(!WHEN0)WHEN0=WHEN.map(function(c){return c.slice()});
  WHEN.length=0;var cf=whCfg(),ov=cf.ov||{};
  WHEN0.forEach(function(w){var o=ov[w[0]];if(o&&o.hide)return;var d=w.slice();if(o&&o.n)d[1]=o.n;WHEN.push(d)});
  (cf.add||[]).forEach(function(p,i){WHEN.push([p.id,p.n,WHB[i%WHB.length]])})}
function applyPlaces(){
  if(!CTX0){CTX0=CTX.map(function(c){return c.slice()})}
  applyWhen();seedPlSd();mergeHome();
  CTX.length=0;var cf=plCfg(),ov=cf.ov||{};
  CTX0.forEach(function(c){var d=c.slice(),o=ov[c[0]];if(o&&o.hide)return;if(o){if(o.n)d[2]=o.n;if(o.e)d[1]=o.e}CTX.push(d)});
  (cf.pl||[]).forEach(function(p,i){CTX.push([p.id,p.e||'📍',p.n,PLB[i%PLB.length]])})}
function pnid(){return 'pl_'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)}
function resolvePlace(text){
  var t=nrm1(text),n=norm1(t);
  var m=/(?:^|\s)(?:لما|لمّا|عندما|اول\s+ما|اما|لو)\s+(?:انا\s+)?(?:اروح|هروح|بروح|روحت|اوصل|هوصل|بوصل|وصلت|ارجع|هرجع|برجع|رجعت|اجي|هجي|اكون\s+في|اكون)\s+(.+)$/.exec(n);
  if(!m)return '';
  var off=m.index+m[0].length-m[1].length,ph=m[1],phT=t.slice(off);
  var cut=ph.search(/[.,،؛!؟\n]/);if(cut>-1){ph=ph.slice(0,cut);phT=phT.slice(0,cut)}
  var cw=/\s(?:عشان|علشان|وبعدين|ثم|بس)(?:\s|$)/.exec(ph);if(cw){ph=ph.slice(0,cw.index);phT=phT.slice(0,cw.index)}
  var tw=timeWord(phT);if(tw){ph=ph.slice(0,tw.st).replace(/\s+$/,'');phT=phT.slice(0,tw.st).replace(/\s+$/,'')}
  ph=ph.replace(/^\s+|\s+$/g,'');if(!ph)return '';
  var pl=plList().slice(),cands=[];
  pl.forEach(function(p){(p.a||[]).concat([norm1(nrm1(p.n))]).forEach(function(a){if(a)cands.push([a,p.id,0])})});
  var have={};pl.forEach(function(p){(p.a||[]).forEach(function(a){have[a]=1})});
  PLSEED.forEach(function(sd,ix){sd.a.forEach(function(a){if(!have[norm1(nrm1(a))])cands.push([a,'seed'+ix,1])})});
  cands.sort(function(x,y){return y[0].length-x[0].length});
  for(var i=0;i<cands.length;i++){var ix=ph.indexOf(cands[i][0]);
    if(ix>-1&&ix<=3){
      if(!cands[i][2])return cands[i][1];
      var sd=PLSEED[parseInt(cands[i][1].slice(4),10)];
      var ex=null;pl.forEach(function(p){if(p.n===sd.n)ex=p});
      if(ex)return ex.id;
      var np={id:pnid(),n:sd.n,e:sd.e,a:sd.a.slice()};pl.push(np);plSave(pl);applyPlaces();return np.id}}
  var words=phT.replace(/^ل(?=ال|ش)/,'').split(/\s+/).slice(0,4).join(' ').replace(/^\s+|\s+$/g,'');
  if(words.length<2)return '';
  words=words.replace(/[<>&"']/g,'');var np2={id:pnid(),n:words,e:'📍',a:[norm1(nrm1(words))]};pl.push(np2);plSave(pl);applyPlaces();return np2.id}
function classify(text){
  var r=classify0(text);if(r.c==='home'&&!find(CTX,'home')&&find(CTX,'pl_sd1'))r.c='pl_sd1';
  if(r.k==='task'){
    var st=stripTime(text);if(st.w){r.w=st.w;r.t=st.t}
    var pid=resolvePlace(text);if(pid){r.c=pid;if(!st.w)r.w=''}
  }
  return r}
var whenMode='place',plSel=null,pqEd=null;
function plBar(){var n=0;live().forEach(function(i){if(i.k==='task'&&i.c&&String(i.c).indexOf('pl_')===0)n++});
  return '<div class="chips"><button class="chip'+(whenMode==='place'?' on':'')+'" style="background:#E4E1F0" data-wm="place">📍 حسب المكان ('+n+')</button><button class="chip'+(whenMode==='time'?' on':'')+'" style="background:#E4E1F0" data-wm="time">📅 حسب الوقت</button><button class="chip'+(whenMode==='all'?' on':'')+'" style="background:#E4E1F0" data-wm="all">🗂️ الكل بدون تصنيف</button></div>'}
function vWhenPl(){
  var a=live().filter(function(i){return i.k==='task'});
  var NOP=function(i){return !i.c||!find(CTX,i.c)};
  if(plSel==='__none'){var hn='<div style="display:flex;gap:8px;align-items:center;margin:6px 0"><button class="back" data-ps="">← رجوع</button><div class="h2" style="margin:0;flex:1">📥 من غير مكان</div></div>',ln=liveD().filter(function(i){return i.k==='task'}).filter(NOP);if(!ln.length)hn+='<div class="empty"><b>✨</b>فاضي هنا</div>';ln.forEach(function(i){hn+=rowH(i)});return hn}
  if(!plSel||!find(CTX,plSel)){plSel=null;
    var h='<div class="tiles">',cnt=0,TL=[];
    CTX.forEach(function(c){var n=a.filter(function(i){return i.c===c[0]}).length;var cust=c[0].indexOf('pl_')===0;
      if(cust||n){cnt++;TL.push({n:n,h:'<button class="tile" style="background:'+c[3]+'" data-ps="'+c[0]+'"><span>'+c[1]+'</span>'+esc(c[2])+'<br><i>'+n+' حاجة</i></button>'})}});
    var nn=a.filter(NOP).length;if(nn){cnt++;TL.push({n:nn,h:'<button class="tile" style="background:#E4E1F0" data-ps="__none"><span>📥</span>من غير مكان<br><i>'+nn+' حاجة</i></button>'})}
    TL.forEach(function(x,i){x.i=i});TL.sort(function(x,y){return (y.n-x.n)||(x.i-y.i)});TL.forEach(function(x){h+=x.h});
    h+='</div>';
    if(!cnt)h='<div class="empty"><b>📍</b>لسه مفيش أماكن. اكتب «لما أروح البيت» أو ضيف مكان من تحت</div>';
    return h+'<button class="prim" data-pnew="1" style="background:#4B3F9E">➕ مكان جديد</button><div class="empty" style="padding:6px"><i>اكتب في الخانة فوق «… لما أروح السكن» والحاجة هتروح مكانها لوحدها</i></div>'}
  var c=find(CTX,plSel);
  var h2='<div style="display:flex;gap:8px;align-items:center;margin:6px 0"><button class="back" data-ps="">← رجوع</button><div class="h2" style="margin:0;flex:1">'+c[1]+' '+esc(c[2])+'</div><button class="back" data-pedit="'+c[0]+'">✏️ تعديل</button></div>';
  var list=liveD().filter(function(i){return i.k==='task'&&i.c===plSel});
  if(!list.length)h2+='<div class="empty"><b>✨</b>فاضي هنا</div>';
  list.forEach(function(i){h2+=rowH(i)});
  return h2}
function drawPq(){var h='';PLE.forEach(function(e){h+='<button class="chip'+(pqEd.e===e?' on':'')+'" style="background:#E4E1F0;font-size:22px" data-pe="'+e+'">'+e+'</button>'});
  $('pq-e').innerHTML=h;var b=$('pq-e').querySelectorAll('button');for(var i=0;i<b.length;i++)b[i].onclick=function(){pqEd.e=this.getAttribute('data-pe');drawPq()}}
function openPq(id){var p=null,base=null;
  if(id==='new'){pqEd={id:'new',e:'📍',base:0};$('pq-n').value=''}
  else{var c=find(CTX,id);if(!c)return;pqEd={id:id,e:c[1],base:id.indexOf('pl_')===0?0:1};$('pq-n').value=c[2]}
  $('pq-del').style.display=(id==='new')?'none':'';$('pq').style.display='flex';drawPq()}
function closePq(){$('pq').style.display='none';pqEd=null}
function plSaveEd(){var nm=($('pq-n').value||'').replace(/[<>&"']/g,'').replace(/^\s+|\s+$/g,'');if(!nm||!pqEd)return;
  var cf=plCfg(),pl=(cf.pl||[]).slice(),ov=JSON.parse(JSON.stringify(cf.ov||{}));
  if(pqEd.id==='new'){var np={id:pnid(),n:nm,e:pqEd.e,a:[norm1(nrm1(nm))]};pl.push(np);plSel=np.id;whenMode='place'}
  else if(pqEd.base){ov[pqEd.id]={n:nm,e:pqEd.e}}
  else{pl.forEach(function(p){if(p.id===pqEd.id){p.n=nm;p.e=pqEd.e;var k=norm1(nrm1(nm));p.a=(p.a||[]).filter(function(x){return x!==k});p.a.push(k)}})}
  plSave(pl,ov);applyPlaces();closePq();render()}
function plDel(){if(!pqEd||pqEd.id==='new')return;var id=pqEd.id,cf=plCfg(),prevPl=JSON.stringify(cf.pl||[]),prevOv=JSON.stringify(cf.ov||{}),isB=pqEd.base,moved=[];
  closePq();
  Object.keys(S.items).forEach(function(k){var x=S.items[k];if(x&&x.c===id){moved.push(k);x.c='';put(x)}});
  if(isB){var ov2=JSON.parse(prevOv);ov2[id]=Object.assign({},ov2[id]||{},{hide:1});plSave(cf.pl||[],ov2)}else plSave((cf.pl||[]).filter(function(p){return p.id!==id}));applyPlaces();plSel=null;render();
  toast('اتمسح المكان، الحاجات رجعت لسه',function(){plSave(JSON.parse(prevPl),JSON.parse(prevOv));applyPlaces();moved.forEach(function(k){var x=S.items[k];if(x){x.c=id;put(x)}});render()})}

function suggestStep(n){
  if(has(n,['رتب','نضف','نظف','لم ','اوضه','مواعين','زباله','غسيل','كنس']))return 'خد كيس زبالة والم أول 10 حاجات قدامك بس';
  if(has(n,['اتصل','كلم','مكالمه','رن علي']))return 'افتح الرقم بس. مش لازم تتكلم لسه';
  if(has(n,['ادفع','فاتوره','سدد','حول فلوس','تحويل']))return 'افتح التطبيق أو الموقع وبس';
  if(has(n,['كورس','اتفرج','فيديو','يوتيوب','course','محاضره']))return 'افتح اللينك وشوف أول 5 دقايق';
  if(has(n,['ابعت','رد علي','رد ','ارسل','اكتب','ايميل']))return 'اكتب أول جملة بس';
  if(has(n,['اذاكر','ذاكر','اتعلم','حفظ','اقرا','اقرأ']))return 'افتح الكتاب أو الملف واقرا صفحة واحدة';
  if(has(n,['اشتري','اشتر','هشتري','اجيب','شراء']))return 'اكتب اسم الحاجة والمكان في الموبايل واستعد المحفظة';
  if(has(n,['خد ','معايا','شنطه','اجهز']))return 'حط الحاجة جنب الباب أو فوق الشنطة دلوقتي';
  return 'اشتغل عليها 5 دقايق بس، وبعدها تقدر توقف';
}

var VRB='(?:ه|ا|ب|ن|ت)?(?:اتصل|كلم|ادفع|ابعت|رتب|نضف|ذاكر|خد|اخد|روح|اشتري|اجيب|اعمل|افتح|احجز|اقرا|ارجع|رد|اكتب|ابدا|اطلب|حط|اغسل|اشحن|اتفرج|اسال|ابحث|جهز|سدد|حول|راجع|خلص|اقفل|اعدل|اجدد|اطبع|ارسل|فكر|رن)';
function stripD(t){return String(t).replace(/[\u064B-\u0652\u0640]/g,'')}
function mapC(t){return t.replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')}
function splitTasks(text){
  var t=stripD(text).replace(/\s+/g,' ').trim();
  var m=mapC(t),cuts=[0],re,x;
  re=/[\n،,؛;.!؟?]+|\s(?:وكمان|كمان|وبعدين|وبعد كده|وبعدها|بعدها|ثم|وبرضه|وبرضو)\s/g;
  var segs=[],last=0,mm;
  while((mm=re.exec(m))){segs.push(t.slice(last,mm.index));last=mm.index+mm[0].length}
  segs.push(t.slice(last));
  var out=[];
  segs.forEach(function(sg){
    var ms=mapC(sg),r2=new RegExp('\\sو(?='+VRB+'|(?:بكره|النهارده|الاسبوع الجاي|الشهر الجاي)(?: |$))','g'),l2=0,y;
    while((y=r2.exec(ms))){out.push(sg.slice(l2,y.index));l2=y.index+2}
    out.push(sg.slice(l2));
  });
  // time clauses that start a new task: "بعد ما / لما / ولما" after a full clause
  var out2=[];
  out.forEach(function(sg){
    var ms=mapC(sg),r3=/\sو?(?=(?:بعد ما|لما) )/g,l3=0,z;
    while((z=r3.exec(ms))){if(z.index>12){out2.push(sg.slice(l3,z.index));l3=z.index+1}}
    out2.push(sg.slice(l3));
  });
  var res=[];
  out2.forEach(function(p){p=p.replace(/^[\s\-–•*]+|[\s\-–•*]+$/g,'').replace(/^و(?=[^\s])(?=.{3,})/,function(a){return ''}).trim();if(p.replace(/\s/g,'').length>=3)res.push(p)});
  // list inheritance: a bare noun part takes the verb of the previous part
  for(var i=1;i<res.length;i++){var n=mapC(res[i]);if(!new RegExp(VRB).test(n)&&n.split(' ').length<=3){var pv=res[i-1].split(' ')[0];if(new RegExp('^'+VRB+'$').test(mapC(pv)))res[i]=pv+' '+res[i]}}
  return res;
}
function addText(text){
  text=text.replace(/^\s+|\s+$/g,'');if(!text)return;
  var r=classify(text);if(tab==='when'&&whenMode==='place'&&plSel&&!r.c&&r.k==='task'&&find(CTX,plSel))r.c=plSel;var it={id:nid(),t:r.t||text,k:r.k,w:r.w,c:r.c,n:r.n,s:r.s,done:0,del:0,pin:0,cr:Date.now(),u:0};
  put(it);
  var where=[];if(r.k==='link')where.push('⭐ محفوظات');else if(r.k==='maybe')where.push('⭐ ممكن أشتريه');
  if(r.w)where.push('📅 '+wLabel(r.w));if(r.c)where.push(cLabel(r.c));
  if(!where.length)where.push('📥 لسه متصنفش، اختار مكانها');
  var id=it.id;
  toast('راحت: '+where.join(' · ')+'  (دوس هنا للتعديل)',function(){var x=S.items[id];if(x){x.del=1;put(x)}},function(){openEd(id)});
}


function addMany(parts){
  var ids=[],cw='',lab=[],now=Date.now();
  parts.forEach(function(p,ix){
    var r=classify(p);
    var it={id:nid(),t:r.t||p,k:r.k,w:r.w,c:r.c,n:r.n,s:r.s,done:0,del:0,pin:0,cr:now+ix,u:0};put(it);ids.push(it.id);
    lab.push(it.w?wLabel(it.w):(it.k==='link'?'محفوظات':'لسه'));
  });
  var cnt={};lab.forEach(function(l){cnt[l]=(cnt[l]||0)+1});
  var sm=Object.keys(cnt).map(function(l){return l+' '+ar(cnt[l])}).join(' · ');
  if(S.items[ids[0]]&&S.items[ids[0]].w)whenSel=wMap(S.items[ids[0]].w)||dKey(0);
  toast('اتقسمت '+ar(ids.length)+' حاجات: '+sm,function(){ids.forEach(function(id){var x=S.items[id];if(x){x.del=1;put(x)}})});
}
/* ---------- toast / undo ---------- */
function toast(msg,undo,tap){
  $('tmsg').textContent=msg;undoFn=undo;$('toast').style.display='flex';
  $('tmsg').onclick=tap||null;$('tund').style.display=undo?'':'none';
  clearTimeout(toastT);toastT=setTimeout(function(){$('toast').style.display='none'},6500);
}
$('tund').onclick=function(){if(undoFn)undoFn();undoFn=null;$('toast').style.display='none'};

/* ---------- views ---------- */
function live(){var a=[];for(var k in S.items){var i=S.items[k];if(i&&!i.del&&!i.done&&i.k!=='place'&&i.k!=='cats')a.push(i)}a.sort(function(x,y){return x.cr-y.cr});return a}
function liveD(){var a=[],s0=startOfDay();for(var k in S.items){var i=S.items[k];if(i&&!i.del&&i.k!=='place'&&i.k!=='cats'&&(!i.done||(i.dn||0)>=s0))a.push(i)}a.sort(function(x,y){return x.cr-y.cr});return a}
function eff(i){if(i.w==='tomorrow'&&(i.tmAt||i.cr||0)<startOfDay())return 'today';return i.w||''}
function wb(i){return wMap(eff(i))}
function addTomorrow(text){text=(text||'').replace(/^\s+|\s+$/g,'');if(!text)return;var r=classify(text);var it={id:nid(),t:text,k:'task',w:'tomorrow',c:r.c,n:'',s:r.s,done:0,del:0,pin:0,cr:Date.now(),tmAt:Date.now(),u:0};put(it);toast('تمام. هتظهر تحت يوم '+wLabel(dKey(1))+' 🌿')}
function isInbox(i){return i.k==='task'&&!eff(i)&&!i.pin&&!(i.c&&String(i.c).indexOf('pl_')===0)}
function startOfDay(){var d=new Date();d.setHours(0,0,0,0);return d.getTime()}
function doneToday(){var c=0,s=startOfDay();for(var k in S.items){var i=S.items[k];if(i&&!i.del&&i.done&&i.dn>=s)c++}return c}
function doneList(f){
  var a=[],s=startOfDay();
  for(var k in S.items){var i=S.items[k];if(i&&!i.del&&i.done&&i.dn>=s&&(!f||f(i)))a.push(i)}
  a.sort(function(x,y){return (y.dn||0)-(x.dn||0)});return a;
}
function doneRowH(i){
  var tags=[];if(i.w)tags.push(wLabel(wb(i)));if(i.c)tags.push(cLabel(i.c));if(i.n)tags.push(i.n);
  return '<div class="row done"><button class="ck" data-unfin="'+i.id+'" aria-label="رجّعها"></button><div class="tx" data-unfin="'+i.id+'">'+esc(i.t)+(tags.length?'<span class="tg">'+esc(tags.join(' · '))+'</span>':'')+'</div><button class="ed" data-edit="'+i.id+'" aria-label="تعديل">✏️</button></div>';
}
function doneBlock(f,lbl){
  var a=doneList(f);if(!a.length)return '';
  var h='<div class="dvd"><i></i><span>'+(lbl||'خلصتها النهاردة')+' \u00b7 '+ar(a.length)+' من '+ar(a.length+live().filter(function(x){try{return !f||f(x)}catch(e){return false}}).length)+'</span><i></i></div>';
  for(var i=0;i<a.length;i++)h+=doneRowH(a[i]);
  return h;
}
function unfinish(id){
  var x=S.items[id];if(!x)return;var prev=JSON.stringify(x);
  x.done=0;x.dn=0;put(x);
  toast('رجّعتها للتاني',function(){var p=JSON.parse(prev);p.u=Date.now();S.items[id]=p;S.pend[id]=1;persist();render();sync()});
}
/* ---------- الوزن: متابعة الوزن والوصول للهدف ---------- */
var WTL='brain.wt.v1',WT=null,WTSHOW=0;
function wtLoad(){try{var j=JSON.parse(localStorage.getItem(WTL)||'null');if(j&&j.list)WT=j.list}catch(e){}}
function wtPersist(){try{localStorage.setItem(WTL,JSON.stringify({list:WT||[]}))}catch(e){}}
function wtFetch(cb){
  if(!hasGS()){if(cb)cb();return}
  google.script.run.withSuccessHandler(function(r){if(r&&r.ok){WT=(r.list||[]).filter(function(x){return !x.del});wtPersist();if(tab==='wt')render()}if(cb)cb()}).withFailureHandler(function(){if(cb)cb()}).getWt();
}
function wtPush(ops){
  if(!hasGS()){toast('محتاج نت عشان يتحفظ على حسابك');return}
  google.script.run.withSuccessHandler(function(r){if(r&&r.ok){WT=(r.list||[]).filter(function(x){return !x.del});wtPersist();render()}}).withFailureHandler(function(){toast('النت قطع. جرّب تاني')}).saveWt(ops);
}
function wtCfg(){var r=S.items['cfg_wt'];return (r&&!r.del)?r:{g:80,h:180}}
function wtSetCfg(g,h){var o=S.items['cfg_wt']||{id:'cfg_wt',k:'cats',t:'وزن',cr:1,del:0,done:0};o.g=g;o.h=h;put(o)}
function wtD(ds){var p=String(ds||'').split('-');return new Date(+p[0],(+p[1]||1)-1,+p[2]||1)}
function wtF(x){var n=r2(Number(x)||0),neg=n<0,s=String(Math.abs(n)),q=s.split('.');return ar((neg?'-':'')+q[0]+(q[1]?'.'+q[1]:''))}
function wtNum(x){return '<span dir="ltr">'+wtF(x)+'</span>'}
function wtSorted(){return (WT||[]).slice().sort(function(a,b){var x=a.d+' '+(a.t||''),y=b.d+' '+(b.t||'');return x<y?-1:x>y?1:0})}
function wtDaysAgo(ds){var a=wtD(ds);a.setHours(0,0,0,0);var b=new Date();b.setHours(0,0,0,0);return Math.round((b-a)/864e5)}
function wtRate(){
  var a=wtSorted();if(a.length<4)return null;
  var last=wtD(a[a.length-1].d),pts=[],i,j;
  for(i=0;i<a.length;i++)if((last-wtD(a[i].d))/864e5<=27.99)pts.push(a[i]);
  if(pts.length<4)return null;
  var sl=[];
  for(i=0;i<pts.length;i++)for(j=i+1;j<pts.length;j++){
    var dx=(wtD(pts[j].d)-wtD(pts[i].d))/864e5;
    if(dx>0)sl.push((Number(pts[j].v)-Number(pts[i].v))/dx);
  }
  if(!sl.length)return null;
  sl.sort(function(x,y){return x-y});
  var m=(sl.length%2)?sl[(sl.length-1)/2]:(sl[sl.length/2-1]+sl[sl.length/2])/2;
  return r2(m*7);
}
function wtWeekStart(ds){var d=wtD(ds),off=(d.getDay()+1)%7;d.setDate(d.getDate()-off);return dkey(d)}
function wtWeeks(){
  var m={},a=wtSorted(),out=[],k;
  for(var i=0;i<a.length;i++){var w=wtWeekStart(a[i].d);if(!m[w])m[w]={k:w,vals:[]};m[w].vals.push(Number(a[i].v))}
  for(k in m){var v=m[k].vals,sm=0;for(var j=0;j<v.length;j++)sm+=v[j];m[k].n=v.length;m[k].avg=sm/v.length;out.push(m[k])}
  out.sort(function(x,y){return x.k<y.k?1:-1});return out;
}
function wtAdvice(){
  var a=wtSorted();
  if(!a.length)return 'لسه مفيش قياسات. سجّل وزنك الصبح بعد الحمام على نفس الميزان.';
  var last=a[a.length-1],cf=wtCfg(),g=Number(cf.g)||80,cur=Number(last.v),da=wtDaysAgo(last.d),r=wtRate();
  if(da>=4)return 'آخر قياس من '+ar(da)+' يوم. سجّل النهاردة عشان أعرف اتجاهك.';
  if(r===null)return 'محتاج ٤ قياسات على الأقل في آخر ٤ أسابيع عشان أقولك اتجاهك. كمّل تسجيل كل يوم.';
  var pl=Math.round(cur*1.6),ph=Math.round(cur*2.2);
  if(g>cur){
    if(r>0.7)return 'بتزيد بسرعة: حوالي '+wtF(r)+' كجم في الأسبوع. قلّل الأكل شوية (ساندوتش أرز أقل مثلًا) وخلّي التمرين زي ما هو، عشان الزيادة تبقى عضل مش دهن.';
    if(r>=0.2)return 'ماشي صح: بتزيد حوالي '+wtF(r)+' كجم في الأسبوع. ده المعدل الحلو لبناء عضل. كمّل كده.';
    if(r>-0.2)return 'وزنك شبه ثابت. عشان تبني عضل محتاج تاكل زيادة بسيطة: من ٣٠٠ لـ ٥٠٠ سعرة في اليوم، وبروتين من '+ar(pl)+' لـ '+ar(ph)+' جم.';
    return 'بتنزل حوالي '+wtF(Math.abs(r))+' كجم في الأسبوع والهدف زيادة. زوّد البروتين والكارب حوالين التمرين، ونام من ٧ لـ ٨ ساعات.';
  }
  if(r<-0.7)return 'بتنزل بسرعة: حوالي '+wtF(Math.abs(r))+' كجم في الأسبوع. أهدى شوية عشان متخسرش عضل: كبّر الأكل شوية وخلّي البروتين عالي.';
  if(r<=-0.2)return 'ماشي صح: بتنزل حوالي '+wtF(Math.abs(r))+' كجم في الأسبوع. كمّل بنفس الهدوء.';
  if(r<0.2)return 'وزنك شبه ثابت. لو عايز تنزل للهدف، قلّل من ٣٠٠ لـ ٥٠٠ سعرة في اليوم وخلّي البروتين '+ar(pl)+' جم على الأقل.';
  return 'بتزيد حوالي '+wtF(r)+' كجم في الأسبوع والهدف تحت. شوف الأكل والكارب بالليل.';
}
function wtSpark(){
  var a=wtSorted();if(a.length<3)return '';
  var last=wtD(a[a.length-1].d),pts=[],i;
  for(i=0;i<a.length;i++)if((last-wtD(a[i].d))/864e5<=59.99)pts.push(a[i]);
  if(pts.length<3)return '';
  var vs=[];for(i=0;i<pts.length;i++)vs.push(Number(pts[i].v));
  var mn=Math.min.apply(null,vs),mx=Math.max.apply(null,vs),pad=(mx-mn)*0.18||0.6;
  mn-=pad;mx+=pad;
  var W=300,H=80,P=6,n=pts.length,X=[],Y=[];
  for(i=0;i<n;i++){X.push((P+(W-2*P)*(i/(n-1))).toFixed(1));Y.push((H-P-(H-2*P)*((Number(pts[i].v)-mn)/(mx-mn))).toFixed(1))}
  var d='M'+X[0]+' '+Y[0];for(i=1;i<n;i++)d+=' L'+X[i]+' '+Y[i];
  return '<div class="wtsp"><div class="wfm" style="text-align:right;margin:0 4px 2px">آخر '+ar(n)+' قياس · أعلى '+wtF(Math.max.apply(null,vs))+' · أقل '+wtF(Math.min.apply(null,vs))+'</div>'
   +'<svg viewBox="0 0 '+W+' '+H+'" width="100%" height="80" preserveAspectRatio="none" style="display:block">'
   +'<path d="'+d+'" fill="none" stroke="#8E7CF0" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>'
   +'<circle cx="'+X[n-1]+'" cy="'+Y[n-1]+'" r="4" fill="#5CC59A"/></svg></div>';
}
function wtStat(lbl,num,unit,sub,col){
  return '<div class="wts"><span>'+lbl+'</span><b'+(col?' style="color:'+col+'"':'')+'>'+num+(unit?' <small style="font-size:12px;font-weight:600;color:#6B6880">'+unit+'</small>':'')+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div>';
}
function wtForm(e){
  var isNew=!e,d0=new Date(),today=dkey(d0),nowT=('0'+d0.getHours()).slice(-2)+':'+('0'+d0.getMinutes()).slice(-2);
  var x=e||{d:today,t:nowT,v:'',n:''};
  wkOpen(isNew?'➕ وزن جديد':'✏️ تعديل القياس',
    [{l:'التاريخ',t:'date',v:x.d},{l:'الوزن (كجم)',t:'number',v:x.v},{l:'ملاحظة (اختياري) — مثلًا: بعد التمرين',v:x.n||''}],
    function(v){
      var d=v[0]||'',val=wNum(v[1]),n=String(v[2]||'').replace(/[<>&"]/g,'').trim();
      if(!d){toast('اختار التاريخ');return false}
      if(!val||val<30||val>250){toast('اكتب وزن صح بالكيلو');return false}
      var t=(!isNew&&d===x.d)?x.t:nowT,id=d+'T'+t;
      var o={id:id,d:d,t:t,v:r2(val),n:n,u:Date.now(),del:0};
      var L=(WT||[]).filter(function(q){return q.id!==id});L.push(o);WT=L;wtPersist();render();
      wtPush([JSON.stringify(o)]);
      toast(isNew?'اتسجل '+wtF(val)+' كجم ✅':'اتعدّل ✅');
    },
    isNew?null:function(){
      var old=JSON.parse(JSON.stringify(x));
      var o={id:x.id,d:x.d,t:x.t,v:x.v,n:x.n||'',u:Date.now(),del:1};
      WT=(WT||[]).filter(function(q){return q.id!==x.id});wtPersist();render();wtPush([JSON.stringify(o)]);
      toast('اتمسح القياس',function(){old.u=Date.now();old.del=0;WT=(WT||[]).filter(function(q){return q.id!==old.id});WT.push(old);wtPersist();render();wtPush([JSON.stringify(old)])});
    },
    'بيتحسب الصبح بعد الحمام، على نفس الميزان، من غير هدوم تقيلة.');
}
function wtAct(a){
  var k=String(a||'').split(':')[0];
  if(k==='add'){wtForm(null);return}
  if(k==='all'){WTSHOW=WTSHOW?0:1;render();return}
  if(k==='ed'){var id=a.slice(3),e=null;(WT||[]).forEach(function(q){if(q.id===id)e=q});if(e)wtForm(e);return}
  if(k==='goal'){
    var cf=wtCfg();
    wkOpen('🎯 هدف الوزن',[{l:'الهدف (كجم)',t:'number',v:(Number(cf.g)||80)},{l:'الطول (سم)',t:'number',v:(Number(cf.h)||180)}],
      function(v){var gg=wNum(v[0]),hh=wNum(v[1]);if(gg<=0||gg>300){toast('اكتب رقم صح');return false}wtSetCfg(gg,hh||180);toast('تمام. الهدف بقى '+wtF(gg)+' كجم')},
      null,'هدفك ٨٠ كجم عضل مش دهن. التغيير بيظهر على طول في الحساب.');
    return;
  }
}
function vWt(){
  var a=wtSorted(),cf=wtCfg(),g=Number(cf.g)||80,h='';
  if(!a.length){
    h+='<div class="empty"><b>⚖️</b>لسه مفيش أي وزن مسجل.<br>دوس تحت وسجّل أول قياس.</div>'
      +'<button class="prim" style="background:#6C5CE7" data-wt="add">➕ سجّل وزن النهاردة</button>'
      +'<button class="wrow" data-wt="goal"><span>🎯 الهدف</span><b>'+wtNum(g)+' كجم ✏️</b></button>';
    return h;
  }
  var last=a[a.length-1],cur=Number(last.v),s0=Number(a[0].v),r=wtRate(),diff=r2(cur-s0);
  h+='<button class="prim" style="background:#2E9C6A;font-size:19px;padding:14px;margin:2px 0 10px" data-wt="add">➕ سجّل وزن النهاردة</button>';
  h+='<div class="wtot" style="padding:16px 14px"><div style="font-size:14px;color:#6B6880">آخر وزن مسجل</div>'
   +'<b style="display:block;font-size:44px;line-height:1.2;color:#4B3F9E;margin:2px 0">'+wtNum(cur)+' <small style="font-size:17px;color:#6B6880;font-weight:600">كجم</small></b>'
   +'<div class="wfm">'+dLabel(last.d)+' · '+t12(last.t)+(last.n?' · '+esc(last.n):'')+'</div></div>';
  var prev=a.length>1?a[a.length-2]:null;
  if(prev&&Math.abs(cur-Number(prev.v))>3&&wtDaysAgo(prev.d)<=6){
    h+='<div class="wtwarn">القياس الأخير ('+wtF(cur)+') بعيد جدًا عن اللي قبله ('+wtF(prev.v)+' في '+dLabel(prev.d)+'). لو الرقم اتكتب بالغلط، دوس عليه من «آخر القياسات» تحت وعدّله.</div>';
  }
  h+='<div class="wtg">'
   +wtStat('البداية ('+dLabel(a[0].d)+')',wtNum(s0),'كجم','أول قياس مسجل')
   +wtStat('التغيير من البداية',wtNum(diff),'كجم',(diff>0?'زيادة':'نقصان')+' في '+ar(wtDaysAgo(a[0].d))+' يوم',diff>0?'#1F6E45':'#8A3B12')
   +wtStat('المعدل الأسبوعي',r===null?'—':wtNum(r),'كجم','آخر ٤ أسابيع',r===null?'#9A96B0':(r>0?'#1F6E45':'#8A3B12'))
   +wtStat('باقي للهدف',wtNum(r2(g-cur)),'كجم','الهدف '+wtF(g)+' كجم','#4B3F9E')
   +'</div>';
  var prog=(g===s0)?1:(cur-s0)/(g-s0);prog=Math.max(0,Math.min(1,prog));
  h+='<div class="wcard"><div style="display:flex;justify-content:space-between;font-size:13.5px;color:#6B6880"><span>بدأت من '+wtF(s0)+'</span><span>الهدف '+wtF(g)+'</span></div>'
   +'<div class="wtpb"><i style="width:'+Math.round(prog*100)+'%"></i></div>'
   +'<div class="wfm">وصلت '+ar(Math.round(prog*100))+'٪ من الطريق</div></div>';
  var PL=[['ثبات الوزن',2715,370,0],['+٠.٥ كجم في الأسبوع',3215,495,1]];
  h+='<div class="wcard"><div class="h2" style="margin:0 0 4px">🍽️ احتياجي اليومي</div><div class="wfm" style="margin-bottom:6px">بروتين ١٥٠ جم · دهون ٧٠ جم في الحالتين. الأرقام تقديرية وبتتظبط بالمتابعة.</div>';
  PL.forEach(function(p){h+='<div style="background:'+(p[3]?'#EAF6EE':'#F4F1FF')+';border-radius:12px;padding:9px 12px;margin:6px 0"><div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:14px;color:#3A3550">'+p[0]+'</b><b style="font-size:18px;color:#4B3F9E">'+ar(p[1])+'<small style="font-size:11px;color:#6B6880"> كالوري</small></b></div><div class="wfm">كربوهيدرات '+ar(p[2])+' جم</div></div>'});
  h+='<div class="wfm" style="margin-top:4px">الهدف الأسبوعي المقترح: +٠.٥ كجم. باقي '+wtNum(r2(g-cur))+' كجم للهدف '+wtF(g)+' كجم.</div></div>';
  h+='<div class="wtadv">💡 '+wtAdvice()+'</div>';
  h+=wtSpark();
  h+='<div class="h2">أسبوع بأسبوع</div>';
  var wk=wtWeeks(),lim=Math.min(10,wk.length);
  for(var i=0;i<lim;i++){
    var w=wk[i],end=wtD(w.k);end.setDate(end.getDate()+6);
    var dl=(i<wk.length-1)?r2(w.avg-wk[i+1].avg):null;
    var col=dl===null?'#9A96B0':(dl>0?'#1F6E45':(dl<0?'#8A3B12':'#6B6880'));
    h+='<div class="wtr"><span>'+dLabel(w.k)+' – '+dLabel(dkey(end))+'<br><small style="font-size:11.5px;color:#9A96B0">'+ar(w.n)+' قياس</small></span><b style="text-align:left">'+wtNum(r2(w.avg))+' كجم<br><small style="font-size:12px;color:'+col+'">'+(dl===null?'—':'<span dir="ltr">'+((dl>0?'+':'')+wtF(dl))+'</span>')+'</small></b></div>';
  }
  h+='<div class="wfm">متوسط كل أسبوع (من السبت للجمعة)، والفرق عن الأسبوع اللي قبله.</div>';
  h+='<div class="h2">آخر القياسات ('+ar(a.length)+')</div>';
  var list=a.slice().reverse(),n=list.length?Math.min(list.length,WTSHOW?999:12):0;
  for(var j=0;j<n;j++){var e=list[j];
    h+='<button class="wtr" style="border:0;width:100%;font:inherit" data-wt="ed:'+e.id+'"><span>'+dLabel(e.d)+' · '+t12(e.t)+(e.n?'<br><small style="font-size:11.5px;color:#9A96B0">'+esc(e.n)+'</small>':'')+'</span><b>'+wtNum(e.v)+' كجم ✏️</b></button>';
  }
  if(list.length>12)h+='<button class="allt" data-wt="all">'+(WTSHOW?'أقل':'كل القياسات ('+ar(list.length)+')')+'</button>';
  h+='<button class="wrow" data-wt="goal" style="margin-top:8px"><span>🎯 الهدف</span><b>'+wtNum(g)+' كجم ✏️</b></button>';
  h+='<div class="wcard" style="font-size:14px;line-height:1.75">'
   +'<b style="color:#4B3F9E">إزاي تزيد عضل من غير دهن؟</b><br>'
   +'• المعدل الحلو: من ٠.٢ لـ ٠.٥ كجم في الأسبوع (حوالي ٠.٣ لـ ٠.٧٪ من وزنك).<br>'
   +'• بروتين من '+ar(Math.round(cur*1.6))+' لـ '+ar(Math.round(cur*2.2))+' جم في اليوم (١.٦ لـ ٢.٢ جم لكل كيلو).<br>'
   +'• زيادة أكل بسيطة: من ٣٠٠ لـ ٥٠٠ سعرة فوق اللي بتاكله، مش أكتر.<br>'
   +'• التمرين زي ما هو (٤ أيام) + نوم ٧–٨ ساعات.<br>'
   +'• الوزن بيتلعب من ١ لـ ٢ كجم في اليوم بسبب المية والأكل، فالمهم متوسط الأسبوع مش رقم يوم واحد.</div>';
  return h;
}

function rfNow(){
 var b=$('rfsh');if(!b)return;if(b.getAttribute('data-b')==='1')return;
 b.setAttribute('data-b','1');b.textContent='⏳';b.style.opacity='.55';
 var sy=$('sync');if(sy)sy.textContent='⏳ بحدّث…';
 var t0=Date.now(),left=(tab==='ppl'&&typeof pull==='function')?2:1;var wd=setTimeout(function(){if(b.getAttribute('data-b')==='1'){left=0;fin(false)}},15000);
 function fin(ok){
  if(--left>0)return;clearTimeout(wd);
  var sec=Math.max(1,Math.round((Date.now()-t0)/1000));
  b.textContent='🔄';b.style.opacity='';b.setAttribute('data-b','0');
  if(sy)sy.textContent='';
  setDot(!!ok);render();
  toast(ok?('✅ اتحدّث في '+ar(sec)+' ثانية'):'📴 مش عارف يجيب من السيرفر. جرّب تاني.');
 }
 if(!hasGS()){b.textContent='🔄';b.style.opacity='';b.setAttribute('data-b','0');if(sy)sy.textContent='';setDot(false);toast('📴 مفيش نت دلوقتي. جرّب لما يرجع.');return}
 google.script.run.withSuccessHandler(function(r){
  var ok=!!(r&&r.ok);
  if(ok){merge(r.items||[]);if(r.logs&&r.logs.length)tmerge(r.logs);if(r.wt){WT=(r.wt||[]).filter(function(x){return !x.del});wtPersist()}if(Object.keys(S.pend).length)sync();if(typeof Tpend!=='undefined'&&Object.keys(Tpend).length)tsync()}
  fin(ok);
 }).withFailureHandler(function(){fin(false)}).getBoot();
 if(left>1){try{pull(function(ok){fin(ok)})}catch(e){fin(false)}}
}
function header(){
  var d=new Date();var g=d.toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'});var h='';
  try{h=d.toLocaleDateString('ar-EG-u-ca-islamic',{day:'numeric',month:'long'})}catch(e){}
  $('dt').textContent=g+(h?' · '+h:'');
  var n=doneToday();$('done').textContent=n?('خلصت '+ar(n)+' من '+ar(n+nowList().length)+' 💪'):'';
}
document.addEventListener('change',function(e){var t=e.target;if(t&&t.id==='vdi'&&t.value){var p=t.value.split('-'),a=new Date(+p[0],+p[1]-1,+p[2],12),b=new Date();b.setHours(12,0,0,0);var n=Math.round((b-a)/864e5);VD=n>0?n:0;render()}});
function render(){if(tab==='now')tab='hab';if(tab==='saved')tab='when';if(tab!=='track'&&tab!=='bad'&&tab!=='hab'){VD=0;NOWIN=false}applyPlaces();
  header();
  try{offBar()}catch(e){}var ob=$('offb');if(ob){var pn=Object.keys(S.pend).length+Object.keys(Tpend).length,off=(typeof navigator!=='undefined'&&navigator.onLine===false)||TFAIL;ob.style.display=off?'block':'none';ob.textContent=pn?('📴 مفيش نت. اللي عملته محفوظ على موبايلك ('+ar(pn)+') وهيتزامن لوحده أول ما النت يرجع'):'📴 مفيش نت. اللي هتعمله هيتحفظ على موبايلك وهيتزامن لوحده'}
  try{navApply()}catch(e){}
  var navs=document.querySelectorAll('#nav button');for(var i=0;i<navs.length;i++)navs[i].className=(navs[i].getAttribute('data-t')===tab||(navs[i].getAttribute('data-t')==='hab'&&/^(track|bad|chart)$/.test(tab)))?'on':'';
  var m=$('main');$('cap').style.display=tab==='when'?'':'none';var xb=$('xlh');if(xb)xb.style.display=(tab==='home'||tab==='work'||tab==='wt')?'none':'';var eb=$('eidb');if(eb)eb.style.display=(tab==='ppl')?'':'none';
  if(tab==='rx'){var pxr=window.__pxr||(window.__pxr=document.createElement('div'));if(!window.PH){if(!window.__phB){window.__phB=1;m.innerHTML='<div class="card">بحمّل تاب الدواء…</div>';loadMod('Pharm',function(ok){window.__phB=0;if(ok){render()}else{var mm=document.getElementById('main');if(mm)mm.innerHTML='<div class="card">تاب الدواء مش متاح دلوقتي. جرّب تفتحه تاني.</div>'}})}return}if(window.CX)CX.unmount();if(m.firstChild!==pxr){m.innerHTML='';m.appendChild(pxr);PH.mount(pxr)}bind();return}
  if(tab==='ppl'){var cxr=window.__cxr||(window.__cxr=document.createElement('div'));if(!window.CX){if(!window.__cxB){window.__cxB=1;m.innerHTML='<div class="card">بحمّل جهات الاتصال…</div>';loadMod('Contacts',function(ok){window.__cxB=0;if(ok){render()}else{var mm=document.getElementById('main');if(mm)mm.innerHTML='<div class="card">جهات الاتصال مش متاحة دلوقتي. جرّب تفتحها تاني.</div>'}})}return}if(m.firstChild!==cxr){m.innerHTML='';m.appendChild(cxr);CX.mount(cxr)}bind();return}
  if(window.CX&&tab!=='ppl')CX.unmount();
  if(tab==='home')m.innerHTML=vHome();else if(tab==='now')m.innerHTML=vNow();else if(tab==='when')m.innerHTML=vWhen();else if(tab==='where')m.innerHTML=vPlaces();else if(tab==='work')m.innerHTML=vWork();else if(tab==='wt')m.innerHTML=vWt();else if(tab==='hab')m.innerHTML=vHabHome();else if(tab==='chart')m.innerHTML=vChart();else if(tab==='track')m.innerHTML=hbBar(vTrack());else if(tab==='bad')m.innerHTML=hbBar(vBad());else if(!svTyping())m.innerHTML=vSaved();
  var hs=$('hs'),hb=$('hs-b');
  if(HAB&&tab!=='ppl'){var _st=hb.scrollTop;hb.innerHTML=(VD?vdNote(1):'')+vHab(HAB);var _b=hb.querySelector('.hback');if(_b)_b.id='hs-x';hs.style.display='flex';hb.scrollTop=_st}else{hs.style.display='none'}
  bind();
}
function nowList(){
  var a=live().filter(function(i){return i.k==='task'&&(i.pin||wb(i)===dKey(0))});
  a.sort(function(x,y){return (y.pin||0)-(x.pin||0)||x.cr-y.cr});return a;
}
var SUM=false,NOWIN=false;
function hName(f){var l=LAB[f];var n=l?l[1]:f,v=tget(f);if((f==='qiyam'||f==='duha_pr')&&v>0)n+=' ('+ar(v)+(v>10?' ركعة':' ركعات')+')';return n}
function listH(a,max){var o=a.slice(0,max).join('، ');if(a.length>max)o+=' وكمان '+ar(a.length-max);return o}
function vSum(){
  var ids=dayIds(),done=[],rest=[],i,cs=curSlot(),order=[],si=-1,s2;
  for(i=0;i<SLOTS.length;i++)if(SLOTS[i][0]===cs)si=i;
  var seq=[];for(i=0;i<SLOTS.length;i++)seq.push(SLOTS[(Math.max(si,0)+i)%SLOTS.length][0]);
  var t=dayType(),seen={};
  for(i=0;i<seq.length;i++){var a=(ITEMS[t]||{})[seq[i]]||[];for(var j=0;j<a.length;j++){var f=a[j];if(seen[f])continue;seen[f]=1;if(itemDone(f))done.push(hName(f));else rest.push(hName(f))}}
  var tdone=doneList(function(x){return x.k==='task'}).map(function(x){return x.t.length>34?x.t.slice(0,34)+'…':x.t});
  var tleft=nowList().map(function(x){return x.t.length>34?x.t.slice(0,34)+'…':x.t});
  var av=[];for(i=0;i<NEG.length;i++)if(tget(NEG[i][0])===1)av.push(NEG[i][1]);
  var h='<button class="hback" data-sumclose="1">‹ رجوع</button><div class="sumpg"><div class="sumt">🌟 خلاصة يومك</div>';
  var any=done.length||tdone.length||av.length;
  if(any){
    h+='<div class="sumb ok"><div class="sumh">ربنا يبارك فيك 🤍 شوف عملت إيه النهاردة</div>';
    if(done.length)h+='<div class="sumln">✅ خلصت '+ar(done.length)+' من '+ar(ids.length)+' من عاداتك الحلوة: '+esc(listH(done,6))+'.</div>';
    if(tdone.length)h+='<div class="sumln">📝 خلصت '+ar(tdone.length)+' من '+ar(tdone.length+tleft.length)+(tdone.length>1?' مهام: ':' مهمة: ')+esc(listH(tdone,4))+'.</div>';
    if(av.length)h+='<div class="sumln">🌿 وما عملتش: '+esc(listH(av,4))+'. الحمد لله.</div>';
    h+='</div>';
  }else{
    h+='<div class="sumb ok"><div class="sumh">النهاردة لسه في أولها 🌱</div><div class="sumln">مفيش مشكلة. خطوة صغيرة وحدة بتفرق، وهتعدّها هنا.</div></div>';
  }
  if(rest.length||tleft.length){
    h+='<div class="sumb nx"><div class="sumh">'+(any?'ولسه فاضل لك:':'تقدر تبدأ بـ:')+'</div>';
    if(rest.length)h+='<div class="sumln">🕌 من عاداتك: '+esc(listH(rest,6))+'.</div>';
    if(tleft.length)h+='<div class="sumln">📋 من مهامك: '+esc(listH(tleft,4))+'.</div>';
    var first=rest.length?rest[0]:tleft[0];
    h+='<div class="sumln" style="font-weight:700;margin-top:6px">حاول تنجزهم واحدة واحدة. ابدأ بـ «'+esc(first)+'» وبس، وأي حاجة بعدها بونص.</div></div>';
  }else if(any){
    h+='<div class="sumb nx"><div class="sumh">خلصت كل اللي عليك النهاردة 🌟</div><div class="sumln">ارتاح وانت مرتاح البال.</div></div>';
  }
  h+='</div>';
  return h;
}
function vNow(){
  if(SUM)return vSum();
  var a=nowList();var inbox=live().filter(isInbox).length;var h='<button class="prim" data-sum="1" style="background:#E8A93B;color:#2B2A3A;margin:2px 0 6px">🌟 خلاصة يومك</button>';
  var cs=curSlot(),sa=slotItems(cs),sl=slotLeft(cs);
  if(sa.length){
    h+='<div class="spane" style="background:#F4F1FE;box-shadow:none;border:1px solid #E4DEF8"><div class="hd">'+slotName(cs)+' · '+DTN[dayType()]+(sl?' · فاضل '+ar(sl):' · خلصت')+'</div>';
    var si;
    for(si=0;si<sa.length;si++)h+=slotRow(sa[si]);
    h+='<button class="allt" data-gotrack="1" style="margin:6px 0 2px">افتح المتابعة ›</button></div>';
  }
  if(!a.length){
    h+='<div class="empty"><b>🌿</b>مفيش حاجة مستعجلة دلوقتي.<br>خد نفس. اكتب اللي في دماغك فوق وهرتبه.</div>';
  }else{
    var x=a[0];
    h+='<div class="card big"><div class="lbl">ابدأ بالحاجة دي بس 👇</div><div class="t">'+esc(x.t)+'</div>'
     +'<div class="lbl">أول خطوة صغيرة</div><div class="step" data-edit="'+x.id+'">'+esc(x.s||suggestStep(norm(x.t)))+'</div>'
     +'<div class="btns"><button class="btn b-done" data-fin="'+x.id+'">خلصت ✅</button><button class="btn b-five" data-five="'+x.id+'">⏱ 5 دقايق</button><button class="btn b-later" data-snz="'+x.id+'">بعدين</button></div></div>';
    if(a[1])h+='<div class="lbl" style="margin-top:10px">وبعدها:</div><div class="row" data-edit="'+a[1].id+'"><div class="tx">'+esc(a[1].t)+'</div></div>';
    if(a.length>2)h+='<div class="lbl" style="text-align:center;margin-top:6px">وفاضل '+(a.length-2)+' كمان النهاردة (مش لازم تبصلهم دلوقتي)</div>';
    if(a.length>1)h+='<button class="prim" style="background:#B9A8F2;color:#2B2A3A" data-pick="1">🎲 مش عارف أبدأ، اختارلي واحدة</button>';
  }
  if(inbox)h+='<button class="prim" style="background:#E4E1F0;color:#2B2A3A" data-go="inbox">📥 فيه '+inbox+' حاجة لسه متصنفتش</button>';
  h+=doneBlock(function(i){return i.k==='task'&&(wb(i)===dKey(0)||i.pin)});
  return h;
}
function rowH(i){
  if(i.done)return doneRowH(i);
  var tags=[];if(i.w)tags.push(wLabel(wb(i)));if(i.c)tags.push(cLabel(i.c));if(i.n)tags.push(i.n);
  return '<div class="row"><button class="ck" data-fin="'+i.id+'" aria-label="خلصت"></button><div class="tx" data-fin="'+i.id+'">'+esc(i.t)+(tags.length?'<span class="tg">'+esc(tags.join(' · '))+'</span>':'')+'</div><button class="ed" data-edit="'+i.id+'" aria-label="تعديل">✏️</button></div>';
}
var whEd=null;
function whClose(){$('wh').style.display='none';whEd=null}
function whDraw(){var b=$('wh-b'),h='',cf=whCfg(),ov=cf.ov||{};
  if(whEd&&whEd.k){var cur=whEd.k==='new'?'':(find(WHEN,whEd.k)||[0,''])[1];
    h='<div class="h2" style="margin:0 0 6px">'+(whEd.k==='new'?'خيار وقت جديد':'تعديل الخيار')+'</div><div class="lbl">الاسم</div><input id="wh-n" value="'+esc(cur)+'" placeholder="مثلا: آخر الشهر">'
     +'<div class="btns" style="margin-top:8px"><button class="btn b-done" id="wh-ok">حفظ</button>'+(whEd.k==='new'?'':'<button class="btn b-later" id="wh-del">مسح 🗑</button>')+'</div>'
     +(whEd.k==='new'?'':'<div class="pnote">لو مسحته، الحاجات اللي فيه بترجع «لسه» ومش بتضيع. تقدر ترجّعه بعدين.</div>')+'<button class="back" id="wh-bk" style="width:100%;margin-top:6px;padding:10px">← رجوع للقايمة</button>';
  }else{
    h='<div class="h2" style="margin:0 0 6px">خيارات الوقت</div>';
    WHEN.forEach(function(w){h+='<button class="wrow" data-whe="'+w[0]+'"><span>'+esc(w[1])+'</span><b>✏️</b></button>'});
    var hid=WHEN0.filter(function(w){return ov[w[0]]&&ov[w[0]].hide});
    if(hid.length){h+='<div class="pnote" style="margin-top:8px">متمسوحة (دوس ترجّعها):</div>';hid.forEach(function(w){h+='<button class="wrow" data-whr="'+w[0]+'" style="opacity:.75"><span>'+esc((ov[w[0]]&&ov[w[0]].n)||w[1])+'</span><b>↩️ رجّع</b></button>'})}
    h+='<button class="prim" id="wh-new" style="background:#4B3F9E">➕ خيار جديد</button>';}
  b.innerHTML=h;
  var q=function(sel,fn){var e=b.querySelectorAll(sel);for(var i=0;i<e.length;i++)(function(x){x.onclick=function(){fn(x)}})(e[i])};
  q('[data-whe]',function(x){whEd={k:x.getAttribute('data-whe')};whDraw()});
  q('[data-whr]',function(x){var k=x.getAttribute('data-whr'),c=whCfg(),o2=JSON.parse(JSON.stringify(c.ov||{}));if(o2[k])delete o2[k].hide;whSave((c.add||[]).slice(),o2);applyPlaces();whDraw();render()});
  q('#wh-new',function(){whEd={k:'new'};whDraw()});q('#wh-bk',function(){whEd=null;whDraw()});
  q('#wh-ok',function(){var nm=($('wh-n').value||'').replace(/[<>&"']/g,'').replace(/^\s+|\s+$/g,'');if(!nm)return;
    var c=whCfg(),add=(c.add||[]).slice(),o2=JSON.parse(JSON.stringify(c.ov||{}));
    if(whEd.k==='new'){add.push({id:'wh_'+Date.now().toString(36)+Math.random().toString(36).slice(2,4),n:nm});whSelNew=add[add.length-1].id}
    else if(find(WHEN0,whEd.k)){o2[whEd.k]=Object.assign({},o2[whEd.k]||{},{n:nm})}
    else add.forEach(function(p){if(p.id===whEd.k)p.n=nm});
    whSave(add,o2);applyPlaces();whEd=null;whDraw();render()});
  q('#wh-del',function(){var k=whEd.k,c=whCfg(),prevAdd=JSON.stringify(c.add||[]),prevOv=JSON.stringify(c.ov||{}),add=(c.add||[]).slice(),o2=JSON.parse(prevOv),moved=[];
    Object.keys(S.items).forEach(function(id){var x=S.items[id];if(x&&x.k==='task'&&x.w===k&&!x.del){moved.push(id);x.w='';put(x)}});
    if(find(WHEN0,k))o2[k]=Object.assign({},o2[k]||{},{hide:1});else add=add.filter(function(p){return p.id!==k});
    whSave(add,o2);applyPlaces();if(whenSel===k)whenSel=dKey(0);whEd=null;whDraw();render();
    toast('اتمسح الخيار، الحاجات اللي فيه رجعت لسه',function(){whSave(JSON.parse(prevAdd),JSON.parse(prevOv));applyPlaces();moved.forEach(function(id){var x=S.items[id];if(x){x.w=k;put(x)}});render()})})}
var whSelNew='';
function vAll(){
  var SKIPW={'later':1,'y5':1,'y10':1};
  var a=liveD().filter(function(i){return i.k==='task'&&!SKIPW[i.w]});
  a.sort(function(x,y){return (y.cr||0)-(x.cr||0)});
  var h='<div class="h2">🗂️ الكل بدون تصنيف ('+ar(a.length)+')</div>';
  if(!a.length)h+='<div class="empty"><b>✨</b>مفيش حاجة مفتوحة</div>';
  for(var i=0;i<a.length;i++)h+=rowH(a[i]);
  return h;
}
function vWhen(){
  var a=live().filter(function(i){return i.k==='task'});if(whenMode==='all')return plBar()+vAll();if(whenMode==='place')return plBar()+vWhenPl();var h=plBar()+'<div class="chips">';
  var dT=dKey(0);
  var inB=function(i){return wb(i)===whenSel||(whenSel===dT&&isInbox(i))};
  WHEN.forEach(function(w){var c=a.filter(function(i){return wb(i)===w[0]||(w[0]===dT&&isInbox(i))}).length;h+='<button class="chip'+(whenSel===w[0]?' on':'')+'" style="background:'+w[2]+'" data-ws="'+w[0]+'">'+w[1]+' ('+c+')</button>'});
  h+='</div><button class="back" data-whm="1" style="margin:2px 0 6px">✏️ عدّل خيارات الوقت</button>';
  h+='<div class="tmw"><input id="tmw" type="text" placeholder="ضيف حاجة لبكرة (هتظهر تحت يوم '+wLabel(dKey(1))+')"><button data-tmw="1">➕ لبكرة</button></div>';
  if(whenSel===dT)h+='<div class="h2" style="margin:6px 2px 2px">📋 حاجات يوم '+wLabel(dT)+'</div>';
  var list=liveD().filter(function(i){return i.k==='task'}).filter(inB);
  var _dn=doneList(function(i){return i.k==='task'&&inB(i)}).length;
  if(!list.length&&!_dn)h+='<div class="empty"><b>✨</b>فاضي هنا</div>';
  list.forEach(function(i){h+=rowH(i)});
  h+='<button class="allt" data-room="1">🧹 ابدأ 10 دقايق ترتيب (خطوات صغيرة جاهزة)</button>';
  return h;
}

var SEEDP=[
 ['pl_flat','🏠','شقة الزهراء استاذ عارف','القاهرة','مدينة نصر - الزهراء'],
 ['pl_work','📞','الكول سنتر','',''],
 ['pl_pharm','💊','صيدلية د. تامر مصطفى','',''],
 ['pl_home','👨‍👩‍👦','بيت العيلة','',''],
 ['pl_awf','🏡','بيت عوف','',''],
 ['pl_maha','🏡','بيت أختي مها','',''],
 ['pl_ghada','🏡','سكن أختي غادة','','']];
function seedPlaces(){var ch=0;SEEDP.forEach(function(p,ix){if(!S.items[p[0]]){S.items[p[0]]={id:p[0],k:'place',t:p[2],ic:p[1],g:p[3],a:p[4],q:'',cr:ix+1,u:1,del:0,done:0};ch=1}});if(ch)persist()}
function placesAll(){var a=[];for(var k in S.items){var i=S.items[k];if(i&&i.k==='place'&&!i.del)a.push(i)}a.sort(function(x,y){return x.cr-y.cr});return a}
function pCoords(q){q=String(q||'').replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)}).replace(/[،٫]/g,',').replace(/٬/g,',');var m=q.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)||q.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/)||q.match(/[?&](?:q|ll|destination|center|query)=(-?\d+\.\d+),\+?\s*(-?\d+\.\d+)/)||q.match(/\/(?:place|search|dir)\/(-?\d+\.\d+),\+?(-?\d+\.\d+)/)||q.match(/geo:(-?\d+\.\d+),(-?\d+\.\d+)/)||q.match(/^\s*(-?\d{1,2}\.\d{3,})\s*[, ]\s*(-?\d{1,3}\.\d{3,})\s*$/);return m?[m[1],m[2]]:null}
function pUrl(q){var m=(q||'').match(/https?:\/\/\S+/);return m?m[0]:''}
function pFull(p){return [p.t,p.a,p.g].filter(Boolean).join('، ')}
function pMaps(p){var c=pCoords(p.q),u=pUrl(p.q);
  if(u)return u;
  if(c)return 'https://www.google.com/maps/dir/?api=1&destination='+c[0]+','+c[1]+'&travelmode=driving';
  return 'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent((p.q||pFull(p))+' مصر')+'&travelmode=driving'}
var PLL={'JXhL12KXxsJ7pFYL6':'30.0496095,31.3537739'};
function pC(p){var c=pCoords(p.q);if(c)return c;if(p.ll){var m=String(p.ll).match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);if(m)return [m[1],m[2]]}var u=pUrl(p.q);for(var k in PLL)if(u.indexOf(k)>-1)return PLL[k].split(',');return null}
function pUq(p){var c=pC(p),b='action=setPickup&pickup=my_location';if(c)b+='&dropoff[latitude]='+c[0]+'&dropoff[longitude]='+c[1];b+='&dropoff[nickname]='+encodeURIComponent(p.t);var fa=[p.t,p.a,p.g].filter(Boolean).join(', ');if(fa)b+='&dropoff[formatted_address]='+encodeURIComponent(fa);return b}
function pUber(p){return 'https://m.uber.com/ul/?'+pUq(p)}
function pUberI(p){return 'intent://?'+pUq(p)+'#Intent;scheme=uber;package=com.ubercab;S.browser_fallback_url='+encodeURIComponent(pUber(p))+';end'}
function pIntent(pkg,fallback){return 'intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;package='+pkg+';S.browser_fallback_url='+encodeURIComponent(fallback)+';end'}
function pInt(pkg,sch,host){return 'intent://'+(host||'')+'#Intent;'+(sch?'scheme='+sch+';':'action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;')+'package='+pkg+';end'}
function pTry(lbl,bg,txt,pkg,schs,host,note,xid){var e=esc(txt);return '<div class="ptb" style="background:'+bg+'"><a class="pact2"'+(xid?' id="'+xid+'"':'')+' data-cp="'+e+'" target="_top" href="'+esc(pInt(pkg,schs[0],host))+'">'+lbl+'<small>'+note+'</small></a></div>'}
function pCopy(t){try{var x=document.createElement('textarea');x.value=t;x.style.position='fixed';x.style.opacity='0';document.body.appendChild(x);x.select();document.execCommand('copy');document.body.removeChild(x)}catch(e){}}
function vPlaces(){
  if(sub==='gy')return vGy();
  var L=placesAll(),h='<div class="h2" style="margin:8px 2px 2px">🗺️ أماكني</div><button class="prim" data-pe="new" style="background:#3FA796;margin:4px 0 6px">➕ ضيف مكان</button>';
  var gs=[],seen={};L.forEach(function(p){var g=p.g||'';if(!seen[g]){seen[g]=1;gs.push(g)}});
  gs.sort(function(a,b){return (a===''?1:0)-(b===''?1:0)});
  gs.forEach(function(g){
    h+='<div class="pgov">'+(g?'📍 '+esc(g):'❔ لسه مش محدد مكانها')+'</div>';
    var as=[],sa={};L.forEach(function(p){if((p.g||'')===g){var a=p.a||'';if(!sa[a]){sa[a]=1;as.push(a)}}});
    as.forEach(function(a){
      if(a)h+='<div class="parea">'+esc(a)+'</div>';
      L.forEach(function(p){if((p.g||'')===g&&(p.a||'')===a){
        var miss=!p.q;
        h+='<div class="prow"><button class="pbtn" data-pl="'+p.id+'">'+(p.ic||'📍')+' '+esc(p.t)+(miss?'<i>مفيش موقع لسه</i>':'')+'</button><button class="pedit" data-pe="'+p.id+'" aria-label="تعديل">✏️</button></div>'}});
    });
  });
  h+='<button class="prim" data-pe="new" style="background:#3FA796">➕ ضيف مكان</button>';
  h+='<div class="pnote">للإضافة: دوس ➕ واكتب الاسم والصق لينك من جوجل ماب (أو إحداثيات). للمسح أو التعديل: دوس ✏️ جنب المكان. جوجل ماب وأوبر بيفتحوا على المكان نفسه. دي دي وإن درايف بيفتحوا التطبيق وبننسخلك اسم المكان تلصقه.</div>';
  return h;
}
function openPl(id){var p=S.items[id];if(!p)return;
  $('pl-t').textContent=(p.ic||'📍')+' '+p.t;
  $('pl-a').textContent=[p.g,p.a].filter(Boolean).join(' › ')+(p.q&&!pUrl(p.q)&&!pCoords(p.q)?' · '+p.q:'');
  var c=pC(p),txt=p.q&&!pUrl(p.q)?p.q:pFull(p);
  var h='<a class="pact" style="background:#DDF0D2" target="_top" href="'+esc(pMaps(p))+'">🗺️ جوجل ماب<small>'+(p.q?'يفتح الطريق للمكان':'بيدوّر باسم المكان بس')+'</small></a>'
   +'<a class="pact" style="background:#E8E8EE" target="_top" href="'+esc(pUberI(p))+'">🚗 أوبر<small>'+(c?'يفتح أوبر والوجهة جاهزة':'يفتح أوبر، اكتب الوجهة')+'</small></a><a class="plink" target="_top" href="'+esc(pUber(p))+'">لو أوبر ما فتحش، جرّب الرابط العادي</a>'
   +pTry('🚕 دي دي','#FFE3D0',txt,'com.didiglobal.passenger',['didiglobal'],'','دوس يفتح دي دي. الاسم اتنسخ، الصقه في البحث.')
   +pTry('🟢 إن درايف','#E3F3C8',(p.pn||txt),'sinet.startup.inDriver',['indrive'],'open',pnNote(p),'id-btn');
  if(c){var cs=(+c[0]).toFixed(4)+', '+(+c[1]).toFixed(4),ml='https://www.google.com/maps?q='+c[0]+','+c[1];
    h+='<div class="cbox"><div class="cl">📍 إحداثيات المكان</div><div class="cv">'+cs+'</div>'
     +'<a class="pact" style="background:#E6E1F7" href="javascript:void(0)" data-cp="'+esc(cs)+'">📋 نسخ الإحداثيات<small>تلصقها في بحث دي دي</small></a>'
     +'<a class="pact" style="background:#E6E1F7" href="javascript:void(0)" data-cp="'+esc(ml)+'">🔗 نسخ لينك الخريطة</a>'
     +'<div class="cn">الإحداثيات ده مكان صح (اتأكدنا). دي دي بيفهمها لما تلصقها. إن درايف مش بيفهمها في البحث وبيجيب مكان غلط، فاستخدم اسم المكان.</div></div>';
  }else h+='<div class="cbox"><div class="cn">المكان ده مالوش إحداثيات لسه. دوس ✏️ والصق لينك جوجل ماب أو إحداثيات عشان تظهر هنا.</div></div>';
  $('pl-b').innerHTML=h;
  var as=$('pl-b').querySelectorAll('[data-cp]');for(var i=0;i<as.length;i++){as[i].onclick=function(ev){if(ev&&ev.preventDefault&&this.getAttribute('href')==='javascript:void(0)')ev.preventDefault();pCopy(this.getAttribute('data-cp'));toast('نسخت: '+this.getAttribute('data-cp')+(this.getAttribute('href')==='javascript:void(0)'?'':' · بفتح التطبيق، ولو مفتحش جرّب طريقة ٢ أو ٣'))}}
  $('pl').style.display='flex';
  pnFill(p);
}
function pnNote(p){return p.pn?('بينسخ «'+p.pn+'»'+(p.pk==='street'?' (اسم شارع، مفيش مكان معروف قريب)':'')+' ويفتح إن درايف'):'يفتح إن درايف وبننسخ اسم المكان'}
function pnFill(p){
  var c=pC(p);if(p.pn||!c||window.__pnT&&window.__pnT[p.id]||!hasGS())return;(window.__pnT=window.__pnT||{})[p.id]=1;
  var note=document.querySelector('#id-btn small');if(note)note.textContent='بدوّر على اسم المكان…';
  google.script.run.withSuccessHandler(function(r){
    if(r&&r.name){p.pn=r.name;p.pk=r.kind;p.pr=r.r||0;put(p);var b=$('id-btn');if(b){b.setAttribute('data-cp',p.pn);var sm=b.querySelector('small');if(sm)sm.textContent=pnNote(p)}
      toast(r.kind==='poi'?'اسم المكان في إن درايف: «'+r.name+'» (أقرب مكان معروف، حوالي '+ar(r.d)+' متر)':'مفيش مكان معروف جنب النقطة دي. هنسخ اسم الشارع والمنطقة: «'+r.name+'»');
    }else{window.__pnT[p.id]=0;var sm2=document.querySelector('#id-btn small');if(sm2)sm2.textContent='معرفتش أجيب اسم المكان دلوقتي. هننسخ اسم المكان اللي كتبته.'}
  }).withFailureHandler(function(){window.__pnT[p.id]=0;var sm3=document.querySelector('#id-btn small');if(sm3)sm3.textContent='معرفتش أجيب اسم المكان دلوقتي. هننسخ اسم المكان اللي كتبته.'}).nearName(c[0],c[1]);
}
var plEd=null;
function openPe(id){plEd=id;var p=id==='new'?{t:'',g:'',a:'',q:''}:S.items[id];if(!p)return;
  $('pe-t').value=p.t||'';$('pe-g').value=p.g||'';$('pe-r').value=p.a||'';$('pe-q').value=p.q||'';$('pe-pn').value=p.pn||'';
  $('pe-del').style.display=id==='new'?'none':'';$('pe-more').open=!!(p.g||p.a);$('pe').style.display='flex'}
function gyGet(){var o=wGet('cfg|gy',null);if(o&&o.l)return o;return {l:[{id:'g1',t:'أكياس زبالة',k:0},{id:'g2',t:'طبق رز بلبن',k:0},{id:'g3',t:'كربوهيدرات من ماكس ماسل (لو متاح)',k:0},{id:'g4',t:'بوكس ترتيب فاضي للكمبيوتر وملحقاته',k:0},{id:'g5',t:'بوكس ترتيب فاضي للأدوية',k:0},{id:'g6',t:'بوكس ترتيب فاضي للمكملات اليومية',k:0},{id:'g7',t:'استك مقاومة أخضر (لتثبيت السرير من الناحية التانية)',k:0}]}}
function vGy(){var o=gyGet(),h='<div style="display:flex;gap:8px;align-items:center;margin:6px 0"><button class="back" data-sub="">← رجوع</button><div class="h2" style="margin:0">🛒 وانت خارج من الجيم</div></div><div class="pnote" style="margin:2px 2px 8px">حاجات تشتريها. أول تلاتة وانت خارج من الجيم قبل ما توصل السكن. علّم اللي خلّصته.</div>';
  var n=0;o.l.forEach(function(i){if(i.k)n++;h+='<div class="row'+(i.k?' done':'')+'"><button class="ck" data-gyt="'+i.id+'" aria-label="علّم"></button><div class="tx" data-gye="'+i.id+'"'+(i.k?' style="text-decoration:line-through;color:#8C88A3"':'')+'>'+esc(i.t)+'</div></div>'});
  if(!o.l.length)h+='<div class="empty"><b>✨</b>القايمة فاضية</div>';
  h+='<div class="pnote" style="text-align:center;margin:8px 0 0">خلصت '+ar(n)+' من '+ar(o.l.length)+'</div>';
  h+='<button class="prim" data-gya="1" style="background:#3FA796">➕ ضيف حاجة</button>';
  if(n)h+='<button class="back" data-gyr="1" style="width:100%;margin-top:8px">فضّي العلامات ('+n+') عشان المرة الجاية</button>';
  return h}
function gyAct(k,id){var o=gyGet();
  if(k==='t'){o.l.forEach(function(i){if(i.id===id)i.k=i.k?0:1});wPut('cfg|gy',o)}
  else if(k==='r'){o.l.forEach(function(i){i.k=0});wPut('cfg|gy',o)}
  else if(k==='a'){wkOpen('ضيف حاجة',[{l:'اسم الحاجة',t:'text',v:''}],function(v){var t=String(v[0]).replace(/^\s+|\s+$/g,'');if(!t)return false;o.l.push({id:'g'+Date.now(),t:t,k:0});wPut('cfg|gy',o)})}
  else if(k==='e'){var it=o.l.filter(function(i){return i.id===id})[0];if(!it)return;wkOpen('تعديل الحاجة',[{l:'الاسم',t:'text',v:it.t}],function(v){var t=String(v[0]).replace(/^\s+|\s+$/g,'');if(!t)return false;it.t=t;wPut('cfg|gy',o)},function(){o.l=o.l.filter(function(i){return i.id!==id});wPut('cfg|gy',o)},'المسح بيشيل الحاجة من القايمة بس.')}}
function vWhere(){
  var a=live().filter(function(i){return i.k==='task'});
  if(sub==='places')return vPlaces();
  if(sub==='gy')return vGy();
  if(!sub){
    var h='<button class="prim" data-sub="places" style="background:#4B3F9E">🗺️ أماكني (مشاوير وخرائط)</button><div class="tiles">';
    CTX.forEach(function(c){var n=a.filter(function(i){return i.c===c[0]}).length;h+='<button class="tile" style="background:'+c[3]+'" data-sub="'+c[0]+'"><span>'+c[1]+'</span>'+c[2]+'<br><i>'+n+' حاجة</i></button>'});
    return h+'</div>';
  }
  var c=find(CTX,sub);var h2='<div style="display:flex;gap:8px;align-items:center;margin:6px 0"><button class="back" data-sub="">← رجوع</button><div class="h2" style="margin:0">'+c[1]+' '+c[2]+'</div></div>';
  if(sub==='room')h2+='<button class="prim" data-room="1" style="background:#3FA796">🧹 ابدأ 10 دقايق ترتيب (خطوات صغيرة جاهزة)</button>';
  var list=liveD().filter(function(i){return i.k==='task'&&i.c===sub});
  if(!list.length)h2+='<div class="empty"><b>✨</b>فاضي هنا</div>';
  list.forEach(function(i){h2+=rowH(i)});
  return h2;
}
function xlsDate(ms){var d=new Date(ms);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function buildExport(){
  var G='#D8F5E3',R='#FBE0E0',A='#FFF1D0',W1='#FFFFFF',W2='#F6F4FD',i,k,sheets=[];
  function alt(n){return n%2?W2:W1}
  function pack(name,head,rows,cols,widths,extra){var bg=rows.map(function(r,n){return r.map(function(c,j){return cols&&cols[n]&&cols[n][j]?cols[n][j]:alt(n)})});var o={name:name,head:head,rows:rows,bg:bg,widths:widths};if(extra)for(var q in extra)o[q]=extra[q];return o}
  function slotOf(f){var t,s,a;for(t in ITEMS)for(s in ITEMS[t]){a=ITEMS[t][s];if(a.indexOf(f)>=0){for(var x=0;x<SLOTS.length;x++)if(SLOTS[x][0]===s)return SLOTS[x][1]}}return ''}
  var UNIT={german:'دقيقة',qiyam:'ركعة',duha_pr:'ركعة',verses:'آية'};
  var logs=[];for(k in T){var r=T[k];if(!r||!r.id)continue;if(r.id.indexOf('cfg|')===0)continue;var p=r.id.split('|');if(p.length<2)continue;logs.push({d:p[0],f:p[1],v:Number(r.v)||0,u:r.u,x:r.x})}
  logs.sort(function(a,b){return a.d<b.d?1:a.d>b.d?-1:0});
  var gr=[],gc=[],br=[],bc=[],day={};
  function dd(d){return day[d]||(day[d]={d:d,done:0,no:0,later:0,av:0,sl:0,qiy:'',duh:'',wv:'',wx:''})}
  logs.forEach(function(l){
    var f=l.f,d=dd(l.d);
    if(f==='wird'){d.wv=l.v||'';d.wx=l.x||'';return}
    if(f.indexOf('nh')===0){
      if(l.v!==1&&l.v!==-1)return;var nm=(HD[f]&&HD[f].nm)||f;
      br.push([l.d,nm,l.v===1?'ما عملتهاش، الحمد لله':'عملتها، للأسف']);bc.push({2:l.v===1?G:R});
      if(l.v===1)d.av++;else d.sl++;return}
    var lb=LAB[f],nm=lb?lb[1]:(f==='verses'?'آيات النهاردة (قديم)':f==='qaf'?'سورة ق (قديم)':(HD[f]&&HD[f].nm)||f);
    var st,col,qty='';
    if(f.indexOf('p_')===0){if(l.v===1){st='في وقتها';col=G}else if(l.v===2){st='متأخرة';col=A}else if(l.v===-2){st='لأ';col=R}else{st='لسه';col=A}}
    else if(isCounter(f)){qty=l.v;if(l.v>=100){st='خلصت';col=G}else if(l.v>0){st='جزء';col=A}else if(l.v===-2){st='لأ';col=R}else{st='لسه';col=A}}
    else if(isTier(f)||f==='verses'){if(l.v>0){st='تم';col=G;qty=l.v+(UNIT[f]?' '+UNIT[f]:'')}else if(l.v===-1){st='بعدين';col=A}else if(l.v===-2){st='لأ';col=R}else{st='لسه';col=A}}
    else{if(l.v===1){st='تم';col=G;if(l.x)qty=l.x}else if(l.v===-1){st='بعدين';col=A}else if(l.v===-2){st='لأ';col=R}else{st='لسه';col=A}}
    if(f==='qiyam'&&l.v>0)d.qiy=l.v;if(f==='duha_pr'&&l.v>0)d.duh=l.v;
    if(col===G)d.done++;else if(col===R)d.no++;else d.later++;
    gr.push([l.d,slotOf(f),nm,st,qty,l.u>1e12?new Date(l.u):'']);gc.push({3:col});
  });
  sheets.push(pack('العادات الحلوة (يوميًا)',['التاريخ','الفترة','العادة','الحالة','الكمية / الركعات','آخر تعديل'],gr,gc,[100,100,230,100,120,150],{dateCols:[1],dtCols:[6]}));
  sheets.push(pack('عادات بتجنبها (يوميًا)',['التاريخ','العادة','النتيجة'],br,bc,[100,260,200],{dateCols:[1]}));
  var dk=Object.keys(day).sort().reverse(),qr=[],sr=[];
  dk.forEach(function(d){var o=day[d];if(o.qiy!==''||o.duh!==''||o.wv!==''||o.wx)qr.push([d,o.qiy,o.duh,o.wv,o.wx]);sr.push([d,o.done,o.later,o.no,o.av,o.sl])});
  sheets.push(pack('ملخص يومي',['التاريخ','عادات حلوة تمت','بعدين','لأ','تجنبتها','عملتها'],sr,null,[100,120,90,90,100,100],{dateCols:[1]}));
  sheets.push(pack('قيام وضحى وورد',['التاريخ','قيام الليل (ركعات)','الضحى (ركعات)','آيات الورد','وقفت عند'],qr,null,[100,130,120,100,260],{dateCols:[1]}));
  var all=[];for(k in S.items){var it=S.items[k];if(it&&!it.del)all.push(it)}
  all.sort(function(a,b){return (b.cr||0)-(a.cr||0)});
  var tr=[],tc=[],sv=[],svc=[],pr=[],pc=[];
  all.forEach(function(it){
    if(it.k==='task'){var st=it.done?'خلصت':'لسه';tr.push([it.t,it.w?wLabel(wb(it)):'لسه متصنفتش',st,it.c?cLabel(it.c):'',it.n||'',it.cr>1e12?new Date(it.cr):'',it.done&&it.dn>1e12?new Date(it.dn):'',it.s||'']);tc.push({2:it.done?G:A})}
    else if(it.k==='link'||it.k==='maybe'){sv.push([it.t,it.k==='link'?'لينك / كورس':'ممكن أشتريه',it.done?'خلصت':'لسه',it.n||'',it.cr>1e12?new Date(it.cr):'']);svc.push({2:it.done?G:A})}
    else if(it.k==='place'){var c=pC(it);pr.push([it.t,it.g||'',it.a||'',it.q||'',c?Number(c[0]):'',c?Number(c[1]):'']);pc.push(c?{}:{4:A,5:A})}
  });
  sheets.push(pack('المهام',['المهمة','الوقت','الحالة','التصنيف','ملاحظة','اتكتبت','خلصت','أول خطوة'],tr,tc,[300,110,90,150,160,140,140,260],{dtCols:[6,7]}));
  sheets.push(pack('المحفوظات',['النص','النوع','الحالة','ملاحظة','اتكتب'],sv,svc,[360,120,90,160,140],{dtCols:[5]}));
  sheets.push(pack('الأماكن',['المكان','المحافظة','المنطقة','الرابط / العنوان','خط العرض','خط الطول'],pr,pc,[200,110,130,360,110,110]));
  var sm=[['تاريخ التصدير',new Date().toLocaleString('ar-EG')],['عدد الأيام المسجلة',dk.length],['سجلات العادات الحلوة',gr.length],['سجلات عادات بتجنبها',br.length],['المهام',tr.length],['المحفوظات',sv.length],['الأماكن',pr.length]];
  sheets.unshift(pack('ملخص',['البند','القيمة'],sm,null,[200,260]));
  return {title:'رايق - تصدير '+xlsDate(Date.now())+' '+('0'+new Date().getHours()).slice(-2)+('0'+new Date().getMinutes()).slice(-2),sheets:sheets};
}
function doExport(){
  if(!hasGS()||(typeof navigator!=='undefined'&&navigator.onLine===false)){toast('التصدير محتاج نت. جرب لما النت يرجع');return}
  toast('بجهّز الملف… ثواني');
  var payload;try{payload=JSON.stringify(buildExport(),function(k,v){return v}) }catch(e){toast('حصلت مشكلة في تجهيز البيانات');return}
  google.script.run.withSuccessHandler(function(r){
    if(!r||!r.ok){toast('الملف ما اتجهزش، جرب تاني');return}
    $('pl-t').textContent='📊 ملف الإكسيل جاهز';
    $('pl-a').textContent='اتحفظ كمان في Google Drive في فولدر "عقلي - المهام" بالاسم: رايق - تصدير.';
    $('pl-b').innerHTML='<a class="pact" style="background:#DDF0D2" target="_top" href="https://docs.google.com/spreadsheets/d/'+r.id+'/export?format=xlsx">📥 تحميل Excel (.xlsx)<small>بينزل على الموبايل</small></a>'
     +'<a class="pact" style="background:#E8E8EE" target="_top" href="'+esc(r.url)+'">📄 فتحه في Google Sheets<small>شيت ملون ومنظم</small></a>';
    $('pl').style.display='flex';
  }).withFailureHandler(function(){toast('الملف ما اتجهزش، جرب تاني')}).exportAll(payload);
}
/* ---------- نسخة أوفلاين كاملة + دمج ---------- */
var URLMAX=2400;
function go(u){(window.__goHook||function(x){location.href=x})(u)}
function copyText(t){try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t);return true}}catch(e){}
  try{var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();var ok=document.execCommand('copy');document.body.removeChild(a);return ok}catch(e){return false}}
function b64u(str){return btoa(unescape(encodeURIComponent(str))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function unb64u(b){return decodeURIComponent(escape(atob(b.replace(/-/g,'+').replace(/_/g,'/'))))}
function offBar(){
  if(!window.__OFFAPP)return;
  var b=$('offapp');
  if(tab==='home'){if(b)b.style.display='none';return}
  if(b)b.style.display='flex';
  if(!b){b=document.createElement('div');b.id='offapp';b.style.cssText='display:flex;align-items:center;gap:8px;margin:0 0 6px';var cap=$('cap');cap.parentNode.insertBefore(b,cap)}
  var n=Object.keys(S.pend).length+Object.keys(Tpend).length+(window.cxPend?window.cxPend().length:0);
  b.innerHTML='<div style="flex:1;font-size:13px;color:#3A3552;line-height:1.4">📴 نسخة أوفلاين<br>'+(n?'فيه '+ar(n)+' تعديل مستني الدمج':'مفيش تعديلات مستنية')+'</div><button id="offmerge" style="border:0;border-radius:14px;background:#2E9C6A;color:#fff;font:inherit;font-weight:700;font-size:19px;padding:11px 26px">دمج</button>'+(sentSnap()?'<button id="offdone" style="border:0;border-radius:14px;background:#E4E1F0;color:#3A3552;font:inherit;font-weight:700;font-size:15px;padding:9px 12px">اتدمجت ✓</button>':'');
  $('offmerge').onclick=offMerge;var od=$('offdone');if(od)od.onclick=offDone}
function bytesB64u(buf){var u=new Uint8Array(buf),s='',i;for(i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function gzEnc(str){try{if(typeof CompressionStream==='undefined')return Promise.resolve(null);var cs=new CompressionStream('gzip'),w=cs.writable.getWriter();w.write(new TextEncoder().encode(str));w.close();return new Response(cs.readable).arrayBuffer().then(bytesB64u)}catch(e){return Promise.resolve(null)}}
function gzDec(b){var t=b.replace(/-/g,'+').replace(/_/g,'/'),r=atob(t),u=new Uint8Array(r.length),i;for(i=0;i<r.length;i++)u[i]=r.charCodeAt(i);var ds=new DecompressionStream('gzip'),w=ds.writable.getWriter();w.write(u);w.close();return new Response(ds.readable).text()}
function sentSnap(){try{return JSON.parse(localStorage.getItem('brain.off.sent')||'null')}catch(e){return null}}
function offDone(){var sn=sentSnap();if(!sn)return;var k;
  for(k in sn.i)if(S.pend[k]&&S.items[k]&&S.items[k].u===sn.i[k])delete S.pend[k];
  for(k in sn.l)if(Tpend[k]&&T[k]&&T[k].u===sn.l[k])delete Tpend[k];
  if(window.cxClear)window.cxClear(sn.c||{});
  try{localStorage.removeItem('brain.off.sent');localStorage.setItem('brain.off.lastmerge',String(Date.now()))}catch(e){}
  persist();tpersist();offBar();render();toast('تمام. صفّرت التعديلات المستنية')}

function hmT(ms){try{return new Date(Number(ms)).toLocaleString('ar-EG',{weekday:'long',day:'numeric',month:'long',hour:'numeric',minute:'2-digit'})}catch(e){return ''}}
function vHome(){
  var off=!!window.__OFFAPP,pend=Object.keys(S.pend).length+Object.keys(Tpend).length+(window.cxPend?window.cxPend().length:0),h='<div class="hm">';
  if(off){
    var lm=0;try{lm=Number(localStorage.getItem('brain.off.lastmerge')||0)}catch(e){}
    h+='<div class="hmc"><b>📴 النسخة الأوفلاين</b><br>الملف اتعمل: '+esc(hmT(window.__OFFAPP.made))+(lm?'<br>آخر دمج: '+esc(hmT(lm)):'')+'<br><b style="color:'+(pend?'#B45309':'#1F6B45')+'">'+(pend?'فيه '+ar(pend)+' تعديل مستني الدمج':'مفيش تعديلات مستنية ✅')+'</b>'
     +'<div class="hmr"><button id="hm-merge" style="background:#2E9C6A;color:#fff">⬆️ دمج</button><button id="hm-ref" style="background:#DCE6FF;color:#1E4E8C">⬇️ تحديث الملف</button></div>'
     +'<div class="hmu">🔗 لينك الأونلاين:<br><span dir="ltr">'+esc(window.__OFFAPP.exec)+'</span></div><div class="hmr"><a class="hma" target="_top" href="'+esc(window.__OFFAPP.exec)+'">🌐 افتح الأونلاين</a><button id="hm-cp" style="background:#E7E1FF;color:#4B3F9E">📋 نسخ</button></div>'
     +(sentSnap()?'<div class="hmr"><button id="hm-done" style="background:#E4E1F0;color:#3A3552;font-size:16px;padding:10px">اتدمجت ✓ (صفّر المستنية)</button></div>':'')+'</div>';
  }else{
    var ux=window.__EXEC||'';
    h+='<div class="hmc"><b>🌐 أونلاين ✅</b><br>بياناتك محفوظة على حسابك.'
     +'<div class="hmr"><button id="hm-dl" style="background:'+(OFFH&&OFFH!==-1?'#2E9C6A':'#B9D9C7')+';color:#fff;font-size:19px">'+(OFFB?'⏳ بجهّز آخر نسخة...':(OFFH===-1?'⚠️ مجهزتش، دوس تاني':'⬇️ تحميل النسخة الأوفلاين'))+'</button></div>'
     +(ux?'<div class="hmu">🔗 لينك الأونلاين:<br><span dir="ltr">'+esc(ux)+'</span></div><div class="hmr"><button id="hm-cp" style="background:#E7E1FF;color:#4B3F9E;font-size:16px;padding:10px">📋 نسخ اللينك</button></div>':'')
     +'<div class="hmr"><button data-offmain="1" style="background:#F1EFF8;color:#5A5575;font-size:14px;padding:8px">📂 حدّث كمان نسخة Drive</button></div></div>';
    if(!OFFH&&!OFFB)setTimeout(offPrep,60);
  }
  var T3=[['when','📅','تو دو ليست','#E7E1FF','#4B3F9E'],['hab','🌿','العادات اليومية','#D8F1DF','#1F5E3C'],['where','📍','أماكن','#FFF1BF','#7C4A03'],['ppl','📇','جهات','#D6F3F1','#14615C'],['rx','💊','بحث عن دواء','#FFE3E3','#9B2C2C'],['work','💼','الشغل','#E3F0D5','#2F5D1E'],['wt','⚖️','الوزن','#DCE9FB','#1E4E8C']];
  var TL=window.TABLAB||{};TABS.forEach(function(k){var f=0;T3.forEach(function(t){if(t[0]===k)f=1});if(!f)T3.push([k,'🧩',TL[k]||k,'#E4E1F0','#3A3552'])});
  T3.sort(function(a,b){var x=TABS.indexOf(a[0]),y=TABS.indexOf(b[0]);return (x<0?99:x)-(y<0?99:y)});
  h+='<div class="hmg">';
  T3.forEach(function(t,i){h+='<button data-hgo="'+t[0]+'"'+''+' style="background:'+t[3]+';color:'+t[4]+'"><span>'+t[1]+'</span>'+t[2]+'</button>'});
  return h+'</div></div>'}
function exportTab(t){if(t==='hab'||t==='chart'||t==='work')t='track';
  if(!window.XL){toast('التصدير مش متاح دلوقتي');return}
  var N={now:'دلوقتي',track:'حلوة',bad:'بتجنبها',when:'تو دو ليست',where:'أماكن',saved:'محفوظات',ppl:'جهات',rx:'دواء'};
  var WN={today:'النهاردة',tomorrow:'بكرة',week:'الأسبوع ده',month:'الشهر ده',nextyear:'السنة القادمة',later:'بعدين / طويل المدى','':'لسه'};
  var H=[],R=[],all=[],k,i,sz=0,ctxn=function(c){for(var j=0;j<CTX.length;j++)if(CTX[j][0]===c)return CTX[j][2];return c||''};
  for(k in S.items){i=S.items[k];if(i&&!i.del&&i.k!=='cats'&&String(k).indexOf('cfg')!==0)all.push(i)}
  all.sort(function(a,b){return (a.cr||0)-(b.cr||0)});
  var dt=function(ms){try{return ms?new Date(Number(ms)).toLocaleDateString('en-GB'):''}catch(e){return ''}};
  try{
  if(t==='when'||t==='now'){
    H=['المهمة','الموعد','التصنيف','الخطوة الصغيرة','ملاحظة','الحالة','اتضافت'];
    all.filter(function(i){return i.k==='task'&&(t==='when'||(!i.done&&wb(i)===dKey(0)))}).forEach(function(i){R.push([i.t,wb(i)?wLabel(wb(i)):'لسه',ctxn(i.c),i.s||'',i.n||'',i.done?'تمت':'لسه',dt(i.cr)])});
  }else if(t==='where'){
    H=['المكان','النوع','العنوان/وصف','ملاحظة'];
    all.filter(function(i){return i.k==='place'||i.k==='street'}).forEach(function(i){R.push([i.t,i.g||'',i.a||'',i.n||''])});
  }else if(t==='saved'){
    H=['العنوان/الملاحظة','اللينك','التصنيف','النوع','اتضافت'];
    all.filter(function(i){return i.k==='link'||i.k==='maybe'}).forEach(function(i){var u='';try{u=urlOf(i)||''}catch(e){}var cn='';try{cn=i.cat?catName(i.cat):''}catch(e){}R.push([i.t,u,cn,i.k==='maybe'?'ممكن':'لينك',dt(i.cr)])});
  }else if(t==='track'||t==='bad'){
    var neg={};NEG.forEach(function(n){neg[n[0]]=1});
    H=['التاريخ','البند','الحالة'];
    var rows=[];for(k in T){var r=T[k];if(!r||!r.id||String(r.id).indexOf('|')<0||String(r.id).indexOf('cfg')===0)continue;var p=r.id.split('|'),f=p[1];if(!!neg[f]!==(t==='bad'))continue;var v=Number(r.v)||0;if(!v)continue;
      var nm=(LAB&&LAB[f])?LAB[f][1]:f;for(var q=0;q<NEG.length;q++)if(NEG[q][0]===f)nm=NEG[q][1];
      var st=t==='bad'?(v===1?'تجنبتها':v===-1?'عملتها':'—'):(v===1?'تمت':v===-1?'بعدين':v===-2?'لأ':'—');rows.push([p[0],nm,st])}
    rows.sort(function(a,b){return a[0]<b[0]?1:a[0]>b[0]?-1:0});R=rows;
  }else if(t==='ppl'){
    H=['الاسم','الأرقام','المجموعة','الجهة'];
    if(!window.CX){toast('الجهات مش متاحة');return}
    var C=CX._C();for(k in C){var c=C[k];if(c&&!c.del)R.push([c.n||'',(c.p||[]).join(' | '),c.g||'',c.j||''])}
    R.sort(function(a,b){return a[0]<b[0]?-1:1});
  }else if(t==='rx'){
    if(!window.PH){toast('افتح تاب الدواء الأول عشان يجهّز الملف');return}sz=PH.exportX();toast('نزّلت ملف الصيدليات ('+ar(PH.count())+' صيدلية)');return;
  }
  }catch(e){toast('حصلت مشكلة في التصدير');return}
  if(!R.length){toast('مفيش بيانات في '+N[t]+' تتصدّر');return}
  XL.save('رايق-'+N[t]+'.xlsx',N[t],H,R);toast('نزّلت ملف إكسيل: '+N[t]+' ('+ar(R.length)+' صف)');
}
var OFFH=null,OFFB=0;
function offPrep(){
  if(window.__OFFAPP||OFFB||!hasGS())return;OFFB=1;OFFH=null;try{sync();tsync()}catch(e){}
  if(tab==='home')render();
  setTimeout(function(){google.script.run.withSuccessHandler(function(r){OFFB=0;OFFH=(r&&r.html)?r:-1;if(OFFH!==-1)OFFH.t=Date.now();if(tab==='home')render()}).withFailureHandler(function(){OFFB=0;OFFH=-1;if(tab==='home')render()}).getOfflineHtml()},2200)}
function offSave(){
  if(OFFB){toast('ثانية، بجهّز آخر نسخة...');return}
  if(!OFFH||OFFH===-1){OFFH=null;offPrep();toast('بجهّز الملف... دوس تاني لما الزرار يبقى أخضر');return}
  var r=OFFH;OFFH=null;
  try{var b=new Blob([r.html],{type:'text/html'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=r.name||'raye2-offline.html';a.style.display='none';document.body.appendChild(a);a.click();setTimeout(function(){try{document.body.removeChild(a);URL.revokeObjectURL(a.href)}catch(e){}},5000);toast('نزّلت الملف. افتحه من التنزيلات وحطه في المفضلة')}catch(e){toast('التنزيل مشي غلط، جرّب تاني')}
  if(tab==='home')render()}
function cpUrl(){
  var u=window.__EXEC||(window.__OFFAPP&&window.__OFFAPP.exec)||'';if(!u){toast('اللينك مش متاح');return}
  var ok=function(){toast('اتنسخ اللينك ✅')},bad=function(){try{var t=document.createElement('textarea');t.value=u;document.body.appendChild(t);t.select();document.execCommand('copy');document.body.removeChild(t);ok()}catch(e){toast('معرفتش أنسخ')}};
  try{navigator.clipboard.writeText(u).then(ok,bad)}catch(e){bad()}}
function hmRefresh(){
  var pend=Object.keys(S.pend).length+Object.keys(Tpend).length+(window.cxPend?window.cxPend().length:0);
  if(pend){toast('فيه تعديلات مستنية. دوس ⬆️ دمج الأول، وبعدها «اتدمجت ✓»، وبعدين حدّث الملف');return}
  go(window.__OFFAPP.exec+'?merge=mk')}
function offMerge(){
  var items=[],logs=[],k,ex=window.__OFFAPP.exec,cxs=window.cxPend?window.cxPend():[];
  for(k in S.pend)if(S.items[k])items.push(S.items[k]);
  for(k in Tpend)if(T[k])logs.push(T[k]);
  if(!items.length&&!logs.length&&!cxs.length){toast('مفيش تعديلات مستنية. بفتحلك رايق أونلاين');setTimeout(function(){go(ex)},900);return}
  var payload=JSON.stringify({v:1,made:window.__OFFAPP.made,items:items,logs:logs,contacts:cxs});
  try{var sn={i:{},l:{},c:{}};items.forEach(function(o){sn.i[o.id]=o.u});logs.forEach(function(o){sn.l[o.id]=o.u});cxs.forEach(function(o){sn.c[o.id]=o.u});localStorage.setItem('brain.off.sent',JSON.stringify(sn))}catch(e){}
  gzEnc(payload).then(function(z){
    var best=z||b64u(payload),url=ex+'?merge='+best;
    if(url.length<=URLMAX){go(url);return}
    copyText(payload);toast('نسخت التعديلات. بفتحلك رايق، الصقها هناك');
    setTimeout(function(){go(ex+'?merge=clip')},1200)})}
function offSeed(){
  var o=window.__OFFAPP;if(!o)return;
  (o.items||[]).forEach(function(r){if(!r||!r.id)return;var l=S.items[r.id];
    if(!l||r.u>l.u){S.items[r.id]=r;delete S.pend[r.id]}else if(r.u===l.u){delete S.pend[r.id]}});
  (o.logs||[]).forEach(function(r){if(!r||!r.id)return;var l=T[r.id];
    if(!l||r.u>l.u){T[r.id]=r;delete Tpend[r.id]}else if(r.u===l.u){delete Tpend[r.id]}});
  persist();tpersist()}
function mgPanel(t,a,b){$('pl-t').textContent=t;$('pl-a').textContent=a;$('pl-b').innerHTML=b||'';$('pl').style.display='flex'}
function mgLine(n,l,c){return n?('<div style="font-size:18px;margin:4px 2px">'+l+': <b>'+ar(n)+'</b></div>'):''}
function mergeStart(){
  var m=window.__MERGE;if(!m)return;
  if(m==='mk'){setTimeout(function(){tab='home';render();toast('جهّزت آخر نسخة. دوس ⬇️ تحميل النسخة الأوفلاين لما يبقى أخضر')},700);return}
  if(m==='clip'){mergeClip();return}
  var bad=function(){mgPanel('📥 دمج','التعديلات مش واضحة. ارجع للنسخة الأوفلاين ودوس دمج تاني.')};
  try{
    if(m.indexOf('eyJ')===0)mergePreview(unb64u(m));
    else gzDec(m).then(mergePreview).catch(bad)
  }catch(e){bad()}}
function mergeClip(){
  mgPanel('📥 دمج من النسخة الأوفلاين','الصق التعديلات اللي اتنسخت (دوس مطوّلاً في الخانة واختار لصق).',
    '<textarea id="mg-t" rows="4" style="width:100%;box-sizing:border-box;border:2px solid #D8D2F0;border-radius:12px;padding:10px;font:inherit"></textarea><button class="pact" style="background:#DDF0D2" id="mg-go">كمّل</button>');
  $('mg-go').onclick=function(){var v=$('mg-t').value;if(v)mergePreview(v)}}
function mergePreview(j){
  mgPanel('📥 دمج من النسخة الأوفلاين','ثانية واحدة، بشوف التعديلات...','');
  if(!hasGS()){mgPanel('📥 دمج','مفيش اتصال دلوقتي. جرّب تاني لما النت يرجع.');return}
  google.script.run.withSuccessHandler(function(r){
    if(!r||!r.ok){mgPanel('📥 دمج','حصلت مشكلة ('+((r&&r.err)||'')+'). مفيش حاجة اتغيّرت.');return}
    var a=r.items,b=r.logs,cx=r.contacts||{n:0,c:0,d:0,s:0},tot=a.n+a.c+a.d+b.n+b.c+cx.n+cx.c+cx.d;
    if(!tot){mgPanel('📥 دمج','مفيش حاجة جديدة. كل اللي عملته موجود أونلاين أصلاً.','');return}
    mgPanel('📥 جاهز للدمج','هعمل نسخة احتياطية الأول، وبعدها أدمج. تقدر تلغي.',
      mgLine(a.n,'حاجات جديدة',1)+mgLine(a.c,'حاجات اتعدّلت',1)+mgLine(a.d,'حاجات اتحذفت',1)+mgLine(b.n,'تسجيلات متابعة جديدة',1)+mgLine(b.c,'تسجيلات متابعة اتعدّلت',1)+mgLine(cx.n,'جهات جديدة',1)+mgLine(cx.c,'جهات اتعدّلت',1)+mgLine(cx.d,'جهات اتحذفت',1)
      +'<button class="pact" style="background:#2E9C6A;color:#fff;font-size:20px" id="mg-ok">✅ تأكيد</button><button class="pact" style="background:#E4E1F0" id="mg-no">إلغاء</button>');
    $('mg-no').onclick=function(){$('pl').style.display='none';toast('اتلغى. مفيش حاجة اتغيّرت')};
    $('mg-ok').onclick=function(){
      mgPanel('📥 بدمج...','بعمل نسخة احتياطية وبدمج، لحظة.','');
      google.script.run.withSuccessHandler(function(q){
        if(!q||!q.ok){mgPanel('📥 دمج','حصلت مشكلة ('+((q&&q.err)||'')+'). النسخة الاحتياطية '+((q&&q.backup)?'اتعملت':'ماتعملتش')+' ومفيش حاجة اتغيّرت لو ظهر خطأ قبل الدمج.');return}
        mgPanel('✅ اتدمج','النسخة الاحتياطية قبل الدمج: '+q.backup+'. ممكن تقفل.','');
        try{window.__MERGE=null}catch(e){}
        google.script.run.withSuccessHandler(function(x){if(x&&x.ok){merge(x.items||[]);render()}}).getAll();
        google.script.run.withSuccessHandler(function(x){if(x&&x.ok){tmerge(x.logs||[]);render()}}).getTrack();
      }).withFailureHandler(function(){mgPanel('📥 دمج','النت قطع في النص. افتح الرابط تاني وكرّر الدمج، مفيش حاجة هتتكرر.')}).mergeOps(j)};
  }).withFailureHandler(function(){mgPanel('📥 دمج','مفيش اتصال دلوقتي. جرّب تاني.')}).previewMerge(j)}
function offApp(){
  if(!hasGS()){toast('محتاج نت عشان تعمل النسخة');return}
  mgPanel('📴 نسخة أوفلاين لرايق كله','ثانية، بجهّز الملف (بيشيل آخر حاجة عملتها)...','');
  try{sync();tsync()}catch(e){}
  setTimeout(function(){
    google.script.run.withSuccessHandler(function(r){
      if(!r||!r.ok){mgPanel('📴 نسخة أوفلاين','حصلت مشكلة. جرّب تاني.');return}
      mgPanel('✅ الملف جاهز','الملف: '+r.name+' (في فولدر «عقلي - المهام» على Drive)',
        (r.id?'<a class="pact" style="background:#2E9C6A;color:#fff;font-size:20px" target="_top" href="https://drive.google.com/uc?export=download&id='+encodeURIComponent(r.id)+'">⬇️ نزّل الملف دلوقتي</a>':'')+'<div style="font-size:16px;line-height:1.9;margin:6px 2px">١) افتح Drive وادخل فولدر «عقلي - المهام»<br>٢) نزّل الملف «'+esc(r.name)+'»<br>٣) افتحه بكروم من التنزيلات وحطه في المفضلة<br>٤) لما النت يرجع، دوس «دمج» جوه الملف</div>')
    }).withFailureHandler(function(){mgPanel('📴 نسخة أوفلاين','حصلت مشكلة. جرّب تاني.')}).makeOfflineApp()},2500)}

/* ---------- محفوظات: تصنيفات ولينكات سوشيال ---------- */
var SVC='',SVU='',SVN='',SVF='all';
var CATCOL=['#FFE0EC','#DDF0D2','#D4EAF9','#FFF2B8','#E8DCFB','#FCE3C9','#CDEFD9','#CFE3F8'];
function svTyping(){var a=document.activeElement;return !!(a&&a.id&&a.id.indexOf('sv-')===0)}
function catsGet(){var r=S.items['cfg_cats'];return (r&&!r.del&&r.list)?r.list:[]}
function catsSave(l){var o=S.items['cfg_cats']||{id:'cfg_cats',k:'cats',t:'cats',cr:1,del:0,done:0};o.list=l;put(o)}
function catName(id){var l=catsGet();for(var i=0;i<l.length;i++)if(l[i][0]===id)return l[i][1];return ''}
function catCol(id){var l=catsGet();for(var i=0;i<l.length;i++)if(l[i][0]===id)return CATCOL[i%CATCOL.length];return '#ECE9F7'}
function platOf(u){var x=String(u||'').toLowerCase();
  if(/facebook\.com|fb\.watch|fb\.com|fb\.me/.test(x))return ['f','#1877F2','فيسبوك'];
  if(/instagram\.com|instagr\.am/.test(x))return ['IG','linear-gradient(45deg,#F9A03F,#E1306C,#833AB4)','إنستجرام'];
  if(/tiktok\.com/.test(x))return ['♪','#111','تيك توك'];
  if(/youtu\.be|youtube\.com/.test(x))return ['▶','#E02424','يوتيوب'];
  return ['🔗','#8A7DE0','لينك']}
function hostOf(u){var m=String(u||'').match(/^https?:\/\/(?:www\.)?([^\/?#]+)/i);return m?m[1]:''}
function urlOf(i){return i.lk||((String(i.t||'').match(/https?:\/\/\S+/)||[])[0])||''}
function svTitle(i){var u=urlOf(i),t=String(i.t||'').replace(/https?:\/\/\S+/g,'').replace(/^\s+|\s+$/g,'');return t||(platOf(u)[2]+(hostOf(u)?' · '+hostOf(u):''))}
function svRow(i){var u=urlOf(i),p=platOf(u),cn=i.cat?catName(i.cat):'';
  return '<div class="row"><button class="ck" data-fin="'+i.id+'" aria-label="خلصت"></button><span class="sic" style="background:'+p[1]+'">'+p[0]+'</span>'
   +'<div class="tx" data-edit="'+i.id+'">'+esc(svTitle(i).length>80?svTitle(i).slice(0,80)+'…':svTitle(i))+(i.n?'<span class="tg">'+esc(i.n)+'</span>':'')
   +'<button class="svtag" data-rcat="'+i.id+'" style="background:'+(cn?catCol(i.cat):'#ECE9F7')+'">'+(cn?esc(cn):'بدون تصنيف ▾')+'</button></div>'
   +(u?'<a class="link" target="_blank" href="'+esc(u)+'">افتح</a>':'')+'</div>'}
function svSave(){
  var u=String(SVU||'').replace(/^\s+|\s+$/g,''),m=u.match(/https?:\/\/\S+/);
  if(!m){toast('الصق لينك الأول (لازم يبدأ بـ http)');return}
  u=m[0];var note=String(SVN||'').replace(/^\s+|\s+$/g,'');
  var a=live();for(var k=0;k<a.length;k++){if(a[k].k==='link'&&urlOf(a[k])===u&&(a[k].cat||'')===(SVC||'')){toast('اللينك ده محفوظ قبل كده في نفس التصنيف');return}}
  var p=platOf(u);
  var it={id:nid(),t:note||(p[2]+(hostOf(u)?' · '+hostOf(u):'')),lk:u,k:'link',w:'',c:'',n:'',s:'',cat:SVC||'',done:0,del:0,pin:0,cr:Date.now(),u:0};
  SVU='';SVN='';SVF=SVC||'all';
  put(it);toast('اتحفظ ✅ '+(SVC?('في '+catName(SVC)):''))}
function svPaste(){
  try{navigator.clipboard.readText().then(function(t){SVU=t||'';render()}).catch(function(){toast('اضغط مطوّلاً في الخانة واختار لصق')})}catch(e){toast('اضغط مطوّلاً في الخانة واختار لصق')}}
function catsPanel(){
  var l=catsGet(),h='',i;
  $('pl-t').textContent='🗂️ تصنيفاتي';
  $('pl-a').textContent='سمّي التصنيفات زي ما تحب. لو مسحت تصنيف، اللينكات اللي فيه بترجع بدون تصنيف ومش بتتمسح.';
  for(i=0;i<l.length;i++)h+='<div class="svrow" style="margin:6px 0"><input id="cn-'+i+'" value="'+esc(l[i][1])+'" style="flex:1;border:2px solid #D8D2F0;border-radius:12px;padding:10px;font:inherit;font-size:16px"><button class="svpaste" data-cs="'+i+'">حفظ</button><button class="svpaste" style="background:#FADBD8" data-cd="'+i+'">🗑</button></div>';
  h+='<div class="svrow" style="margin:10px 0 4px"><input id="cn-new" placeholder="اسم تصنيف جديد" style="flex:1;border:2px solid #D8D2F0;border-radius:12px;padding:10px;font:inherit;font-size:16px"><button class="svpaste" style="background:#B7EBCF" data-cadd="1">➕ ضيف</button></div>';
  $('pl-b').innerHTML=h;
  var b=$('pl-b').querySelectorAll('[data-cs]');for(i=0;i<b.length;i++)b[i].onclick=function(){var ix=+this.getAttribute('data-cs'),v=($('cn-'+ix).value||'').replace(/^\s+|\s+$/g,'');if(!v)return;var L=catsGet().map(function(x){return x.slice()});L[ix][1]=v;catsSave(L);catsPanel();toast('اتغيّر الاسم')};
  b=$('pl-b').querySelectorAll('[data-cd]');for(i=0;i<b.length;i++)b[i].onclick=function(){var ix=+this.getAttribute('data-cd'),old=catsGet().map(function(x){return x.slice()}),L=old.map(function(x){return x.slice()});var gone=L.splice(ix,1)[0];if(SVC===gone[0])SVC='';if(SVF===gone[0])SVF='all';catsSave(L);catsPanel();toast('اتشال التصنيف "'+gone[1]+'"',function(){catsSave(old);catsPanel()})};
  b=$('pl-b').querySelectorAll('[data-cadd]');for(i=0;i<b.length;i++)b[i].onclick=function(){var v=($('cn-new').value||'').replace(/^\s+|\s+$/g,'');if(!v)return;var L=catsGet().map(function(x){return x.slice()});for(var q=0;q<L.length;q++)if(L[q][1]===v){toast('التصنيف ده موجود');return}L.push(['c'+Date.now().toString(36),v]);catsSave(L);catsPanel();toast('اتضاف ✅')};
  $('pl').style.display='flex'}
function moveCatPanel(id){
  var x=S.items[id];if(!x)return;var l=catsGet(),h='',i;
  $('pl-t').textContent='انقل اللينك لتصنيف';$('pl-a').textContent=svTitle(x);
  for(i=0;i<l.length;i++)h+='<button class="pact" style="background:'+CATCOL[i%CATCOL.length]+'" data-mv="'+l[i][0]+'">'+esc(l[i][1])+(x.cat===l[i][0]?' ✓':'')+'</button>';
  h+='<button class="pact" style="background:#ECE9F7" data-mv="">بدون تصنيف</button>';
  $('pl-b').innerHTML=h;
  var b=$('pl-b').querySelectorAll('[data-mv]');for(i=0;i<b.length;i++)b[i].onclick=function(){var y=S.items[id];if(!y)return;y.cat=this.getAttribute('data-mv');$('pl').style.display='none';put(y)};
  $('pl').style.display='flex'}
function vSaved(){
  var a=live();var L=a.filter(function(i){return i.k==='link'}),M=a.filter(function(i){return i.k==='maybe'});
  var cats=catsGet(),i,h='';
  h+='<div class="svbox"><div class="svrow"><input id="sv-u" type="url" inputmode="url" placeholder="الصق لينك فيسبوك / إنستجرام / تيك توك" value="'+esc(SVU)+'"><button class="svpaste" data-svpaste="1">📋 الصق</button></div>'
   +'<input id="sv-n" type="text" placeholder="ملاحظة (اختياري)" value="'+esc(SVN)+'">'
   +'<div class="chips" style="margin:2px 0 6px">';
  for(i=0;i<cats.length;i++)h+='<button class="chip'+(SVC===cats[i][0]?' on':'')+'" style="background:'+CATCOL[i%CATCOL.length]+'" data-svc="'+cats[i][0]+'">'+esc(cats[i][1])+'</button>';
  h+='<button class="chip" style="background:#fff;border:2px dashed #B9B3DD" data-cats="1">'+(cats.length?'⚙️ التصنيفات':'➕ ضيف تصنيف')+'</button></div>'
   +'<button class="svok" data-svsave="1">💾 احفظ'+(SVC?' في '+esc(catName(SVC)):'')+'</button></div>';
  var unc=L.filter(function(x){return !x.cat||!catName(x.cat)}).length;
  h+='<div class="chips" style="margin:2px 0 4px"><button class="chip'+(SVF==='all'?' on':'')+'" style="background:#E4E1F0" data-svf="all">الكل ('+L.length+')</button>';
  for(i=0;i<cats.length;i++){var c=L.filter(function(x){return x.cat===cats[i][0]}).length;h+='<button class="chip'+(SVF===cats[i][0]?' on':'')+'" style="background:'+CATCOL[i%CATCOL.length]+'" data-svf="'+cats[i][0]+'">'+esc(cats[i][1])+' ('+c+')</button>'}
  if(cats.length&&unc)h+='<button class="chip'+(SVF==='none'?' on':'')+'" style="background:#ECE9F7" data-svf="none">بدون تصنيف ('+unc+')</button>';
  h+='</div>';
  var V=L.filter(function(x){return SVF==='all'?true:(SVF==='none'?(!x.cat||!catName(x.cat)):x.cat===SVF)});
  if(!V.length)h+='<div class="empty" style="padding:10px">لسه مفيش لينكات هنا.</div>';
  V.forEach(function(i){h+=svRow(i)});
  h+=doneBlock(function(i){return i.k==='link'},'لينكات خلصتها');
  h+='<div class="h2">💰 ممكن أشتريه (وامتى)</div>';
  if(!M.length)h+='<div class="empty" style="padding:10px">لسه مفيش. اكتب مثلاً: ممكن اشتري سماعة بعد الشهر</div>';
  liveD().filter(function(i){return i.k==='maybe'}).forEach(function(i){h+=rowH(i)});
  h+='<button class="prim" data-export="1" style="background:#2E9C6A;margin:10px 0 8px">📊 تصدير كل بياناتي (Excel)</button><button class="prim" data-lock="1" style="background:#4B3F9E;margin:0 0 8px">🔒 قفل رايق بنمط (على الجهاز ده)</button>';
  return h;
}

/* ---------- actions ---------- */
function finish(id,quiet){var x=S.items[id];if(!x)return;var prev=JSON.stringify(x);x.done=1;x.pin=0;x.dn=Date.now();put(x);
  toast('برافو 🎉 خلصتها',function(){var p=JSON.parse(prev);p.u=Date.now();S.items[id]=p;S.pend[id]=1;persist();render();sync()})}
function pickOther(){var a=nowList();if(a.length<2)return;var cur=a[0];var o=a.slice(1)[Math.floor(Math.random()*(a.length-1))];
  a.forEach(function(i){if(i.pin){i.pin=0;i.u=Date.now();S.pend[i.id]=1}});o.pin=1;put(o)}
function snooze(id){var x=S.items[id];if(!x)return;var prev=JSON.stringify(x);x.w='tomorrow';x.pin=0;put(x);
  toast('اتأجلت لبكرة',function(){var p=JSON.parse(prev);p.u=Date.now();S.items[id]=p;S.pend[id]=1;persist();render();sync()})}
function roomPreset(){
  var steps=['لم الزبالة والأكياس الفاضية','حط الهدوم الوسخة في سلة الغسيل','رجّع الكوبايات والأطباق للمطبخ','رتّب السرير','رتّب سطح واحد بس (المكتب مثلاً)','كنس أو امسح الأرض لو فاضل وقت'];
  var t=Date.now();steps.forEach(function(s,idx){var it={id:nid(),t:s,k:'task',w:'',c:'room',n:'',s:'5 دقايق بس',done:0,del:0,pin:idx===0?1:0,cr:t+idx,u:0};S.items[it.id]=it;S.pend[it.id]=1;it.u=Date.now()+idx});
  persist();render();sync();toast('اتضافت 6 خطوات صغيرة. أول واحدة ظهرت في "دلوقتي"');
}
function openTimer(id){var x=S.items[id];if(!x)return;tmId=id;$('ttx').textContent=x.t;var left=300;
  function show(){var m=Math.floor(left/60),s=left%60;$('clock').textContent=m+':'+(s<10?'0':'')+s}
  show();$('tm').style.display='flex';clearInterval(tmr);
  tmr=setInterval(function(){left--;if(left<=0){left=0;clearInterval(tmr);$('clock').textContent='🎉';if(navigator.vibrate)navigator.vibrate([200,100,200])}else show()},1000);
  $('t-more').onclick=function(){left+=300;show();clearInterval(tmr);tmr=setInterval(function(){left--;if(left<=0){left=0;clearInterval(tmr);$('clock').textContent='🎉'}else show()},1000)};
}
function closeTimer(){clearInterval(tmr);$('tm').style.display='none'}
$('t-x').onclick=closeTimer;$('t-ok').onclick=function(){closeTimer();finish(tmId)};

/* ---------- editor ---------- */
var E={};
function chipsH(arr,cur,key,withNone,noneLbl){var h='';
  if(withNone)h+='<button class="chip'+(!cur?' on':'')+'" style="background:#E4E1F0" data-v="">'+noneLbl+'</button>';
  arr.forEach(function(a){var lbl=a.length>3?a[1]+' '+a[2]:a[1];var col=a.length>3?a[3]:a[2]||'#E4E1F0';h+='<button class="chip'+(cur===a[0]?' on':'')+'" style="background:'+col+'" data-v="'+a[0]+'">'+lbl+'</button>'});
  return h}
function drawEd(){
  $('e-w').innerHTML=chipsH(WHEN,wMap(E.w||''),'w',true,'مش محدد');$('e-c').innerHTML=chipsH(CTX,E.c,'c',true,'مفيش');$('e-k').innerHTML=chipsH(KIND,E.k,'k',false);
  [['e-w','w'],['e-c','c'],['e-k','k']].forEach(function(p){var bs=$(p[0]).querySelectorAll('button');for(var i=0;i<bs.length;i++)bs[i].onclick=function(){E[p[1]]=this.getAttribute('data-v');drawEd()}});
}
function openEd(id){var x=S.items[id];if(!x)return;editId=id;E={w:x.w||'',c:x.c||'',k:x.k||'task'};
  $('e-t').value=x.t;$('e-s').value=x.s||'';$('e-n').value=x.n||'';drawEd();$('ed').style.display='flex'}
function closeEd(){$('ed').style.display='none';editId=null}
$('e-x').onclick=closeEd;$('wk-x').onclick=wkClose;$('hq-x').onclick=nClose;cmWire();$('hq-ok').onclick=nSave;$('hq-del').onclick=nDel;$('pq-x').onclick=closePq;$('wh-x').onclick=whClose;$('pq-ok').onclick=plSaveEd;$('pq-del').onclick=plDel;
$('e-ok').onclick=function(){var x=S.items[editId];if(!x)return;x.t=$('e-t').value||x.t;x.s=$('e-s').value;x.n=$('e-n').value;x.w=E.w;x.c=E.c;x.k=E.k;put(x);closeEd()};
$('e-fin').onclick=function(){var id=editId;closeEd();finish(id)};
$('e-del').onclick=function(){var id=editId,x=S.items[id];closeEd();if(!x)return;var prev=JSON.stringify(x);x.del=1;put(x);
  toast('اتمسحت',function(){var p=JSON.parse(prev);p.u=Date.now();S.items[id]=p;S.pend[id]=1;persist();render();sync()})};

/* ---------- متابعة يومية ---------- */
var TK='brain.track.v1',T={},Tpend={},tsyncBusy=false,TFAIL=false;
var ARD='٠١٢٣٤٥٦٧٨٩';
function ar(n){return String(n).replace(/[0-9]/g,function(d){return ARD[+d]})}
function dayKey(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
var VD=0;
function vday(){var d=new Date();d.setDate(d.getDate()-VD);return d}
function vkey(){var d=vday();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function tid(f){return vkey()+'|'+f}
function tget(f){var r=T[tid(f)];return r?(Number(r.v)||0):0}
function tpersist(){try{localStorage.setItem(TK,JSON.stringify({l:T,p:Tpend}))}catch(e){}}
function tloadLS(){try{var j=JSON.parse(localStorage.getItem(TK)||'null');if(j&&j.l){T=j.l;Tpend=j.p||{}}}catch(e){}}
function tset(f,v){var id=tid(f),o=T[id]||{id:id};o.v=v;o.u=Date.now();T[id]=o;Tpend[id]=1;tpersist();render();tsync()}
function tmerge(list){for(var i=0;i<list.length;i++){var r=list[i];if(!r||!r.id)continue;var l=T[r.id];if(!l||(r.u>l.u&&!Tpend[r.id]))T[r.id]=r}tpersist();try{cfgApply()}catch(e){}}
function tsync(){
  if(!hasGS()||tsyncBusy)return;
  var ids=Object.keys(Tpend);if(!ids.length)return;
  tsyncBusy=true;
  var ops=ids.map(function(id){return JSON.stringify(T[id])});var sent={};ids.forEach(function(id){sent[id]=T[id].u});
  google.script.run.withSuccessHandler(function(res){
    tsyncBusy=false;
    if(res&&res.ok){TFAIL=false;
      ids.forEach(function(id){if(T[id]&&T[id].u===sent[id])delete Tpend[id]});
      tmerge(res.logs||[]);tpersist();render();
      if(Object.keys(Tpend).length)tsync();
    }
  }).withFailureHandler(function(){tsyncBusy=false;TFAIL=true;try{render()}catch(e){}}).saveTrack(ops);
}
var HAD={
 baq:'«لا تجعلوا بيوتكم مقابر، إن الشيطان ينفر من البيت الذي تُقرأ فيه سورة البقرة» — صحيح مسلم ٧٨٠',
 ist:'«والله إني لأستغفر الله وأتوب إليه في اليوم أكثر من سبعين مرة» — صحيح البخاري ٦٣٠٧',
 sal:'«من صلّى عليّ واحدةً صلّى الله عليه عشرًا» — صحيح مسلم ٤٠٨',
 tah:'«من قال: لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير، في يوم مئة مرة، كانت له عدل عشر رقاب، وكُتبت له مئة حسنة، ومُحيت عنه مئة سيئة، وكانت له حرزًا من الشيطان يومه ذلك حتى يمسي» — صحيح البخاري ٣٢٩٣',
 gym:'«المؤمن القوي خير وأحب إلى الله من المؤمن الضعيف، وفي كلٍّ خير» — صحيح مسلم ٢٦٦٤',
 ger:'«من سلك طريقًا يلتمس فيه علمًا سهّل الله له به طريقًا إلى الجنة» — صحيح مسلم ٢٦٩٩',
 qaf:'«كان النبي ﷺ يقرأ في الفجر بـ ﴿ق والقرآن المجيد﴾» — صحيح مسلم ٤٥٨',
 pr:'«سُئل النبي ﷺ: أيّ العمل أحبّ إلى الله؟ قال: الصلاة على وقتها» — صحيح البخاري ٥٢٧',
 raw:'«من صلّى اثنتي عشرة ركعة في يوم وليلة بُني له بهن بيت في الجنة» — صحيح مسلم ٧٢٨',
 qiy:'«أفضل الصلاة بعد الفريضة صلاة الليل» — صحيح مسلم ١١٦٣',
 ver:'«اقرءوا القرآن فإنه يأتي يوم القيامة شفيعًا لأصحابه» — صحيح مسلم ٨٠٤',
 wit:'«اجعلوا آخر صلاتكم بالليل وترًا» — صحيح البخاري ٩٩٨'
};
var PRAY=[['fajr','الفجر'],['dhuhr','الظهر'],['asr','العصر'],['maghrib','المغرب'],['isha','العشاء']];
var RAW=[['raw_fajr2','الفجر · ركعتين قبل'],['raw_dhuhr4','الظهر · ٤ قبل'],['raw_dhuhr2','الظهر · ركعتين بعد'],['raw_maghrib2','المغرب · ركعتين بعد'],['raw_isha2','العشاء · ركعتين بعد'],['shaf','الشفع'],['witr','الوتر']];
var GER=[[10,'١٠ دقايق'],[20,'٢٠ دقيقة'],[30,'نص ساعة'],[45,'٤٥ دقيقة'],[60,'ساعة'],[120,'ساعتين']];
var VER=[[10,'١٠ آيات'],[100,'١٠٠ آية'],[1000,'١٠٠٠ آية']];
var QIY=[[2,'ركعتين'],[4,'٤'],[6,'٦'],[8,'٨']];
var CNT=[['istighfar','استغفار','🌿'],['tahlil','تاج الذكر','📿'],['salawat','الصلاة على النبي والصيغة الإبراهيمية','🤍']];
function tline(d,t){
  if(d===0)return 'يلا نبدأ بحاجة واحدة بس، أي حاجة';
  if(d>=t)return 'خلصت النهاردة كله. ارتاح وانت مرتاح البال 🌿';
  if(d*2>=t)return 'قربت تخلص النهاردة، كام حاجة كمان';
  return 'ماشي كويس، خطوة كمان';
}
function coreDone(){
  var d=0,i;
  if(tget('baqarah'))d++;
  for(i=0;i<CNT.length;i++)if(tget(CNT[i][0])>=ctgt(CNT[i][0]))d++;
  if(tget('gym'))d++;if(tget('german'))d++;if(tget('qaf'))d++;if(tget('verses'))d++;
  for(i=0;i<PRAY.length;i++)if(tget('p_'+PRAY[i][0]))d++;
  return d;
}
function yesCard(id,ic,name,fadl,note,miss,det){
  var v=tget(id),on=v===1?1:0;
  return '<div class="tcard'+(on?' on':'')+'"><button class="tbig" data-yes="'+id+'"><span class="tic">'+ic+'</span><span class="tnm">'+name+'</span><span class="tck">'+(on?'✓':'')+'</span></button>'
    +(miss?'<button class="tmiss'+(v===-1?' on':'')+'" data-miss="'+id+'">'+(v===-1?'مش النهاردة ✓':'مش النهاردة')+'</button>':'')
    +(note?'<div class="tnote">'+note+'</div>':'')+'<div class="tfadl">'+fadl+'</div>'+(det?'<button class="hinfo" data-hab="'+det+'">تفاصيل ›</button>':'')+'</div>';
}

var cntTm=null;
function cntBump(id,d){
  var st=USTEP[id]||1,v=Math.max(0,tget(id)),tg=ctgt(id),cap=UMAX[id]||9999,nv=Math.max(0,Math.min(cap,v+d*st));
  if(st>1)nv=Math.round(nv/st)*st;
  var k=tid(id),o=T[k]||{id:k};o.v=nv;o.u=Date.now();T[k]=o;Tpend[k]=1;tpersist();
  if(cntTm)clearTimeout(cntTm);cntTm=setTimeout(function(){cntTm=null;tsync()},1200);
  var cvs=document.querySelectorAll('[data-cv="'+id+'"]');for(var ci=0;ci<cvs.length;ci++)cvs[ci].textContent=ar(nv);
  var cb=document.getElementById('cb-'+id);if(cb)cb.style.width=Math.min(100,Math.round(nv*100/tg))+'%';
  var big=document.getElementById('cnt-big');if(big)big.textContent=ar(nv);
  var cp=document.getElementById('cnt-p');if(cp)cp.textContent=ar(nv)+' / '+ar(tg)+(UMAX[id]?' ركعة':'');
  var card=document.getElementById('cntcard-'+id);if(card)card.className='tcard'+(nv>=tg?' on':'');
  try{if(navigator.vibrate)navigator.vibrate(12)}catch(e){}
  if((v<tg&&nv>=tg)||(v>=tg&&nv<tg)){try{render()}catch(e){}if(nv>=tg)try{toast('خلصت ✓ '+ar(nv)+' من '+ar(tg))}catch(e){}}
  return nv;
}
function cntOpen(id){
  var L2=(typeof LAB!=='undefined'&&LAB[id])?LAB[id]:['📿',id],ic=L2[0],nm=L2[1],v=Math.max(0,tget(id)),tg=ctgt(id);
  var o=document.getElementById('cntov');
  if(!o){o=document.createElement('div');o.id='cntov';document.body.appendChild(o)}
  o.style.cssText='position:fixed;inset:0;background:#F3F0FA;z-index:9999;display:flex;flex-direction:column;padding:14px;box-sizing:border-box';
  o.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;gap:10px"><div style="font-size:19px;font-weight:700">'+ic+' '+nm+'</div><button id="cnt-x" style="border:0;background:#E4DFF3;border-radius:14px;padding:10px 16px;font:inherit;font-weight:700">إغلاق</button></div>'
   +'<button id="cnt-tap" style="flex:1;margin:12px 0;border:0;border-radius:28px;background:#E8F2FF;display:flex;flex-direction:column;align-items:center;justify-content:center;font:inherit;cursor:pointer">'
   +'<div id="cnt-big" style="font-size:88px;font-weight:800;line-height:1;color:#1F1B33">'+ar(v)+'</div>'
   +'<div id="cnt-p" style="font-size:22px;color:#5E5A78;margin-top:10px">'+ar(v)+' / '+ar(tg)+(UMAX[id]?' ركعة':'')+'</div>'
   +'<div style="font-size:16px;color:#8A86A0;margin-top:16px">دوس في أي حتة هنا وهيزيد واحد</div></button>'
   +'<button id="cnt-m" style="border:0;border-radius:18px;padding:16px;font:inherit;font-size:18px;font-weight:700;background:#FFF1BF;color:#7C4A03">'+(USTEP[id]?"−"+ar(USTEP[id]):"−١")+' تراجع</button>';
  document.getElementById('cnt-x').onclick=function(){o.style.display='none';try{render()}catch(e){}};
  document.getElementById('cnt-m').onclick=function(){cntBump(id,-1)};
  document.getElementById('cnt-tap').onclick=function(){cntBump(id,1)};
}
function cntCard(id,ic,name,fadl,det){
  var v=Math.max(0,tget(id)),tg=ctgt(id),pct=Math.min(100,Math.round(v*100/tg));
  var tiers=[100,300,500,1000].map(function(t){return '<span class="ttier'+(v>=t?' hit':'')+'">'+ar(t)+'</span>'}).join('');
  return '<div class="tcard'+(v>=tg?' on':'')+'" id="cntcard-'+id+'"><div class="trow"><span class="tic">'+ic+'</span><div class="tnm">'+name+'</div><button class="tval" style="border:0;background:none;font:inherit;color:inherit;padding:0" data-cntedit="'+id+'"><span data-cv="'+id+'">'+ar(v)+'</span> / '+ar(tg)+'</button></div>'
   +'<div class="tbar"><i id="cb-'+id+'" style="width:'+pct+'%"></i></div><div class="ttiers">'+tiers+'</div>'
   +'<div style="display:flex;gap:8px;margin:10px 0 2px"><button data-cntbig="'+id+'" style="flex:2;border:0;border-radius:18px;padding:16px;font:inherit;font-size:20px;font-weight:800;background:#DDF0D2;color:#1B6B3A">➕ عدّ</button><button data-cntopen="'+id+'" style="flex:1;border:0;border-radius:18px;padding:16px;font:inherit;font-size:15px;font-weight:700;background:#E8F2FF;color:#134A7C">عداد كبير</button></div>'+'<div class="tbtns"><button class="tb" data-cnt="'+id+'" data-d="10">+١٠</button><button class="tb" data-cnt="'+id+'" data-d="100">+١٠٠</button><button class="tb sm" data-cnt="'+id+'" data-d="-10">−١٠</button><button class="tb sm" data-cntedit="'+id+'">✏️</button></div>'
   +'<div class="tfadl">'+fadl+'</div>'+(det?'<button class="hinfo" data-hab="'+det+'">تفاصيل ›</button>':'')+'</div>';
}
function tierCard(id,ic,name,opts,fadl,note,miss,det){
  var v=tget(id),lab='';
  for(var i=0;i<opts.length;i++)if(opts[i][0]===v)lab=opts[i][1];
  if(v===-1)lab='مش النهاردة';
  var chips=opts.map(function(o){return '<button class="chip'+(v===o[0]?' on':'')+'" style="background:#EAF2FF" data-tier="'+id+'" data-v="'+o[0]+'">'+o[1]+'</button>'}).join('');
  if(miss)chips+='<button class="chip miss'+(v===-1?' on':'')+'" style="background:#F1EFF8" data-tier="'+id+'" data-v="-1">مش النهاردة</button>';
  return '<div class="tcard'+(v?' on':'')+'"><div class="trow"><span class="tic">'+ic+'</span><div class="tnm">'+name+'</div><div class="tval">'+lab+'</div></div>'
   +'<div class="chips" style="margin:8px 0 2px">'+chips+'</div>'+(note?'<div class="tnote">'+note+'</div>':'')+'<div class="tfadl">'+fadl+'</div>'+(det?'<button class="hinfo" data-hab="'+det+'">تفاصيل ›</button>':'')+'</div>';
}
function prayCard(det){
  var h='<div class="tcard"><div class="trow"><span class="tic">🕌</span><div class="tnm">الصلوات الخمس</div></div>';
  for(var i=0;i<PRAY.length;i++){
    var p=PRAY[i],v=tget('p_'+p[0]);
    h+='<div class="prow"><div class="pnm">'+p[1]+'</div><button class="pbtn'+(v===1?' on':'')+'" data-p="'+p[0]+'" data-v="1">في وقتها</button><button class="pbtn late'+(v===2?' on':'')+'" data-p="'+p[0]+'" data-v="2">متأخرة</button></div>';
  }
  return h+'<div class="tfadl">'+HAD.pr+'</div>'+(det?'<button class="hinfo" data-hab="'+det+'">تفاصيل ›</button>':'')+'</div>';
}
function rawCard(det){
  var h='<div class="tcard"><div class="trow"><span class="tic">🌙</span><div class="tnm">السنن الرواتب والوتر</div></div>';
  for(var i=0;i<RAW.length;i++){var on=tget(RAW[i][0])===1;h+='<button class="rrow'+(on?' on':'')+'" data-yes="'+RAW[i][0]+'"><span class="rck">'+(on?'✓':'')+'</span><span>'+RAW[i][1]+'</span></button>'}
  h+='<div class="tnote">مفيش سنة رواتب مؤكدة للعصر، فمش محسوبة هنا.</div>';
  h+='<div class="tnm" style="margin:10px 0 2px;font-size:15px">قيام الليل — كام ركعة؟</div><div class="chips">';
  var q=tget('qiyam');
  for(var j=0;j<QIY.length;j++)h+='<button class="chip'+(q===QIY[j][0]?' on':'')+'" style="background:#EDEAFB" data-tier="qiyam" data-v="'+QIY[j][0]+'">'+QIY[j][1]+'</button>';
  h+='</div><div class="tfadl">'+HAD.raw+'<br>'+HAD.qiy+'<br>'+HAD.wit+'</div>'+(det?'<button class="hinfo" data-hab="'+det+'">تفاصيل ›</button>':'')+'</div>';
  return h;
}

/* ---------- habits editor (config stored as a tracker record 'cfg|habits') ---------- */
var CFG={a:[],h:[],r:{},m:{},o:{},n:[]};
function cfgGet(){var r=T['cfg|habits'],c={a:[],h:[],r:{},m:{},o:{},n:[]};if(r&&r.x){try{var j=JSON.parse(r.x);for(var k in c)if(j&&j[k])c[k]=j[k]}catch(e){}}return c}
function cfgSave(){var id='cfg|habits',o=T[id]||{id:id};o.v=1;o.x=JSON.stringify(CFG);o.u=Date.now();T[id]=o;Tpend[id]=1;tpersist();cfgApply();render();tsync()}
function cfgApply(){
  if(typeof ITEMS0==='undefined'||typeof LAB0==='undefined')return;
  var C=cfgGet(),k,dt,s,i,X={};CFG=C;
  if(typeof NEG0!=='undefined'){NEG.length=0;NEG0.forEach(function(x){NEG.push(x)});NSEC.length=0;NSEC0.forEach(function(x){NSEC.push(x)});
    if(C.n&&C.n.length){NSEC.push(['mine','عاداتي']);C.n.forEach(function(x){NEG.push([x[0],x[1],'mine',1])})}}
  var nl={};for(k in LAB0)nl[k]=LAB0[k].slice();
  for(i=0;i<C.a.length;i++)nl[C.a[i]]=['🌿',C.r[C.a[i]]||'عادة'];
  for(k in C.r)if(nl[k])nl[k]=[nl[k][0],C.r[k]];
  LAB=nl;
  var okS={};for(i=0;i<SLOTS.length;i++)okS[SLOTS[i][0]]=1;
  for(dt in ITEMS0){X[dt]={};for(i=0;i<SLOTS.length;i++)X[dt][SLOTS[i][0]]=[];
    for(s in ITEMS0[dt])for(i=0;i<ITEMS0[dt][s].length;i++){var id=ITEMS0[dt][s][i];if(C.h.indexOf(id)>=0)continue;var t=(C.m[id]&&okS[C.m[id]])?C.m[id]:s;if(!X[dt][t])X[dt][t]=[];X[dt][t].push(id)}
    for(i=0;i<C.a.length;i++){var ad=C.a[i];if(C.h.indexOf(ad)>=0)continue;var ts=(C.m[ad]&&okS[C.m[ad]])?C.m[ad]:'duha';X[dt][ts].push(ad)}
  }
  ITEMS=X;
}
function hopts(id){var o=CFG.o&&CFG.o[id];return(o&&o.length&&!isTier(id)&&!isCounter(id)&&id.indexOf('p_')!==0)?o:null}
function hBaseSlot(id){var dt,s;for(dt in ITEMS0)for(s in ITEMS0[dt])if(ITEMS0[dt][s].indexOf(id)>=0)return s;return null}
function hAllIds(hidden){var out=[],seen={},dt,s,i,src=hidden?ITEMS0:ITEMS;
  for(dt in src)for(s in src[dt])for(i=0;i<src[dt][s].length;i++){var id=src[dt][s][i];if(!seen[id]){seen[id]=1;out.push([id,s])}}
  if(hidden){for(i=0;i<CFG.a.length;i++)if(!seen[CFG.a[i]]){seen[CFG.a[i]]=1;out.push([CFG.a[i],'duha'])}return out.filter(function(x){return CFG.h.indexOf(x[0])>=0})}
  return out}
function hOpen(){
  $('pl-t').textContent='✏️ عاداتي';$('pl-a').textContent='دوس على العادة عشان تغيّر اسمها أو وقتها أو تضيف خيارات أو تخفيها. مفيش حاجة بتتمسح، واللي بتخفيه بيرجع بدوسة.';
  var h='<button class="pact" style="background:#DDF0D2" data-he="new">➕ عادة جديدة</button>',all=hAllIds(false),i,j;
  for(i=0;i<SLOTS.length;i++){var ids=all.filter(function(x){return x[1]===SLOTS[i][0]});if(!ids.length)continue;
    h+='<div class="gslot" style="margin:8px 0 2px">'+SLOTS[i][2]+' '+SLOTS[i][1]+'</div>';
    for(j=0;j<ids.length;j++){var id=ids[j][0],l=LAB[id]||['•',id];h+='<button class="pact" style="background:#F4F2FB;padding:11px;font-size:16px;margin:4px 0" data-he="'+id+'">'+l[0]+' '+esc(l[1])+(hopts(id)?' <small style="display:inline">· فيها خيارات</small>':'')+'</button>'}}
  var hid=hAllIds(true);
  if(hid.length){h+='<div class="gslot" style="margin:10px 0 2px">🙈 المخفية</div>';
    for(j=0;j<hid.length;j++){var l2=LAB[hid[j][0]]||['•',hid[j][0]];h+='<button class="pact" style="background:#ECECEC;padding:11px;font-size:16px;margin:4px 0" data-hu="'+hid[j][0]+'">↩️ رجّع: '+esc(l2[1])+'</button>'}}
  $('pl-b').innerHTML=h;
  var a=$('pl-b').querySelectorAll('[data-he]');for(i=0;i<a.length;i++)a[i].onclick=function(){hForm(this.getAttribute('data-he'))};
  a=$('pl-b').querySelectorAll('[data-hu]');for(i=0;i<a.length;i++)a[i].onclick=function(){var id=this.getAttribute('data-hu'),C=cfgGet();C.h=C.h.filter(function(x){return x!==id});CFG=C;cfgSave();hOpen();toast('رجعت العادة')};
  $('pl').style.display='flex';
}
function hParse(t){var a=String(t||'').split(/[,،\n]/),o=[],i;for(i=0;i<a.length;i++){var x=a[i].trim();if(x&&x.length<=24&&o.length<8)o.push(x)}return o}
function hForm(id){
  var isNew=id==='new',l=isNew?['🌿','']:(LAB[id]||['•',id]),slot=isNew?'duha':((CFG.m[id]&&CFG.m[id])||hBaseSlot(id)||(function(){for(var dt in ITEMS)for(var s in ITEMS[dt])if(ITEMS[dt][s].indexOf(id)>=0)return s;return 'duha'})());
  var canOpt=isNew||(!isTier(id)&&!isCounter(id)&&id.indexOf('p_')!==0);
  $('pl-t').textContent=isNew?'➕ عادة جديدة':'✏️ '+l[1];$('pl-a').textContent=isNew?'اكتب الاسم واختار وقتها. هتظهر كل يوم، وافتراضيها ⏳ بعدين.':'غيّر اللي تحبه واضغط حفظ.';
  var h='<div class="cl" style="font-size:14px;color:#5E5A78;font-weight:700">الاسم</div><input id="he-n" maxlength="40" value="'+esc(isNew?'':l[1])+'" placeholder="مثلًا: قراءة ١٠ دقايق">'
   +'<div class="cl" style="font-size:14px;color:#5E5A78;font-weight:700;margin-top:6px">الوقت</div><select id="he-s" style="width:100%;font:inherit;font-size:17px;padding:11px;border-radius:12px;border:2px solid #D8D2F0;background:#fff">';
  for(var i=0;i<SLOTS.length;i++)h+='<option value="'+SLOTS[i][0]+'"'+(SLOTS[i][0]===slot?' selected':'')+'>'+SLOTS[i][2]+' '+SLOTS[i][1]+'</option>';
  h+='</select>';
  if(canOpt)h+='<div class="cl" style="font-size:14px;color:#5E5A78;font-weight:700;margin-top:6px">خيارات (اختياري)</div><input id="he-o" value="'+esc(((CFG.o&&CFG.o[id])||[]).join('، '))+'" placeholder="مثلًا: ٢، ٤، ٦ (افصل بفاصلة)"><div class="pnote" style="margin:0 0 4px">لو كتبت خيارات، لما تدوس ✓ هتختار منها.</div>';
  else h+='<div class="pnote">العادة دي ليها خيارات جاهزة في تفاصيلها.</div>';
  h+='<button class="pact" id="he-ok" style="background:#DDF0D2">💾 حفظ</button>';
  if(!isNew)h+='<button class="pact" id="he-hide" style="background:#FDE6D6">🙈 إخفاء العادة (تقدر ترجّعها)</button>';
  h+='<button class="pact" id="he-bk" style="background:#EFEFEF">‹ رجوع</button>';
  $('pl-b').innerHTML=h;
  $('he-bk').onclick=hOpen;
  $('he-ok').onclick=function(){
    var nm=$('he-n').value.trim();if(!nm){toast('اكتب اسم العادة الأول');return}
    var C=cfgGet(),sl=$('he-s').value,op=$('he-o')?hParse($('he-o').value):null,hid=id;
    if(isNew){hid='c_'+Date.now().toString(36);C.a.push(hid)}
    C.r[hid]=nm;
    var bs=isNew?null:hBaseSlot(hid);if(isNew||sl!==bs)C.m[hid]=sl;else delete C.m[hid];
    if(op!==null){if(op.length)C.o[hid]=op;else delete C.o[hid]}
    CFG=C;cfgSave();hOpen();toast(isNew?'اتضافت العادة':'اتحفظت')};
  if($('he-hide'))$('he-hide').onclick=function(){var C=cfgGet(),nm=(LAB[id]||['',id])[1];if(C.h.indexOf(id)<0)C.h.push(id);CFG=C;cfgSave();hOpen();
    toast('اتخفت: '+nm,function(){var C2=cfgGet();C2.h=C2.h.filter(function(x){return x!==id});CFG=C2;cfgSave();hOpen()})};
  $('pl').style.display='flex';
}
function hPick(id){
  var o=hopts(id),l=LAB[id]||['•',id],h='',i;
  $('pl-t').textContent=l[0]+' '+l[1];$('pl-a').textContent='اختار اللي عملته:';
  for(i=0;i<o.length;i++)h+='<button class="pact" style="background:#E6E1F7" data-hp="'+i+'">'+esc(o[i])+'</button>';
  h+='<button class="pact" style="background:#DDF0D2" data-hp="-1">✓ خلصتها (من غير تحديد)</button>';
  $('pl-b').innerHTML=h;
  var a=$('pl-b').querySelectorAll('[data-hp]');for(i=0;i<a.length;i++)a[i].onclick=function(){var k=parseInt(this.getAttribute('data-hp'),10);$('pl').style.display='none';
    if(k<0){tset(id,1);var r=T[tid(id)];if(r){delete r.x;Tpend[tid(id)]=1;tpersist()}}else{tsetx(id,1,o[k]);render()}};
  $('pl').style.display='flex';
}

/* ---------- pattern lock (opt-in per device, casual lock) ---------- */
var LK=null,lkFails=0,lkUntil=0,lkHiddenAt=0;
function lkLoad(){try{LK=JSON.parse(localStorage.getItem('brain.lock')||'null')}catch(e){LK=null}}
function lkSaveObj(o){LK=o;try{if(o)localStorage.setItem('brain.lock',JSON.stringify(o));else localStorage.removeItem('brain.lock')}catch(e){}}
function lkHash(str){
  var salt=(LK&&LK.s)||'';
  if(window.crypto&&crypto.subtle&&window.TextEncoder){return crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+'|'+str)).then(function(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return('0'+x.toString(16)).slice(-2)}).join('')})}
  var h=5381,t=salt+'|'+str,i;for(i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))|0;return Promise.resolve('f'+h)
}
function lkPad(box,onDone,note){
  var NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg'),pts=[],seq=[],down=false,i,line,dots=[];
  svg.setAttribute('viewBox','0 0 300 300');svg.setAttribute('class','patp');
  line=document.createElementNS(NS,'polyline');svg.appendChild(line);
  for(i=0;i<9;i++){var cx=50+(i%3)*100,cy=50+Math.floor(i/3)*100;pts.push([cx,cy]);
    var c=document.createElementNS(NS,'circle');c.setAttribute('cx',cx);c.setAttribute('cy',cy);c.setAttribute('r',13);c.setAttribute('class','d');svg.appendChild(c);dots.push(c)}
  box.innerHTML='';box.appendChild(svg);
  function xy(e){var r=svg.getBoundingClientRect();return[(e.clientX-r.left)*300/r.width,(e.clientY-r.top)*300/r.height]}
  function draw(cur){var a=seq.map(function(k){return pts[k].join(',')});if(cur)a.push(cur.join(','));line.setAttribute('points',a.join(' '))}
  function hit(p){for(var k=0;k<9;k++){var dx=p[0]-pts[k][0],dy=p[1]-pts[k][1];if(dx*dx+dy*dy<1600&&seq.indexOf(k)<0){seq.push(k);dots[k].setAttribute('class','d on');dots[k].setAttribute('r',17);return}}}
  svg.addEventListener('pointerdown',function(e){e.preventDefault();if(svg.setPointerCapture)try{svg.setPointerCapture(e.pointerId)}catch(x){}down=true;seq=[];reset(true);hit(xy(e));draw(xy(e))});
  svg.addEventListener('pointermove',function(e){if(!down)return;e.preventDefault();var p=xy(e);hit(p);draw(p)});
  function end(e){if(!down)return;down=false;draw(null);var q=seq.slice();if(q.length)onDone(q.join('-'),q.length,function(){svg.setAttribute('class','patp bad');setTimeout(function(){reset();seq=[];draw(null)},600)},function(){reset();seq=[];draw(null)})}
  function reset(keep){svg.setAttribute('class','patp');for(var k=0;k<9;k++){dots[k].setAttribute('class','d');dots[k].setAttribute('r',13)}if(!keep)draw(null)}
  svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);
  return svg;
}
function lkShow(){lkLoad();if(!LK||!LK.on)return;document.documentElement.classList.add('lk');$('lk-s').textContent='ارسم النمط';$('lk-rec').style.display='none';$('lk-fg').style.display='';
  lkPad($('lk-pad'),function(seq,n,bad,ok){
    var now=Date.now();if(now<lkUntil){$('lk-s').textContent='استنى '+Math.ceil((lkUntil-now)/1000)+' ثانية';bad();return}
    lkHash(seq).then(function(h){if(h===LK.h){lkFails=0;document.documentElement.classList.remove('lk');$('lk-pad').innerHTML=''}
      else{lkFails++;bad();if(lkFails>=5){lkUntil=Date.now()+30000*Math.min(lkFails-4,6);$('lk-s').textContent='غلط كتير. استنى شوية وجرب تاني'}else $('lk-s').textContent='النمط غلط، جرب تاني'}})});
}
function lkWaitUI(){lkLoad();var d=LK&&LK.fa?Date.now()-LK.fa:-1,el=$('lk-wt');
  if(d<0){el.innerHTML='<button class="lf" id="lk-w1">مفيش كود؟ ابدأ استنى ساعة وبعدها تشيل القفل</button>';$('lk-w1').onclick=function(){LK.fa=Date.now();lkSaveObj(LK);lkWaitUI()}}
  else if(d>=3600000){el.innerHTML='<button class="lf" id="lk-w2" style="font-weight:700;color:#fff">✅ عدّت ساعة. شيل القفل من الجهاز ده</button>';$('lk-w2').onclick=function(){lkSaveObj(null);document.documentElement.classList.remove('lk');$('lk-pad').innerHTML='';toast('اتشال القفل. تقدر تفعّله تاني من محفوظات')}}
  else{el.textContent='فاضل حوالي '+Math.ceil((3600000-d)/60000)+' دقيقة. ارجع بعدها وهتلاقي زرار شيل القفل.'}}
$('lk-fg').onclick=function(){$('lk-rec').style.display='block';$('lk-fg').style.display='none';$('lk-s').textContent='اكتب كود الاسترجاع (٦ أرقام) اللي اتكتبلك وقت ما فعّلت القفل';lkWaitUI()};
$('lk-rok').onclick=function(){var v=$('lk-ri').value.replace(/\D/g,'');lkHash('rc:'+v).then(function(h){if(LK&&h===LK.r){lkSaveObj(null);document.documentElement.classList.remove('lk');$('lk-pad').innerHTML='';toast('اتشال القفل من الجهاز ده. تقدر تفعّله تاني من محفوظات')}else{$('lk-s').textContent='الكود غلط'}})};
document.addEventListener('visibilitychange',function(){if(document.hidden)lkHiddenAt=Date.now();else{lkLoad();if(LK&&LK.on&&lkHiddenAt&&Date.now()-lkHiddenAt>30000)lkShow()}});
function lkRand(n){var a=new Uint8Array(n),i,o='';if(window.crypto&&crypto.getRandomValues)crypto.getRandomValues(a);else for(i=0;i<n;i++)a[i]=Math.floor(Math.random()*256);for(i=0;i<n;i++)o+=('0'+a[i].toString(16)).slice(-2);return o}
function lkSettings(){
  lkLoad();var on=!!(LK&&LK.on);
  $('pl-t').textContent='🔒 قفل رايق بنمط';
  $('pl-a').textContent='ده قفل بسيط للجهاز ده بس. بيمنع اللي بيفتح الموبايل مفتوح من غير ما يشوف، لكنه مش حماية قوية. بياناتك محمية أصلًا بحساب جوجل بتاعك.';
  var h=on?'<div class="pnote" style="font-size:16px">✅ القفل شغال على الجهاز ده.</div><button class="pact" style="background:#E6E1F7" id="lk-chg">🔁 غيّر النمط</button><button class="pact" style="background:#FDE6D6" id="lk-off">⛔ وقّف القفل</button><button class="pact" style="background:#DDF0D2" id="lk-now">🔒 اقفل دلوقتي</button>'
    :'<button class="pact" style="background:#DDF0D2" id="lk-on">🔒 فعّل القفل على الجهاز ده</button><div class="pnote">هترسم نمط (٤ نقط على الأقل) وتتأكد منه، وهتاخد كود استرجاع من ٦ أرقام تكتبه في مكان تاني.</div>';
  $('pl-b').innerHTML=h;$('pl').style.display='flex';
  if($('lk-on'))$('lk-on').onclick=function(){lkSetup(false)};
  if($('lk-chg'))$('lk-chg').onclick=function(){lkVerify(function(){lkSetup(true)})};
  if($('lk-off'))$('lk-off').onclick=function(){lkVerify(function(){lkSaveObj(null);$('pl').style.display='none';toast('اتوقف القفل على الجهاز ده')})};
  if($('lk-now'))$('lk-now').onclick=function(){$('pl').style.display='none';lkShow()};
}
function lkVerify(cb){
  $('pl-t').textContent='🔒 ارسم النمط الحالي';$('pl-a').textContent='';$('pl-b').innerHTML='<div class="dlg" id="lk-vp"></div>';
  lkPad($('lk-vp'),function(seq,n,bad,ok){lkHash(seq).then(function(h){if(h===LK.h)cb();else{bad();$('pl-a').textContent='النمط غلط'}})});
}
function lkSetup(keepRec){
  var first=null;
  $('pl-t').textContent='🔒 ارسم نمط جديد';$('pl-a').textContent='ارسم ٤ نقط على الأقل';$('pl-b').innerHTML='<div class="dlg" id="lk-sp"></div>';
  lkPad($('lk-sp'),function(seq,n,bad,ok){
    if(!first){if(n<4){bad();$('pl-a').textContent='لازم ٤ نقط على الأقل، جرب تاني';return}first=seq;$('pl-a').textContent='ارسمه تاني للتأكيد';ok();return}
    if(seq!==first){bad();first=null;$('pl-a').textContent='مش زي الأول. ابدأ من الأول: ارسم النمط';return}
    var salt=lkRand(8),rc=String(Math.floor(100000+Math.random()*900000)),old=LK;
    LK={s:salt};
    lkHash(seq).then(function(h){return lkHash('rc:'+rc).then(function(r){return[h,r]})}).then(function(hr){
      lkSaveObj({on:1,s:salt,h:hr[0],r:hr[1]});
      $('pl-t').textContent='✅ القفل اشتغل';$('pl-a').textContent='';
      $('pl-b').innerHTML='<div class="pnote" style="font-size:16px">كود الاسترجاع بتاعك (لو نسيت النمط):</div><div style="font-size:34px;font-weight:800;letter-spacing:6px;text-align:center;direction:ltr;margin:6px 0">'+rc+'</div><div class="pnote">اكتبه في مكان تاني. مش هيظهرلك تاني. ولو ضاع، تقدر تمسح بيانات الموقع من إعدادات كروم، والمهام بتفضل على جوجل.</div><button class="pact" style="background:#DDF0D2" id="lk-fin">تمام، كتبته</button>';
      $('lk-fin').onclick=function(){$('pl').style.display='none'}});
  });
}
function gset(id,v){
  if(v===1){if(hopts(id)){hPick(id);return}
  if(isCounter(id))tset(id,100);else if(isTier(id))tset(id,TIERDEF[id]);else tset(id,1)}
  else if(v===-1){tset(id,-1)}
  else if(v===-2){tset(id,-2)}
  else tset(id,0);
}
function detOf(id){if(id.indexOf('p_')===0)return 'prayers';if(id.indexOf('kursi_')===0)return 'kursi';if(id.indexOf('tasb_')===0)return 'tasbih';if(id==='qiyam')return 'qiyam';if(id==='duha_pr')return 'duha_pr';if(id.indexOf('qaf_')===0)return 'qaf';if(id.indexOf('raw_')===0||id==='shaf'||id==='witr')return 'rawatib';return id}
function vGrid(){
  var t=dayType(),ids=dayIds(),i,j,s,a,h='',dn0=dayDone(),tot=ids.length,pct=tot?Math.round(dn0*100/tot):0,cs=VD?'':curSlot();
  h+='<div class="gbar"><button class="dtchip" data-dtsw="1">📅 '+DTN[t]+' ▾</button><div class="gc">'+(dn0>=tot&&tot?'🌟 ':'')+'خلصت '+ar(dn0)+' من '+ar(tot)+'</div><button class="grep" data-rep="1">📋 تقرير</button></div>';
  h+='<div class="tbar"><i style="width:'+pct+'%;background:#4CC38A"></i></div>';
  h+='<div class="gtbl"><div class="ghead"><span class="gn">البند</span><span class="gi0"></span><span class="gh">خلصته</span><span class="gh">لأ</span><span class="gh">بعدين</span></div>';
  for(i=0;i<SLOTS.length;i++){
    s=SLOTS[i][0];a=slotItems(s).slice();if(!a.length)continue;var _fd=-1,_nu=0;
    h+='<div class="gslot">'+slotName(s)+(s===cs?'<b>الآن</b>':'')+'</div>';
    for(j=0;j<a.length;j++){
      var id=a[j],v=tget(id),dn=itemDone(id),lt=(v===-1),l=LAB[id]||['•',id],ex='';
      if(isCounter(id)&&v>0&&!dn)ex='<em>(عملت '+ar(v)+')</em>';
      if(isTier(id)&&v>0&&!dn)ex='<em>'+ar(v)+'</em>';
      if(id.indexOf('p_')===0&&v===2)ex='<em>متأخرة</em>';
      if((id==='qiyam'||id==='duha_pr'||id==='german')&&v>0)ex='<em>'+ar(v)+' '+(id==='german'?'دقيقة':'ركعة')+'</em>';
      if(hopts(id)&&v===1&&T[tid(id)]&&T[tid(id)].x)ex='<em>'+esc(T[tid(id)].x)+'</em>';
      h+='<div class="grow'+(dn?' dn':'')+(j===_fd&&_nu?' fd':'')+'"><button class="gn'+(isCnt2(id)?' cm':'')+'" data-gn="'+id+'">'+l[0]+' '+l[1]+ex+(isCnt2(id)?'<i class="cmk"><span data-cv="'+id+'">'+ar(Math.max(0,tget(id)))+'</span> / '+ar(ctgt(id))+'</i>':'')+'</button>'+(isCnt2(id)?'<button data-cntbig="'+id+'" aria-label="عدّ" style="border:0;background:#DDF0D2;color:#1B6B3A;border-radius:12px;padding:6px 11px;font:inherit;font-size:15px;font-weight:800;margin-inline-start:4px">➕</button><button data-cntopen="'+id+'" aria-label="عداد كبير" style="border:0;background:#E8F2FF;color:#134A7C;border-radius:12px;padding:7px 9px;font:inherit;font-size:13px;font-weight:700;margin-inline-start:4px">⛶</button>':'')+'<button class="gi" '+(id.indexOf('c_')===0?'data-hef="':'data-hab="')+(id.indexOf('c_')===0?id:detOf(id))+'" aria-label="معلومات">ℹ️</button>'
       +'<button class="gs ok'+(dn?' on':'')+'" data-gs="'+id+'" data-gv="1" aria-label="خلصته">✓</button>'
       +'<button class="gs no'+(v===-2?' on':'')+'" data-gs="'+id+'" data-gv="-2" aria-label="لأ">✗</button>'
       +'<button class="gs lt'+(!dn&&v!==-2?' on':'')+'" data-gs="'+id+'" data-gv="-1" aria-label="بعدين">⏳</button></div>';
    }
  }
  h+='</div>';
  h+='<button class="prim" data-hed="1" style="background:#6C5CE7;margin:10px 0 4px">✏️ عدّل عاداتي<small style="display:block;font-size:12px;font-weight:400">ضيف عادة، غيّر الاسم أو الوقت، أو اخفي</small></button>';
  return h;
}
function vBad(){
  if(REP)return vRep();
  var a=0,r=0,i,k,v,h=dbarH();for(i=0;i<NEG.length;i++){v=tget(NEG[i][0]);if(v===1)a++;else if(v===-1)r++}
  var tot=NEG.length,pct=tot?Math.round(a*100/tot):0;
  h+='<div class="gbar"><div class="gc">'+(a>=tot&&tot?'🌟 ':'')+'تجنبت '+ar(a)+' من '+ar(tot)+(r?' · عملت '+ar(r):'')+'</div><button class="grep" data-rep="1">📋 تقرير</button></div>';
  h+='<div class="tbar"><i style="width:'+pct+'%;background:#4CC38A"></i></div>';
  h+='<div class="gtbl"><div class="ghead"><span class="gn">البند</span><span class="gi0"></span><span class="gh">تجنبتها</span><span class="gh">عملتها</span></div>';
  for(k=0;k<NSEC.length;k++){
    h+='<div class="gslot">'+NSEC[k][1]+'</div>';
    for(i=0;i<NEG.length;i++){
      if(NEG[i][2]!==NSEC[k][0])continue;
      var id=NEG[i][0];v=tget(id);
      h+='<div class="grow'+(v===1?' dn':'')+'"><button class="gn" data-gn="1">'+(NEG[i][3]?esc(NEG[i][1]):NEG[i][1])+'</button>'+(NEG[i][3]?'<button class="gi" data-nedit="'+id+'" aria-label="تعديل">✏️</button>':'<button class="gi" data-hab="'+id+'" aria-label="معلومات">ℹ️</button>')
       +'<button class="gs ok'+(v===1?' on':'')+'" data-av="'+id+'" aria-label="تجنبتها">✓</button>'
       +'<button class="gs no'+(v===-1?' on':'')+'" data-sl="'+id+'" aria-label="عملتها">✗</button></div>';
    }
  }
  h+='</div>';
  h+='<button class="prim" data-nnew="1" style="background:#3C7BC4;margin:10px 0 4px">➕ ضيف عادة بتتجنبها<small style="display:block;font-size:12px;font-weight:400">عادة تخصك، تتسجل كل يوم زي الباقي</small></button>';
  h+='<div class="dfoot">بالراحة، عادة عادة. مفيش لوم، وباب التوبة مفتوح.</div>';
  return h;
}
function nowBarH(){ return '<div class="vdbar2" style="margin:0 0 8px"><button class="vdb" data-sum="1" style="background:#FFF1BF;color:#7C4A03">🌟 خلاصة يومك</button><button class="vdb" data-nowin="1" style="background:#FFE0D1;color:#8A3B12">🎯 اللي دلوقتي</button></div>' }
function vTrack(){
  if(SUM)return vSum();
  if(NOWIN)return '<button class="hback" data-nowx="1">‹ رجوع للعادات</button>'+vNow();
  if(EV)return vEval();
  if(REP)return vRep();
  if(DTSW)return '<div class="dtbar"></div>'+daySwitchH()+nowBarH();
  var h=dbarH()+nowBarH()+vGrid();
  return h+'<div class="dfoot">الفضل مكتوب من القرآن والسنة الصحيحة بس. لو حديث مش متأكد منه، مش موجود هنا.</div>';
}
function vTrackOld(){
  var h='';
  if(false){
  }
  h+='<button class="allt" data-allt="0">‹ رجوع للجدول</button>';
  if(!ALLOpen){h+='<button class="allt" data-allt="1">كل العادات (الحلوة واللي بتتجنبها) ›</button>';return h+'<div class="dfoot">الفضل مكتوب من القرآن والسنة الصحيحة بس. لو حديث مش متأكد منه، مش موجود هنا.</div>';}
  h+='<div class="grp">عادات حلوة<span>ضغطة واحدة تكفي، ومفيش داعي للكمال</span></div>';
  h+='<div class="h2">ورد القرآن</div>';
  h+=yesCard('baqarah','📖','سورة البقرة',HAD.baq,'','','baqarah');
  h+='<div class="h2">الأذكار</div>';
  for(var i=0;i<CNT.length;i++)h+=cntCard(CNT[i][0],CNT[i][2],CNT[i][1],HAD[CNT[i][0]==='istighfar'?'ist':(CNT[i][0]==='salawat'?'sal':'tah')],CNT[i][0]);
  h+='<div class="h2">الصلوات</div>';
  h+=prayCard('prayers');
  h+=rawCard('rawatib');
  h+='<div class="h2">سورة ق</div>';
  for(var qi=0;qi<PRAY.length;qi++)h+=yesCard('qaf_'+PRAY[qi][0],'📜','سورة ق بعد '+PRAY[qi][1],HAD.qaf,qi?'':'مفيش نص صحيح بيحددها بعد كل صلاة، دي عادة حلوة انت اخترتها لنفسك.','','qaf');
  h+='<div class="h2">جسمك وعقلك</div>';
  h+=yesCard('gym','🏋️','الجيم النهاردة',HAD.gym,'',1,'gym');
  h+=tierCard('german','🇩🇪','دراسة الألماني',GER,HAD.ger,'',1,'german');
  h+='<button class="allt" data-allt="0">اقفل القايمة الكبيرة ›</button>';
  h+='<div style="text-align:center;color:#8C88A3;font-size:12.5px;padding:12px 6px 4px">الفضل مكتوب من القرآن والسنة الصحيحة بس. لو حديث مش متأكد منه، مش موجود هنا.</div>';
  return h;
}
/* ---------- تنقل بالسحب وزرار الرجوع ---------- */
var TABS=['when','hab','where','ppl','rx','work','wt'];
function pushTab(){}
function goTabStep(d){var i=TABS.indexOf(/^(track|bad|chart)$/.test(tab)?'hab':tab),j=i+d;if(j<0||j>=TABS.length)return;tab=TABS[j];sub=null;render();pushTab()}
var BK={last:0},BKD=0;
function bkPush(){try{history.pushState({a:1},'');BKD++}catch(e){}}
document.addEventListener('click',function(){if(BKD<2)bkPush()},true);
document.addEventListener('touchend',function(){if(BKD<2)bkPush()},true);
function topLayer(){
  if(typeof whEd!=='undefined'&&whEd&&$('wh').style.display==='flex')return function(){whEd=null;whDraw()};
  var ovs=document.querySelectorAll('.ov,#cxov'),i,o;
  for(i=ovs.length-1;i>=0;i--){o=ovs[i];if(o.style.display&&o.style.display!=='none'){return (function(o){return function(){var b=o.querySelector('[id$="-x"]');if(b)b.click();else o.style.display='none'}})(o)}}
  if(SUM)return function(){SUM=false;render()};
  if(EV)return function(){EV=0;render()};
  if(REP)return function(){REP=false;render()};
  if(HAB)return function(){HAB=null;render()};
  if(ALLOpen)return function(){ALLOpen=false;render()};
  if(DTSW)return function(){DTSW=0;render()};
  if(sub)return function(){sub=null;render()};
  if(tab==='work'&&wsub)return function(){wsub=wUp(wsub);render()};
  if(tab==='track'||tab==='bad'||tab==='chart')return function(){tab='hab';render()};
  if(tab==='when'&&whenMode==='place'&&plSel)return function(){plSel=null;render()};
  if(tab==='when'&&whenSel!==dKey(0))return function(){whenSel=dKey(0);render()};
  if(tab!=='home')return function(){tab='home';sub=null;HAB=null;render()};
  return null}
window.addEventListener('popstate',function(){
  BKD=Math.max(0,BKD-1);
  var f=topLayer();
  if(f){try{f()}catch(e){}BK.last=0;if(BKD<1)bkPush();return}
  var n=Date.now();
  if(BK.last&&n-BK.last<2500){BK.last=0;var k=BKD+1;BKD=0;try{history.go(-k)}catch(e){}return}
  BK.last=n;toast('اضغط رجوع تاني للخروج');if(BKD<1)bkPush()});
try{history.replaceState({r:1},'');bkPush()}catch(e){}
(function(){
  var x0=0,y0=0,act=false,el=document.getElementById('app');
  el.addEventListener('touchstart',function(e){var t=e.target;if(t&&(t.tagName==='TEXTAREA'||t.tagName==='INPUT')){act=false;return}var p=e.touches[0];var rc=el.getBoundingClientRect();if(p.clientX-rc.left>28&&rc.right-p.clientX>28){act=false;return}x0=p.clientX;y0=p.clientY;act=true},{passive:true});
  el.addEventListener('touchend',function(e){if(!act)return;act=false;var p=e.changedTouches[0];var dx=p.clientX-x0,dy=p.clientY-y0;
    if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.5)return;
    if(dx<0)goTabStep(1);else goTabStep(-1)},{passive:true});
})();
/* ---------- ملخص اليوم والتقرير ---------- */
function dayIds(){
  var t=dayType(),out=[],s,i,a;
  for(s=0;s<SLOTS.length;s++){a=(ITEMS[t]||{})[SLOTS[s][0]]||[];for(i=0;i<a.length;i++)if(out.indexOf(a[i])<0)out.push(a[i])}
  return out;
}
function dayDone(){var a=dayIds(),n=0,i;for(i=0;i<a.length;i++)if(itemDone(a[i]))n++;return n}
var WDN=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
function dayWord(){return VD===0?'النهاردة':(VD===1?'امبارح':'يوم '+dLabel(vkey()))}
function vdNote(m){return '<div class="vdnote"'+(m?' style="margin:0 0 8px"':'')+'>✏️ بتسجّل ليوم '+WDN[vday().getDay()]+' '+dLabel(vkey())+'. اللي تسجّله بيدخل في المخطط والمجاميع لوحده.</div>'}
function dbarH(){
  var h='<div class="vdbar"><button class="vdn" data-vdn="1" aria-label="اليوم اللي قبله">›</button>'
   +'<label class="vdd'+(VD?' on':'')+'"><span>📅 '+(VD===0?'النهاردة · ':'')+WDN[vday().getDay()]+' '+dLabel(vkey())+'</span><input type="date" id="vdi" value="'+vkey()+'" max="'+dayKey()+'" min="2020-01-01"></label>'
   +'<button class="vdn" data-vdn="-1" aria-label="اليوم اللي بعده"'+(VD?'':' disabled')+'>‹</button></div>'
   +'<div class="vdbar2"><button class="vdb'+(VD?'':' on')+'" data-vd="0">النهاردة</button><button class="vdb'+(VD===1?' on':'')+'" data-vd="1">امس</button><button class="vdb ev" data-ev="1">📊 تقييم العادات</button></div>';
  return h+(VD?vdNote():'');
}
var EV=0,ER=30;
function dsAgo(n){var d=new Date();d.setDate(d.getDate()-n);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function evPct(x){return ar(Math.round(x*100))+'٪'}
function evAll(){var seen={},o=[],t,sl,i;for(t in ITEMS)for(sl in ITEMS[t])ITEMS[t][sl].forEach(function(x){if(!seen[x]){seen[x]=1;o.push(x)}});return o}
function evAdvBox(id){var d=HD[id]||{};var s='<div class="evadv" style="background:#F6F2FF;border-radius:12px;padding:8px 10px;margin:4px 0 8px;font-size:13.5px;line-height:1.85;color:#3A3552">';if(d.why){s+='💡 '+esc(String(d.why).slice(0,260))}else{var sl='',t,k;for(t in ITEMS){for(k in ITEMS[t]){if(ITEMS[t][k].indexOf(id)>=0){sl=k;break}}}var sn='';try{sn=slotName(sl)||''}catch(e){}s+='💡 '+(sn?'وقتها '+sn+' — ':'')+'اللي بيثبّت العادة إنها تتعلّق بحاجة ثابتة في يومك، وتتسجل على طول مش في الآخر.'}if(d.st&&d.st[0])s+='<br>🪜 '+esc(String(d.st[0]));else s+='<br>🪜 سجّلها أول ما تخلص وقتها، ولو فاتت سجّلها قبل ما تنام.';s+='<br>🤍 ارجع تاني من النهاردة، يوم واحد مش هيبوّظ حاجة</div>';return s}
function vEval(){
  var fr=firstRecDate(),h='<button class="hback" data-evx="1">‹ رجوع للمتابعة</button>';
  h+='<div class="evh">📊 تقييم العادات</div><div class="vdbar2">';
  [[7,'٧ أيام'],[30,'٣٠ يوم'],[90,'٩٠ يوم'],[0,'الكل']].forEach(function(r){h+='<button class="vdb'+(ER===r[0]?' on':'')+'" data-er="'+r[0]+'">'+r[1]+'</button>'});
  h+='</div>';
  if(!fr)return h+'<div class="vdnote">لسه مفيش تسجيل كفاية. سجّل كام يوم وهيظهر التقييم هنا.</div>';
  var n=0,days=[],i,ds;
  var span=Math.ceil((new Date(dayKey()+'T12:00:00')-new Date(fr+'T12:00:00'))/864e5);
  var len=ER?Math.min(ER,span+1):span+1;
  for(i=len-1;i>=0;i--)days.push(dsAgo(i));
  var tdk=dayKey(),cache={},ids=evAll(),res=[];
  days.forEach(function(d){cache[d]=goodIdsFor(d)});
  ids.forEach(function(id){
    var ap=[],sum=0;
    days.forEach(function(d){
      if(cache[d].indexOf(id)<0)return;
      var dn=doneD(d,id);
      if(d===tdk&&!dn)return;
      ap.push({d:d,dn:dn});sum+=tgd(d,id)>0?tgd(d,id):0});
    if(!ap.length)return;
    var dn=ap.filter(function(x){return x.dn}).length,st=0,best=0,run=0,j;
    for(j=0;j<ap.length;j++){if(ap[j].dn){run++;if(run>best)best=run}else run=0}
    for(j=ap.length-1;j>=0&&ap[j].dn;j--)st++;
    var tr='—';
    if(ap.length>=4){var m=Math.floor(ap.length/2),a1=ap.slice(0,m),a2=ap.slice(m),r1=a1.filter(function(x){return x.dn}).length/a1.length,r2=a2.filter(function(x){return x.dn}).length/a2.length;tr=(r2-r1>=.15)?'▲ بتتحسن':((r1-r2>=.15)?'▼ أقل شوية':'● ثابتة')}
    var d3n=0,d3d=0;days.slice(-3).forEach(function(d){if(cache[d].indexOf(id)<0)return;d3n++;if(doneD(d,id))d3d++});
    res.push({id:id,n:ap.length,dn:dn,rate:dn/ap.length,st:st,best:best,tr:tr,avg:(isCnt2(id)&&dn)?Math.round(sum/ap.length):0,last:ap.slice(-14),d3:(d3n?d3d/d3n:null)})});
  var tdn=0,ttot=0;res.forEach(function(r){tdn+=r.dn;ttot+=r.n});
  h+='<div class="evs"><b>'+(ttot?evPct(tdn/ttot):'—')+'</b><span>متوسط الإنجاز في الفترة دي ('+ar(len)+' يوم)</span></div>';
  res.sort(function(x,y){return y.rate-x.rate||y.n-x.n});
  res.forEach(function(r){
    var l=LAB[r.id]||['•',r.id];
    h+='<div class="evr"><div class="evt"><span>'+l[0]+' '+l[1]+'</span><b>'+evPct(r.rate)+'</b></div><div class="evb"><i style="width:'+Math.round(r.rate*100)+'%"></i></div>'
     +'<div class="evm"><span>'+ar(r.dn)+' من '+ar(r.n)+' يوم</span><span>🔥 تتابع '+ar(r.st)+'</span><span>أطول تتابع '+ar(r.best)+'</span><span>'+r.tr+'</span>'+(r.avg?'<span>متوسط العدد '+ar(r.avg)+'</span>':'')+'</div><div class="evd">';
    r.last.forEach(function(x){h+='<i class="'+(x.dn?'d1':'d0')+'"></i>'});
    h+='</div>';
    if(r.d3!==null&&r.d3<0.75)h+=evAdvBox(r.id);
    h+='</div>'});
  var nb=[];
  NEG.forEach(function(x){var av=0,sl=0,st=0,run=0;days.forEach(function(d){var v=tgd(d,x[0]);if(v===1){av++;run++;if(run>0)st=run}else{if(v===-1)sl++;run=0}});var q3=days.slice(-3),q3n=0,q3d=0;q3.forEach(function(d){var v=tgd(d,x[0]);if(v===1||v===-1){q3n++;if(v===1)q3d++}});if(av+sl>0)nb.push({id:x[0],n:x[1],av:av,sl:sl,st:run,d3:(q3n?q3d/q3n:null)})});
  if(nb.length){h+='<div class="grp">عادات بتجنبها<span>كام يوم اتجنبتها مقابل اللي «بعدين»</span></div>';
    nb.sort(function(x,y){return y.av/(y.av+y.sl)-x.av/(x.av+x.sl)}).forEach(function(r){h+='<div class="evr"><div class="evt"><span>'+(r.n)+'</span><b>'+evPct(r.av/(r.av+r.sl))+'</b></div><div class="evb g"><i style="width:'+Math.round(r.av*100/(r.av+r.sl))+'%"></i></div><div class="evm"><span>اتجنبتها '+ar(r.av)+' يوم</span><span>بعدين '+ar(r.sl)+'</span><span>🔥 تتابع '+ar(r.st)+'</span></div></div>';if(r.d3!==null&&r.d3<0.75)h+=evAdvBox(r.id)})}
  return h+'<div class="dfoot">الأيام اللي مفيهاش تسجيل مش بتتحسب. النهاردة بيتحسب لو خلصت البند بس.</div>';
}
function dayTot(){return dayIds().length}
function h12(h){
  var m=Math.round((h%1)*60),hh=Math.floor(h)%24,ap=hh<12?'ص':'م',x=hh%12;
  if(x===0)x=12;if(m===60){m=0;x=x+1;if(x===13){x=1;ap=ap==='ص'?'م':'ص'}}
  return ar(x)+':'+ar(('0'+m).slice(-2))+' '+ap;
}
function slotWin(s){
  var w=(WIN[dayType()]||{})[s];if(!w)return '';
  return h12(w[0])+' – '+h12(w[1]);
}
function dayBarTop(){
  var d=dayDone(),t=dayTot(),left=t-d,cs=curSlot();
  return '<div class="daybar"><div class="dbin">'
   +'<div><div class="dnn">باقي '+ar(left)+' من '+ar(t)+'</div><div class="dl">بنود النهاردة</div></div>'
   +'<div class="dc"><div class="ds">'+slotName(cs)+'</div><div class="dt">'+slotWin(cs)+'</div></div>'
   +'<button class="dbtn" data-rep="1">📋<br>تقرير</button></div></div>';
}
var AREAS=[['p_','raw_','shaf','witr','qiyam','duha_pr','الصلوات'],['baqarah','verses','qaf_','qaf','ورد القرآن'],
           ['istighfar','salawat','tahlil','kursi_','tasb_','hifz','الأذكار'],['gym','جسمك'],['german','الألماني']];
function areaOf(id){
  for(var i=0;i<AREAS.length;i++){var k=AREAS[i];for(var j=0;j<k.length-1;j++){var p=k[j];
    if(p.indexOf('_')===0||p.indexOf('_')===p.length-1){if(id.indexOf(p)===0)return k[k.length-1]}
    else if(id===p)return k[k.length-1]}}
  return 'عام';
}
function vRep(){
  var a=dayIds(),done=[],miss=[],i,id,l;
  for(i=0;i<a.length;i++){id=a[i];l=LAB[id]||['•',id];(itemDone(id)?done:miss).push(id)}
  var negD=0,negS=0,neg=[];
  for(i=0;i<NEG.length;i++){var v=tget(NEG[i][0]);if(v===1)negD++;if(v===-1){negS++;neg.push(NEG[i][1])}}
  var h='<button class="hback" data-repclose="1">‹ رجوع للمتابعة</button>';
  h+='<div class="rwrap"><div class="rttl">تقرير '+dayWord()+'</div><div class="rsub">'+DTN[dayType()]+' · '+ar(done.length)+' من '+ar(a.length)+'</div>';
  h+='<div class="rnum"><div><b>'+ar(done.length)+'</b><span>عملتها</span></div><div><b>'+ar(miss.length)+'</b><span>لسه</span></div><div><b>'+ar(negD)+'</b><span>اتجنبتها</span></div></div>';
  h+='<div class="dsec"><b>اللي عملته</b>';
  if(!done.length)h+='<div class="rnone">لسه مفيش حاجة متسجلة النهاردة. لسه فيه وقت.</div>';
  for(i=0;i<done.length;i++){l=LAB[done[i]]||['•',done[i]];h+='<div class="rrow"><span class="rk">✅</span><span class="rn">'+l[1]+'</span></div>'}
  h+='</div><div class="dsec"><b>لسه فاضل</b>';
  if(!miss.length)h+='<div class="rnone">مفيش حاجة فاضلة. يوم كامل 🌿</div>';
  for(i=0;i<miss.length;i++){l=LAB[miss[i]]||['•',miss[i]];h+='<div class="rrow miss"><span class="rk">○</span><span class="rn">'+l[1]+'</span><span class="rx">'+areaOf(miss[i])+'</span></div>'}
  h+='</div>';
  var cnt={},top=[];
  for(i=0;i<miss.length;i++){var ar2=areaOf(miss[i]);cnt[ar2]=(cnt[ar2]||0)+1}
  for(var k in cnt)if(k!=='عام')top.push([k,cnt[k]]);
  top.sort(function(x,y){return y[1]-x[1]});
  if(top.length){
    var names=top.slice(0,2).map(function(x){return x[0]});
    h+='<div class="rtip"><b>بكرة ركّز على: '+names.join(' و ')+'</b><br>مش لازم كل حاجة. ابدأ بحاجة واحدة صغيرة في '+names[0]+' وأول ما تخلصها سجّلها — الباقي هييجي لوحده.</div>';
  }else if(!miss.length){
    h+='<div class="rtip"><b>يومك مكتمل 🌿</b><br>نوم هادي، وبكرة يوم جديد.</div>';
  }
  if(neg.length)h+='<div class="dsec"><b>عادات زلّيت فيها</b><div class="rnone">'+neg.join(' · ')+' — مفيش لوم، بكرة صفحة جديدة.</div></div>';
  h+='<button class="allt" data-repclose="1">تمام، قفل التقرير</button>';
  h+='</div>';
  return h;
}
/* ---------- اليوم والوقت ---------- */
var SLOTS=[["night", "قيام الليل", "🌌"], ["fajr", "بعد الفجر", "🌅"], ["duha", "الضحى", "☀️"], ["dhuhr", "الظهر", "🕛"], ["asr", "العصر", "🌤️"], ["maghrib", "المغرب", "🌇"], ["isha", "العشاء", "🌙"], ["sleep", "قبل النوم", "🛏️"]];
var WIN={"free": {"night": [0, 4], "fajr": [4, 8], "duha": [8, 11.5], "dhuhr": [11.5, 15], "asr": [15, 17.5], "maghrib": [17.5, 19.5], "isha": [19.5, 22.5], "sleep": [22.5, 24]}, "gov": {"night": [0, 4], "fajr": [4, 7], "duha": [7, 11.5], "dhuhr": [11.5, 15], "asr": [15, 17.5], "maghrib": [17.5, 19.5], "isha": [19.5, 22], "sleep": [22, 24]}, "cc": {"night": [0, 4], "fajr": [4, 8], "duha": [8, 13], "dhuhr": [13, 16], "asr": [16, 18], "maghrib": [18, 20], "isha": [20, 23], "sleep": [23, 24]}};
var DTN={"free": "يوم فاضي", "gov": "يوم الحكومة", "cc": "يوم الكول سنتر"};
var DTW=["cc", "gov", "free", "free", "cc", "cc", "cc"];
var ITEMS={"free": {"night": ["qiyam"], "fajr": ["p_fajr", "kursi_fajr", "tasb_fajr", "raw_fajr2", "qaf_fajr", "istighfar", "tahlil", "salawat", "baqarah"], "duha": ["duha_pr", "german"], "dhuhr": ["p_dhuhr", "kursi_dhuhr", "tasb_dhuhr", "qaf_dhuhr", "raw_dhuhr4"], "asr": ["p_asr", "kursi_asr", "tasb_asr", "qaf_asr", "hifz", "gym"], "maghrib": ["p_maghrib", "kursi_maghrib", "tasb_maghrib", "qaf_maghrib", "raw_maghrib2"], "isha": ["p_isha", "kursi_isha", "tasb_isha", "qaf_isha", "raw_isha2", "witr"], "sleep": []}, "gov": {"night": ["qiyam"], "fajr": ["p_fajr", "kursi_fajr", "tasb_fajr", "raw_fajr2", "qaf_fajr", "istighfar", "tahlil", "salawat", "baqarah"], "duha": ["duha_pr"], "dhuhr": ["p_dhuhr", "kursi_dhuhr", "tasb_dhuhr", "qaf_dhuhr"], "asr": ["p_asr", "kursi_asr", "tasb_asr", "qaf_asr"], "maghrib": ["p_maghrib", "kursi_maghrib", "tasb_maghrib", "qaf_maghrib", "raw_maghrib2"], "isha": ["p_isha", "kursi_isha", "tasb_isha", "qaf_isha", "witr"], "sleep": []}, "cc": {"night": ["qiyam"], "fajr": ["p_fajr", "kursi_fajr", "tasb_fajr", "qaf_fajr", "istighfar", "tahlil", "salawat"], "duha": ["duha_pr", "german"], "dhuhr": ["p_dhuhr", "kursi_dhuhr", "tasb_dhuhr", "qaf_dhuhr"], "asr": ["p_asr", "kursi_asr", "tasb_asr", "qaf_asr"], "maghrib": ["p_maghrib", "kursi_maghrib", "tasb_maghrib", "qaf_maghrib", "raw_maghrib2"], "isha": ["p_isha", "kursi_isha", "tasb_isha", "qaf_isha", "raw_isha2", "witr"], "sleep": []}};
var ITEMS0=JSON.parse(JSON.stringify(ITEMS));
var LAB={"p_fajr": ["🕌", "الفجر في وقتها"], "p_dhuhr": ["🕌", "الظهر في وقتها"], "p_asr": ["🕌", "العصر في وقتها"], "p_maghrib": ["🕌", "المغرب في وقتها"], "p_isha": ["🕌", "العشاء في وقتها"], "raw_fajr2": ["🌙", "سنة الفجر"], "raw_dhuhr4": ["🌙", "٤ قبل الظهر"], "raw_dhuhr2": ["🌙", "ركعتين بعد الظهر"], "raw_maghrib2": ["🌙", "ركعتين بعد المغرب"], "raw_isha2": ["🌙", "ركعتين بعد العشاء"], "shaf": ["🌙", "الشفع"], "witr": ["🌙", "الوتر"], "qiyam": ["🌙", "قيام الليل"], "baqarah": ["📖", "سورة البقرة"], "verses": ["🔢", "آيات النهاردة"], "qaf": ["📜", "سورة ق"], "istighfar": ["🌿", "استغفار"], "salawat": ["🤍", "الصلاة على النبي والصيغة الإبراهيمية"], "tahlil": ["📿", "تاج الذكر"], "gym": ["🏋️", "الجيم"], "german": ["🇩🇪", "ألماني ١٠ دقايق"], "qaf_fajr": ["📜", "سورة ق بعد الفجر"], "qaf_dhuhr": ["📜", "سورة ق بعد الظهر"], "qaf_asr": ["📜", "سورة ق بعد العصر"], "qaf_maghrib": ["📜", "سورة ق بعد المغرب"], "qaf_isha": ["📜", "سورة ق بعد العشاء"], "duha_pr": ["☀️", "صلاة الضحى"], "kursi_fajr": ["📖", "آية الكرسي بعد الفجر"], "tasb_fajr": ["📿", "التسبيح بعد الفجر"], "kursi_dhuhr": ["📖", "آية الكرسي بعد الظهر"], "tasb_dhuhr": ["📿", "التسبيح بعد الظهر"], "kursi_asr": ["📖", "آية الكرسي بعد العصر"], "tasb_asr": ["📿", "التسبيح بعد العصر"], "kursi_maghrib": ["📖", "آية الكرسي بعد المغرب"], "tasb_maghrib": ["📿", "التسبيح بعد المغرب"], "kursi_isha": ["📖", "آية الكرسي بعد العشاء"], "tasb_isha": ["📿", "التسبيح بعد العشاء"], "hifz": ["🛡️", "أذكار الحماية قبل الجيم"]};
var LAB0=JSON.parse(JSON.stringify(LAB));
var CNTIDS=["istighfar", "salawat", "tahlil"];
var TIERDEF={"german": 10, "verses": 10, "gym": 1, "qiyam": 2, "duha_pr": 2};
var DTOVER=null;
try{DTOVER=JSON.parse(localStorage.getItem('brain.dt')||'null')}catch(e){DTOVER=null}
function todayStr(){return dayKey()}
var DTM={};try{DTM=JSON.parse(localStorage.getItem('brain.dtm')||'{}')||{}}catch(e){DTM={}}
if(DTOVER&&DTOVER.d&&DTOVER.t&&!DTM[DTOVER.d])DTM[DTOVER.d]=DTOVER.t;
function dayType(){
  var k=vkey();if(DTM[k]&&DTN[DTM[k]])return DTM[k];
  return DTW[vday().getDay()];
}
function setDayType(t){
  DTM[vkey()]=t;var ks=Object.keys(DTM).sort();while(ks.length>12)delete DTM[ks.shift()];
  try{localStorage.setItem('brain.dtm',JSON.stringify(DTM))}catch(e){}
  render();
}
function nowHour(){var d=new Date();return d.getHours()+d.getMinutes()/60}
function curSlot(){
  var t=dayType(),w=WIN[t],h=nowHour(),i,s;
  for(i=0;i<SLOTS.length;i++){s=SLOTS[i][0];var a=w[s][0],b=w[s][1];
    if(a<b){if(h>=a&&h<b)return s}else{if(h>=a||h<b)return s}}
  return 'duha';
}
var SLOT=null;
var CTGT={};try{CTGT=JSON.parse(localStorage.getItem('brain.ctgt')||'{}')||{}}catch(e){CTGT={}}
var UMAX={qiyam:12,duha_pr:12,german:10};var UUNIT={qiyam:'ركعة',duha_pr:'ركعة',german:'دقيقة'};var USTEP={qiyam:2};var UTGT={istighfar:100};
function ctgt(id){var x=Number(CTGT[id]);if(UTGT[id])return UTGT[id];if(UMAX[id]&&!(x>0&&x<=UMAX[id]))return UMAX[id];return x>0?x:100}
function ctQ(id,v){UTGT[id]=0;if(UMAX[id]&&v>UMAX[id])v=UMAX[id];CTGT[id]=v;try{localStorage.setItem('brain.ctgt',JSON.stringify(CTGT))}catch(e){}}
function cntEdit(id){
  var v=tget(id),t=ctgt(id),l=LAB[id]||['•',id];
  var h='<div class="cl" style="font-size:14px;color:#5E5A78;font-weight:700">عدد النهاردة</div>'
   +'<input id="ce-v" type="number" inputmode="numeric" min="0" step="1" value="'+v+'" style="width:100%;font:inherit;font-size:26px;padding:10px;border-radius:12px;border:2px solid #D8D2F0;background:#fff;text-align:center">'
   +'<div class="cl" style="font-size:14px;color:#5E5A78;font-weight:700;margin-top:8px">الهدف</div>'
   +'<input id="ce-t" type="number" inputmode="numeric" min="1" step="1" value="'+t+'" style="width:100%;font:inherit;font-size:20px;padding:10px;border-radius:12px;border:2px solid #D8D2F0;background:#fff;text-align:center">'
   +'<div class="chips" style="margin:8px 0 2px">'+[100,300,500,1000].map(function(x){return '<button class="chip" id="ce-p'+x+'">'+ar(x)+'</button>'}).join('')+'</div>'
   +'<button class="pact" id="ce-ok" style="background:#DDF0D2">💾 حفظ</button>';
  mgPanel('✏️ '+l[1],'اكتب عدد النهاردة، وحدد الهدف اللي انت عايزه.',h);
  [100,300,500,1000].forEach(function(x){var b=$('ce-p'+x);if(b)b.onclick=function(){$('ce-t').value=x}});
  $('ce-ok').onclick=function(){
    var nv=Math.max(0,Math.round(Number($('ce-v').value)||0)),nt=Math.max(1,Math.round(Number($('ce-t').value)||100));
    ctQ(id,nt);$('pl').style.display='none';tset(id,nv);toast('اتسجل: '+ar(nv)+' من '+ar(nt));
  };
}
function isCounter(id){return CNTIDS.indexOf(id)>=0}
function isTier(id){return !!TIERDEF[id]}
function itemDone(id){
  var v=tget(id);
  if(id.indexOf('p_')===0)return v===1||v===2;
  if(isCounter(id))return v>=ctgt(id);
  if(isTier(id))return v>0;
  return v===1;
}
function toggleItem(id){
  var v=tget(id);
  if(id.indexOf('p_')===0){tset(id,v===1||v===2?0:1);return}
  if(isCounter(id)){tset(id,v>=ctgt(id)?0:v+ctgt(id));return}
  if(isTier(id)){tset(id,v>0?0:TIERDEF[id]);return}
  tset(id,v===1?0:1);
}
function slotItems(s){return (ITEMS[dayType()]||{})[s]||[]}
function slotLeft(s){var a=slotItems(s),n=0,i;for(i=0;i<a.length;i++)if(!itemDone(a[i]))n++;return n}
function slotRow(id){
  var l=LAB[id]||['•',id],v=tget(id),dn=itemDone(id),ex='';
  if(isCounter(id))ex='<button class="sv" style="border:0;background:#F3F1F9;border-radius:10px;padding:2px 7px;font:inherit;font-size:12px" data-cntedit="'+id+'"><span data-cv="'+id+'">'+ar(v)+'</span> / '+ar(ctgt(id))+'</button>'+'<button data-cntbig="'+id+'" aria-label="عدّ" style="border:0;background:#DDF0D2;color:#1B6B3A;border-radius:10px;padding:4px 10px;font:inherit;font-size:15px;font-weight:800;margin-inline-start:4px">➕</button>'+'<button data-cntopen="'+id+'" aria-label="عداد كبير" style="border:0;background:#E8F2FF;color:#134A7C;border-radius:10px;padding:5px 8px;font:inherit;font-size:13px;font-weight:700;margin-inline-start:4px">⛶</button>';
  if(isTier(id)&&v>0)ex='<span class="sv">'+ar(v)+'</span>';
  if(id.indexOf('p_')===0&&v===2)ex='<span class="sv">متأخرة</span>';
  return '<div class="srow'+(dn?' done':'')+'"><span class="si">'+l[0]+'</span><span class="sn">'+l[1]+'</span>'+ex
   +'<button class="sc'+(dn?' on':'')+'" data-si="'+id+'">'+(dn?'✓':'')+'</button></div>';
}
function slotPaneH(){
  var s=SLOT||curSlot(),a=slotItems(s),h='';
  h+='<div class="spane"><div class="hd">'+slotName(s)+' — '+ar(slotLeft(s))+' فاضل من '+ar(a.length)+'</div>';
  for(var i=0;i<a.length;i++)h+=slotRow(a[i]);
  h+='</div>';
  return h;
}
function slotName(s){for(var i=0;i<SLOTS.length;i++)if(SLOTS[i][0]===s)return SLOTS[i][2]+' '+SLOTS[i][1];return s}
function dayBarH(){
  var t=dayType(),h='';
  h+='<div class="dtbar"><button class="dtchip" data-dtsw="1">📅 '+DTN[t]+' ▾</button><span class="dtwhen">الوقت: '+slotName(curSlot()).replace(/^\S+ /,'')+'</span></div>';
  h+='<div class="slots">';
  for(var i=0;i<SLOTS.length;i++){
    var s=SLOTS[i][0],n=slotLeft(s);
    h+='<button class="slot'+(s===(SLOT||curSlot())?' on':'')+'" data-slot="'+s+'"><span class="ic">'+SLOTS[i][2]+'</span>'+SLOTS[i][1]+'<span class="n">'+(n?ar(n):'✓')+'</span></button>';
  }
  h+='</div>';
  return h;
}
function focusHabit(){
  var d=new Date(),seed=Math.floor((d-new Date(d.getFullYear(),0,0))/86400000);
  var i=seed%NEG0.length,g=NEG0[i],v=tget(g[0]);
  return '<div class="focus"><div class="ft">عادة النهاردة — واحدة بس</div><div class="fn">'+g[1]+'</div>'
   +'<div class="bb"><button class="bg'+(v===1?' on':'')+'" data-av="'+g[0]+'">ما عملتهاش، الحمد لله</button><button class="br'+(v===-1?' on':'')+'" data-sl="'+g[0]+'">عملتها، للأسف</button></div>'
   +'<button class="hb" style="background:#F1EFF8;color:#3A3552;width:100%;margin-top:6px" data-hab="'+g[0]+'">تفاصيل</button></div>';
}
function daySwitchH(){
  var h='<div class="spane"><div class="hd">اختار نوع اليوم</div>';
  var ks=['free','gov','cc'];
  for(var i=0;i<ks.length;i++)h+='<button class="slot'+(dayType()===ks[i]?' on':'')+'" style="width:100%;margin:4px 0;text-align:center" data-dtset="'+ks[i]+'">'+DTN[ks[i]]+'</button>';
  h+='<button class="allt" data-dtsw="0">رجوع</button></div>';
  return h;
}
var GRID=0;
var DTSW=0,_LS=null;
setInterval(function(){
  try{
    var s=curSlot();
    if(s!==_LS){_LS=s;if(!HAB&&!REP&&(tab==='now'||tab==='track'||tab==='bad'))render()}
  }catch(e){}
},60000);
/* ---------- habits to avoid ---------- */
var NSEC=[["qalb", "القلب"], ["waqt", "البيت والترتيب"], ["jism", "الجسم"]];
var NEG=[["nh33", "اليأس", "qalb"], ["nh34", "الخوف الزائد", "qalb"], ["nh35", "القلق على المستقبل", "qalb"], ["nh38", "الحزن على الماضي", "qalb"], ["nh57", "ترك الأطباق والملابس متراكمة", "waqt"], ["nh56", "فوضى الأغراض", "waqt"], ["nh80", "قلة شرب المية", "jism"]];
var NEG0=NEG.map(function(x){return x.slice()}),NSEC0=NSEC.map(function(x){return x.slice()});
var HD={"nh17": {"nm": "الجدال العقيم", "neg": 1, "why": "الجدال بيسحبنا غالبًا لأن النفس عايزة تكسب مش لأن الحق محتاج يتقال. ده طبع بشري، مش عيب فيك. المطلوب تحسّن الاختيار: تتكلم لما فيه فايدة، وتسيب الباقي براحة.", "st": ["اسأل نفسك قبل ما ترد: \"الكلام ده هيغيّر حاجة ولا هيطوّل بس؟\" لو مش هيغيّر، اسكت.", "اتفق مع نفسك على جملة خروج جاهزة: \"ممكن نكون شايفين الموضوع بشكل مختلف، وربنا يهدينا\". قولها وامشِ.", "لو الدماغ بتلف على رد، اكتبه في الملاحظات وما تبعتوش. بعد ساعة غالبًا مش هتحتاجه.", "قبل أي نقاش حامي، خد نفس عميق وقول في سرك \"اللهم اجعلني من الصامتين عن اللغو\"."], "mo": "اللحظة اللي تحس فيها إنك عايز تثبت إنك صح: خد نفَس، وقول جملة الخروج، وغيّر الموضوع أو اتحرك من المكان.", "q": [["وَلَا تَسْتَوِى ٱلْحَسَنَةُ وَلَا ٱلسَّيِّئَةُ ۚ ٱدْفَعْ بِٱلَّتِى هِىَ أَحْسَنُ فَإِذَا ٱلَّذِى بَيْنَكَ وَبَيْنَهُۥ عَدَٰوَةٌۭ كَأَنَّهُۥ وَلِىٌّ حَمِيمٌۭ", "سُورَةُ فُصِّلَتۡ (34)"]], "s": [["أنا زعيم ببيت في ربض الجنة لمن ترك المراء وإن كان محقا", "سنن أبي داود (4800) · حسن (الألباني)"], ["ما ضل قوم بعد هدى كانوا عليه إلا أوتوا الجدل", "جامع الترمذي (3253) · حسن (دار السلام)"]], "sl": ["باب كامل في آفات اللسان منها المراء والجدال. إشارة للمصدر وليست اقتباسًا حرفيًّا. — إحياء علوم الدين للغزالي، كتاب آفات اللسان"], "ru": [], "sf": 0}, "nh22": {"nm": "الوعد من غير التزام", "neg": 1, "why": "الواحد بيوعد عشان يطيّب خاطر أو يهرب من إحراج. النية طيبة، لكن الوعد اللي بيتكسر بيكسر الثقة. الحل مش إنك ترفض كل حاجة، الحل إنك تعد بس بحاجة تقدر تنفذها.", "st": ["قاعدة \"بكرة أرد عليك\": ما تردش على طلب جديد في نفس اللحظة. قول \"هشوف وأرجعلك\".", "أي وعد بتقوله، سجّله فورًا في ملاحظة أو تذكير بميعاده. لو ما اتسجلش، ما تقولوش.", "اتعوّد تقول \"إن شاء الله\" بنية حقيقية: إنت هتحاول، والنتيجة على ربنا. ومش بديل عن الجدية.", "مرة في الأسبوع راجع وعودك المفتوحة: نفّذ أو اعتذر بوضوح أو اتفق على ميعاد جديد."], "mo": "لما تلاقيك قلت \"هعمل كده\" وانت مش متأكد: ارجع فورًا وقول \"الأحسن أقولك بعد ما أتأكد من وقتي\".", "q": [["يَٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ لِمَ تَقُولُونَ مَا لَا تَفْعَلُونَ", "سُورَةُ الصَّفِّ (2)"], ["كَبُرَ مَقْتًا عِندَ ٱللَّهِ أَن تَقُولُوا۟ مَا لَا تَفْعَلُونَ", "سُورَةُ الصَّفِّ (3)"], ["وَلَا تَقْرَبُوا۟ مَالَ ٱلْيَتِيمِ إِلَّا بِٱلَّتِى هِىَ أَحْسَنُ حَتَّىٰ يَبْلُغَ أَشُدَّهُۥ ۚ وَأَوْفُوا۟ بِٱلْعَهْدِ ۖ إِنَّ ٱلْعَهْدَ كَانَ مَسْـُٔولًۭا", "سُورَةُ الإِسۡرَاءِ (34)"], ["وَلَا تَقُولَنَّ لِشَا۟ىْءٍ إِنِّى فَاعِلٌۭ ذَٰلِكَ غَدًا إِلَّآ أَن يَشَآءَ ٱللَّهُ ۚ وَٱذْكُر رَّبَّكَ إِذَا نَسِيتَ وَقُلْ عَسَىٰٓ أَن يَهْدِيَنِ رَبِّى لِأَقْرَبَ مِنْ هَٰذَا رَشَدًۭا", "سُورَةُ الكَهۡفِ (23-24)"]], "s": [["وإذا وعد أخلف", "صحيح البخاري (33)"]], "sl": ["«ما عرضت قولي على عملي إلا خشيت أن أكون مكذبا» — إبراهيم التيمي (تابعي) نقله البخاري في كتاب الإيمان، باب خوف المؤمن من أن يحبط عمله"], "ru": [], "sf": 0}, "nh23": {"nm": "الكلام فيما لا يعنيك", "neg": 1, "why": "الفضول والدردشة بتحسسنا إننا جزء من الحكاية. بس أغلب الوقت بتاخد من طاقتك وسمعتك من غير مقابل. بنخفّف منها بالتدريج، مش بالصمت التام.", "st": ["قبل ما تدخل في كلام عن حد أو موضوع، اسأل: \"ده يخصني؟ ده يفيد؟ ده يتقال في وشه؟\"", "جهّز جملة محايدة: \"ربنا يصلح الحال\" وبدّل الموضوع.", "اخرج من الجروبات اللي أغلب كلامها نميمة أو اكتم إشعاراتها.", "حط لنفسك تحدي يوم واحد: يوم من غير تعليق على حد غايب."], "mo": "لما تحس إنك على وشك تحكي عن حد: اكتم الجملة وقول في سرك \"قل خيرًا أو اصمت\" وغيّر الموضوع.", "q": [["لَّا خَيْرَ فِى كَثِيرٍۢ مِّن نَّجْوَىٰهُمْ إِلَّا مَنْ أَمَرَ بِصَدَقَةٍ أَوْ مَعْرُوفٍ أَوْ إِصْلَٰحٍۭ بَيْنَ ٱلنَّاسِ ۚ وَمَن يَفْعَلْ ذَٰلِكَ ٱبْتِغَآءَ مَرْضَاتِ ٱللَّهِ فَسَوْفَ نُؤْتِيهِ أَجْرًا عَظِيمًۭا", "سُورَةُ النِّسَاءِ (114)"], ["وَلَا تَقْفُ مَا لَيْسَ لَكَ بِهِۦ عِلْمٌ ۚ إِنَّ ٱلسَّمْعَ وَٱلْبَصَرَ وَٱلْفُؤَادَ كُلُّ أُو۟لَٰٓئِكَ كَانَ عَنْهُ مَسْـُٔولًۭا", "سُورَةُ الإِسۡرَاءِ (36)"], ["مَّا يَلْفِظُ مِن قَوْلٍ إِلَّا لَدَيْهِ رَقِيبٌ عَتِيدٌۭ", "سُورَةُ قٓ (18)"], ["يَٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ ٱجْتَنِبُوا۟ كَثِيرًۭا مِّنَ ٱلظَّنِّ إِنَّ بَعْضَ ٱلظَّنِّ إِثْمٌۭ ۖ وَلَا تَجَسَّسُوا۟ وَلَا يَغْتَب بَّعْضُكُم بَعْضًا ۚ أَيُحِبُّ أَحَدُكُمْ أَن يَأْكُلَ لَحْمَ أَخِيهِ مَيْتًۭا فَكَرِهْتُمُوهُ ۚ وَٱتَّقُوا۟ ٱللَّهَ ۚ إِنَّ ٱللَّهَ تَوَّابٌۭ رَّحِيمٌۭ", "سُورَةُ الحُجُرَاتِ (12)"]], "s": [["من كان يؤمن بالله واليوم الآخر فليقل خيرا أو ليصمت", "صحيح البخاري (6018)"]], "sl": ["هذا شرح معروف للمعنى. أحلتُ للكتاب ولم أنقل نصًّا، وسند الحديث نفسه مختلف في درجته فتركته من الاستشهاد. — جامع العلوم والحكم لابن رجب، شرح الحديث الثاني عشر من الأربعين النووية (من حسن إسلام المرء تركه ما لا يعنيه)"], "ru": [], "sf": 0}, "nh24": {"nm": "إيذاء الناس بالمزاح", "neg": 1, "why": "الهزار جزء حلو من الحياة، والنبي كان بيمزح ولا يقول إلا حقًّا. المشكلة لما الضحك يبقى على حساب حد. نفلتر بس اللي بيجرح.", "st": ["اختبار سريع قبل الهزار: \"لو حد قال علي الجملة دي، هضحك فعلًا؟\" لو لأ، ما تقولهاش.", "خلي هزارك على نفسك أو على المواقف، مش على شكل حد أو أصله أو ضعفه.", "لو شفت وش حد اتغيّر بعد جملة، اعتذر فورًا وبسيطة: \"آسف، ما قصدتش أضايقك\".", "اختار شخص قريب واسأله بصراحة: \"في هزار مني بيضايقك؟\""], "mo": "لما حد يسكت أو يضحك ضحكة مجاملة بعد جملتك: اعتذر في نفس اللحظة قدام الناس لو كان قدامهم.", "q": [["يَٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ لَا يَسْخَرْ قَوْمٌۭ مِّن قَوْمٍ عَسَىٰٓ أَن يَكُونُوا۟ خَيْرًۭا مِّنْهُمْ وَلَا نِسَآءٌۭ مِّن نِّسَآءٍ عَسَىٰٓ أَن يَكُنَّ خَيْرًۭا مِّنْهُنَّ ۖ وَلَا تَلْمِزُوٓا۟ أَنفُسَكُمْ وَلَا تَنَابَزُوا۟ بِٱلْأَلْقَٰبِ ۖ بِئْسَ ٱلِٱسْمُ ٱلْفُسُوقُ بَعْدَ ٱلْإِيمَٰنِ ۚ وَمَن لَّمْ يَتُبْ فَأُو۟لَٰٓئِكَ هُمُ ٱلظَّٰلِمُونَ", "سُورَةُ الحُجُرَاتِ (11)"]], "s": [["وَيْلٌ لِلَّذِي يُحَدِّثُ فَيَكْذِبُ لِيُضْحِكَ بِهِ الْقَوْمَ وَيْلٌ لَهُ", "سنن أبي داود (4990) · حسن (الألباني)"], ["بحسب امرئ من الشر أن يحقر أخاه المسلم", "صحيح مسلم (2564)"], ["إن العبد ليتكلم بالكلمة من رضوان الله لا يلقي لها بالا يرفع الله بها درجات", "صحيح البخاري (6478)"]], "sl": [], "ru": [], "sf": 0}, "nh25": {"nm": "السكوت وقت الحاجة للكلام", "neg": 1, "why": "ساعات بنسكت خوف من الصدام أو من إننا نكون تقيلين. ده طبيعي. لكن في مواقف الكلمة الهادية بتحمي حق أو بتصلح حاجة. الهدف مش الخناقة، الهدف جملة واحدة محترمة.", "st": ["اعرف إيه المواقف اللي بتسكت فيها (الشغل؟ العيلة؟) وحضّر جملة قصيرة تتقال بهدوء.", "استخدم صيغة \"أنا\": \"أنا مش مرتاح للموضوع ده\" بدل \"إنت غلطان\".", "لو مش قادر في وقتها، قولها بعدين على انفراد: \"كنت عايز أقولك حاجة\".", "ابدأ بمواقف صغيرة، وزوّد الشجاعة بالتدريج."], "mo": "لما تحس إن في ظلم أو غلط وإنت ساكت: خد نفس وقول جملة واحدة بهدوء، ومش لازم تكسب النقاش.", "q": [["وَلْتَكُن مِّنكُمْ أُمَّةٌۭ يَدْعُونَ إِلَى ٱلْخَيْرِ وَيَأْمُرُونَ بِٱلْمَعْرُوفِ وَيَنْهَوْنَ عَنِ ٱلْمُنكَرِ ۚ وَأُو۟لَٰٓئِكَ هُمُ ٱلْمُفْلِحُونَ", "سُورَةُ آلِ عِمۡرَانَ (104)"], ["يَٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ ٱتَّقُوا۟ ٱللَّهَ وَقُولُوا۟ قَوْلًۭا سَدِيدًۭا", "سُورَةُ الأَحۡزَابِ (70)"], ["إِنَّ ٱللَّهَ يَأْمُرُ بِٱلْعَدْلِ وَٱلْإِحْسَٰنِ وَإِيتَآئِ ذِى ٱلْقُرْبَىٰ وَيَنْهَىٰ عَنِ ٱلْفَحْشَآءِ وَٱلْمُنكَرِ وَٱلْبَغْىِ ۚ يَعِظُكُمْ لَعَلَّكُمْ تَذَكَّرُونَ", "سُورَةُ النَّحۡلِ (90)"]], "s": [["الدين النصيحة", "صحيح مسلم (55)"], ["من رأى منكم منكرا فليغيره بيده فإن لم يستطع فبلسانه فإن لم يستطع فبقلبه", "صحيح مسلم (49)"]], "sl": [], "ru": [], "sf": 0}, "nh27": {"nm": "الكِبر", "neg": 1, "why": "الكبر مش معناه إنك وحش. غالبًا هو درع بيحمي إحساس بالنقص أو الخوف من الرفض. وإدراكك له أول خطوة، وتواضعك بيريّحك قبل ما يريّح غيرك.", "st": ["اعمل خدمة صغيرة ملهاش جمهور كل يوم: شيل حاجة، رتّب، ساعد حد من غير ما تقول.", "لما حد ينصحك أو يصححك، قول \"جزاك الله خير\" وبعدين فكّر في الكلام لوحدك.", "اكتب 3 حاجات في الأسبوع اتعلمتها من ناس \"أقل\" منك في الشهرة أو المنصب.", "تجنّب مقارنات الأفضلية في الكلام (\
