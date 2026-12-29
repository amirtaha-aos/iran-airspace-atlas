'use strict';
const D=window.PROJECT_DATA,$=id=>document.getElementById(id),A=new Map(D.airports.map(a=>[a.id,a])),E=D.events;
let lang=1,day=1,pick='',timer=null,mode='history',frame=0,filter='all',query='',province='',type='',sort='small',only=false;
const t=(fa,en)=>[fa,en][lang],n=(x,precision=0)=>x==null?'—':Number(x).toLocaleString(t('fa-IR','en-US'),{maximumFractionDigits:precision,minimumFractionDigits:precision}),pct=x=>x==null?'—':n(x,2)+t('٪','%');
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;');
const date=(i,fa=!lang,year=false)=>new Intl.DateTimeFormat(fa?'fa-IR-u-ca-persian':'en-GB',{timeZone:'UTC',day:'numeric',month:fa?'long':'short',...(year?{year:'numeric'}:{})}).format(new Date(D.days[i-1].date+'T12:00Z'));
const dual=i=>lang?date(i,false,true):date(i)+' · '+date(i,false);
const dayName=i=>t('روز ','Day ')+n(i),code=a=>a.iata||a.icao||a.id,name=a=>esc(lang?a.originalName:a.name);
const ref=(k,label='')=>'<a class="source" href="'+esc(D.sources[k][1])+'" target="_blank" rel="noopener noreferrer"><bdi>'+esc(label||D.sources[k][0])+'</bdi> ↗</a>';
const refs=ks=>'<div class="refs">'+ks.map(k=>ref(k)).join('')+'</div>';
const labels={approx:['تاریخ تقریبی','Approximate date'],strike:['حملهٔ گزارش‌شده','Reported strike'],report:['تاریخ گزارش','Report date'],claim:['اعلام طرف درگیر','Attributed claim'],image:['تاریخ تصویر','Image date'],context:['هوانوردی غیرنظامی','Civil aviation']};
const names={small_airport:['کوچک','Small'],medium_airport:['متوسط','Medium'],large_airport:['بزرگ','Large'],heliport:['بالگردگاه','Heliport'],closed:['بسته در فهرست','Listed closed']};
const norm=x=>(x||'').toLowerCase().replace(/ك/g,'ک').replace(/[يى]/g,'ی').replace(/[آأإ]/g,'ا').replace(/[\s\u200c\u064b-\u065f.-]/g,'');
const byAirport=id=>E.filter(e=>e.airport===id);
const indexes=new Map(D.airports.map(a=>[a.id,norm(Object.values(a).join(' ')+(a.id==='OIMM'?' مشهد ایران ایرتور Iran Airtour':a.id==='OIII'?' مهرآباد تهران ایران ایرتور Tehran Mehrabad':'') )]));
const symbols={plane:'M21 16v-2l-8-5V3a1 1 0 0 0-2 0v6l-8 5v2l8-2.5V19l-2 2v1l3-1 3 1v-1l-2-2v-5.5Z',search:'M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0',reset:'M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6',play:'M7 4v16l13-8Z',pause:'M8 5v14m8-14v14',right:'M9 5l7 7-7 7',left:'M15 5l-7 7 7 7',x:'M5 5l14 14M19 5 5 19',pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13 M15 9a3 3 0 1 0-6 0 3 3 0 1 0 6 0',plus:'M4 12h16M12 4v16',minus:'M4 12h16'};
const icon=k=>'<svg width="19" height="19" viewBox="0 0 24 24" fill="'+(['plane','play'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+symbols[k]+'"/></svg>';
const btn=(a,b,c='',extra='')=>'<button data-act="'+a+'" class="'+c+'" '+extra+'>'+b+'</button>';
const ib=(a,b,title,extra='')=>btn(a,icon(b),'icon','aria-label="'+title+'" title="'+title+'" '+extra);
const heading=(i,title,sub)=>'<div class="heading"><span class="num">'+(typeof i==='number'?'0'+i:i)+'</span><div><h2>'+title+'</h2><p>'+sub+'</p></div></div>';
const tag=e=>'<span class="tag '+e.kind+'">'+labels[e.kind][lang]+'</span>';
// Reading order, evidence summary and navigation
const covered=D.days.filter(z=>z.percent!=null);
const totals=rows=>{const sum=k=>rows.reduce((s,z)=>s+z[k],0),p=sum('scheduled'),q=sum('disrupted');return {p,q,rate:100*q/p}};
const allDays=totals(covered),weekA=totals(covered.slice(0,7)),weekB=totals(covered.slice(-7));
const peakOf=field=>covered.reduce((a,b)=>a[field]>=b[field]?a:b);
let metric='percent',largeText=false,tracking=false;
try{largeText=localStorage.getItem('atlas-large')==='yes'}catch{}
const routes=['overview','atlas','airspace','patterns','archive','gallery','airtour','fleet','mashhad','sources'];
Object.assign(symbols,{menu:'M3 5h18M3 12h18M3 19h18',trend:'M3 3v18h18M6 9l4-3 5 8 6-4',notice:'M12 2l9 4v6q-1 6-9 10Q4 18 3 12V6z M12 7v5m0 4h.01',lens:'M2 12q10-16 20 0-10 16-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z'});
function navTrack(){
 const active=routes.filter(id=>$(id).getBoundingClientRect().top<=document.querySelector('header').offsetHeight+75).pop()||routes[0];
 const key=window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-4?'sources':active;
 document.querySelectorAll('nav a').forEach(el=>{if(el.hash==='#'+key)el.setAttribute('aria-current','location');else el.removeAttribute('aria-current')});
 tracking=false;
}
function requestTrack(){if(!tracking){tracking=true;requestAnimationFrame(navTrack)}}
window.addEventListener('scroll',requestTrack,{passive:true});window.addEventListener('resize',requestTrack);
function menu(on){
 $('chapters').classList.toggle('open',on);
 $('menuBtn').setAttribute('aria-expanded',String(on));
 $('menuBtn').innerHTML=icon(on?'x':'menu')+t('فهرست','Menu');
}
document.addEventListener('click',e=>{if($('chapters')?.classList.contains('open')&&!e.target.closest('#menuBtn'))menu(false)},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('chapters')?.classList.contains('open')){menu(false);$('menuBtn').focus()}});
function textSize(){
 document.documentElement.classList.toggle('wideRead',largeText);
 $('sizeBtn').setAttribute('aria-pressed',String(largeText));
 const label=largeText?t('اندازهٔ عادی متن','Normal text'):t('بزرگ کردن نوشته‌ها','Larger text');
 $('sizeBtn').title=label;$('sizeBtn').setAttribute('aria-label',label);
 $('sizeBtn').innerHTML=largeText?'A−':'A+';
}
// Historical evidence by date. Capture dates, posting times and impact times are independent.
function openingBlock(){
 return `<details class="opsOpening"><summary>${t('خط زمانی روز اول · ساعت ایران','Day one · Iran local time')}</summary><div>${D.opening.map(([clock,h,note,keys])=>`<article><time dir="ltr">${clock}</time><div><b>${h[lang]}</b><p>${note[lang]}</p>${refs(keys)}</div></article>`).join('')}</div>
 <small>${t('ساعت پیام‌ها از زمان ثبت در تلگرام با افزودن ۳ ساعت و ۳۰ دقیقه به UTC به دست آمده است. ترتیب پخش نقشه صرفاً برای نمایش است.','Post times are UTC plus 3 hours 30 minutes. Map playback order is for presentation only.')}</small></details>`;
}
// Historical regional index. Country labels and named waters are not site or ship locations.
const rg=D.region;
const seaDays=[...new Set(rg.ships.flatMap(v=>v.records.map(r=>r[0])))].sort((a,b)=>a-b);
const regionalTitle=()=>t('پایگاه‌ها و ناوها','Bases and ships');
const rn=(p)=>p[lang];
const regionalLabel=(tab)=>tab==='sea'?t('شناورها','Ships'):t('پایگاه‌ها و مراکز پشتیبانی','Bases and support sites');
let regMode='land',regKey='',regChoice='',regDate=0,regClass='',regQuery='';
function regionButtons(){
 return `<div class="regionEntry"><div><b>${t('حضور آمریکا در منطقه','US regional presence')}</b><small>${t('۲۸ فوریه تا ۸ آوریل ۲۰۲۶ · شواهد تاریخی','28 Feb – 8 Apr 2026 · Historical evidence')}</small></div>
 ${btn('regionOpen',icon('pin')+regionalLabel('land')+' <b>'+n(rg.land.length)+'</b>','','data-key="land"')}
 ${btn('regionOpen',t('محدودهٔ ناوها','Ship regions')+' <b>'+n(rg.ships.length)+'</b>','','data-key="sea"')}</div>`;
}
function regionalBrief(){
 const records=rg.ships.slice(0,4).flatMap(v=>v.records.filter(r=>r[0]===day).map(r=>[v,r]));
 if(!records.length)return '';
 return `<div class="regBrief"><b>${t('محدودهٔ گزارش‌شده در این روز','Area reported on this date')}</b>
 ${records.map(([v,r])=>`<div><bdi dir="ltr">${v.code}</bdi> · ${rn(v.name)} · ${rn(rg.seas[r[1]])}</div>`).join('')}
 ${btn('regionOpen',t('گزارش دریایی و منابع','Naval report and sources'),'','data-key="dated"')}</div>`;
}
function regionLaunch(key){
 stop();
 regMode=key==='land'?'land':'sea';regClass=regKey=regChoice=regQuery='';
 regDate=key==='dated'&&seaDays.includes(day)?day:0;
 const el=$('regional');
 el.innerHTML=`<div class="rgTop"><div><small dir="ltr">28 FEB — 08 APR 2026</small><h2 id="regTitle">${regionalTitle()}</h2></div>${ib('close','x',t('بستن','Close'))}</div>
 <div class="rgFilters"><div class="regTabs">${['land','sea'].map(k=>btn('regTab',regionalLabel(k),'','data-key="'+k+'"')).join('')}</div>
 <input id="rgSearch" type="search" autocomplete="off" placeholder="${t('جست‌وجوی نام، کشور یا کد','Search names, countries or codes')}" aria-label="${t('جست‌وجو در گزارش‌ها','Search reports')}">
 <select id="rgSelect" aria-label="${t('نوع گزارش','Report type')}"></select>
 <select id="rgWhere" aria-label="${t('کشور یا تاریخ','Country or date')}"></select>${btn('regClear',icon('reset')+t('پاک‌کردن','Reset'))}</div>
 <div class="rgBody"><section class="rgVisual"><div id="rgMap"></div><div id="rgFoot"></div></section><section class="rgIndex"><div id="rgCount" aria-live="polite"></div><div id="rgRows" tabindex="0"></div></section></div>`;
 $('rgSearch').oninput=e=>{regQuery=norm(e.target.value);regChoice=regKey='';if(regMode==='land')$('rgWhere').value='';regionRender()};
 $('rgSelect').onchange=e=>{regClass=e.target.value;regChoice=regKey='';if(regMode==='land')$('rgWhere').value='';regionRender()};
 $('rgWhere').onchange=e=>{regKey=regChoice='';if(regMode==='land')regKey=e.target.value;else regDate=+e.target.value;regionRender()};
 regionFilters();el.showModal();
}
function regionFilters(){
 const naval=regMode==='sea';
 $('regional').querySelectorAll('[data-act=regTab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===regMode)));
 const opt=(k,v)=>`<option value="${k}">${esc(v)}</option>`;
 $('rgSearch').value='';
 $('rgSelect').innerHTML=opt('',naval?t('همهٔ شناورها','All ship types'):t('همهٔ شواهد','All evidence'))+(naval?rg.kinds:rg.levels).map((a,i)=>opt(i,rn(a))).join('');
 $('rgWhere').innerHTML=naval?opt(0,t('کل دوره','Full period'))+seaDays.map(i=>opt(i,dayName(i)+' · '+date(i))).join(''):opt('',t('همهٔ کشورها و مناطق','All countries and areas'))+Object.keys(rg.countries).sort((a,b)=>rn(rg.countries[a]).localeCompare(rn(rg.countries[b]),lang?'en':'fa')).map(k=>opt(k,rn(rg.countries[k]))).join('');
 $('rgWhere').value=naval?String(regDate):'';
 regionRender();
}
function regionReset(mode){
 regMode=mode;regChoice=regQuery=regClass=regKey='';regDate=0;regionFilters();
}
function regFilter(key){
 regKey=regKey===key?'':key;regChoice='';
 if(regMode==='land')$('rgWhere').value=regKey;
 regionRender();
}
const regionalPaths={};
function regionGeometry(naval){
 const project=([x,y])=>naval?[(x-9)*10,(51-y)*10]:[(x-25)*19.5,(41-y)*21];
 if(!regionalPaths[regMode]){
  const countries=[];
  for(const [id,polys] of D.countryShapes){
   let path='';
   for(const poly of polys)for(const ring of poly){
    const pts=ring.map(project);
    if(pts.every(p=>p[0]<0)||pts.every(p=>p[0]>800)||pts.every(p=>p[1]<0)||pts.every(p=>p[1]>540))continue;
    path+='M'+pts.map(([x,y])=>x.toFixed(1)+' '+y.toFixed(1)).join('L')+'Z';
   }
   if(path)countries.push([id,path]);
  }
  regionalPaths[regMode]=countries;
 }
 return [project,regionalPaths[regMode]];
}
function regDiagram(entries){
 const naval=regMode==='sea',areas=naval?rg.seas:rg.countries;
 const [project,shapes]=regionGeometry(naval);
 const groups={};
 for(const a of entries){
  if(naval&&regChoice&&a.code!==regChoice)continue;
  const keys=naval?new Set(a.records.map(r=>r[1])):[a.country];
  for(const key of keys)groups[key]=(groups[key]||0)+1;
 }
 const selected=key=>regKey===key||(naval&&regChoice&&entries.some(v=>v.code===regChoice&&v.records.some(r=>r[1]===key)));
 const regionShapes=shapes.map(([k,path])=>`<path class="${k==='364'?'iran ':''}${!naval&&groups[k]?'host ':''}${selected(k)?'selected':''}" d="${path}" fill-rule="evenodd"/>`).join('');
 const anchors={'682':[44,23],'414':[47.5,29.3],'048':[50.5,26.1],'634':[51.3,25.3],'784':[54.4,23.7],'512':[56.5,20.8],'400':[36.6,31.2],'376':[35,31.6],'368':[43.5,33.3],'792':[34.5,39.1],'196':[33.1,35.1]};
 let marks='',outside='';
 for(const [k,count] of Object.entries(groups)){
  const [fa,en,x,y]=areas[k],name=t(fa,en);
  if(x==null){outside+=btn('regArea',name+' · '+n(count),'','data-key="'+k+'" aria-pressed="'+selected(k)+'"');continue}
  const picked=selected(k),wide=naval?174:138;
  let leader='';
  if(naval)leader=`<ellipse cx="${x}" cy="${y}" rx="70" ry="44" class="rgArea"/>`;
  else{
   const [sx,sy]=project(anchors[k]);leader=`<path d="M${sx} ${sy} L${x} ${y}" class="rgLeader"/>`;
  }
  marks+=`<g role="button" tabindex="0" data-area="${k}" aria-label="${name} · ${n(count)}" aria-pressed="${picked}" class="rgMark ${picked?'selected':''}">${leader}
   <rect rx="6" x="${x-wide/2}" y="${y-19}" width="${wide}" height="38"/>
   <text direction="${t('rtl','ltr')}" x="${x}" y="${y+6}" text-anchor="middle" font-size="${name.length>14?15:18}">${name} · ${n(count)}</text></g>`;
 }
 const [tx,ty]=project([54,32.6]);
 $('rgMap').innerHTML=`<svg dir="ltr" viewBox="0 0 800 540" aria-label="${regionalLabel(regMode)}" role="group"><g class="rgGround">${regionShapes}</g><text class="rgIR" text-anchor="middle" x="${tx}" y="${ty}">${t('ایران','IRAN')}</text>${marks}</svg><span dir="ltr">Natural Earth · 1:110m</span>`;
 $('rgMap').querySelectorAll('[data-area]').forEach(g=>{
  g.onclick=()=>regFilter(g.dataset.area);
  g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();regFilter(g.dataset.area)}};
 });
 const message=naval?t('عدد، تعداد شناورهای گزارش‌شده در هر پهنه است. نام ناو را برای انتخاب آن بزنید. تاریخ‌ها مربوط به گزارش‌های منتخب‌اند و فاصلهٔ بین آن‌ها نامعلوم است.','Select a vessel name to isolate it. Counts are by sea area. Report dates are snapshots with gaps between them.'):t('برای دیدن مراکز هر کشور، نام آن را انتخاب کنید. فهرست شامل مراکز پشتیبانی بیرون منطقه هم هست. استقرار به‌تنهایی نقش در حمله را ثابت نمی‌کند.','Select a country to see its sites. The list includes support beyond the region. Presence alone does not establish participation.');
 $('rgFoot').innerHTML=`<p>${message}</p>${outside?`<b>${naval?t('گزارش کلی یا خارج از قاب','General or off-map reports'):t('مراکز خارج از قاب نقشه','Sites beyond the map')}</b><div>${outside}</div>`:''}`;
}
function regionRender(){
 const naval=regMode==='sea';
 const rows=naval?rg.ships.map(b=>({...b,records:b.records.filter(r=>!regDate||r[0]===regDate)})).filter(b=>b.records.length):rg.land;
 const set=rows.filter(b=>{
  if(regClass!==''&&+regClass!==(naval?b.kind:b.level))return false;
  const terms=naval?[...b.name,'USS '+b.name[1],b.code,...b.records.flatMap(r=>rg.seas[r[1]].slice(0,2))]:[...b.name,...rg.countries[b.country].slice(0,2)];
  return !regQuery||terms.some(v=>norm(v).includes(regQuery));
 });
 const shown=set.filter(b=>(!regChoice||b.code===regChoice)&&(!regKey||(naval?b.records.some(r=>r[1]===regKey):b.country===regKey)));
 regDiagram(set);
 const selected=regChoice|| (regKey?rn((naval?rg.seas:rg.countries)[regKey]):'');
 const dateLabel=naval?(regDate?dual(regDate):t('کل دوره','Full period')):t('کل دوره','Full period');
 $('rgCount').innerHTML=`<b>${n(shown.length)} ${naval?t('شناور','ships'):t('مرکز','sites')} · ${dateLabel}</b>${selected?btn(regChoice?'regShip':'regArea',selected+' ×','','data-key="'+(regChoice||regKey)+'"'):''}`;
 $('rgRows').innerHTML=shown.map(b=>{
  if(!naval)return `<article><div><span class="rgBadge level${b.level}">${rn(rg.levels[b.level])}</span><b>${rn(rg.countries[b.country])}</b></div><h3>${rn(b.name)}</h3>${lang?'':`<small dir="ltr">${b.name[1]}</small>`}<p>${rn(b.detail)}</p>${refs(b.refs)}</article>`;
  const log=b.records.filter(r=>!regKey||r[1]===regKey);
  const links=[...new Set(log.flatMap(r=>r.slice(2)))];
  const note=b.code==='LHA-7'?t('در ۲۳ مارس توقف در دیه‌گو گارسیا ثبت شد. گزارش‌های بعدی فقط حوزهٔ سنتکام را مشخص می‌کنند.','A Diego Garcia port call was reported on 23 March. Later reports identify only the CENTCOM area.'):b.kind===3?t('بحرین فقط محل استقرار ثبت‌شده است. از آن نمی‌توان جای کشتی را در روز گزارش تعیین کرد.','Bahrain is the home base. That entry does not locate the vessel on the report date.'):b.kind===2?t('منطقهٔ گروه یا ناوشکن در گزارش هفتگی. تاریخ‌ها مربوط به گزارش‌اند.','Group or destroyer area in the weekly report. Dates are report dates.'):b.kind===1?t('گزارش ۱۸ مارس ورود به اقیانوس هند را شرح می‌دهد. گزارش‌های بعدی حوزهٔ سنتکام را ذکر می‌کنند.','The 18 March report describes entry into the Indian Ocean. Later reports identify the CENTCOM region.'):b.code==='CVN-78'?t('روز اول برآورد منطقه‌ای است. کرت و اسپلیت توقف‌های تعمیراتی‌اند.','Day one is regional context. Crete and Split are repair calls.'):t('محدوده در تاریخ گزارش‌های منتخب.','Area as of the selected reports.');
  return `<article class="${b.code===regChoice?'rgPicked':''}"><div><span class="rgBadge">${rn(rg.kinds[b.kind])}</span><bdi dir="ltr">${b.code}</bdi></div>
  ${btn('regShip',rn(b.name),'shipPick','data-key="'+b.code+'" aria-pressed="'+(b.code===regChoice)+'"')}
  <small dir="ltr">USS ${b.name[1]}</small>
  <div class="rgHistory">${log.map(([i,k])=>btn('regDate',`<b>${date(i)}</b> · ${rn(rg.seas[k])}`,'','data-day="'+i+'"')).join('')}</div>
  <p>${note}</p>${refs(links)}</article>`;
 }).join('')||`<p>${t('با این فیلتر گزارشی پیدا نشد.','No matching report for this selection.')}</p>`;
 $('rgRows').scrollTop=0;
}


function shipLog(){
 return `<details class="shipLog"><summary>${t('شناورهای آمریکایی در گزارش‌ها','US ships in the reporting')}<span dir="ltr">CVN-72  /  CVN-78  /  LHA-7</span></summary>
 <div>${D.vessels.map(([code,name,where,note,days,keys])=>`<article><small dir="ltr">${code}</small><h3>${name[lang]}</h3><b>${where[lang]}</b><p>${note[lang]}</p><div>${days.map(i=>btn('shipDay',dayName(i),'','data-day="'+i+'"')).join('')}</div>${refs(keys)}</article>`).join('')}</div>
 <p>${t('روزها تاریخ شواهد منتخب‌اند. جای نمادها تقریبی است. هیچ‌یک از این پروازها به فرودگاه مشخصی نسبت داده نشده است.','Dates refer to selected records. Map symbols show regions. No individual flight has been assigned to a specific airport.') } ${ref('groups')}</p></details>`;
}
function facilityView(id,button=true){
 const f=D.facility[day]?.[id];if(!f)return '';
 const classText=f.claim?t('ادعا','Claim'):t('گزارش','Report');
 return `<article class="facilityCard"><div class="facMeta"><b>${eventCity(id)} · ${classText}</b><span>${f.when[lang]}</span></div>
 <h4>${f.part[lang]}</h4><p>${f.use[lang]}</p>
 ${button?btn('checkPhoto',icon('lens')+t('تحلیل تصویر','Image analysis'),'checkPhoto','data-id="'+id+'"'):''}
 <details><summary>${t('گزارش و منابع','Evidence and sources')}</summary><p>${E.find(e=>e.day===day&&e.airport===id&&e.pulse).body[lang]}</p>${refs(f.refs)}</details></article>`;
}
function dayEvidenceBlock(i){
 const trip=i===28?`<article class="facilityCard"><h4>${D.vessels[2][1][lang]} · LHA-7</h4><p>${D.vessels[2][3][lang]} ${ref('trip')}</p></article>`:'';
 return (i===1?openingBlock():'')+aviationContext(i)+trip+extraRoles(i);
}
function diffPanel(){
 return `<div id="diffView" hidden>
 <div class="diffFrame"><img alt="${t('تصویر پس از تاریخ گزارش','Post-event view')}" src="${currentPhotos()[1].src}"><svg id="diffLayer" aria-hidden="true" viewBox="0 0 640 420"></svg></div>
 <div class="diffText">${facilityView(activeSite,false)}
 <h4>${t('تفاوت ظاهری دو برداشت','Visible differences between captures')}</h4>
 <p>${t('خانه‌های زرد تغییر روشنایی را نشان می‌دهند. رنگ پررنگ‌تر یعنی اختلاف بیشتر. ابر، سایه، خودرو و تغییر فصل هم می‌توانند چنین اثری ایجاد کنند.','Yellow cells indicate brightness differences. Stronger colour means more change. Clouds, shadows, vehicles and seasonal shifts can have the same effect.')}</p>
 <label>${t('حساسیت نمایش','Display sensitivity')}<input type="range" min="0" max="100" value="60" id="diffSense"></label>
 <div class="diffLegend"><span>${t('کم','Low')}</span><i></i><span>${t('زیاد','High')}</span>${btn('diffToggle',t('پنهان کردن لایه','Hide layer'),'','aria-pressed="true"')}</div>
 <p id="diffStat" aria-live="polite"></p>${btn('recalcDiff',t('پردازش مجدد دو عکس','Reprocess both images'),'checkPhoto')}
 <details><summary>${t('روش پردازش و محدودیت‌ها','Method and limitations')}</summary><p>${t('روشنایی دو عکس با میانه و صدک‌های ۲۰ و ۸۰ متعادل شد. پس از هم‌ترازی و هموارسازی، میانگین اختلاف مطلق در ۳۲ × ۲۱ خانه محاسبه شد. آستانه با لغزنده تغییر می‌کند. این محاسبه نوع سازه، علت یا درصد تخریب را تعیین نمی‌کند.','Brightness is normalised using the median and 20th and 80th percentiles. After alignment and smoothing, mean absolute differences are computed in a 32 × 21 grid. The slider changes the threshold. This does not identify buildings, causes or damage percentages.')}</p></details>
 </div></div>`;
}
function drawDiff(){
 const layer=$('diffLayer'),keys=D.stagePairs[day][activeSite],grid=D.changes[keys.join('-')];
 const cut=105-Number($('diffSense').value);
 let count=0;
 layer.innerHTML=grid.map((v,i)=>{
  if(v<cut)return '';
  count++;
  return `<rect x="${i%32*20}" y="${Math.floor(i/32)*20}" width="20" height="20" fill="#ffbf29" opacity="${Math.min(.83,.22+(v-cut)/105)}"/>`;
 }).join('');
 const hint=currentPhotos()[0].res!==currentPhotos()[1].res?t('وضوح دو برداشت یکسان نیست.','Image resolutions differ.'):t('این عدد مساحت خسارت نیست.','This count does not measure damage.');
 $('diffStat').textContent=(lang?count+' of 672 cells above threshold. ':n(count)+' خانه از '+n(672)+' خانه به آستانه رسیده‌اند. ')+hint;
}

function otherFacility(e){
 if(e.pulse||e.kind==='context')return '';
 const other={
 '3OISS':t('کاربری ساختمان از تصویر روشن نیست.','The building’s use is unresolved.'),
 '4OITT':t('باند برای نشست و برخاست است. تاریخ عکس، ساعت اصابت را مشخص نمی‌کند.','The runway is used for takeoffs and landings. The image date does not time the impact.'),
 '6OIBB':t('کاربری انبار برای نگهداری اقلام است. شناسایی این ساختمان به‌عنوان انبار قطعی نیست.','Stores hold supplies. The building’s identification as a store is uncertain.'),
 '7OIAD':t('کاربری انبار برای ساختمان محل انفجار فقط یک احتمال است.','Use as a storage building is tentative.'),
 '7OISS':t('سی‌۱۳۰ هواپیمای ترابری برای جابه‌جایی نفر و بار است.','C-130s are transports for passengers and cargo.'),
 '8OIII':t('ساعت ۱۴:۵۰ زمان تصویربرداری از محوطه است. اپرون برای توقف و خدمات زمینی است.','14:50 is the capture time. The apron is used for parking and ground services.'),
 '9OIFM':t('مسیر خزش برای حرکت زمینی بین باند و محل توقف استفاده می‌شود.','Taxiways connect the runway with the stands for ground movement.'),
 '12OIII':t('جایگاه‌ها برای توقف و خدمات‌رسانی به هواپیما هستند.','Stands are used for parking and servicing aircraft.'),
 '12OIAW':t('فوکرهای گزارش‌شده برای حمل مسافر در خطوط منطقه‌ای به کار می‌روند.','These Fokkers are used for regional passenger service.'),
 '12OIKK':t('ویدئو هواپیماها را نشان می‌دهد. کاربری تأسیسات آسیب‌دیده معلوم نیست.','The footage shows aircraft. The function of any damaged facility is unknown.'),
 '17OIII':t('کاربری هواپیمای دولتی در این گزارش، جابه‌جایی مقام‌هاست.','The government jet is described as official transport.'),
 '30OIMM':t('مخازن برای ذخیرهٔ سوخت هواپیما هستند. تاریخ حمله در منابع ۲۸ یا ۲۹ مارس آمده است.','The tanks store aviation fuel. Sources differ between 28 and 29 March.')
 };
 return other[e.day+e.airport]||t('بخش آسیب‌دیده از این گزارش قابل تعیین نیست.','This report does not establish which facility was affected.');
}
function archiveRole(e){
 const f=e.pulse?D.facility[e.day]?.[e.airport]:null;
 const note=f?f.when[lang]+' · '+f.use[lang]:otherFacility(e);
 return note?`<p class="roleText">${note}</p>`:'';
}
function extraRoles(i){
 const entries=E.filter(e=>e.day===i&&otherFacility(e));
 if(!entries.length)return '';
 return `<details class="otherRoles"><summary>${t('جزئیات گزارش‌های دیگر و کاربری بخش‌ها','Other reports and facility uses')}</summary>${entries.map(e=>`<div><b>${e.title[lang]}</b>${archiveRole(e)}${refs(e.refs)}</div>`).join('')}</details>`;
}

async function recalcDiff(b){
 const panel=$('diffView');
 const frames=Array.from($('pairDialog').querySelectorAll('figure img'));
 const key=D.stagePairs[day][activeSite].join('-');
 const W=640,H=420,plane=W*H;
 
 b.disabled=true;b.textContent=t('در حال پردازش…','Processing…');
function normalize(img){
 const hist=new Uint32Array(256);
 for(const x of img)hist[x]++;
 const q=p=>{let s=0;for(let i=0;i<256;i++){s+=hist[i];if(s>=p*plane)return i}};
 const med=q(.5),spread=Math.max(26,q(.8)-q(.2));
 return Float32Array.from(img,v=>Math.min(2,Math.max(-2,(v-med)/spread)));
}
function compare(a,b){
 let best=Infinity,off=0;
 for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){
  let delta=dy*W+dx,e=0;
  for(let y=8;y<H-8;y+=5)for(let x=8;x<W-8;x+=5){
   const k=y*W+x;e+=Math.min(.8,Math.abs(a[k+delta]-b[k]));
  }
  if(e<best){best=e;off=delta}
 }
 const score=[];
 for(let j=0;j<21;j++)for(let i=0;i<32;i++){
  let total=0,count=0;
  for(let y=Math.max(5,j*20);y<Math.min(H-5,j*20+20);y+=2)
   for(let x=Math.max(5,i*20);x<Math.min(W-5,i*20+20);x+=2){
    let delta=0;
    for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){
     const idx=(y+v)*W+x+u;
     delta+=a[idx+off]-b[idx];
    }
    total+=Math.min(1.5,Math.abs(delta)/9);count++;
   }
  score.push(Math.round(100*total/count));
 }
 return score;
}

 try{
  const c=document.createElement('canvas');c.width=W;c.height=H;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  await Promise.all(frames.map(img=>img.decode()));
  if(!panel.isConnected)return;
  const imgs=frames.map(img=>{
   ctx.drawImage(img,0,0,W,H);
   const p=ctx.getImageData(0,0,W,H).data;
   const gray=new Uint8ClampedArray(plane);
   for(let j=0;j<plane;j++)gray[j]=.299*p[j*4]+.587*p[j*4+1]+.114*p[j*4+2];
   return normalize(gray);
  });
  D.changes[key]=compare(imgs[0],imgs[1]);drawDiff();
  b.textContent=t('پردازش دوباره انجام شد','Recalculated');
 }catch(err){
  b.textContent=t('استفاده از محاسبهٔ ذخیره‌شده','Using saved result');
 }finally{b.disabled=false}
}

function goalSummary(){
 return `<summary>${t('هدف پروژه و راهنمای ارائه','Project brief and presentation guide')}</summary><div class="goalGrid"><article><h3>${t('پیامدهای حمله','Effects of the attacks')}</h3><p>${t('خسارت گزارش‌شده به باند، برج، آشیانه و هواپیماها را در تحلیل هر روز ببینید. مقایسهٔ عکس‌ها تاریخ برداشت مستقل دارد.','Daily analysis covers reported damage to runways, towers, shelters and aircraft. Image captures have their own dates.')}</p><a href="#atlas">${t('نقشه و تصاویر روزانه','Daily map and imagery')} ↗</a></article><article><h3>${t('مشکلات پیش رو','Future challenges')}</h3><p>${t('بازگشت فعالیت به ارزیابی ایمنی، ترمیم زیرساخت، آماده‌بودن ناوگان و رفع محدودیت حریم هوایی وابسته است. کاهش ظرفیت می‌تواند سفر، بار هوایی و اتصال منطقه‌ای را تحت فشار بگذارد.','Recovery depends on safety assessments, infrastructure repairs, fleet availability and airspace access. Reduced capacity can affect travel, cargo and regional connectivity.')}</p><a href="#sources">${t('پیامدها و روش بررسی','Outlook and methods')} ↗</a></article><article><h3>${t('مقایسه با سال‌های قبل','Comparison with earlier years')}</h3><p>${t('در بخش پروازها، آمار روزانهٔ ۲۰۲۶، مقایسهٔ ظرفیت با ۲۰۲۵ و آمار لغوهای ۲۰۲۴ و ۲۰۲۵ را با تعریف و محدودهٔ جغرافیایی هر مجموعه ببینید.','The flights section includes 2026 daily data, a capacity comparison with 2025 and cancellation data for 2024 and 2025, each with its geography and definition.')}</p><a href="#airspace">${t('آمار، نمودار و منابع','Data, charts and sources')} ↗</a></article></div>`;
}

function atlasHero(){
 const facts=[[D.days.length,t('روز در خط زمان','days on the timeline')],[D.airports.length,t('محل قابل جست‌وجو','searchable sites')],[D.events.length,t('گزارش منتخب','selected reports')]];
 const chapters=[['atlas','pin',t('کجا و چه روزی؟','Where and when?'),t('رویدادها، عکس‌ها و منابع روی نقشه','Dated reports, images and sources on the map')],['airspace','trend',t('پروازها چه تغییری کردند؟','How did flights change?'),t('روند روزانه و مقایسه با سال‌های قبل','Daily trends and comparisons with earlier years')],['sources','notice',t('بعد از جنگ چه می‌شود؟','What comes after the conflict?'),t('پیامدها، موانع بازگشت و حدود شواهد','Effects, recovery challenges and evidence limits')]];
 return `<div class="heroCopy"><div class="heroKicker">${t('فرودگاه‌ها · پروازها · شواهد','AIRPORTS · FLIGHTS · EVIDENCE')}</div><h1>${t('۴۰ روز','40 days')}<br><span>${t('روایت آسمان ایران','of Iran’s skies')}</span></h1><p>${t('از نخستین گزارش‌های حمله تا آتش‌بس؛ ببینید چه اتفاقی برای فرودگاه‌ها افتاد، پروازها چطور تغییر کردند و بازگشت آن‌ها به چه وابسته است.','From the first strike reports to the ceasefire: explore what happened to airports, how flights changed and what recovery depends on.')}</p><div class="heroActions">${btn('heroShow',icon('play')+t('شروع ارائهٔ ۴۰روزه','Start the 40-day presentation'),'heroPrimary')}<a class="heroSecondary" href="#atlas">${t('خودم بررسی می‌کنم','Explore at my own pace')}${icon(t('left','right'))}</a></div><div class="heroPeriod"><bdi>${t('۹ اسفند ۱۴۰۴ — ۱۹ فروردین ۱۴۰۵','28 FEB — 8 APR 2026')}</bdi><span>${t('مرور تاریخی · فارسی / English','HISTORICAL REVIEW · فارسی / ENGLISH')}</span></div></div><aside class="heroNotebook" aria-label="${t('راهنمای شروع پژوهش','Research starting points')}"><div class="notebookTop"><span dir="ltr">IRAN AIRSPACE ATLAS</span><b>${t('دفتر پژوهش','RESEARCH NOTES')}</b></div><div class="notebookTitle"><small>${t('سه پرسش، یک روایت','THREE QUESTIONS, ONE STORY')}</small><h2>${t('از اینجا شروع کنید','Start with the story')}</h2></div><div class="notebookChapters">${chapters.map(([id,ic,h,p],i)=>`<a href="#${id}"><span class="chapterIcon">${icon(ic)}</span><div><b>${h}</b><small>${p}</small></div><span class="chapterArrow">${icon(t('left','right'))}</span></a>`).join('')}</div><div class="notebookFacts">${facts.map(([v,k])=>`<div><b>${n(v)}</b><small>${k}</small></div>`).join('')}</div><a class="notebookCoverage" href="#coverage"><i></i><span>${t('آمار پرواز برای ۳۸ روز از ۴۰ روز موجود است','Flight figures cover 38 of the 40 days')}</span>${icon(t('left','right'))}</a></aside>`;
}

// Research additions: dated safety context is distinct from NOTAMs and strike reports.
function aviationContext(i){
 return (D.aviationContext||[]).filter(r=>r.day===i).map(r=>`<article class="aviationContext"><small>${t('زمینهٔ هوانوردی این روز','Aviation context for this date')}</small><h4>${r.title[lang]}</h4><p>${r.body[lang]}</p>${refs(r.refs)}</article>`).join('');
}
function annualComparison(){
 const prior=D.priorYears,delta=100*(prior[1].cancelled/prior[0].cancelled-1);
 return `<div class="annualCompare"><h3>${t('مقایسهٔ سالانه با تعریف یکسان','Prior years, using the same measure')}</h3><p>${t('لغو رسمی در خاورمیانه و آفریقا، در کل ماه مارس','Official cancellations in the Middle East and Africa, full month of March')}</p><div class="priorBars">${prior.map(r=>`<div><span>${r.period[lang]}</span><div><i style="width:${100*r.cancelled/prior[1].cancelled}%"></i></div><b>${n(r.cancelled)}</b>${ref(r.ref,t('گزارش اصلی','Source report'))}</div>`).join('')}</div><p class="compareTake">${t('در مارس ۲۰۲۵، لغوها نسبت به مارس ۲۰۲۴ حدود <b>'+n(delta,1)+'٪ بیشتر</b> بود.','March 2025 recorded <b>'+n(delta,1)+'% more</b> cancellations than March 2024.')} ${t('این تغییر مربوط به دو سال پیش از دورهٔ این پروژه است.','This change concerns the two years preceding this project’s period.')}</p><div class="capacityCompare"><b>${t('۲۰۲۶ در برابر ۲۰۲۵','2026 versus 2025')}</b><strong>${t('۵۲٪ کاهش پرواز','52% fewer flights')}</strong><p>${t('پروازهای انجام‌شدهٔ شرکت‌های مستقر در خاورمیانه، ۱ تا ۲۲ مارس.','Operated flights by Middle East domiciled airlines, 1–22 March.')} ${ref('yoy')}</p></div><p class="comparisonLimit">${t('نمودار روزانهٔ ۲۰۲۶، خروجی فرودگاه‌های خاورمیانه و «لغو یا انجام‌نشدن» را می‌شمارد. داده‌های ۲۰۲۴ و ۲۰۲۵ آفریقا را هم شامل می‌شوند و فقط لغو رسمی‌اند. درصد رشد لغوهای ۲۰۲۶ را از ترکیب این مجموعه‌ها محاسبه نمی‌کنیم.','The 2026 daily chart covers Middle East airport departures and includes no-flies. The 2024 and 2025 figures include Africa and official cancellations only. These series cannot establish a 2026 cancellation growth rate.')}</p></div>`;
}
function advisoryHistory(){
 const rows=D.aviationContext.filter(r=>r.category==='CZIB');
 return `<div class="advisoryHistory"><h4>${t('هشدارهای ایمنی تاریخ‌دار، جدا از نوتام','Dated safety advisories, separate from NOTAMs')}</h4><p>${t('CZIB ارزیابی خطر پرواز است. این هشدار اروپایی، دستور بسته‌شدن حریم هوایی ایران یا نوتام روزانه نیست.','A CZIB communicates flight risk. An EASA advisory is distinct from an Iranian airspace closure order or a daily NOTAM.')}</p>${rows.map(r=>`<article><time>${dual(r.day)}</time><div><b>${r.title[lang]}</b><p>${r.body[lang]}</p>${refs(r.refs)}</div></article>`).join('')}</div>`;
}
function evidenceCoverage(){
 const distinct=fleet.filter(r=>!r.alias),tracks=distinct.filter(r=>r.legs.length).length,pairs=Object.values(D.stagePairs).reduce((s,r)=>s+Object.keys(r).length,0);
 const rows=[
 ['airspace',t('آمار روزانهٔ منطقه','Regional daily flight figures'),n(covered.length)+' / '+n(D.days.length),t('۷ و ۸ آوریل در جدول منتشرشدهٔ سیریوم وجود ندارند. خانهٔ خالی به معنی صفر نیست.','7 and 8 April are absent from Cirium’s published daily table. A blank is not zero.')],
 ['archive',t('گزارش‌های فرودگاهی','Airport reports'),n(E.length)+t(' ردیف',' entries'),t('۱۹ محل در گزارش‌های منتخب آمده‌اند. چند خبر ممکن است به یک حمله اشاره کنند و ساعت همهٔ اصابت‌ها معلوم نیست.','Selected reports cover 19 sites. Entries may overlap, and exact impact times are not always available.')],
 ['atlas',t('عکس‌های قبل و بعد در ارائه','Before-and-after presentation images'),n(pairs)+t(' مقایسه',' comparisons'),t('در ۱۵ روز و ۱۱ فرودگاه. تاریخ برداشت از تاریخ حمله جداست. وضوح ۱۰ یا ۳۰ متر برای خواندن رجیستر کافی نیست.','Across 15 days and 11 airports. Capture dates differ from incident dates. Imagery at 10 or 30 metres cannot resolve registrations.')],
 ['airspace',t('متن نوتام‌ها','NOTAM texts'),n(D.notams.length)+t(' بازنشر',' reproductions'),t('هر سه برای روز اول‌اند. بقیهٔ روزها گزارش وضعیت داریم، نه آرشیو کامل متن نوتام.','All three relate to day one. Other dates use status reports, not a complete original NOTAM archive.')],
 ['fleet',t('رد پرواز ایران‌ایرتور','Iran Airtour flight traces'),n(tracks)+' / '+n(distinct.length),t('۳ بدنه رد ثبت‌شده دارند. آخرین پرواز واقعی هر بدنه و حضور آن در مشهد در لحظهٔ شروع محدودیت احراز نشده است.','Three airframes have recovered traces. Actual final flights and presence at Mashhad at the closure cutoff remain unverified.')],
 ['mashhad',t('شناسایی شرکت در مشهد','Airline identification at Mashhad'),n(D.mashhad.length)+t(' برداشت',' scenes'),t('نشانه‌های روی تصویر محل‌اند، نه هواپیمای شناسایی‌شده. رنگ دم و شمارهٔ ثبت در این برداشت‌ها خوانا نیست.','Markers identify locations, not airframes. Tail colours and registrations cannot be resolved in these scenes.')],
 ['atlas',t('پایگاه‌ها و شواهد دریایی','Bases and naval evidence'),n(D.region.land.length)+' / '+n(D.region.ships.length),t('۳۲ مرکز و ۲۴ شناور در فهرست‌اند. ناوها با پهنهٔ گزارش‌شده و سن شاهد نمایش داده می‌شوند. برای روزهای بین دو گزارش، موقعیت تازه‌ای ساخته نمی‌شود.','The index covers 32 sites and 24 vessels. Ship markers show reported regions and evidence age. Positions between reports are not interpolated.')]
 ];
 return `<div id="coverage" class="coveragePanel"><div class="coverageHeading"><div><small>${t('شفافیت داده‌ها','DATA COVERAGE')}</small><h3>${t('چه می‌دانیم، کجا هنوز مدرک کم است؟','What is known, and where are the gaps?')}</h3></div>${webMode?`<a download href="research-coverage.csv">${t('دانلود وضعیت داده‌ها','Download coverage')} ↓</a>`:''}</div><div class="coverageRows">${rows.map(([id,h,value,body])=>`<article><div><h4>${h}</h4><b>${value}</b></div><p>${body}</p><a href="#${id}">${t('بررسی این بخش','Inspect this section')} ↗</a></article>`).join('')}</div><p class="coverageDate">${t('بازبینی منابع تکمیلی: ۸ دی ۱۴۰۵ / ۲۹ دسامبر ۲۰۲۶. تاریخ هر خبر یا برداشت، در محل خودش آمده است.','Supplementary-source review: 29 December 2026. Each report and image retains its own date.')}</p></div>`;
}
function researchConclusion(){
 const cards=D.effects.map(r=>`<article><span>${icon(r.icon)}</span><h4>${r.title[lang]}</h4><p>${r.body[lang]}</p>${refs(r.refs)}</article>`).join('');
 const rows=D.recovery.map(r=>`<tr><th scope="row">${r.title[lang]}</th><td>${r.problem[lang]}</td><td>${r.condition[lang]}${refs(r.refs)}</td></tr>`).join('');
 return `<div class="researchConclusion"><div class="conclusionHeading"><small>${t('پاسخ به سؤال اصلی پروژه','THE PROJECT QUESTION')}</small><h3>${t('پیامدها چه بود و مشکل بعدی چیست؟','What changed, and what challenges remain?')}</h3><p>${t('خسارت فیزیکی، محدودیت حریم هوایی و کاهش ظرفیت سه موضوع جدا هستند. بازگشت هرکدام به شواهد خودش نیاز دارد.','Physical damage, airspace restrictions and capacity loss are separate issues. Each requires its own recovery evidence.')}</p></div><div class="effectGrid">${cards}</div><div class="recoveryTable" tabindex="0" role="region" aria-label="${t('مشکلات آینده و شرایط بازگشت','Recovery challenges and conditions')}"><table><caption>${t('مشکلات پیش رو و نشانه‌های لازم برای بازگشت','Future challenges and evidence of recovery')}</caption><thead><tr><th>${t('موضوع','Issue')}</th><th>${t('مشکل پیش رو','Challenge')}</th><th>${t('بازگشت به چه وابسته است؟','What does recovery require?')}</th></tr></thead><tbody>${rows}</tbody></table></div><p class="researchSynthesis">${t('دو ستون آخر، جمع‌بندی تحلیلی پروژه بر پایهٔ گزارش‌ها هستند. زمان یا هزینهٔ قطعی بازسازی، با اطلاعات موجود قابل برآورد نیست.','The last two columns are the project’s analytical synthesis of the reporting. Available evidence does not establish a definite repair timeline or cost.')}</p></div>`;
}

// Retrospective descriptive statistics. Calendar rows and occurrences are distinct.
let patternMode='dated',patternChecked=false,patternWindow=-1,patternAirport='';
const patternWindows=[[1,10],[11,20],[21,30],[31,40]];
const patternKinds={aircraft:['هواپیما / بالگرد','Aircraft / helicopters'],movement:['باند / مسیر خزش','Runways / taxiways'],shelter:['آشیانهٔ حفاظتی','Aircraft shelters'],structure:['ساختمان / انبار','Buildings / stores'],radar:['رادار / سامانهٔ دفاعی','Radar / defence systems'],fuel:['تأسیسات سوخت','Fuel facilities'],control:['برج مراقبت','Control tower'],unknown:['بخش نامعلوم','Facility unspecified']};
const patternBases={event:['تاریخ واقعه در گزارش','Reported occurrence date'],claim:['تاریخ در ادعای طرف درگیر','Date in an attributed claim'],image:['تاریخ تصویر','Image date'],interval:['بازهٔ زمانی واقعه','Occurrence interval'],approx:['تاریخ تقریبی','Approximate date'],report:['تاریخ انتشار / گزارش','Report or publication date'],context:['زمینهٔ غیرحمله‌ای','Non-strike context']};
const patternActors={us:['منتسب به آمریکا','Attributed to the US'],israel:['منتسب به اسرائیل','Attributed to Israel'],unknown:['عامل هر واقعه تفکیک نشده','Individual operator unassigned']};
function patternDate(iso){return new Intl.DateTimeFormat(lang?'en-GB':'fa-IR-u-ca-persian',{day:'numeric',month:lang?'short':'long',timeZone:'UTC'}).format(new Date(iso+'T12:00Z'))}
function patternRange(g){return g.from===g.to?patternDate(g.from):patternDate(g.from)+' – '+patternDate(g.to)}
function patternGroups(mode=patternMode,checked=patternChecked){
 const groups=new Map();
 for(const e of E){
  const r=e.review;if(!r||r.basis==='context'||checked&&!r.rechecked)continue;
  if(mode!=='all'&&(!r.fromDate||r.locationUncertain))continue;
  if(mode==='nonclaim'&&r.partyOnly)continue;
  const key=mode==='all'?e.id:r.group,from=mode==='all'?e.date:r.fromDate,to=mode==='all'?e.date:r.toDate;
  if(!groups.has(key))groups.set(key,{key,airport:e.airport,from,to,entries:[],actors:new Set(),functions:new Set()});
  const g=groups.get(key);g.from=from<g.from?from:g.from;g.to=to>g.to?to:g.to;g.entries.push(e);
  if(r.actor!=='unknown')g.actors.add(r.actor);r.functions.forEach(k=>g.functions.add(k));
 }
 return [...groups.values()].sort((a,b)=>a.from.localeCompare(b.from)||a.airport.localeCompare(b.airport));
}
function patternBucket(g){
 const first=D.days.findIndex(z=>z.date===g.from)+1,last=D.days.findIndex(z=>z.date===g.to)+1;
 return patternWindows.findIndex(([a,b])=>first>=a&&last<=b);
}
function patternSelection(){return patternGroups().filter(g=>(patternWindow<0||patternBucket(g)===patternWindow)&&(!patternAirport||g.airport===patternAirport))}
function auditLine(e){
 const r=e.review;if(!r)return '';
 const occurrence=r.fromDate?patternRange({from:r.fromDate,to:r.toDate}):t('روز اصابت روشن نیست','Impact date unresolved');
 return `<details class="rowAudit"><summary>${t('مبنای تاریخ: ','Date basis: ')}${patternBases[r.basis][lang]}</summary><p><b>${t('بازهٔ واقعه: ','Occurrence: ')}</b>${occurrence}</p><p>${r.note[lang]}</p><p>${patternActors[r.actor][lang]} · ${r.rechecked?t('منبع در این نوبت بازبینی شد','Source rechecked in this pass'):t('اطلاعات قبلی؛ منبع در این نوبت دوباره بررسی نشد','Retained record; source not rechecked in this pass')}</p></details>`;
}
function patternCSV(){
 const rows=[['scope','rechecked_sources_only','group_id','airport','date_from','date_to','date_semantics','source_row_ids','source_row_count','attributed_operators_not_confirmation','functions_nonexclusive','sources'],...patternSelection().map(g=>[patternMode,patternChecked,g.key,g.airport,g.from,g.to,patternMode==='all'?'calendar row date':'reported occurrence interval',g.entries.map(e=>e.id).join(' | '),g.entries.length,[...g.actors].join(' | ')||'unassigned',[...g.functions].join(' | '),[...new Set(g.entries.flatMap(e=>e.refs))].map(k=>D.sources[k][1]).join(' | ')])];
 return rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
}
function savePatternCSV(){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob(['\ufeff'+patternCSV()],{type:'text/csv;charset=utf-8'}));a.href=url;a.download='historical-pattern-'+patternMode+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function patternView(){
 const all=patternGroups(),set=patternSelection(),raw=patternMode==='all',countRows=set.reduce((s,g)=>s+g.entries.length,0),sites=[...new Set(all.map(g=>g.airport))];
 const dated=patternGroups('dated',patternChecked),noParty=patternGroups('nonclaim',patternChecked);
 const siteCount=new Map();for(const g of dated)siteCount.set(g.airport,(siteCount.get(g.airport)||0)+1);
 const top=[...siteCount].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0];
 const early=dated.filter(g=>patternBucket(g)===0).length;
 const windows=patternWindows.map(([a,b],i)=>({i,a,b,count:all.filter(g=>patternBucket(g)===i).length})),peak=Math.max(1,...windows.map(r=>r.count));
 const selectedPeriod=patternWindow<0?t('کل ۴۰ روز','All 40 days'):dayName(patternWindows[patternWindow][0])+t(' تا ',' to ')+n(patternWindows[patternWindow][1]);
 const funcs=Object.entries(patternKinds).map(([key,label])=>({key,label:label[lang],count:set.filter(g=>g.functions.has(key)).length}));
 const maxType=Math.max(1,...funcs.map(r=>r.count));
 const actors=['us','israel','unknown'].map(key=>({key,count:set.filter(g=>key==='unknown'?!g.actors.size:g.actors.has(key)).length}));
 const sortSites=sites.sort((a,b)=>all.filter(g=>g.airport===b).length-all.filter(g=>g.airport===a).length||a.localeCompare(b));
 const related=E.filter(e=>e.review.basis!=='context'),unlocated=related.filter(e=>!e.review.fromDate||e.review.locationUncertain).length;
 $('patterns').innerHTML=heading('P',t('الگوی تاریخی گزارش‌های حمله','Historical patterns in strike reporting'),t('تحلیل توصیفی شواهد فرودگاهی در کارزار آمریکا و اسرائیل، از ۲۸ فوریه تا ۸ آوریل ۲۰۲۶.','A descriptive review of airport evidence in the US–Israeli campaign, 28 February–8 April 2026.'))+
 `<div class="patternIntro"><div><small>${t('واحد تحلیل را اول انتخاب کنید','CHOOSE THE UNIT BEFORE READING THE RESULT')}</small><h3>${t('خبر، واقعه و حملهٔ مشترک یک چیز نیستند','A report, an occurrence and a jointly executed strike are different claims')}</h3><p>${t('۳۷ ردیف شامل ۳۶ گزارش مرتبط با حمله و یک پیشنهاد فرودگاه امن است. خبرهای احتمالاً هم‌پوشان در یک محل و بازه، به‌صورت محافظه‌کارانه یک گروه شده‌اند. گروه‌ها تعداد قطعی حملات یا تلفات نیستند.','The 37 archive rows include 36 strike-related reports and one safe-airport proposal. Potentially overlapping reports at the same site and time are conservatively grouped. Groups are not a verified count of attacks or losses.')}</p></div><a href="#coverage">${t('وضعیت کل شواهد','Full evidence coverage')} ↗</a></div>
 <div class="patternControls"><div class="patternScopes" role="group" aria-label="${t('دامنهٔ تحلیل الگو','Pattern analysis scope')}">${[['dated',t('گروه‌های دارای بازهٔ واقعه','Occurrence-linked groups')],['nonclaim',t('حذف ادعاهای صرف طرف درگیر','Exclude party-only claims')],['all',t('همهٔ ردیف‌های مرتبط با حمله','All strike-related rows')]].map(([key,label])=>btn('patternMode',label,'','data-key="'+key+'" aria-pressed="'+(patternMode===key)+'"')).join('')}</div><label><input type="checkbox" id="patternChecked" ${patternChecked?'checked':''}> ${t('فقط منابع بازبینی‌شده در این نوبت','Only sources rechecked in this pass')}</label>${btn('patternCSV',t('دانلود نمای فعلی ↓','Download current view ↓'),'outline')}</div>
 <p class="patternScopeNote">${raw?t('این نما تاریخ ردیف تقویم را به کار می‌برد و خبرهای تکراری را ادغام نمی‌کند. تغییر آن با نمای پیش‌فرض، اثر تاریخ انتشار و هم‌پوشانی خبرها را نشان می‌دهد.','This view uses calendar-row dates and leaves duplicate reports separate. Its difference from the default shows sensitivity to publication dates and overlapping reports.'):t('مبنای زمان، روز یا بازهٔ واقعه در منبع است. عکس پیگیری می‌تواند عضو همان گروه باشد. داشتن تاریخ واقعه، تأیید مستقل وقوع یا خسارت نیست.','Timing uses reported occurrence dates or intervals. Follow-up imagery may belong to the same group. A dated occurrence is not independent confirmation of the event or damage.')} ${t(n(unlocated)+' ردیف تاریخ اصابت یا محل فرودگاهی روشنی ندارند و در نمای گروه‌های تاریخ‌دار وارد نمی‌شوند.',n(unlocated)+' rows lack a resolved occurrence date or airport location and are omitted from occurrence-linked groups.')}</p>
 <div class="patternStats" aria-live="polite">${[[countRows,t('ردیف منبع در انتخاب فعلی','source rows in this selection')],[set.length,raw?t('ردیف تقویمی، بدون ادغام','calendar rows, ungrouped'):t('گروه محل و بازه، پس از ادغام','site-and-time groups after merging')],[new Set(set.map(g=>g.airport)).size,t('محل در انتخاب فعلی','sites in this selection')]].map(([value,label])=>`<div><strong>${n(value)}</strong><span>${label}</span></div>`).join('')}<div><b>${selectedPeriod}</b><span>${patternAirport?name(A.get(patternAirport)):t('تمام محل‌های این نما','All sites in this view')}</span></div></div>
 <div class="patternWindows" role="group" aria-label="${t('بازه‌های ثابت ده‌روزه','Fixed ten-day windows')}">${windows.map(r=>btn('patternWindow',`<span>${dayName(r.a)+t(' تا ',' to ')+n(r.b)}</span><strong>${n(r.count)}</strong><i style="--pattern-height:${r.count/peak*100}%"></i><small dir="ltr">${date(r.a,false)} – ${date(r.b,false)}</small>`,'','data-idx="'+r.i+'" aria-pressed="'+(patternWindow===r.i&&!patternAirport)+'"')).join('')}</div>
 <div class="patternSelection"><span>${raw?t('شمارش ردیف‌های گزارش؛ نه حملات','Counts report rows, not attacks'):t('شمارش گروه‌ها؛ نه حملات مستقل','Counts groups, not independent attacks')}</span>${btn('patternReset',t('نمای کل دوره','Reset to the full period'),'text')}</div>
 <div class="patternPanels"><div class="patternPanel"><h3>${t('پراکندگی در محل و زمان','Distribution by site and time')}</h3><p>${t('هر خانه را برای دیدن شواهد همان محل و بازه انتخاب کنید. صفر یعنی گزارشی در این انتخاب نیست.','Select a cell for its evidence. Zero means no record in this selection.')}</p><div class="patternMatrix" role="region" tabindex="0" aria-label="${t('جدول محل‌ها و بازه‌های ده‌روزه','Sites by ten-day window')}"><table><thead><tr><th>${t('فرودگاه / محل','Airport / site')}</th>${patternWindows.map(([a,b])=>`<th>${n(a)}–${n(b)}</th>`).join('')}</tr></thead><tbody>${sortSites.map(id=>`<tr><th scope="row"><bdi>${esc(code(A.get(id)))}</bdi><span>${name(A.get(id))}</span></th>${patternWindows.map((_,i)=>{const count=all.filter(g=>g.airport===id&&patternBucket(g)===i).length;return `<td>${count?btn('patternCell',n(count),'matrixHit','data-id="'+id+'" data-idx="'+i+'" aria-label="'+esc(code(A.get(id)))+' · '+dayName(patternWindows[i][0])+'–'+n(patternWindows[i][1])+' · '+n(count)+'" aria-pressed="'+(patternAirport===id&&patternWindow===i)+'"'):'<span>—</span>'}</td>`}).join('')}</tr>`).join('')}</tbody></table></div></div>
 <div class="patternSide"><div class="patternPanel"><h3>${t('چه نوع بخش‌هایی در گزارش‌هاست؟','What kinds of facilities appear?')}</h3><div class="patternTypes">${funcs.map(r=>`<div><span>${r.label}</span><b>${n(r.count)}</b><i><em style="width:${100*r.count/maxType}%"></em></i></div>`).join('')}</div><p>${t('برچسب‌ها هم‌پوشان‌اند. یک گروه می‌تواند هم هواپیما و هم سوخت داشته باشد. جمع آن‌ها کل گروه‌ها نیست و درصد تخریب را نشان نمی‌دهد.','Labels overlap. A group may mention both aircraft and fuel. Their sum is not the group total or a measure of destruction.')}</p></div><div class="patternPanel patternAttribution"><h3>${t('انتساب عامل چه‌قدر روشن است؟','How clear is operator attribution?')}</h3>${actors.map(r=>`<div><span>${patternActors[r.key][lang]}</span><b>${n(r.count)}</b></div>`).join('')}<p>${t('این شمارش دربارهٔ انتساب در گزارش است. عنوان «کارزار مشترک» ثابت نمی‌کند هر اصابت با مشارکت هر دو کشور انجام شده باشد. حذف رکورد بی‌تاریخ کرمان از این نما به معنی نبودن نقش آمریکا نیست.','These are report attributions. A joint campaign does not establish that both forces executed every strike. Excluding the undated Kerman record from this view does not imply no US role.')}</p></div></div></div>
 <div class="patternFindings"><h3>${t('جمع‌بندی قابل ارائه','Presentation takeaway')}</h3><div><article><small>01</small><h4>${t('تمرکز گزارش‌های تاریخ‌دار در شروع دوره','Dated evidence is concentrated early')}</h4><p>${t('در نمای گروه‌بندی‌شده، '+n(early)+' گروه از '+n(dated.length)+' گروه در ده روز اول قرار می‌گیرند. این توزیع به پوشش منابع وابسته است و شدت واقعی عملیات را اندازه نمی‌گیرد.',n(early)+' of '+n(dated.length)+' occurrence-linked groups fall in the first ten days. This depends on source coverage and does not measure operational intensity.')}</p></article><article><small>02</small><h4>${t('تکرار گزارش در برخی محل‌ها','Some sites appear repeatedly')}</h4><p>${top?t(name(A.get(top[0]))+' با '+n(top[1])+' گروه بیشترین حضور را در این نمونه دارد. تعداد بیشتر خبر، تعداد قطعی موج‌های حمله را ثابت نمی‌کند.',name(A.get(top[0]))+' appears in '+n(top[1])+' groups, the most in this sample. More reporting does not establish a definitive number of attack waves.'):t('برای این فیلتر گروهی در دسترس نیست.','No groups are available for this filter.')}</p></article><article><small>03</small><h4>${t('نتیجه به تعریف شواهد حساس است','The result depends on evidence rules')}</h4><p>${t('با حذف ادعاهای صرف طرف درگیر، شمار گروه‌ها از '+n(dated.length)+' به '+n(noParty.length)+' می‌رسد. این بررسی حساسیت، اثبات صحت بقیهٔ موارد نیست.', 'Excluding party-only claims changes the group count from '+n(dated.length)+' to '+n(noParty.length)+'. This sensitivity check does not verify the remaining records.')}</p></article></div><p class="patternConclusion">${t('الگوی قابل دفاع در این نمونه، خسارت گزارش‌شده به چند کارکرد هوانوردی و تکرار گزارش در برخی فرودگاه‌هاست. این داده‌ها برای اثبات یک توالی ثابت از حملات مشترک یا نسبت‌دادن افت پروازهای کل منطقه به یک فرودگاه کافی نیستند.','This sample supports a descriptive pattern of reported damage across several aviation functions and repeated reporting at some airports. It cannot establish a fixed sequence of jointly executed strikes or attribute regional flight disruption to one airport.')}</p><a href="#airspace">${t('مقایسه با اختلال پروازهای منطقه','Compare with regional flight disruption')} ↗</a></div>
 <div id="patternEvidence" class="patternEvidence"><div class="line"><h3>${t('شواهد انتخاب فعلی','Evidence for the current selection')}</h3><span>${selectedPeriod}</span></div>${set.length?set.map(g=>`<details><summary><bdi>${esc(code(A.get(g.airport)))}</bdi><b>${patternRange(g)}</b><span>${n(g.entries.length)+t(' ردیف منبع',g.entries.length===1?' source row':' source rows')}</span></summary>${g.entries.map(e=>`<article><small>${e.id} · ${dayName(e.day)} · ${t('ردیف تقویم','calendar row')}: ${dual(e.day)}</small><h4>${e.title[lang]}</h4><p>${e.body[lang]}</p><p class="patternAuditNote">${e.review.note[lang]}</p>${refs(e.refs)}${btn('jump',t('باز کردن روی نقشه','Open on the map'),'outline','data-id="'+e.airport+'" data-day="'+e.day+'"')}</article>`).join('')}</details>`).join(''):`<p>${t('با این فیلتر موردی در مجموعه نداریم.','No records match these filters.')}</p>`}</div>
 <details class="patternMethod"><summary>${t('روش گروه‌بندی، بازبینی و محدودیت‌ها','Grouping method, source review and limitations')}</summary><p>${t('گروه‌ها دستی و محافظه‌کارانه‌اند. خبرهای هم‌پوشان احتمالی ادغام شده‌اند، اما دو حملهٔ جدا در یک بازه هم ممکن است یک گروه شوند. بازه‌های ده‌روزه ثابت‌اند و مرحله‌های نظامی استخراج‌شده از داده نیستند.','Groups are manual and conservative. Possible duplicate reports are merged, but distinct strikes within one interval may also be grouped. Ten-day windows are fixed display bins, not inferred military phases.')}</p><p>${t('بازبینی منبع با تأیید مستقل ادعای داخل آن فرق دارد. در این نوبت ۱۱ مرجع به‌طور متمرکز بررسی شدند؛ دو مورد از متن نمایه‌شدهٔ جست‌وجو قابل بررسی بودند. بقیهٔ منابع آرشیو، همگی دوباره اعتبارسنجی نشده‌اند.','Source rechecking does not independently verify its claims. This pass focused on 11 references; two were available as indexed search text. The entire source library was not revalidated.')}</p>${refs(D.patternReview.sourceChecks.map(r=>r.key))}${webMode?'<a download href="pattern-evidence.csv">'+t('دادهٔ طبقه‌بندی تمام ردیف‌ها','Classification data for all rows')+' ↓</a>':''}<p>${t('هر بازهٔ تاریخ در مرز دو ستون، بدون تخصیص خودسرانه از ستون‌های عددی کنار گذاشته می‌شود. جمع خسارت هواپیماها محاسبه نشده است؛ فهرست ناوگان فعال و فهرست خسارت یکی نیستند.','An occurrence interval crossing display bins is not assigned arbitrarily to one numeric column. Aircraft losses are not summed; fleet listings are not loss inventories.')}</p></details>`;
 $('patternChecked').onchange=e=>{patternChecked=e.target.checked;patternView();$('patternChecked').focus({preventScroll:true})};
}

function overview(){
 const labels=[t('خلاصه','Overview'),t('نقشه','Map'),t('تحلیل پروازها','Flights'),t('الگوها','Patterns'),t('رویدادها','Events'),t('مهرآباد','Mehrabad'),t('ایران‌ایرتور','Iran Airtour'),t('ناوگان','Fleet'),t('مشهد','Mashhad'),t('منابع','Sources')];
 $('nav').innerHTML=`<a class="brand" href="#overview"><i>${icon('plane')}</i>${t('اطلس آسمان ایران','Iran Airspace Atlas')}</a>
 <nav id="chapters" aria-label="${t('بخش‌های گزارش','Report sections')}">${routes.map((id,i)=>`<a href="#${id}">${labels[i]}</a>`).join('')}</nav>
 <div class="readTools"><button dir="ltr" id="sizeBtn" data-act="size"></button>${btn('lang',t('English','فارسی'),'language')}<button aria-label="${t('فهرست بخش‌ها','Report menu')}" id="menuBtn" aria-controls="chapters" data-act="menu"></button></div>`;
 menu(false);textSize();requestTrack();
 const facts=[
 ['atlas','notice',t('حریم هوایی ایران','Iranian airspace'),t('توقف پروازهای عادی','Regular flights suspended'),t('محدودیت سراسری از ساعت ۱۰ صبح ۹ اسفند شروع شد. در روز اول حمله به کنارک و زاهدان گزارش شد. ترتیب اصابت‌ها روشن نیست.','National restrictions began at 10 am local time on 28 February. Both Konarak and Zahedan were reported hit on day one. Their order is unknown.'),t('نقشهٔ روزانه','Daily map')],
 ['airspace','trend',t('پروازهای خاورمیانه','Middle East departures'),n(allDays.q)+t(' پرواز انجام نشد',' flights did not operate'),t('در ۳۸ روزی که آمار داریم، از هر ۱۰۰ پرواز برنامه‌ریزی‌شده حدود ۳۵ پرواز انجام نشد.','Across 38 days with data, about 35 of every 100 scheduled departures did not operate.'),t('روند و مقایسهٔ سالانه','Trends and prior years')],
 ['mashhad','lens',t('ایران‌ایرتور در مشهد','Iran Airtour in Mashhad'),t('تعداد هواپیماها نامعلوم است','Aircraft count unknown'),t('شماره‌پروازهای دو هواپیما با مسیر مشهد تطابق دارند. مدرکی از فرود آن‌ها در مشهد نداریم.','Two aircraft had possible Mashhad route links. Neither their flight traces nor the satellite images confirm they were on the ground there.'),t('بررسی تصاویر مشهد','Inspect the images')]
 ];
 $('intro').innerHTML=atlasHero();
 $('projectGoal').innerHTML=goalSummary();
 $('naval').innerHTML=regionButtons()+shipLog();
 $('findings').innerHTML=facts.map(([link,ic,k,h,p,label])=>`<a href="#${link}"><span>${icon(ic)}${k}</span><strong>${h}</strong><p>${p}</p><b>${label} ${icon(t('left','right'))}</b></a>`).join('');
 $('guide').innerHTML=`<div><h2>${t('نقشهٔ رویدادها و مسیرهای هوایی','Daily reports and air missions')}</h2><p>${t('روز را انتخاب کنید یا از فهرست مسیرها به روزی بروید که گزارش پرواز دارد.','Choose a day or use the route list to jump to a day with a reported flight.')}</p></div><div class="quick">${[[1,t('شروع محدودیت','Closure')],[4,t('اوج اختلال','Peak rate')],[8,t('مهرآباد','Mehrabad')],[30,t('مشهد','Mashhad')],[40,t('آتش‌بس','Ceasefire')]].map(([i,title])=>btn('day',title,'','data-day="'+i+'" title="'+dual(i)+'"')).join('')}</div>`;
}
function dayLinks(){
 document.querySelectorAll('.quick button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.day===day)));
}
function humanPct(v){return n(v,1)+t('٪','%')}
function chartControls(){
 const p=peakOf('percent'),c=peakOf('disrupted');
 const presets=[[c,'disrupted',t('بیشترین تعداد','Highest count')],[p,'percent',t('بیشترین سهم','Highest share')]];
 return `<div class="peakStrip">${presets.map(([z,key,label])=>`<button data-act="peak" data-key="${key}" data-day="${z.day}"><span>${label} · ${dayName(z.day)} · ${date(z.day,false)}</span><strong>${key==='percent'?pct(z.percent):n(z.disrupted)+t(' پرواز',' flights')}</strong><small>${n(z.disrupted)+t(' از ',' of ')+n(z.scheduled)+t(' پرواز',' flights')} · ${pct(z.percent)}</small></button>`).join('')}
 <div><h3>${t('چرا روز اوج فرق دارد؟','Why two different peaks?')}</h3><p>${t('روز دوم ۲٬۵۰۴ پرواز انجام نشد. روز چهارم این عدد به ۲٬۳۴۱ رسید، اما کل برنامه هم کوچک‌تر شد. به همین دلیل درصد اختلال بالاتر رفت.','Fewer flights were scheduled on day four. Fewer departures failed to operate than on day two, but they accounted for a larger share of the schedule.')}</p></div></div>
 <div class="line chartTitle"><h3 id="chartLabel"></h3><div class="toggleMetric">${[['percent',t('درصد','Share')],['disrupted',t('تعداد','Count')],['scheduled',t('کل برنامه','Scheduled')]].map(([key,title])=>btn('metric',title,'','data-key="'+key+'"')).join('')}</div></div>
 <div class="plot" dir="ltr"><div id="scale"></div><div id="bars" aria-labelledby="chartLabel"></div><div class="axis">${[1,10,20,30,40].map(i=>`<span>${date(i,false)}</span>`).join('')}</div></div>
 <div class="chartKey"><span>${t('روز انتخابی','Selected day')}</span><span>${t('بدون آمار، ۷ و ۸ آوریل','No data, 7–8 April')}</span><small>${t('برای دیدن جزئیات روی یک ستون بزنید.','Select a bar for daily figures.')}</small></div>
 <label class="chartSlider"><span id="scrubDay"></span><input id="chartScrub" type="range" min="1" max="40" dir="ltr" aria-label="${t('انتخاب روز در نمودار','Choose day in chart')}"></label><div id="summary" aria-live="polite"></div>
 <div class="weekRead"><div><h3>${t('آیا اوضاع بهتر شد؟','Did flights recover?')}</h3><p>${t('در هفت روز آخرِ دارای آمار، پروازهای بیشتری در منطقه انجام شد. هم‌زمان، شرکت‌ها پروازهای کمتری در برنامه داشتند. کاهش درصد اختلال به‌تنهایی بازگشایی آسمان ایران را نشان نمی‌دهد.','More departures operated across the region in the final seven days with data. Airlines also scheduled fewer flights. A lower disruption rate alone cannot establish that Iranian airspace reopened.')}</p>${ref('c26')}</div>
 <div class="weekStats"><table><thead><tr>${[t('بازه','Period'),t('برنامه','Scheduled'),t('انجام‌شده','Operated'),t('درصد اختلال','Disrupted %')].map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${[[weekA,1,7],[weekB,32,38]].map(([v,i,j])=>`<tr><th>${dayName(i)+t(' تا ',' to ')+n(j)}</th><td>${n(v.p)}</td><td>${n(v.p-v.q)}</td><td>${humanPct(v.rate)}</td></tr>`).join('')}</tbody></table></div></div>`;
}
function barValue(z){return z.percent==null?t('بدون آمار','No data'):metric==='percent'?pct(z.percent):n(z[metric])}
function drawChart(){
 $('chartScrub').oninput=e=>changeDay(+e.target.value);
 const [max,title]={percent:[80,t('درصد پروازهای انجام‌نشده','Share of departures that did not operate')],disrupted:[3000,t('تعداد پروازهای انجام‌نشده','Departures that did not operate')],scheduled:[4000,t('تعداد کل پروازهای برنامه‌ریزی‌شده','Scheduled departures')]}[metric];
 $('chartLabel').textContent=title;
 document.querySelectorAll('[data-act=metric]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===metric)));
 $('scale').innerHTML=[4,3,2,1,0].map((i)=>'<small>'+n(i*max/4)+(metric==='percent'?t('٪','%'):'')+'</small>').join('');
 $('bars').innerHTML=D.days.map(z=>{
  const label=dayName(z.day)+' · '+dual(z.day)+' · '+barValue(z);
  return btn('chart','<i style="height:'+(z.percent==null?100:z[metric]/max*100)+'%"></i><span>'+date(z.day,false)+' · '+barValue(z)+'</span>','bar '+(z.percent==null?'missing':''),'title="'+label+'" aria-label="'+label+'" data-day="'+z.day+'"');
 }).join('');
}
function dailyRead(z,s){
 $('chartScrub').value=day;
 $('chartScrub').setAttribute('aria-valuetext',dual(day));
 $('scrubDay').textContent=dayName(day);

 $('summary').innerHTML=chartBrief(dayStory(day),s);
 document.querySelectorAll('.peakStrip button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.day===day&&b.dataset.key===metric)));
}


function reportCount(r){
 const k=new Set(r.map(e=>e.airport)).size;
 if(!k)return t('بدون گزارش تازه','No new reports');
 return t(n(r.length)+' گزارش در '+n(k)+' محل',n(r.length)+(r.length===1?' report at ':' reports across ')+n(k)+(k===1?' site':' sites'));
}
function otherReports(){
 const next=E.find(e=>e.day>day),prev=E.slice().reverse().find(e=>e.day<day);
 return '<div class="otherReports">'+[[prev,t('گزارش قبلی','Earlier report')],[next,t('گزارش بعدی','Next report')]].map(([e,l])=>e?btn('day',l+' · '+dayName(e.day),'text','data-day="'+e.day+'"'):'').join('')+'</div>';
}

function staticUI(){
 document.documentElement.lang=t('fa','en');document.documentElement.dir=t('rtl','ltr');
 overview();
 $('tools').innerHTML=btn('catalog',icon('search')+t('جست‌وجوی ۳۵۲ فرودگاه و محل پرواز','Search 352 airfields'),'finder')+'<div>'+ib('plus','plus',t('بزرگ‌نمایی','Zoom in'))+ib('minus','minus',t('کوچک‌نمایی','Zoom out'))+ib('reset','reset',t('نمای کامل روز','Fit daily view'))+'</div>';
 $('legend').innerHTML='<div><i class="now"></i>'+t('گزارش همین روز','Reported this day')+'</div><div><i class="past"></i>'+t('روزهای قبل','Earlier')+'</div><div><i class="base"></i>'+t('سایر نقاط','Other sites')+'</div>'+btn('mode','','mode');
 $('note').innerHTML='<span>'+t('حلقهٔ چشمک‌زن قرمز برای حملهٔ گزارش‌شده و زرد برای ادعای حمله است. فلش‌ها جهت کلی پرواز را نشان می‌دهند. نقاط روز به پرواز خاصی نسبت داده نشده‌اند. عکس زمینه مربوط به یک تاریخ مشخص نیست. نبود گزارش لزوماً به معنی سالم بودن فرودگاه نیست.','A red pulse marks a reported strike and a yellow pulse marks a claim. Esri basemap imagery has no single capture date. Arrows show broad directions. Daily markers are not linked to specific flights. Missing evidence does not establish that an airport was undamaged.')+'</span>'+ref('ourairports');
 $('map').setAttribute('aria-label',t('نقشهٔ ماهواره‌ای گزارش‌ها و مسیرهای هوایی','Satellite map of air missions and airport reports'));
 $('error').innerHTML=t('بعضی تصاویر نقشه بارگیری نشدند. ','Some map tiles failed to load. ')+btn('retry',t('تلاش دوباره','Retry'));
}
function timeline(){
 $('timeline').innerHTML='<div class="timebar"><div class="controls">'+ib('prev',t('right','left'),t('روز قبل','Previous day'))+btn('play','','play')+ib('next',t('left','right'),t('روز بعد','Next day'))+'</div><div class="track" dir="ltr"><div class="ticks">'+D.days.map(o=>'<button data-act="day" data-day="'+o.day+'" aria-label="'+dayName(o.day)+' · '+date(o.day)+'" title="'+dayName(o.day)+' · '+date(o.day)+'" class="'+(E.some(e=>e.day===o.day)?'marked':'')+'"><i></i><small>'+([1,5,10,15,20,25,30,35,40].includes(o.day)?n(o.day):'')+'</small></button>').join('')+'</div><input id="scrub" aria-label="'+t('روز جنگ','Day of conflict')+'" type="range" min="1" max="40" value="'+day+'"></div><div class="daynum"></div></div>';
 $('scrub').oninput=e=>changeDay(+e.target.value);
}
function tick(){
 dayLinks();
 $('timeline').querySelectorAll('[data-day]').forEach((el,i)=>{el.classList.toggle('elapsed',i+1<day);el.setAttribute('aria-pressed',String(i+1===day))});
 $('scrub').value=day;$('scrub').setAttribute('aria-valuetext',dual(day));
 document.querySelector('.daynum').innerHTML='<b>'+dayName(day)+'</b><span>'+date(day)+'</span>';
 document.querySelector('[data-act=prev]').disabled=day===1;document.querySelector('[data-act=next]').disabled=day===40;
 syncPlay();
 document.querySelector('.mode').textContent=mode==='history'?t('فقط روز منتخب','Show this day only'):t('نمایش همهٔ نقاط','Show all sites');
}
const webMode=window.ATLAS_WEB===true;
const loadedSections=new Set(),sectionObservers=new Map();
function deferSection(id,render){
 if(!webMode||typeof IntersectionObserver==='undefined'||loadedSections.has(id)){render();return}
 sectionObservers.get(id)?.disconnect();
 const el=$(id),titles={fleet:t('ناوگان ایران‌ایرتور','Iran Airtour fleet'),mashhad:t('تصاویر ماهواره‌ای مشهد','Mashhad satellite imagery'),gallery:t('مقایسهٔ تصاویر ماهواره‌ای','Satellite comparisons')};
 el.innerHTML=`<div class="deferredSection"><h2>${titles[id]}</h2><p>${t('این بخش هنگام رسیدن به آن بارگیری می‌شود.','This section loads when you reach it.')}</p>${btn('loadSection',t('باز کردن بخش','Open section'),'outline','data-key="'+id+'"')}</div>`;
 const activate=()=>{sectionObservers.get(id)?.disconnect();sectionObservers.delete(id);loadedSections.add(id);render()};
 const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))activate()},{rootMargin:'160px'});
 sectionObservers.set(id,io);io.observe(el);
}
let mainTilesReady=!webMode;
function activateMainTiles(){if(!mainTilesReady){mainTilesReady=true;tile.addTo(map)}}
function prepareMapTiles(){
 if(!webMode)return;
 if(typeof IntersectionObserver==='undefined'){activateMainTiles();return}
 const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){activateMainTiles();io.disconnect()}},{rootMargin:'180px'});
 io.observe($('atlas'));
}

const map=L.map('map',{scrollWheelZoom:false,zoomAnimation:false,zoomControl:false,minZoom:1,maxZoom:19,zoomSnap:.25,zoomDelta:1,fadeAnimation:false,worldCopyJump:true});
const tile=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:D.map.attribution});if(!webMode)tile.addTo(map);
let fails=0;
tile.on('loading',()=>fails=0).on('tileerror',()=>{fails++;$('error').hidden=false}).on('load',()=>{$('error').hidden=!fails});
L.control.scale({imperial:false,position:'bottomleft'}).addTo(map);
const pins=L.layerGroup().addTo(map);
// Historical public evidence. Broad marine areas and rounded airfield/city references.
let basesShown=true,shipsShown=true,marineExact=false,presenceScope=true;
const groundPresence=L.layerGroup().addTo(map),navalPresence=L.layerGroup().addTo(map);
const shipGlyph='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 13h18l-4 5H7zM7 12V8h8v4M10 8V4h3v4M2 21q3-3 6 0t6 0t7 0"/></svg>';
const baseGlyph='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 20V9l9-6 9 6v11zM8 20v-8h8v8M3 9h18"/></svg>';
function shipEvidence(){
 return D.region.ships.map(b=>{
  const records=b.records.filter(r=>marineExact?r[0]===day:r[0]<=day);
  const r=records[records.length-1];
  return r?{b,r,age:day-r[0],located:!!D.seaAreas[r[1]]}:null;
 }).filter(Boolean);
}
function reportAge(x){return x.age===0?t('شاهد همین روز','Evidence for this date'):t('آخرین شاهد · '+n(x.age)+' روز قبل','Last evidence · '+n(x.age)+' days earlier')}
function marineCard(x){
 const {b,r}=x,key=r[1];
 const location=t(D.region.seas[key][0],D.region.seas[key][1]);
 return `<article class="presenceShip"><bdi dir="ltr">${esc(b.code)}</bdi><h4>${esc(b.name[lang])}</h4><b>${location}</b><p>${dual(r[0])} · ${reportAge(x)}</p><p>${x.located?t('نشانگر و کادر، پهنهٔ گزارش‌شده را معرفی می‌کنند. جای کشتی درون این پهنه معلوم نیست.','The symbol and boundary identify the reported region. The vessel’s position within it is unknown.'):key==='home'?t('این گزارش فقط بندر استقرار را ذکر می‌کند و موقعیت کشتی را معلوم نمی‌کند.','This is a home-port listing. It does not locate the vessel.'):t('اطلاعات برای تعیین موقعیت دریایی کافی نیست.','There is insufficient information to place a sea position.')}</p>${refs(r.slice(2))}</article>`;
}
function baseCard(b){
 const precision=b.precision==='airfield'?t('مرجع فرودگاهی · مختصات گرد شده','Airfield reference · rounded coordinates'):b.precision==='area'?t('مرجع منطقه‌ای · '+b.city[0],'Area reference · '+b.city[1]):t('مکان قابل اتکا در دست نیست.','No reliable position is available.');
 return `<div class="presencePop" dir="${t('rtl','ltr')}"><span class="rgBadge level${b.level}">${D.region.levels[b.level][lang]}</span><h3>${esc(b.name[lang])}</h3><b>${D.region.countries[b.country][lang]}</b><p>${b.detail[lang]}</p><small>${precision}</small>${refs([...b.refs,...(b.geoRef?[b.geoRef]:[])])}<p>${t('این فهرست به کل دوره مربوط است. برنامهٔ روزانهٔ فعالیت پایگاه تأیید نشده است.','This is a period-wide record. Daily activity is unverified.')}</p></div>`;
}
function flyToBase(id){
 const b=D.region.land.find(a=>a.id===id);if(!b?.point)return;
 stop();resetCamera();pick='';basesShown=true;presenceScope=false;
 if($('presenceDetails').open)$('presenceDetails').close();
 drawPresence();map.setView(b.point,8,{animate:false});
 groundPresence.eachLayer(m=>{if(m.options.title===b.name[lang])m.openPopup()});
}
function presencePopup(marker,html){
 marker.on('click',()=>{stop();pick='';markers()});
 marker.bindPopup(html,{maxWidth:350,minWidth:230,maxHeight:Math.max(150,map.getSize().y-125),autoPan:true});
}
function presenceBar(){
 const holder=$('presenceBar');if(!holder)return;
 const list=shipEvidence(),unknown=list.filter(x=>!x.located).length;
 holder.innerHTML=`${btn('baseLayer',baseGlyph+t('پایگاه‌ها','Bases'),'','aria-pressed="'+basesShown+'"')}${btn('shipLayer',shipGlyph+t('ناوها','Ships'),'','aria-pressed="'+shipsShown+'"')}${btn('presenceFit',icon('reset')+t('نمای منطقه','Region'),'','aria-pressed="'+presenceScope+'"')}${btn('presenceLog',t('فهرست و منابع','List and sources')+' '+n(list.length),'','title="'+t('تاریخ و منابع شناورها','Ship evidence and sources')+'"')}<select id="marineMode" aria-label="${t('تاریخ شاهد دریایی','Naval evidence dates')}"><option value="latest" ${marineExact?'':'selected'}>${t('آخرین شاهد تا این روز','Last evidence by this date')}</option><option value="exact" ${marineExact?'selected':''}>${t('فقط شاهد همین روز','Evidence for this date only')}</option></select><span class="presenceStamp">${dayName(day)}${unknown?' · '+n(unknown)+t(' بدون موقعیت',' unlocated'):''}</span>`;
 $('marineMode').onchange=e=>{stop();marineExact=e.target.value==='exact';drawPresence()};
}
function drawPresence(){
 groundPresence.clearLayers();navalPresence.clearLayers();
 if(basesShown)for(const b of D.region.land){
  if(!b.point)continue;
  const marker=L.marker(b.point,{zIndexOffset:700,icon:L.divIcon({className:'basePresence level'+b.level,html:baseGlyph,iconSize:[25,25]}),title:b.name[lang]}).addTo(groundPresence);
  marker.bindTooltip(b.name[lang],{direction:'top'});presencePopup(marker,baseCard(b));
 }
 const groups={};
 if(shipsShown)for(const x of shipEvidence())if(x.located)(groups[x.r[1]]??=[]).push(x);
 for(const [key,items] of Object.entries(groups)){
  const bounds=D.seaAreas[key].bounds;
  const rect=L.rectangle(bounds,{weight:1.5,color:'#83dfec',fillOpacity:.045,dashArray:'6 7'}).addTo(navalPresence);
  presencePopup(rect,`<div class="presencePop" dir="${t('rtl','ltr')}"><h3>${D.region.seas[key][lang]}</h3>${items.map(marineCard).join('')}</div>`);
  const center=L.latLngBounds(bounds).getCenter();
  items.forEach((x,i)=>{
   // Separate labels for readability inside a named water area, not estimated vessel tracks.
   const wide=bounds[1][1]-bounds[0][1],high=bounds[1][0]-bounds[0][0];
   const col=i%3,row=Math.floor(i/3),total=Math.ceil(items.length/3);
   const p=[center.lat+(row-(total-1)/2)*Math.min(high*.2,.75),center.lng+(col-1)*Math.min(wide*.24,1.35)];
   const important=x.b.kind<2;
   const marker=L.marker(p,{zIndexOffset:important?1250:900,icon:L.divIcon({className:'shipPresence '+(important?'capital ':'')+(x.age?'oldEvidence':''),html:shipGlyph+`<bdi>${x.b.code}</bdi>`,iconSize:[32,30]}),title:x.b.name[lang]+' · '+reportAge(x)}).addTo(navalPresence);
   marker.bindTooltip(x.b.name[lang]+' · '+date(x.r[0]),{direction:'top'});
   presencePopup(marker,`<div class="presencePop" dir="${t('rtl','ltr')}">${marineCard(x)}</div>`);
  });
 }
 presenceBar();
}
function presenceBounds(){
 const pts=[[18,26],[40,66]];
 for(const x of shipEvidence())if(x.located)pts.push(...D.seaAreas[x.r[1]].bounds);
 return L.latLngBounds(pts);
}
function fitPresence(){
 const h=map.getSize().y;map.closePopup();map.fitBounds(presenceBounds(),{paddingTopLeft:[25,Math.min(90,h*.2)],paddingBottomRight:[25,Math.min(65,h*.15)],animate:false});
}
function presenceLog(){
 stop();const el=$('presenceDetails'),items=shipEvidence();
 el.innerHTML=`<div class="line"><h2>${t('شواهد دریایی','Naval evidence')} · ${dual(day)}</h2>${ib('close','x',t('بستن','Close'))}</div><p>${marineExact?t('فقط رکوردهای همین روز نمایش داده می‌شوند.','Showing records for this date only.'):t('برای هر ناو آخرین شاهد تا روز منتخب آمده است. ممکن است محل فعلی آن در آن روز تغییر کرده باشد.','Each ship uses its last evidence by the selected date. Its position may have changed since that record.')}</p><div class="presenceCards">${items.map(marineCard).join('')||t('برای این روز رکوردی نداریم.','No records for this date.')}</div><details class="presenceBases"><summary>${t('همهٔ پایگاه‌ها و مراکز پشتیبانی','All bases and support sites')} · ${n(D.region.land.length)}</summary>${D.region.land.filter(b=>b.point).map(b=>`<div>${btn('presenceBase',b.name[lang],'','data-id="'+b.id+'"')} <small>${D.region.countries[b.country][lang]}</small></div>`).join('')}</details><h3>${t('مراکز با مکان نامعلوم','Sites with unknown location')}</h3>${D.region.land.filter(b=>!b.point).map(baseCard).join('')}${refs(['epicApr'])}`;
 el.showModal();
}

/* Natural Earth via world-atlas
Copyright 2013-2019 Michael Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.
*/
// Broad geographic anchors position labels and symbols only. Never connect them to airport records.
let extended=false,airShown=true,airFocus='',airPanelOpen=false;
const airCountries={
 // Regional illustration only. This symbol is not a recorded ship position.
 ford:['ford',[34.6,29],'ناو فورد','USS Ford'],
 sea:['sea',[18.4,61.2],'ناو لینکلن','USS Lincoln'],
 il:['376',[31.4,34.9],'اسرائیل','Israel'],iq:['368',[33,43.2],'عراق','Iraq'],
 us:['840',[39,-98],'آمریکا','USA'],ir:['364',[32,55.8],'ایران','Iran'],
 ae:['784',[23.7,54.2],'امارات','UAE'],sa:['682',[24.2,43.2],'عربستان','Saudi Arabia'],
 kw:['414',[29.3,47.6],'کویت','Kuwait'],qa:['634',[25.3,51.1],'قطر','Qatar']
};
const airName=key=>airCountries[key][2+lang];
const airDates=D.days.filter(z=>D.mapMissions[z.day]||D.bombers[z.day]||D.airspaceClaims[z.day]).map(z=>z.day);
const airColors={documented:'#64e5ff',possible:'#ffcb59',verified:'#67f5a1'};
const airChoice=i=>(extended&&D.bombers[i])||D.mapMissions[i]||null;
const rangeButton=()=>D.bombers[day]?btn('airRange',extended?(day===2?t('نمای ناو','Carrier view'):t('نمای ایران','Iran view')):day===2?t('نمای بمب‌افکن بی‌۲','B-2 bomber view'):t('نمای بمب‌افکن بی‌۱بی','B-1B bomber view'),'airRange','aria-pressed="'+extended+'"'):'';

const worldDay=()=>airShown&&airChoice(day)?.from==='us';
const airView=map.createPane('airView');
airView.style.zIndex=485;airView.style.pointerEvents='none';
const countryPane=map.createPane('atlasCountries');
countryPane.style.zIndex=335;countryPane.style.pointerEvents='none';
const frontier=L.geoJSON({type:'FeatureCollection',features:D.countryShapes.map(([id,coordinates])=>({type:'Feature',id,properties:{},geometry:{type:'MultiPolygon',coordinates}}))},{interactive:false,pane:'atlasCountries',smoothFactor:.5,style:()=>({stroke:true,weight:.85,opacity:.48,color:'#eafaff',fillColor:'#93bdaf',fillOpacity:.055,interactive:false})});
map.attributionControl.addAttribution('<a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a>');
function airList(){
 const mission=airChoice(day),claims=D.airspaceClaims[day];
 if(mission)return [...new Set([mission.from,...(mission.carrier?['sea']:[]),...(mission.ford?['ford']:[]),...(mission.over||[])])];
 return Object.keys(claims||{});
}
function airBounds(){
 if(worldDay())return [[20,-107],[57,66]];
 if(airShown&&airChoice(day)?.ford)return [[day===3?24:17,25],[41,66]];
 if(airShown&&airChoice(day)?.carrier)return [[17,42],[40.6,66]];
 if(airShown&&D.airspaceClaims[day])return [[20.9,39.4],[40.6,64.4]];
 return [[24.6,43.6],[40.1,63.9]];
}
function airFit(){
 if(presenceScope&&!worldDay()){fitPresence();return}
 const wide=worldDay(),narrow=map.getSize().x<560,short=map.getSize().y<375;
 map.fitBounds(airBounds(),{paddingTopLeft:[wide?32:22,short?34:narrow?60:54],paddingBottomRight:[wide?35:25,short?62:narrow?88:76],animate:false});
}
function airStyle(){
 const keys=airList(),primary=airChoice(day)?.from;
 const enabled=airShown&&map.getZoom()<=7;
 if(enabled!==map.hasLayer(frontier)){if(enabled)frontier.addTo(map);else map.removeLayer(frontier)}
 if(!enabled)return;
 const highlights=new Map(keys.map(k=>[airCountries[k][0],k]));
 frontier.setStyle(feature=>{
  const id=feature.id,k=highlights.get(id),dim=airFocus&&k&&k!==airFocus,ir=id==='364';
  const color=ir?'#ffffff':k?airColors[k===primary?'documented':'possible']:'#deeff0';
  return {color,fillColor:k?color:ir?'#b9eddd':'#89b7b2',opacity:dim ? .25 : (ir||k ? .86 : .40),weight:k||ir?1.55:.75,fillOpacity:dim ? .04 : k ? .24 : ir ? .10 : .065};
 });
}
// Screen-space curves intentionally depict only relationships between broad areas.
function airDraw(){
 if(!map.getCenter || map.getZoom()==null)return;
 const size=map.getSize(),inner=map.containerPointToLayerPoint([0,0]),zoom=map.getZoom();
 const keys=airList(),mission=airChoice(day),long=worldDay();
 $('map').classList.toggle('globalDay',zoom<3.65&&long);
 $('map').classList.toggle('airClose',zoom>7&&airShown&&!!keys.length);
 airView.replaceChildren();
 if(!airShown||!keys.length||zoom>7)return;
 const proj=latlng=>{const p=map.latLngToContainerPoint(latlng);return [p.x,p.y]};
 const point=k=>proj(airCountries[k][1]);
 const W=size.x,H=size.y,compact=W<570;
 const anchor=point('ir'),[tx,ty]=anchor;
 const ink='#0b2936';
 const defs=Object.entries(airColors).map(([id,c])=>`<marker id="arr-${id}" viewBox="0 0 16 16" markerWidth="${compact?12:16}" markerHeight="${compact?12:16}" refX="14" refY="8" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M1 1L15 8L1 15L5 8Z" stroke="${ink}" stroke-width="1.25" fill="${c}"/></marker>`).join('');
 let paths='',pins='',labels='';
 function label(k,x,y,align,cls,dy,content=airName(k)){
  const side=align==='left'?'translate(-100%,-50%)':align==='right'?'translate(0,-50%)':'translate(-50%,-50%)';
  labels+=`<div class="airTag ${cls} ${airFocus&&k!=='ir'&&k!==airFocus?'airDim':''}" style="left:${x}px;top:${y+dy}px;transform:${side}" dir="${t('rtl','ltr')}">${esc(content)}</div>`;
 }
 function arrow(k,from,to,bend,type,back=false){
  const [x,y]=from,[ex,ey]=to,dx=ex-x,dy=ey-y,Ln=Math.hypot(dx,dy);
  if(Ln<18)return;
  const cx=(x+ex)/2-dy*bend,cy=(y+ey)/2+dx*bend;
  const edge=(x,y,n)=>{const d=Math.hypot(cx-x,cy-y);return [x+(cx-x)*n/d,y+(cy-y)*n/d]};
  const [fx,fy]=edge(x,y,back?Math.min(17,Ln*.18):6),[toX,toY]=edge(ex,ey,Math.min(back?9:24,Ln*.32));
  const path=`M ${fx} ${fy} Q ${cx} ${cy} ${toX} ${toY}`;
  const dash=type==='documented'?'11 7':'3 7';
  paths+=`<g data-air-arrow="${k}" data-level="${type}" opacity="${airFocus&&airFocus!==k ? .16 : 1}"><path d="${path}" stroke="${ink}" stroke-width="6.8" opacity=".8" stroke-dasharray="${dash}"/><path d="${path}" stroke="${airColors[type]}" stroke-width="3.6" stroke-dasharray="${dash}" marker-end="url(#arr-${type})"/>${flightSymbol(path,type,back,!!mission?.returnLeg)}</g>`;
 }
 for(const k of keys){
  const [x,y]=point(k),isOrigin=(k===mission?.from||k==='sea'||k==='ford'),type=isOrigin?'documented':'possible',color=airColors[type];
  // Iraq is an independent sighting. It is not a waypoint on the blue route.
  if(k!=='iq'&&k!=='ford'){
   arrow(k,[x,y],anchor,({sea:.17,il:-.32,us:day===2?-.21:-.16,sa:-.09,kw:-.23,qa:.08,ae:.22})[k],type);
   if(mission?.returnLeg)arrow(k,anchor,[x,y],-.18,type,true);
  }
  if(k==='sea'||k==='ford'){
   if(shipsShown)continue;
   pins+=`<g data-carrier="${k==='ford'?'ford':'lincoln'}" transform="translate(${x} ${y})" opacity="${airFocus&&airFocus!==k ? .22:1}">
    <circle r="16" stroke="${color}" fill="#072e40" stroke-width="2"/>
    <path d="M-12 0H12L6 6H-8Z M-5 -2V-6H3V-2Z M-11 9Q-7 7 -3 9T5 9T10 9" stroke="${color}" fill="${color}" stroke-width="1.5"/>
    <path d="M-2 -6V-10" stroke="white" stroke-width="2"/></g>`;
   if(k==='ford')label(k,Math.max(46,x),y,'center','shipTag',-30);else label(k,x-20,y,'left',type,0);
   continue;
  }
  pins+=`<g opacity="${airFocus&&airFocus!==k ? .22 : 1}"><circle cx="${x}" cy="${y}" r="11" fill="${color}" fill-opacity=".26"/><circle cx="${x}" cy="${y}" r="5.6" fill="${ink}" stroke="${color}" stroke-width="2.6"/></g>`;
  if(k==='kw')label(k,x-10,y,'left',type,-6);
  else if(k==='ae')label(k,x+10,y,'right',type,8);
  else if(k==='qa')label(k,x,y,'center',type,compact?32:24);
  else if(k==='iq')label(k,x,y,'center',type,compact?26:24,compact?airName(k):t('عراق · گزارش عبور','Iraq · sighting'));
  else if(k==='il')label(k,x-(compact?20:9),y,'center',type,compact?33:26);
  else if(k==='sa')label(k,Math.max(58,x-16),y,'center',type,21);
  else if(k==='us')label(k,x,y,'center',type,-27);
  else label(k,x,y,'center',type,25);
 }
 if(talk.open&&showPhase==='approach'&&showPhaseSite){
  const a=A.get(showPhaseSite),[x,y]=anchor,[ex,ey]=proj([a.lat,a.lon]);
  const d=`M ${x} ${y} Q ${(x+ex)/2+18} ${(y+ey)/2-18} ${ex} ${ey}`;
  paths+=`<g class="showConnector"><path d="${d}" stroke="#152b33" stroke-width="6"/><path class="connectorTrack" d="${d}" stroke="#e9eef0" stroke-width="3" stroke-dasharray="3 8"/>${flightSymbol(d,'documented',false,false).replaceAll('3.3s',(Math.min(1.4,holdSeconds*.53/Math.max(1,stageSites().length)*.23)*.85).toFixed(2)+'s')}<circle cx="${ex}" cy="${ey}" r="10" stroke="#e9eef0" stroke-dasharray="3 4" fill="#15313d"/></g>`;
  label('ir',ex,ey,'center','arcCaption',-28,eventCity(showPhaseSite));
 }
 pins+=`<circle cx="${tx}" cy="${ty}" r="15" stroke="#fff" stroke-dasharray="3 4" stroke-width="1.6" fill="#122f39" fill-opacity=".36"/>`;
 label('ir',tx,ty,'center','arrival',long?-57:-30);
 if(day===3&&long&&W>580){
  const [sx,sy]=point('us');
  label('ir',(sx+tx)*.5,(sy+ty)*.5-(tx-sx)*.08,'center','arcCaption',-33,t('اطلس و مدیترانه · مسیر کلی گزارش‌شده','Atlantic and Mediterranean · reported regions'));
 }
 airView.innerHTML=`<div class="airCanvas" style="left:${inner.x}px;top:${inner.y}px;width:${W}px;height:${H}px" aria-hidden="true"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" stroke-linecap="round"><defs>${defs}</defs>${paths}${pins}</svg>${labels}</div>`;
}
function airMapLegend(){
 const a=dayStory(day),mission=airChoice(day),keys=airList();
 const text=mission?mission.short[lang]:D.bombers[day]?t('گزارش بمب‌افکن دوربرد · نمای ایران','Long-range bomber report · Iran view'):a.claims?t('ادعای ایران دربارهٔ عبور از حریم '+a.areas.join('، '),'Iranian claim of transit over '+a.areas.join(', ')):t('مسیر مستندی برای این روز پیدا نشد.','No documented route for this day.');
 $('airLegend').innerHTML=airShown?`<b>${text}</b><span>${mission?.ford?t('فورد فقط با نماد حضور منطقه‌ای نمایش داده می‌شود. مقصد پروازهای آن معلوم نیست.','Ford symbol shows the region only. Flight destinations are unknown.'):mission?.carrier?t('موقعیت ناو و جهت پرواز شماتیک‌اند. مقصد دقیق معلوم نیست.','Ship and direction are schematic. Exact destinations are unknown.'):keys.length?t('فلش‌ها شماتیک‌اند. مسیر دقیق تا فرودگاه تأیید نشده است.','Schematic arrows. No airport-specific track was verified.'):t('نقاط نارنجی به گزارش‌های فرودگاهی مربوط‌اند.','Orange dots indicate airport reports.')}</span>`:'';
 $('airLegend').hidden=!airShown;
}
const eventCity=id=>({OICS:t('سنندج','Sanandaj'),OICK:t('خرم‌آباد','Khorramabad'),OIII:t('مهرآباد','Mehrabad'),OIHS:t('نوژه','Nojeh'),OIKQ:t('قشم','Qeshm')})[id]||esc(lang?A.get(id).originalCity:A.get(id).city)||esc(code(A.get(id)));
function airPanel(){
 const a=dayStory(day),m=airChoice(day),keys=airList();
 const label=t('مسیرهای هوایی','Air missions');
 const next=airDates.find(i=>i>day)||airDates[0];
 const options=airDates.map(i=>`<option value="${i}" ${day===i?'selected':''}>${dayName(i)} · ${date(i,false)} · ${(D.mapMissions[i]||D.bombers[i])?.name[lang]||dayStory(i).areas.join(t('، ',', '))}</option>`).join('');
 $('airControls').innerHTML=`<div class="airNav">${btn('airToggle',icon('plane')+label,'airToggle','aria-pressed="'+airShown+'"')}<select id="airPick" aria-label="${t('روزهای دارای مسیر شماتیک','Days with a schematic')}"><option value="" disabled ${!airDates.includes(day)?'selected':''}>${t('روزهای دارای مسیر','Days with routes')}</option>${options}</select>
 ${btn('airNext',t('مسیر بعدی','Next route')+icon(t('left','right')),'','data-day="'+next+'" title="'+dual(next)+'"')}
 ${btn('airFit',icon('reset')+t('نمای مسیر','Fit routes'),'airRefit',!keys.length?'disabled':'')}
 ${rangeButton()}${btn('airMore',t('راهنما و منابع','Key and sources'),'airMore','aria-expanded="'+airPanelOpen+'" aria-controls="airEvidence"')}</div>
 <div class="airKey"><span><i class="cDoc"></i>${t('مبدأ مستند، جهت شماتیک','Documented origin, schematic direction')}</span><span><i class="cProb"></i>${t('عبور ادعایی یا احتمالی','Unverified transit')}</span><span><i class="cFix"></i>${t('رد پرواز تأییدشده','Verified track')} · ${t('داده نداریم','none available')}</span></div>`;
 $('airPick').onchange=e=>{if(e.target.value)airGo(+e.target.value)};
 $('airEvidence').hidden=!airPanelOpen;
 const extra=m?m.note[lang]:a.route;
 const refsAir=m||D.bombers[day]?(m||D.bombers[day]).refs.map(k=>ref(k)).join(''):Object.entries(a.claims||{}).map(([k,p])=>fleetExt(D.sources.s341[1]+'#page='+p,airName(k)+t(' · ص ',' · p. ')+n(p))).join('');
 $('airEvidence').innerHTML=`<p>${extra}</p><p>${t('مبدأ واقعی جنگنده‌ها از روی کشور محل عبور معلوم نمی‌شود. فلش‌ها جهت کلی گزارش را نشان می‌دهند. نقاط روز شامل خبر و تصویر هم هستند و به این پروازها نسبت داده نشده‌اند.','An overflight does not establish a departure country. Arrows show broad directions only. Airport markers include reports and images and are not linked to these flights.')}</p>${a.claims?.qa?`<p>${t('قطر ادعاهای ایران دربارهٔ نقش خود را رد کرده است.','Qatar disputed the allegations concerning its role.')} ${ref('q254')}</p>`:''}<div class="refs">${refsAir}</div>`;
 $('airEvidence').querySelectorAll('a').forEach(el=>el.setAttribute('dir','auto'));
 const places=[...new Set(E.filter(e=>e.day===day).map(e=>e.airport))];
 const city=eventCity;
 $('airFocus').innerHTML=`${airShown&&keys.length?`<div class="airChoices"><strong>${m?.ford?t('شناورها و گزارش‌ها','Ships and reports'):m?(m.over?t('مبدأ و مشاهدات','Origin and sightings'):t('مبدأ','Origin')):t('حریم عبور ادعایی','Claimed transit')}</strong>${keys.map(k=>btn('airFocus',airName(k),'focusKey '+(m?.from===k||k==='sea'||k==='ford'?'originKey':''),'data-key="'+k+'" aria-pressed="'+(k===airFocus)+'"')).join('')}</div>`:''}<div class="airChoices"><strong>${t('گزارش‌های فرودگاهی','Airport reports')}</strong>${places.map(id=>btn('site',icon('pin')+city(id),'mapSpot','data-id="'+id+'"')).join('')||`<span>${t('گزارش تازه‌ای در این روز نداریم.','No new reports this day.')}</span>`}</div>`;
 airMapLegend();
}
function airRefresh(){
 airPanel();airStyle();airDraw();drawPresence();
}
function airGo(i){
 airShown=true;airFocus='';changeDay(i);
}
map.on('dragstart',()=>{if(talk.open)stop()});
map.on('move',airDraw);
map.on('zoomend',()=>{airStyle();airDraw()});
map.on('resize',()=>{if(!pick&&!cameraSite&&airShown&&airList().length)airFit();airDraw()});


function reset(){map.closePopup();airFit();airRefresh()}
const cache=new Map();
function markers(){
 for(const a of D.airports){
 const ev=byAirport(a.id),today=ev.some(e=>e.day===day),past=ev.some(e=>e.day<day),active=pick===a.id;
 const pulse=ev.find(e=>e.day===day&&e.pulse)?.pulse;
 const cls=active?'chosen':today?'now'+(pulse?' hit hit-'+pulse:''):past?'past':'base',visible=mode==='history'||active||today;
 let old=cache.get(a.id),sig=cls+lang;
 if(old&&(!visible||old.sig!==sig)){pins.removeLayer(old.marker);cache.delete(a.id);old=null}
 if(!visible||old)continue;
 const size=active?30:today?21:past?13:a.type==='large_airport'?9:a.type==='medium_airport'?7:5;
 const label=name(a)+' · '+esc(code(a));
 const marker=L.marker([a.lat,a.lon],{keyboard:today||active||past,title:label,zIndexOffset:active?4000:today?3000:past?1500:0,icon:L.divIcon({className:'dot '+cls,iconSize:[size,size],html:active?icon('plane'):''})}).addTo(pins);
 marker.on('click',()=>selectAirport(a.id,false)).bindTooltip(label,{direction:'top',offset:[0,-8]});
 if(today&&!active){marker.unbindTooltip();marker.bindTooltip(esc(code(a)),{permanent:true,direction:a.id==='OITK'?'top':'right',offset:[10,0],className:'label'}).openTooltip();}
 cache.set(a.id,{marker,sig});
 }
}
function flightLine(){
 return '<p class="fine">'+t('از ۹ اسفند، ساعت ۱۰ ایران، محدودیت سراسری برای پروازهای عادی برقرار شد. زمان لغو نخستین پرواز این محل جداگانه احراز نشده است.','National restrictions on regular flights began on 28 February at 10:00 local time. No first cancellation time was verified for this site.')+' '+ref('n1','A0715/26')+'</p>';
}
function media(p){
 const [id,i,k,url,credit,fa,en]=p;
 return '<figure>'+(url?btn('photo','<img loading="lazy" src="'+esc(url)+'" alt="'+esc(t(fa,en))+'"><span>⤢</span>','pic','data-idx="'+D.photos.indexOf(p)+'"'):'')+'<figcaption>'+t(fa,en)+' '+ref(k,credit)+'</figcaption></figure>';
}
function popup(){
 let a=A.get(pick);if(!a)return;
 const ev=byAirport(pick),photos=D.photos.filter(p=>p[0]===pick).sort((a,b)=>Math.abs(a[1]-day)-Math.abs(b[1]-day));
 const focused=ev.filter(e=>e.day===day),others=ev.filter(e=>e.day!==day);
 const eventHTML=e=>'<article>'+btn('day',dayName(e.day)+' · '+date(e.day),'text','data-day="'+e.day+'"')+' '+tag(e)+'<h4>'+e.title[lang]+'</h4><p>'+e.body[lang]+'</p>'+archiveRole(e)+refs(e.refs)+'</article>';
 const html='<div dir="'+t('rtl','ltr')+'" class="pop"><small>'+esc(code(a))+' · '+esc(a.icao||a.id)+' · '+names[a.type][lang]+'</small><h3>'+name(a)+'</h3>'+flightLine()+(pick==='OIMM'?'<a href="#mashhad">'+t('تصاویر ماهواره‌ای مشهد، پیش از جنگ و روزهای اول','Compare prewar and early-war satellite views')+' ↙</a><br>':'')+(pick==='OIMM'||pick==='OIIE'||pick==='OIII'?'<a href="#fleet">'+t('رد پروازهای ایران‌ایرتور','Iran Airtour flight paths')+' ↙</a>':'')+focused.map(eventHTML).join('')+(!focused.length?'<p>'+t('برای روز انتخابی گزارشی در این محل نداریم.','No report here on the selected day.')+'</p>':'')+(photos.length?'<h4>'+t('تصاویر دوره با تاریخ مستقل','Dated media across the period')+'</h4>'+photos.map(media).join('')+(pick==='OIII'?'<a href="#gallery">'+t('مقایسهٔ ۱۸ محل توقف','Compare 18 stands')+' ↙</a>':''):'')+(others.length?'<details '+(!focused.length?'open':'')+'><summary>'+t('روزهای دیگر','Other dates')+' · '+n(others.length)+'</summary>'+others.map(eventHTML).join('')+'</details>':'')+'</div>';
 const s=map.getSize(),pt=map.latLngToContainerPoint([a.lat,a.lon]);
 map.panBy([pt.x-s.x/2,pt.y-(s.y-75)],{animate:false});
 let el=document.createElement('div');el.innerHTML=html;el.addEventListener('click',e=>{e.stopPropagation();action(e)});
 L.popup({autoPan:false,maxWidth:Math.min(390,s.x-68),minWidth:Math.min(285,s.x-75),maxHeight:s.y-180,offset:[0,-12]}).setLatLng([a.lat,a.lon]).setContent(el).openOn(map);
}
map.on('popupclose',()=>{if(pick){pick='';markers()}});
function selectAirport(id,zoom=true){
 map.closePopup();
 stop();pick=id;markers();let a=A.get(id);if(zoom)map.setView([a.lat,a.lon],13,{animate:false});popup();
 if(zoom)$('map').scrollIntoView({block:'center'});
}

function status(i){
 let z=D.days[i-1],items=[],keys=[];
 if(i===1){items.push(t('آغاز بسته‌شدن حریم هوایی ایران در ساعت ۱۰ به وقت تهران.','Iranian airspace closure began at 10:00 Tehran time.'));keys=['n1','n2','ca']}
 else if(i===2){items.push(t('تمدید در ساعت ۰۵:۴۷ به وقت جهانی تا ۳ مارس ساعت ۰۸:۳۰ گزارش شد.','Extension issued at 05:47 UTC, estimated through 3 March at 08:30 UTC.'));keys=['n2','fr']}
 else if(i===3){items.push(t('بسته‌بودن کامل تا ۳ مارس ساعت ۰۸:۳۰ جهانی گزارش شد.','Full closure reported through 3 March at 08:30 UTC.'));keys=['fr']}
 else if(i<=7){items.push(t('مهلت اعلام‌شده برای بسته‌بودن کامل تا ۷ مارس ساعت ۰۸:۳۰ جهانی تمدید شد.','Full closure reported through 7 March at 08:30 UTC.'));keys=['fr']}
 else if(i===11||i===12){items.push(t('محدودیت با استثناهای نیازمند مجوز، مهلت اعلام‌شده تا ۱۱ مارس ساعت ۲۰:۳۰ جهانی.','Limited exceptions by permission, reported expiry 11 March at 20:30 UTC.'));keys=['fr']}
 else if(i>=13&&i<=16){items.push(t('تمدید با استثناهای محدود تا ۱۵ مارس ساعت ۰۸:۳۰ جهانی گزارش شد.','Limited exceptions reported, with expiry listed as 15 March at 08:30 UTC.'));keys=['fr']}
 else if(z.bulletin){items.push(t('گزارش روزانه، پروازهای عادی غیرنظامی ایران را متوقف اعلام کرد.','The daily bulletin lists Iran as closed to regular civil flights.'))}
 else if(i===40){items.push(t('با وجود آتش‌بس، محدودیت پروازهای عادی ادامه داشت.','Regular flight restrictions continued despite the ceasefire.'));keys=['more']}
 else items.push(t('برای این روز سند جداگانه نداریم. گزارش‌های نزدیک به این تاریخ از توقف پروازهای عادی خبر می‌دهند.','No separate bulletin found for this day. Reports on either side show regular flights suspended.'));
 const label=i===1?t('سه اطلاعیهٔ پروازی (نوتام)','Three reproduced NOTAMs'):i===2?t('تمدید گزارش‌شده','Reported extension'):keys.length||z.bulletin?t('گزارش وضعیت','Status report'):t('شکاف در آرشیو','Gap in coverage');
 let links=keys.map(k=>ref(k)).join('')+(z.bulletin?'<a class="source" href="'+z.bulletin+'" target="_blank" rel="noopener">Expeditors ↗</a>':'');
 if(!links)for(let f of [-1,1]){let j=i;while(D.days[j-1]&&!D.days[j-1].bulletin)j+=f;if(D.days[j-1])links+='<a class="source" target="_blank" rel="noopener" href="'+D.days[j-1].bulletin+'">'+date(j)+' ↗</a>'}
 return {label,links,body:items[0]};
}
function evidence(keys){return '<details class="citations"><summary>'+t('منابع گزارش','Report sources')+' ('+n(keys.length)+')</summary>'+refs(keys)+'</details>'}
function explainDay(a){
 if(a.done==null)return t('نبود آمار به معنی توقف همهٔ پروازهای منطقه نیست.','Missing figures do not mean every regional flight stopped.');
 if(a.i===1)return t('این روز مبنای مقایسه است. از هر ۱۰۰ پرواز منطقه حدود ۳۷ پرواز انجام نشد.','This is the baseline. About 37 of every 100 regional flights did not operate.');
 const shift=a.z.scheduled-a.prev.scheduled,amount=n(Math.abs(shift));
 if(a.i===2)return t('بیشترین تعداد پروازهای انجام‌نشده در این روز ثبت شد.','The highest number of missed departures was recorded on this day.');
 if(a.i===4)return t('سهم پروازهای انجام‌نشده به بالاترین حد رسید، هرچند تعداد آن‌ها از روز دوم کمتر بود.','The disruption rate peaked, although fewer departures were missed than on day two.');
 if(a.z.percent===a.prev.percent)return t('برنامهٔ امروز '+amount+' پرواز کوچک‌تر بود. سهم اختلال تا دو رقم اعشار تغییری نکرد.','The schedule shrank by '+amount+' flights. The rate was unchanged to two decimal places.');
 if(a.diff<0&&a.miss<0)return t('برنامهٔ منطقه '+amount+' پرواز کمتر داشت. بنابراین با وجود افت تعداد انجام‌نشده‌ها، پرواز کمتری هم انجام شد.','The schedule shrank by '+amount+' flights. Both operated and missed departures fell.');
 if(a.diff>0&&a.miss>0)return t('با اضافه شدن '+amount+' پرواز به برنامهٔ منطقه، هم پروازهای انجام‌شده بیشتر شد و هم انجام‌نشده‌ها.','The schedule grew by '+amount+' flights. Both operated and missed departures increased.');
 if(a.diff>0&&shift<0)return t('با اینکه برنامهٔ منطقه '+amount+' پرواز کمتر داشت، پروازهای بیشتری انجام شد.','More flights operated despite a schedule with '+amount+' fewer departures.');
 if(a.diff<0&&shift>0)return t('با اینکه '+amount+' پرواز به برنامهٔ منطقه اضافه شد، پرواز کمتری انجام شد.','Fewer flights operated despite '+amount+' more scheduled departures.');
 if(a.diff>0)return t('هم تعداد پروازهای انجام‌شده بیشتر شد و هم سهم اختلال پایین آمد.','More flights operated and the disruption rate fell.');
 return t('پروازهای کمتری انجام شد و سهم اختلال هم افزایش یافت.','Fewer flights operated and the disruption rate rose.');
}

// Day summaries are shared by the timeline, chart, slide and export.
const viaNames={ae:['امارات','UAE'],kw:['کویت','Kuwait'],qa:['قطر','Qatar'],sa:['عربستان','Saudi Arabia']};
const flightValue=z=>z?.scheduled==null||z.disrupted==null?null:z.scheduled-z.disrupted;
const sayChange=(v)=>v===0?t('بدون تغییر','unchanged'):n(Math.abs(v))+t(v>0?' بیشتر':' کمتر',v>0?' more':' fewer');
function dayStory(i){
 const z=D.days[i-1],prev=D.days[i-2],record=D.briefs[i],done=flightValue(z),last=flightValue(prev);
 const where=record?.[0][lang]||t('برای این روز گزارش تازه‌ای از حمله به فرودگاه‌ها در این مجموعه نداریم.','No new airport strike report is available here for this date.');
 const loss=record?.[1][lang]||t('در گزارش‌های این روز خسارت به هواپیمای مشخصی ثبت نشده است.','No damage to a specific aircraft is documented here for this date.');
 const diff=done!=null&&last!=null?done-last:null,miss=diff==null?null:z.disrupted-prev.disrupted;
 const rate=diff==null?null:+((z.disrupted/z.scheduled-prev.disrupted/prev.scheduled)*100).toFixed(2);
 let flights=done==null?t('آمار منطقه برای این روز موجود نیست. مقایسه با روز قبل ممکن نیست.','No regional flight data for this day. A daily comparison is unavailable.'):
 t('از '+n(z.scheduled)+' پرواز، '+n(done)+' پرواز انجام شد و '+n(z.disrupted)+' پرواز انجام نشد.',n(done)+' of '+n(z.scheduled)+' departures operated. '+n(z.disrupted)+' did not.');
 let change=done==null?'':diff==null?t('آمار روز قبل در این مجموعه نیست.','No earlier day in this series.'):
 t('نسبت به روز قبل، '+n(Math.abs(diff))+' پرواز '+(diff>0?'بیشتر':'کمتر')+' انجام شد. تعداد پروازهای انجام‌نشده '+n(Math.abs(miss))+' مورد '+(miss>0?'بیشتر':'کمتر')+' شد.',
 sayChange(diff)+' departures operated than the previous day. '+sayChange(miss)+' did not operate compared with the day before.');
 const claims=D.airspaceClaims[i],mission=D.missionNotes[i],areas=Object.keys(claims||{}).map(c=>viaNames[c][lang]);
 const route=claims?t('طبق ادعای ایران، جنگنده‌های آمریکایی برای حمله به ایران از حریم هوایی این کشورها عبور کردند. این گزارش‌ها مستقلاً تأیید نشده‌اند.','Iran says US fighters crossed the listed airspace to strike Iran. These reports are not independently verified.'):mission?mission[1][lang]:t('برای این روز مسیر قابل استنادی در منابع بررسی‌شده پیدا نشد.','No documented route for this day was found in the sources reviewed.');
 const keys=[...new Set([...(i===1?D.opening.flatMap(x=>x[3]):[]),...(i===28?['trip']:[]),...Object.values(D.facility[i]||{}).flatMap(f=>f.refs),...E.filter(e=>e.day===i).flatMap(e=>e.refs),...(D.aviationContext||[]).filter(r=>r.day===i).flatMap(r=>r.refs),...(mission?.[2]||[]),...(claims?['s341']:[]),...(claims?.qa?['q254']:[]),...(done!=null?['c26']:[])])];
 return {i,z,prev,done,last,where,loss,diff,miss,rate,flights,change,claims,mission,areas,route,keys};
}
function dayCSVFields(i){
 const a=dayStory(i);
 return [a.where,a.loss,a.done,a.diff,a.miss,a.rate,a.change,explainDay(a),a.route,a.areas.join(' | '),Object.values(a.claims||{}).join(' | '),a.keys.map(k=>D.sources[k][1]).join(' | '),Object.entries(D.facility[i]||{}).map(([id,f])=>[id,f.when[lang],f.part[lang],f.use[lang]].join(' · ')).join(' | '),i===1?D.opening.map(([time,h])=>time+' '+h[lang]).join(' | '):'',D.vessels.filter(v=>v[4].includes(i)).map(v=>v[0]+' '+v[1][lang]).join(' | ')];
}
function dayCompare(a){
 if(a.done==null)return '<div class="nodata">'+a.flights+' '+explainDay(a)+'</div>';
 const vals=[[t('انجام شد','Operated'),a.done,a.diff],[t('انجام نشد','Did not operate'),a.z.disrupted,a.miss]];
 return `<div class="changeRows">${vals.map(([name,value,delta],index)=>`<div><span>${name}</span><b>${n(value)}</b>${delta==null?'':`<em class="${(index===0?delta:-delta)>0?'improve':'decline'}"><bdi dir="ltr">${delta>0?'↑':'↓'}</bdi> ${sayChange(delta)}</em>`}</div>`).join('')}</div>
 <p class="rateText">${a.diff==null?a.change:t('سهم پروازهای انجام‌نشده از '+pct(a.prev.percent)+' به '+pct(a.z.percent)+' رسید.','Disruption rate went from '+pct(a.prev.percent)+' to '+pct(a.z.percent)+'.')}</p><p class="dayTake">${explainDay(a)}</p>`;
}
function routeDiagram(a){
 const m=a.mission,claims=a.claims;
 const title=claims?t('ادعای ایران دربارهٔ عبور جنگنده‌ها','Overflights claimed by Iran'):m?m[0][lang]:t('مسیر پرواز نظامی','Military flight path');
 const node=x=>'<b>'+esc(x)+'</b>',arrow=()=>icon(t('left','right'));
 const flow=claims?`<div class="missionFlow"><div>${a.areas.map(node).join('')}</div>${arrow()}${node(t('ایران','Iran'))}</div>`:m?.[3]?.length?`<div class="missionFlow">${m[3][lang].map(node).join(arrow())}</div>`:'';
 const note=claims?t('هر نام به یک گزارش عبور اشاره دارد. ترتیب عبور و فرودگاه هدف معلوم نیست.','Names are separate reported airspaces. No sequence or airport target is established.'):flow?t('مبدأ و کشور هدف مستندند. مسیر دقیق تا فرودگاه در دست نیست.','Origin and target country documented. No airport-specific track available.'):'';
 const cites=claims?Object.entries(claims).map(([k,p])=>fleetExt(D.sources.s341[1]+'#page='+p,viaNames[k][lang]+t(' · ص ',' · p. ')+n(p))).join(''):m?m[2].map(k=>ref(k)).join(''):'';
 return `<div class="routeBrief ${claims?'disputed':''}"><h4>${title}</h4>${flow}<p>${a.route}</p>${note?`<small>${note}</small>`:''}${claims?.qa?`<small>${t('قطر در نامهٔ ۳۰ مارس ادعاهای ایران دربارهٔ نقش خود را رد کرد.','Qatar disputed Iranian allegations concerning its role.')} ${ref('q254',t('پاسخ قطر','Qatar’s response'))}</small>`:''}${cites?`<div class="refs">${cites}</div>`:''}</div>`;
}
const showSlides=()=>btn('showDay',icon('reset')+t('حالت ارائه','Present'),'presentButton');
function placeStory(a){
 return `<div class="storyLine"><h4>${icon('pin')}${t('کجا چه اتفاقی افتاد؟','Where and what happened?')}</h4><p>${a.where}</p></div><div class="storyLine"><h4>${icon('plane')}${t('خسارت هواپیماها','Aircraft damage')}</h4><p>${a.loss}</p></div>`;
}
function dayTitle(a){
 return t('پروازهای خاورمیانه','Middle East flights')+(a.diff!=null?t(' نسبت به روز قبل',' vs previous day'):'');
}
function chartBrief(a,s){
 return `<div class="readDay">${ib('prev',t('right','left'),t('روز قبل','Previous day'),day===1?'disabled':'')}<b>${dayName(day)} · ${dual(day)}</b>${ib('next',t('left','right'),t('روز بعد','Next day'),day===40?'disabled':'')}${showSlides()}</div>
 <div class="dailyGrid"><div><h4>${dayTitle(a)}</h4><p>${a.flights}</p>${a.done!=null?dayCompare(a):explainDay(a)}<div class="civilStatus"><b>${t('حریم هوایی ایران','Iranian airspace')}</b> · ${s.label}<p>${s.body}</p><div class="refs">${s.links}</div></div></div>
 <div>${placeStory(a)}${routeDiagram(a)}<a href="#atlas">${t('روی نقشه ببینید ↑','View on map ↑')}</a></div></div>`;
}
function brief(){
 const a=dayStory(day),r=E.filter(e=>e.day===day),s=status(day);
 const buttons=[...new Set(r.map(e=>e.airport))].map(id=>{const airport=A.get(id);return btn('site',icon('pin')+(esc(lang?airport.originalCity:airport.city)||esc(code(airport)))+' <bdi>'+esc(code(airport))+'</bdi>','placeJump','data-id="'+id+'"')}).join('');
 const details=r.map(e=>'<article>'+btn('site','<b>'+e.title[lang]+'</b>'+icon('pin'),'row','data-id="'+e.airport+'"')+tag(e)+'<p>'+e.body[lang]+'</p>'+evidence(e.refs)+'</article>').join('');
 $('brief').innerHTML=`<div class="dayHeading"><div><div class="eyebrow">${dual(day)}</div><h2>${t('تحلیل ','Brief · ')}${dayName(day)}</h2></div>${showSlides()}</div>
 <div class="feed" tabindex="0" aria-label="${t('تحلیل روز و منابع','Daily analysis and sources')}">
 <div aria-live="polite">${placeStory(a)}${dayEvidenceBlock(day)}${stageSites().map(id=>facilityView(id)).join('')}${regionalBrief()}<div class="flightComparison"><h4>${dayTitle(a)}</h4>${dayCompare(a)}</div></div>
 ${buttons?`<div class="placeButtons">${buttons}</div>`:otherReports()}
 ${routeDiagram(a)}
 <div class="civilStatus"><h4>${t('حریم هوایی ایران','Iranian airspace')}</h4><p>${s.body}</p></div>
 <details class="dayEvidence"><summary>${t('شرح و منابع','Details and sources')} · ${reportCount(r)}</summary>${details}<div class="refs">${s.links}${a.done==null?'':ref('c26')}</div></details><a class="toChart" href="#summary">${t('نمودار پروازهای این روز ↓','See this day on the chart ↓')}</a></div>`;
 if($('talk').open)renderSlide();
}
const atlasBoard=document.querySelector('#atlas .board'),liveBox=atlasBoard.querySelector('.mapbox'),talk=$('talk');
let holdSeconds=20;
// Keep the regional route visible briefly before touring the reported sites.
let focusJobs=[],activeSite='',cameraSite='';
const stageSites=()=>Object.keys(D.stagePairs[day]||{});
const currentPhotos=()=> (D.stagePairs[day]?.[activeSite]||[]).map(k=>D.stageFrames[k]);
const frameDate=(f,full=false)=>new Intl.DateTimeFormat(lang?'en-GB':'fa-IR-u-ca-persian',{day:'numeric',month:lang?'short':'long',...(full?{year:'numeric'}:{}),timeZone:'UTC'}).format(new Date(f.date+'T12:00:00Z'));
function captureLabel(f,j){
 return (j?t('بعد','After'):t('قبل','Before'))+' · '+frameDate(f);
}
function cancelCamera(){
 focusJobs.forEach(clearTimeout);focusJobs=[];
 if(cameraSite)map.stop();
}
function resetCamera(){
 cancelCamera();pausedShow=null;showFinished=false;cameraSite='';showPhase='ready';showPhaseSite='';phaseBar();
 if($('showMap'))$('showMap').removeAttribute('data-airport');
}
function placePanel(){
 const p=$('stagePhotos');if(p&&p.parentElement!==talk.querySelector('.stageMap'))talk.querySelector('.stageMap').appendChild(p);
}
function stagePictures(id){
 const holder=$('stagePhotos');
 if(!holder)return;
 activeSite=id||'';
 if($('tourEvidence'))$('tourEvidence').innerHTML=activeSite?facilityView(activeSite):'';
 const photos=currentPhotos(),ids=stageSites();
 holder.hidden=!photos.length;
 if(!photos.length){holder.replaceChildren();return}
 const tabs=ids.map(k=>btn('tourSite',icon('pin')+eventCity(k),'siteSwitch','data-id="'+k+'" aria-pressed="'+(k===activeSite)+'"')).join('');
 const cards=photos.map((f,j)=>btn('inspectPair',`<img src="${f.src}" alt="${eventCity(id)} · ${captureLabel(f,j)}" draggable="false"><span>${captureLabel(f,j)}</span><b aria-hidden="true">⤢</b>`,'shot','data-idx="'+j+'" title="'+t('بزرگ‌نمایی و جزئیات تصویر','Enlarge and see image details')+'"')).join('');
 holder.innerHTML=`<div class="pairTools"><div>${tabs}</div>${btn('checkPhoto',t('تحلیل تصویر','Changes'),'photoDiff','data-id="'+id+'"')}${btn('tourWide',icon('reset')+t('نمای کلی','Overview'),'tourWide')}</div><div class="pairGrid">${cards}</div><div class="pairNote">${t('تاریخ‌ها مربوط به برداشت ماهواره‌اند. عکس‌ها به‌تنهایی خسارت را ثابت نمی‌کنند.','Dates refer to image capture. These views alone cannot establish damage.')}</div>`;
}
function showPair(idx){
 stop();
 const list=currentPhotos(),dialog=$('pairDialog');
 if(!list.length)return;
 const label=eventCity(activeSite)+' · '+dual(day);

 const buttons=list.map((f,j)=>btn('pairMode',captureLabel(f,j),'','data-idx="'+j+'"')).join('');
 const cards=list.map((f,j)=>{
  const diff=Math.round(Math.abs(Date.parse(f.date)-Date.parse(D.days[day-1].date))/86400000);
  const gap=lang?n(diff)+' day'+(diff===1?'':'s')+(j?' after':' before'):n(diff)+(j?' روز بعد':' روز قبل');
  return `<figure><figcaption><strong>${frameDate(f,true)}</strong><span>${gap}</span></figcaption><img src="${f.src}" alt="${label} · ${captureLabel(f,j)}"><div><bdi>${f.sensor}</bdi> · ${n(f.res)} ${t('متر','m')} · <a target="_blank" rel="noopener noreferrer" href="${esc(f.source)}">${t('مشخصات برداشت','Scene metadata')} ↗</a></div></figure>`;
 }).join('');
 const multi=E.some(e=>e.airport===activeSite&&e.pulse&&e.day!==day&&e.date>list[0].date&&e.date<list[1].date);
 dialog.innerHTML=`<div class="line"><h3 id="pairTitle">${label}</h3>${ib('close','x',t('بستن','Close'))}</div>
 <div class="pairTabs">${btn('pairMode',t('مقایسه','Compare'),'','data-idx="2"')}${buttons}${btn('pairMode',t('تغییرات تصویر','Changes'),'','data-idx="3"')}</div>
 <div class="pairLarge">${cards}</div>${diffPanel()}
 <p>${multi?t('در این فاصله چند حمله در همین فرودگاه گزارش شده است. نمی‌توان تغییرها را به یک روز نسبت داد.','Several strikes were reported here between captures. Changes cannot be assigned to one day.'):t('تاریخ رویداد و زمان تصویربرداری جدا هستند. ابر، سایه و تفاوت نور هم می‌توانند ظاهر محوطه را تغییر دهند.','The event and capture dates differ. Clouds, shadows and lighting can also change the appearance of the airfield.')}</p>
 <small dir="ltr">Contains modified Copernicus Sentinel data (2026)${list.some(f=>f.res===30)?' · Landsat courtesy of USGS':''} · Microsoft Planetary Computer</small>`;
 $('diffSense').oninput=drawDiff;
 pairMode(idx);
 dialog.showModal();
}
function pairMode(idx){
 const panel=$('pairDialog');
 panel.querySelector('.pairLarge').hidden=idx===3;
 $('diffView').hidden=idx!==3;
 if(idx===3)drawDiff();
 panel.querySelectorAll('.pairTabs button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.idx===idx)));
 panel.querySelectorAll('figure').forEach((el,j)=>el.hidden=idx!==2&&j!==idx);
 panel.querySelector('.pairLarge').classList.toggle('single',idx!==2);
}
function moveToSite(id,duration=0){
 if(!talk.open||!stageSites().includes(id))return;
 map.closePopup();map.stop();
 if(activeSite!==id)stagePictures(id);
 cameraSite=id;
 $('showMap').dataset.airport=id;
 const a=A.get(id),center=[a.lat,a.lon];
 const z=map.getSize().y<260?12:13;
 if(duration&& !window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)map.flyTo(center,z,{duration});
 else map.setView(center,z,{animate:false});
}
// Presentation phases use recorded areas. No source-to-airport attribution is inferred.
let showPhase='ready',showPhaseSite='';
const phaseNames=()=>[t('پایگاه‌ها و ناوها','Bases and ships'),t('مسیرهای هوایی','Air missions'),t('فرودگاه و تصاویر','Airport and images')];
function phaseBar(){
 const el=$('showSequence');if(!el)return;
 const index={sources:0,routes:1,approach:2,airport:2,ready:-1}[showPhase];
 el.innerHTML=`<div class="seqSteps">${phaseNames().map((name,i)=>btn('showPhase',`<b>${n(i+1)}</b>${name}`,'','data-idx="'+i+'" aria-current="'+(index===i?'step':'false')+'"')).join('')}</div><div id="phaseCaption" aria-live="polite">${phaseCaption()}</div>`;
 talk.dataset.phase=showPhase;
 el.dataset.step=index+1;
 const badge=document.createElement('strong');badge.className='currentPhase';badge.textContent=index<0?t('آمادهٔ پخش','Ready to play'):t('مرحلهٔ '+n(index+1)+' از ۳ · ','Stage '+(index+1)+' of 3 · ')+phaseNames()[index];el.prepend(badge);
 presentationHeading();
}
function phaseCaption(){
 if(showPhase==='ready')return t('پخش را بزنید یا یک مرحله را انتخاب کنید.','Press Play or choose a stage.');
 if(showPhase==='sources')return t('پایگاه‌ها، مراجع کل دوره‌اند. تاریخ آخرین شاهد هر ناو در کارت آن آمده است.','Bases are period-wide references. Each ship card gives the date of its last evidence.');
 if(showPhase==='routes')return airList().some(k=>!['ford','iq'].includes(k))?t('آبی · مبدأ و کشور هدف مستند. زرد · عبور ادعایی. رد پرواز دقیق در دست نیست.','Blue · documented origin and target country. Yellow · claimed transit. Exact tracks are unavailable.'):t('برای این روز مسیر قابل نمایش مستند نداریم.','No documented route to display for this date.');
 if(showPhase==='approach')return t('حرکت به '+eventCity(showPhaseSite)+' · خط خاکستری فقط انتقال نمایشی به محل گزارش است.','Moving to '+eventCity(showPhaseSite)+' · grey line is a presentation link to the reported site.');
 return showPhaseSite?eventCity(showPhaseSite)+' · '+t('عکس‌ها تاریخ برداشت مستقل دارند. انتساب یک پرواز به این فرودگاه تأیید نشده است.','Image capture dates differ. No individual flight has been assigned to this airport.'):t('در این روز حمله‌ای با تاریخ مشخص در مجموعه ثبت نشده است. تحلیل روز را ببینید.','No strike is dated to this day in this dataset. See the daily analysis.');
}
function setPhase(phase,id=''){
 showPhase=phase;showPhaseSite=id;phaseBar();
 const hide=phase==='sources'||phase==='routes'||phase==='approach';
 if($('stagePhotos'))$('stagePhotos').hidden=hide||!currentPhotos().length;
 map.invalidateSize({pan:false,animate:false});
 if(phase==='sources'){
  resetCameraView();basesShown=shipsShown=true;drawPresence();fitPresence();
  if($('tourEvidence'))$('tourEvidence').innerHTML=`<div class="seqIntro"><h3>${phaseNames()[0]}</h3><p>${phaseCaption()}</p>${regionalBrief()}${btn('presenceLog',t('نام‌ها، تاریخ و منابع','Names, dates and sources'),'outline')}</div>`;
 }else if(phase==='routes'){
  resetCameraView();airShown=true;
  map.fitBounds(airBounds(),{paddingTopLeft:[35,105],paddingBottomRight:[35,75],animate:false});airRefresh();
  if($('tourEvidence'))$('tourEvidence').innerHTML=`<div class="seqIntro"><h3>${phaseNames()[1]}</h3>${routeDiagram(dayStory(day))}<p>${t('محل استقرار یا عبور هواپیما به‌تنهایی مبدأ حمله به فرودگاه را مشخص نمی‌کند.','A base or overflight alone cannot establish the origin of an airport strike.')}</p></div>`;
 }else if(phase==='approach'){
  stagePictures(id);$('stagePhotos').hidden=true;
  if($('tourEvidence'))$('tourEvidence').innerHTML=`<div class="seqIntro"><h3>${eventCity(id)}</h3><p>${phaseCaption()}</p></div>`;
  const a=A.get(id),start=L.latLngBounds(airBounds());start.extend([a.lat,a.lon]);
  map.fitBounds(start,{paddingTopLeft:[35,100],paddingBottomRight:[35,80],animate:false});airDraw();
 }else if(phase==='airport'){
  if(id){stagePictures(id);map.invalidateSize({pan:false,animate:false});moveToSite(id,timer ? .9 : 0);simpleSite(id)}
  else if($('tourEvidence'))$('tourEvidence').innerHTML=`<div class="seqIntro"><p>${phaseCaption()}</p></div>`;
 }
 compactAnalysis();map.invalidateSize({pan:false,animate:false});airDraw();
}
function resetCameraView(){
 cameraSite='';map.stop();map.closePopup();
 if($('showMap'))$('showMap').removeAttribute('data-airport');
}
function presentationHeading(){
 if(!$('talkTitle'))return;
 const id=showPhaseSite||activeSite;
 $('talkTitle').textContent=(showPhase==='sources'||showPhase==='routes')?phaseNames()[showPhase==='sources'?0:1]:id?eventCity(id):t('گزارش روزانه','Daily briefing');
 $('showDate').textContent=dual(day);
 $('showDay').textContent=dayName(day)+' '+t('از ۴۰','of 40')+(id&&['airport','approach','ready'].includes(showPhase)?' · '+code(A.get(id)):'');
}
function compactAnalysis(){
 const host=$('tourEvidence');if(!host)return;
 const a=dayStory(day),id=showPhaseSite||activeSite,record=D.facility[day]?.[id];
 const block=(label,body,cls='')=>`<section class="compactBlock ${cls}"><h4>${label}</h4><p>${body}</p></section>`;
 let content='';
 if(showPhase==='sources'){
  const ships=shipEvidence(),dated=ships.filter(x=>x.r[0]===day);
  const top=ships.filter(x=>x.b.kind<2).map(x=>`${esc(x.b.name[lang])} · ${D.region.seas[x.r[1]][lang]} <small>${date(x.r[0])}</small>`).join('<br>');
  content=block(t('شواهد دریایی','Naval evidence'),top||t('برای این روز شاهد دریایی در دست نیست.','No naval evidence is available for this date.'))+block(t('تاریخ اطلاعات','Evidence dates'),t(n(dated.length)+' شناور دارای شاهد همین روز است. دیگر نشانگرها آخرین شاهد قبلی را نشان می‌دهند.',n(dated.length)+' ships have evidence for this date. Other markers use earlier records.'))+block(t('پایگاه‌ها','Bases'),t('کارت هر پایگاه نقش و منبع آن را نشان می‌دهد. فعالیت روزانهٔ همهٔ پایگاه‌ها مشخص نیست.','Each base card gives its role and source. Daily activity is not established for every base.'));
 }else if(showPhase==='routes'){
  content=block(t('گزارش پرواز','Flight reporting'),airChoice(day)?.short[lang]||(a.areas.length?t('عبور ادعایی از '+a.areas.join('، '),'Claimed transit over '+a.areas.join(', ')):t('برای این روز مسیر قابل استنادی در مجموعه نداریم.','No documented route for this date is available.')))+block(t('راهنمای مسیرها','Route key'),t('آبی · رابطهٔ مستند مبدأ و کشور هدف<br>زرد · عبور ادعایی یا احتمالی<br>خاکستری · انتقال نمایشی به فرودگاه','Blue · documented origin and target country<br>Yellow · claimed or possible transit<br>Grey · presentation transfer to the airport'))+block(t('دقت اطلاعات','Evidence limits'),t('رد پرواز دقیق تا فرودگاه در دست نیست.','No exact flight track to the airport is available.'));
 }else if(showPhase==='approach'){
  content=block(t('فرودگاه منتخب','Selected airport'),id?eventCity(id):a.where)+block(t('مرحلهٔ بعد','Coming next'),t('عکس‌های قبل و بعد و تحلیل کوتاه پس از زوم نمایش داده می‌شوند.','Before and after images and the briefing appear after zooming in.'))+block(t('معنای خط خاکستری','Grey line'),t('این خط مسیر حرکت نما به محل گزارش است. انتساب یک پرواز به این فرودگاه تأیید نشده است.','This line moves the view to the reported site. No individual flight has been assigned to this airport.'));
 }else{
  const loss=id?E.filter(e=>e.day===day&&e.airport===id&&e.aircraft).map(e=>esc(e.aircraft)).join(' · '):'';
  content=block(record?record.part[lang]:t('چه اتفاقی افتاد؟','What happened?'),record?record.use[lang]:a.where,'siteOverview')+
   block(t('هواپیماهای گزارش‌شده','Aircraft reported'),loss||t('در این محل و تاریخ، خسارت به هواپیمای مشخصی ثبت نشده است.','No damage to a specific aircraft is documented here for this date.'))+
   block(t('پروازها نسبت به روز قبل','Flights versus previous day'),a.diff==null?a.change||a.flights:t(n(Math.abs(a.diff))+' پرواز '+(a.diff>=0?'بیشتر':'کمتر')+' انجام شد. سهم انجام‌نشده‌ها '+pct(a.prev.percent)+' ← '+pct(a.z.percent)+'.',n(Math.abs(a.diff))+' '+(a.diff>=0?'more':'fewer')+' flights operated. Disruption rate '+pct(a.prev.percent)+' → '+pct(a.z.percent)+'.'),'flightOverview');
 }
 host.innerHTML=`<article class="simpleSite compactContent">${content}</article>`;
 presentationHeading();requestFit();
}
function simpleSite(id){compactAnalysis()}
let fitRequest=0;
function requestFit(){
 cancelAnimationFrame(fitRequest);fitRequest=requestAnimationFrame(fitPresentation);
}
function fitPresentation(){
 if(!talk.open||!$('tourEvidence'))return;
 const body=$('slideBody'),card=$('tourEvidence');
 const padding=getComputedStyle(body);
 const target=body.clientHeight-(parseFloat(padding.paddingTop)||0)-(parseFloat(padding.paddingBottom)||0)-3;
 if(target<60)return;
 const start=window.innerWidth<760?16:19;
 card.style.transform='';card.style.transformOrigin='top center';
 let font=start;talk.style.setProperty('--present-copy',font+'px');
 while(card.scrollHeight>target&&font>12){font-=.5;talk.style.setProperty('--present-copy',font+'px')}
 if(card.scrollHeight>target)card.style.transform='scale('+Math.min(1,target/card.scrollHeight)+')';
}
function showPresentationNotes(){
 stop();const a=dayStory(day),s=status(day),el=$('presentationNotes');
 el.innerHTML=`<div class="line"><h2>${dayName(day)} · ${dual(day)}</h2>${ib('close','x',t('بستن','Close'))}</div>${placeStory(a)}${dayEvidenceBlock(day)}${stageSites().map(id=>facilityView(id)).join('')}${regionalBrief()}<h3>${dayTitle(a)}</h3>${dayCompare(a)}${routeDiagram(a)}<div class="civilStatus"><h4>${t('حریم هوایی ایران','Iranian airspace')}</h4><p>${s.body}</p></div>`;
 el.showModal();
}
window.addEventListener('resize',()=>{if(talk.open){presentationHeading();requestFit()}});
if(typeof ResizeObserver!=='undefined'){
 const presentationObserver=new ResizeObserver(()=>{if(talk.open)requestFit()});
 presentationObserver.observe(talk);
}
if(document.fonts)document.fonts.ready.then(()=>{if(talk.open)requestFit()});

function jumpPhase(i){
 stop();pausedShow=null;
 if(i===0)setPhase('sources');
 if(i===1)setPhase('routes');
 if(i===2)setPhase('airport',stageSites()[0]||'');
}
function tourDay(offset=0){
 cancelCamera();
 if(!timer||!talk.open)return;
 const onDay=day,sites=stageSites(),total=holdSeconds*1000;
 const at=(ms,fn)=>{if(ms>offset)focusJobs.push(setTimeout(()=>{if(timer&&talk.open&&day===onDay)fn()},ms-offset))};
 if(!offset)setPhase('sources');
 const sourceTime=total*.21,routeTime=total*.26,start=sourceTime+routeTime;
 at(sourceTime,()=>setPhase('routes'));
 if(!sites.length){at(start,()=>setPhase('airport'));return}
 const dwell=(total-start)/sites.length;
 sites.forEach((id,j)=>{
  at(start+j*dwell,()=>setPhase('approach',id));
  at(start+j*dwell+Math.min(1400,dwell*.23),()=>setPhase('airport',id));
 });
}

window.addEventListener('resize',()=>{if(talk.open){placePanel();map.invalidateSize({pan:false,animate:false})}});


function flightSymbol(path,type,back,both){
 const claim=type==='possible';
 const symbol=claim?'<circle r="4.3" stroke="#432e0b" fill="#ffcb59" stroke-width="1.8"/>':'<path d="M12 0 Q11 -2 6 -2 H3 L-3 -10 H-6 L-3 -2 L-8 -1.5 L-10 -4 H-12 L-11 0 L-12 4 H-10 L-8 1.5 L-3 2 L-6 10 H-3 L3 2 H6 Q11 2 12 0Z" fill="#f3ffff" stroke="#0a3445" stroke-width="1.2"/>';
 const phase=both?'0;0.5;1':'0;1';
 return `<g class="flightToken" opacity="0"><animateMotion path="${path}" rotate="auto" dur="${both?4.7:3.3}s" calcMode="linear" keyTimes="${phase}" keyPoints="${both?(back?'0;0;1':'0;1;1'):'0;1'}" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0;0" keyTimes="${both?(back?'0;.54;.94;.99;1':'0;.03;.45;.5;1'):'0;.08;.88;.97;1'}" dur="${both?4.7:3.3}s" repeatCount="indefinite"/>${symbol}</g>`;
}
let progressFrame=0,progressLastPaint=0;
function presentationTimeline(){
 return `<section id="showTimeline" aria-label="${t('پیشرفت و انتخاب روز ارائه','Presentation progress and day navigation')}"><div class="showProgressInfo"><b id="progressDay" aria-live="polite"></b><span id="progressState"></span><span id="progressPercent"></span><strong id="progressRemaining" title="${t('برآورد با سرعت فعلی، بدون احتساب مکث','Estimate at the current speed, excluding pauses')}"></strong></div><div id="showProgress" role="progressbar" aria-label="${t('پیشرفت کل ارائه','Overall presentation progress')}" aria-valuemin="0" aria-valuemax="100"><i></i></div><div class="showDays" role="group" aria-label="${t('انتخاب روز و ادامهٔ پخش','Choose a day and continue playback')}">${D.days.map(z=>btn('showJump',n(z.day),'showDayCell','data-day="'+z.day+'" title="'+dayName(z.day)+' · '+date(z.day)+'" aria-label="'+dayName(z.day)+' · '+date(z.day)+' · '+t('انتخاب و پخش','Select and play')+'"')).join('')}</div></section>`;
}
function showProgressValues(){
 const duration=holdSeconds*1000;
 const elapsed=showFinished&&day===40?duration:timer&&talk.open?showClockOffset+performance.now()-showClockStart:pausedShow?.day===day?pausedShow.elapsed:0;
 const fraction=Math.min(1,Math.max(0,elapsed/duration));
 const completed=day-1+fraction;
 return {fraction,percent:completed*2.5,remaining:Math.max(0,Math.ceil((40-completed)*holdSeconds))};
}
function updateShowProgress(){
 const root=$('showTimeline');if(!root)return;
 const {fraction,percent,remaining}=showProgressValues();
 const write=(id,value)=>{const el=$(id);if(el.textContent!==value)el.textContent=value};
 const minutes=Math.floor(remaining/60),seconds=remaining%60;
 const clock=n(minutes)+':'+n(seconds).padStart(2,lang?'0':'۰');
 const heading=dayName(day)+' '+t('از ۴۰','of 40');
 write('progressDay',heading);
 write('progressState',showFinished?t('پایان ارائه','Finished'):timer?t('در حال پخش','Playing'):pausedShow?t('مکث','Paused'):t('آماده','Ready'));
 write('progressPercent',n(Math.floor(percent),0)+t('٪','%'));
 write('progressRemaining',clock+' '+t('باقی‌مانده','remaining'));
 const bar=$('showProgress');
 bar.querySelector('i').style.width=percent+'%';
 bar.setAttribute('aria-valuenow',(Math.floor(percent*10)/10).toFixed(1));
 bar.setAttribute('aria-valuetext',heading+' · '+n(Math.floor(percent),0)+t(' درصد',' percent')+' · '+clock+' '+t('باقی‌مانده','remaining'));
 root.querySelectorAll('.showDayCell').forEach(b=>{
  const i=+b.dataset.day,current=i===day;
  b.classList.toggle('completed',i<day||showFinished&&i===40);
  b.classList.toggle('current',current);
  if(current)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
  b.style.setProperty('--day-fill',(current?fraction*100:i<day?100:0)+'%');
 });
}
function syncProgressClock(){
 cancelAnimationFrame(progressFrame);progressFrame=0;
 updateShowProgress();
 if(!timer||!talk.open)return;
 const frame=stamp=>{
  progressFrame=0;
  if(!timer||!talk.open)return;
  if(stamp-progressLastPaint>=200){progressLastPaint=stamp;updateShowProgress()}
  progressFrame=requestAnimationFrame(frame);
 };
 progressFrame=requestAnimationFrame(frame);
}
function playFromDay(i){
 if(!talk.open)return;
 changeDay(i);airShown=true;startTimer();
 talk.querySelector('.showDayCell[data-day="'+day+'"]').focus({preventScroll:true});
}

function syncPlay(){
 document.body.classList.toggle('playing',!!timer);syncProgressClock();
 $('map').querySelectorAll('svg').forEach(svg=>{if(timer)svg.unpauseAnimations?.();else svg.pauseAnimations?.()});
 document.querySelectorAll('[data-act=play]').forEach(b=>{
  b.innerHTML=icon(timer?'pause':'play')+(timer?t('مکث','Pause'):t('پخش','Play'));
  b.setAttribute('aria-pressed',String(!!timer));
 });
}
let showClockStart=0,showClockOffset=0,pausedShow=null,showFinished=false;
function syncFullscreen(){
 if(!talk.open)return;
 const full=document.fullscreenElement===talk;
 const b=talk.querySelector('[data-act=fullShow]');
 if(b){b.innerHTML=icon(full?'x':'reset')+t(full?'خروج از تمام‌صفحه':'تمام‌صفحه از روز اول',full?'Exit fullscreen':'Fullscreen from day 1');b.setAttribute('aria-pressed',String(full))}
 map.invalidateSize({pan:false,animate:false});requestFit();
}
async function startFullscreenShow(){
 if(document.fullscreenElement===talk){await document.exitFullscreen();return}
 stop();pausedShow=null;
 const status=$('fullscreenStatus');status.textContent='';
 try{
  if(typeof talk.requestFullscreen!=='function')throw new Error('unsupported');
  await talk.requestFullscreen();
 }catch(err){
  if(talk.open){talk.classList.add('fullscreenFallback');status.textContent=t('تمام‌صفحه در این مرورگر در دسترس نیست. پخش در همین پنجره ادامه دارد.','Fullscreen is unavailable in this browser. Playback continues in this window.')}
 }
 if(!talk.open)return;
 changeDay(1);startTimer();syncFullscreen();
}
document.addEventListener('fullscreenchange',()=>{
 if(talk.open&&document.fullscreenElement!==talk)stop();
 syncFullscreen();
});
function startTimer(offset=0){
 clearInterval(timer);
 showClockOffset=offset;showClockStart=performance.now();
 const span=talk.open?Math.max(50,holdSeconds*1000-offset):5000;
 timer=setInterval(()=>{
  if(day===40){showFinished=true;stop();pausedShow=null;return}
  showClockOffset=0;showClockStart=performance.now();
  changeDay(day+1,true);
  if(offset>0){offset=0;startTimer()}
 },span);
 tourDay(offset);syncPlay();
}
function togglePlay(){
 if(timer){stop();return}
 airShown=true;
 if(talk.open&&pausedShow?.day===day){
  const saved=pausedShow;pausedShow=null;
  if(showPhase==='airport'&&showPhaseSite)moveToSite(showPhaseSite,0);
  startTimer(saved.elapsed);return;
 }
 changeDay(day===40&&(!talk.open||showFinished)?1:day);startTimer();
}
function stop(){
 if(timer&&talk.open)pausedShow={day,elapsed:Math.min(holdSeconds*1000-1,showClockOffset+performance.now()-showClockStart)};
 cancelCamera();
 if(timer){clearInterval(timer);timer=null;tick()}
}
function syncStage(){
 if(!$('stageKey'))return;
 const reports=E.filter(e=>e.day===day&&e.pulse);
 const names=reports.map(e=>eventCity(e.airport)).join(t('، ',', '));
 const item=(cls,txt)=>`<span><i class="${cls}"></i>${txt}</span>`;
 $('stageKey').innerHTML=(reports.length?item(reports.some(e=>e.pulse==='report')?'hotKey':'claimKey',(reports.some(e=>e.pulse==='report')?t('حملهٔ گزارش‌شده','Reported strike'):t('ادعای حمله','Claimed strike'))+' · '+names):'')+
 (airList().some(k=>k!=='ford'&&k!=='iq')?item(D.airspaceClaims[day]?'viaKey':'fromKey',D.airspaceClaims[day]?t('عبور ادعایی','Claimed transit'):t('جهت کلی پرواز','Schematic direction')):'')+
 (!reports.length?t('حمله‌ای با تاریخ مشخص در این روز ثبت نشده است.','No strike dated to this day in the dataset.'):'');
 $('stageRange').innerHTML=rangeButton();
}
function openShow(){
 activateMainTiles();stop();airShown=true;pick='';airFocus='';
 talk.innerHTML=`<div class="slideTop"><div><span id="showDay"></span><h2 id="talkTitle"></h2><strong id="showDate"></strong></div>
 <div class="slideNav">${btn('slidePrev',icon(t('right','left'))+t('قبلی','Previous'))}${btn('play','','slidePlay')}${btn('slideNext',t('بعدی','Next')+icon(t('left','right')))}${btn('fullShow',icon('reset')+t('تمام‌صفحه از روز اول','Fullscreen from day 1'),'fullShow','aria-pressed="false" title="'+t('پخش خودکار از روز اول تا چهلم · فاصله برای مکث','Autoplay days 1–40 · Space to pause')+'"')}${ib('close','x',t('خروج از ارائه','Exit presentation'))}</div></div><output id="fullscreenStatus" role="status"></output>
 <div class="slideProgress"><i></i></div><div id="showSequence"></div>
 <div class="slideLayout"><div class="stageMap"><div id="showMap"></div><div class="stageBar"><div id="stageKey"></div><div id="stageRange"></div></div><div id="stagePhotos" hidden></div></div>
 <div id="slideBody" tabindex="0" aria-live="polite"></div></div>
 ${presentationTimeline()}<div class="slideFoot"><label>${t('انتخاب روز','Jump to day')} <select id="slideSelect" aria-label="${t('انتخاب روز','Jump to day')}">${D.days.map(z=>`<option value="${z.day}">${dayName(z.day)} · ${date(z.day)}</option>`).join('')}</select></label>
 <label>${t('هر روز','Per day')}<select id="showSpeed" aria-label="${t('زمان هر روز','Seconds per day')}">${[5,10,20,30].map(v=>`<option value="${v}" ${holdSeconds===v?'selected':''}>${n(v)} ${t('ثانیه','sec')}</option>`).join('')}</select></label>
 <span>${t('فاصله · مکث و ادامه / فلش‌ها · تغییر روز / Esc · خروج','Space · pause/resume / Arrows · change day / Esc · exit')}</span>${btn('presentationNotes',t('شرح و منابع','Full report'),'showNotes')}${btn('regionOpen',icon('pin')+regionalTitle(),'rgSlide','data-key="land" aria-label="'+regionalTitle()+'"')}${btn('dayMap',icon('pin')+t('نقشهٔ روز','Daily map'),'outline')}</div>`;
 $('slideSelect').onchange=e=>playFromDay(+e.target.value);
 $('showSpeed').onchange=e=>{const before=holdSeconds;holdSeconds=+e.target.value;if(pausedShow)pausedShow.elapsed=pausedShow.elapsed/before*holdSeconds;if(timer)startTimer();else updateShowProgress()};
 $('showMap').appendChild(liveBox);
 renderSlide();
 talk.showModal();
 map.invalidateSize({pan:false,animate:false});reset();markers();
 syncProgressClock();talk.querySelector('.slidePlay').setAttribute('aria-keyshortcuts','Space');talk.querySelector('.slidePlay').title=t('فاصله · مکث و ادامه','Space · pause and resume');talk.querySelector('.slidePlay').focus({preventScroll:true});requestFit();
}
function closeShow(){
 if(document.fullscreenElement===talk)document.exitFullscreen().catch(()=>{});
 talk.classList.remove('fullscreenFallback');
 if(talk.open)talk.close();
 if(liveBox.parentNode===atlasBoard)return;
 stop();resetCamera();activeSite='';pick='';airFocus='';
 atlasBoard.appendChild(liveBox);
 talk.replaceChildren();
 map.invalidateSize({pan:false,animate:false});reset();markers();
}
talk.addEventListener('cancel',e=>{e.preventDefault();closeShow()});
talk.addEventListener('close',()=>{if(!talk.open)closeShow()});
talk.addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))closeShow()});
function renderSlide(){
 const a=dayStory(day),s=status(day);
 $('showDate').textContent=dual(day);
 $('talkTitle').textContent=dayName(day)+' '+t('از ۴۰','of 40');
 talk.querySelector('[data-act=slidePrev]').disabled=day===1;
 talk.querySelector('[data-act=slideNext]').disabled=day===40;
 talk.querySelector('.slideProgress i').style.width=day*2.5+'%';updateShowProgress();
 $('slideSelect').value=day;
 const photos=$('stagePhotos');
 if(photos.parentElement===$('slideBody'))photos.remove();
 $('slideBody').innerHTML='<div id="tourEvidence" aria-live="polite"></div>';
 $('slideBody').scrollTop=0;
 syncStage();syncPlay();phaseBar();
 if(!photos.isConnected)talk.querySelector('.stageMap').appendChild(photos);
 placePanel();stagePictures(stageSites()[0]);compactAnalysis();
 if(talk.open){map.invalidateSize({pan:false,animate:false});airFit();airDraw()}

}

function slideStep(v){
 if(day+v<1||day+v>40)return;
 changeDay(day+v);
 const target=$('talk').querySelector('[data-act='+(v>0?'slideNext':'slidePrev')+']');
 (target.disabled?$('talk').querySelector('.slideNav button:enabled'):target).focus({preventScroll:true});
}
$('talk').addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.target.closest('input,textarea,select,[contenteditable=true]'))return;
 if(e.code==='Space'||e.key===' '){e.preventDefault();e.stopPropagation();if(!e.repeat)togglePlay();return}
 const step={ArrowLeft:lang?-1:1,ArrowRight:lang?1:-1,ArrowDown:1,ArrowUp:-1,PageDown:1,PageUp:-1}[e.key];
 if(step){e.preventDefault();e.stopPropagation();slideStep(step)}
},{capture:true});


function dossier(){
 $('airtour').innerHTML=heading(4,t('پروندهٔ ایران‌ایرتور','Iran Airtour dossier'),t('آیا هواپیماهای ایران‌ایرتور را به مشهد بردند؟','Were Iran Airtour aircraft moved to Mashhad?'))+
 '<div class="case"><div class="verdict"><span dir="ltr">B9 / IRB</span><h3>'+t('انتقال به مشهد تأیید نشد','A transfer to Mashhad remains unverified')+'</h3><p>'+t('ردهای پیش از جنگ، پرواز انتقالی اضطراری ایران‌ایرتور به مشهد یا مقصد دیگری را تأیید نمی‌کنند. خسارت به هواپیمای مشخصی از این شرکت هم احراز نشد.','Pre-war observations do not verify an emergency relocation by Iran Airtour to Mashhad or elsewhere. No specific damaged aircraft was verified for this carrier.')+'</p><div class="shortcuts">'+['OIII','OIIE','OIMM'].map(id=>btn('site',code(A.get(id))+' '+icon('pin'),'','data-id="'+id+'"')).join('')+'</div></div><div class="facts">'+[
 [t('مهرآباد و مشهد','Mehrabad and Mashhad'),t('در فهرست پلین‌اسپاترز، مهرآباد قطب اصلی و مشهد و امام خمینی از پایگاه‌های عملیاتی هستند. حضور یک هواپیما در مشهد به‌تنهایی انتقال اضطراری را ثابت نمی‌کند.','The fleet directory lists Mehrabad as the hub, with bases at Mashhad and Imam Khomeini. An aircraft seen at a regular base is insufficient evidence of an emergency transfer.'),['air']],
 [t('۲۳ اسفند، پیشنهاد مشهد','14 March · Mashhad proposal'),t('سازمان هواپیمایی در مذاکره با ایکائو پیشنهاد تعیین مشهد به‌عنوان فرودگاه امن را مطرح کرد. این اطلاعیه فهرست پروازهای انجام‌شده ندارد.','Iran’s CAA proposed a safe-airport designation for Mashhad to ICAO. The notice includes no record of flights operated.'),['mhd','caa']],
 [t('اواخر مارس، هواپیمای ثبت‌شده در مشهد','Late March · aircraft identified at Mashhad'),t('طبق بررسی فیلم، بوئینگ ۷۷۷ با شمارهٔ EP-MTC متعلق به ماهان بود. در دو گزارش تاریخ ۸ و ۹ فروردین آمده است. از این فیلم نمی‌توان جابه‌جایی ناوگان ایران‌ایرتور را نتیجه گرفت.','Footage identifies Mahan Air Boeing 777 EP-MTC. Reports differ between 28 and 29 March. This does not establish any Iran Airtour movement.'),['fact','ind']],
 [t('۱۷ ژوئن، گزارش پس از جنگ','17 June · retrospective account'),t('به گفتهٔ رئیس سازمان هواپیمایی، ۱۳۳ هواپیما از مهرآباد و امام خمینی به نقاطی در داخل کشور منتقل شدند و ۳۶ مجوز استقرار در خارج صادر شد. این آمار مربوط به کل ناوگان است. تاریخ انتشار، تاریخ انتقال نیست.','Iran’s CAA chief reported 133 aircraft moved from Tehran’s two airports to domestic locations and 36 permits for overseas parking. These figures span carriers. The publication date does not date the moves.'),['fly']],
 [t('هما، آتا و ایران‌ایرتور سه شرکت جدا هستند','Iran Air, ATA and Iran Airtour are separate carriers'),t('ایرباس بوشهر به هما تعلق داشت. در گزارش تصویری مهرآباد از یک ام‌دی آتا و دو ایرباس دولتی نیز نام برده شده است. این موارد به ایران‌ایرتور نسبت داده نشده‌اند.','The Bushehr A319 belonged to Iran Air. Footage reporting also names an ATA MD and two government Airbuses at Mehrabad. None is attributed to Iran Airtour.'),['buz','news']],
 [t('برای تأیید انتقال چه سندی لازم است؟','What could verify a relocation?'),t('سابقهٔ پرواز با شمارهٔ ثبت هواپیما، زمان و فرودگاه مبدأ و مقصد یا اعلام رسمی شرکت می‌تواند انتقال را روشن کند. در نقشهٔ ناوگان، ارتباط با مسیر عادی یک شماره‌پرواز به‌صورت خط‌چین مشخص است.','A dated flight record with a registration, origin and destination, or a carrier statement could verify a relocation. Dashes on the fleet map indicate inferred links to scheduled endpoints.'),[]]
 ].map(([h,b,ks])=>'<article><b>'+h+'</b><p>'+b+'</p>'+refs(ks)+'</article>').join('')+'</div></div>';
}
function gallery(){
 $('gallery').innerHTML=heading(3,t('مهرآباد پیش و پس از حملات','Mehrabad before and after the strikes'),t('یکی از ۱۸ جایگاه را انتخاب کنید و عکس‌های سه تاریخ را مقایسه کنید. برای بزرگ‌نمایی روی عکس بزنید.','Pick one of 18 stands and compare three dates around the 6–8 March strikes. Select an image to enlarge it.'))+'<div class="panel"><div class="line"><label for="frame">'+t('محل توقف در گزارش','Stand in the report')+'</label><select id="frame" dir="ltr">'+D.comparison.map((p,i)=>'<option value="'+i+'">'+String(i+1).padStart(2,'0')+' / 18 · '+esc(p.title)+'</option>').join('')+'</select><div class="controls">'+ib('backframe',t('right','left'),t('قاب قبلی','Previous stand'))+ib('nextframe',t('left','right'),t('قاب بعدی','Next stand'))+'</div></div><div id="triptych" dir="ltr"></div><p class="fine">'+t('هر سه عکس از یک محل هستند. نام مدل از گزارش گرفته شده و الزاماً در هر سه قاب یک هواپیما دیده نمی‌شود. گزارش برای بعضی موارد تاریخ‌های متفاوتی در متن و جدول دارد.','Each set shows one location. Model names follow the report and may refer to different aircraft across frames. The source narrative and table disagree on some dates.')+' '+ref('report','© OnGeo Intelligence / Iran International')+'</p></div><div class="gallery">'+D.photos.map(media).join('')+'</div>';
 $('frame').onchange=e=>showFrame(+e.target.value);showFrame(frame);
}
function showFrame(i){
 frame=(i+18)%18;$('frame').value=frame;
 $('triptych').innerHTML=D.comparison[frame].urls.map((url,j)=>'<figure><figcaption dir="'+t('rtl','ltr')+'">'+[t('چند روز قبل','Earlier'),t('پیش از حمله','Before'),t('پس از حملات','After')][j]+' · '+date([2,6,12][j])+'</figcaption>'+btn('zoom','<img loading="lazy" src="'+esc(url)+'" alt="'+esc(D.comparison[frame].title)+' '+date([2,6,12][j])+'"><span>⤢</span>','pic','data-idx="'+j+'"')+'</figure>').join('');
}
function archive(){
 $('archive').innerHTML=heading(2,t('گزارش‌های فرودگاهی و خسارت هواپیماها','Airport reports and aircraft damage'),t('۳۷ گزارش از ۱۹ محل. تاریخ بعضی گزارش‌ها، روز انتشار عکس است. برای دیدن محل روی نقشه، کد فرودگاه را انتخاب کنید.','37 reports from 19 sites. Some dates refer to publication. Select an airport code to locate it on the map.'))+'<div class="switch">'+[['all',t('همهٔ رویدادها','All events')],['first',t('اولین گزارش هر محل','First reports')],['aircraft',t('گزارش‌های مربوط به هواپیماها','Aircraft reports')],['image',t('تاریخ عکس','Image dates')]].map(([k,l])=>btn('filter',l,'','data-key="'+k+'" aria-pressed="'+(k===filter)+'"')).join('')+'</div><div class="ledger">'+E.filter(e=>filter==='all'||filter==='first'&&e.kind!=='context'&&byAirport(e.airport).find(ev=>ev.kind!=='context')===e||filter==='aircraft'&&e.aircraft||filter==='image'&&e.kind==='image').map(e=>'<article><div><b>'+dayName(e.day)+'</b><br>'+dual(e.day)+'</div><div>'+tag(e)+'<h4>'+e.title[lang]+'</h4>'+(e.aircraft?'<strong dir="ltr">'+esc(e.aircraft)+'</strong>':'')+'<p>'+e.body[lang]+'</p>'+auditLine(e)+archiveRole(e)+evidence(e.pulse?D.facility[e.day][e.airport].refs:e.refs)+'</div>'+btn('jump',code(A.get(e.airport))+' '+icon('pin'),'jump','data-id="'+e.airport+'" data-day="'+e.day+'"')+'</article>').join('')+'</div>';
}
function airspace(){
 $('airspace').innerHTML=heading(1,t('اختلال پروازها در خاورمیانه','Flight disruptions in the Middle East'),t('این نمودار پروازهای خروجی خاورمیانه را بر اساس داده‌های سیریوم نشان می‌دهد. «انجام‌نشده» هم شامل لغو رسمی است و هم پروازی که بدون ثبت لغو انجام نشد.','Cirium departures from the Middle East, including both official cancellations and flights that did not operate without a formal cancellation.'))+
 '<div class="panel"><div class="line"><b>'+t('۳۸٬۲۵۷ پرواز از ۱۰۸٬۹۲۹ پرواز در ۳۸ روز انجام نشد','38,257 of 108,929 departures did not operate over 38 days')+'</b>'+ref('c26')+btn('csv',t('دانلود جدول روزانه ↓','Daily CSV ↓'),'outline')+'</div>'+chartControls()+'</div>'+
 '<div class="pair"><div class="panel"><h3>'+t('پروازهای عادی ایران از کی متوقف شد؟','When did cancellations begin?')+'</h3><p>'+t('۹ اسفند، ساعت ۱۰ صبح به وقت ایران (۲۸ فوریه، ۰۶:۳۰ جهانی)، محدودیت سراسری شروع شد. زمان دقیق لغو اولین پرواز هر شرکت یا فرودگاه در منابع موجود نیست.','The Tehran FIR closure took effect at 06:30 UTC on 28 February, suspending routine flights nationally. This dates the restriction. The first cancelled ticket at each airline or airport is unknown.')+'</p>'+refs(['ca','fr','n1'])+'</div><div class="panel">'+annualComparison()+'</div></div>'+
 '<div class="panel"><h3>'+t('اطلاعیه‌های پروازی ایران (نوتام)','Tehran FIR notices')+' · OIIX</h3><p>'+t('نوتام اطلاعیه‌ای برای آگاه کردن خلبانان از شرایط پرواز است. سه نوتام روز اول را در ادامه می‌بینید. برای سایر روزها متن کامل نوتام در این آرشیو موجود نیست. زمان‌ها جهانی‌اند و EST کنار زمان پایان، تخمینی بودن آن را نشان می‌دهد. گزارش روزانه جای متن نوتام را نمی‌گیرد. انقضای اعلام‌شده نیز بازگشایی را ثابت نمی‌کند.','A NOTAM alerts pilots to changes in flight conditions. Three notices from day one are summarized here. Original notices for subsequent days are unavailable in this archive. Times are UTC. EST indicates an estimated end. Daily bulletins are separate from NOTAM texts, and an estimated expiry does not establish reopening.')+'</p>'+D.notams.map(a=>'<article class="notice"><div dir="ltr"><b>'+a[0]+'</b><br>'+a[1]+' → '+a[2]+'</div><span>'+a[4+lang]+'</span>'+ref(a[3])+'</article>').join('')+advisoryHistory()+'<details><summary>'+t('گزارش و منبع هر ۴۰ روز','Reports and sources for all 40 days')+'</summary><div class="daily">'+D.days.map(z=>{let s=status(z.day);return '<article>'+btn('chart',dayName(z.day)+' · '+date(z.day),'text','data-day="'+z.day+'"')+' · '+pct(z.percent)+'<h4>'+s.label+'</h4><p>'+s.body+'</p>'+aviationContext(z.day)+'<div class="refs">'+s.links+'</div></article>'}).join('')+'</div></details></div>';
 drawChart();stats();
}
function stats(){
 const z=D.days[day-1],s=status(day);
 document.querySelectorAll('.bar').forEach((el,i)=>el.setAttribute('aria-pressed',String(day===i+1)));
 dailyRead(z,s);
}
function sources(){
 $('sources').innerHTML=heading(7,t('پیامدها و روش بررسی','Outlook and methods'),t('این اطلس یک آرشیو تاریخی منتخب است و کاربرد عملیاتی برای پرواز ندارد.','This is a selected historical record, unsuitable for flight planning.'))+'<div class="pair"><div><h3>'+t('بازگشت پروازها به چه وابسته است؟','What determines recovery?')+'</h3><p>'+t('بسته‌شدن حریم هوایی، تغییر مسیر و لغو پروازها به مسافران و شبکهٔ سفر منطقه فشار آورد. بازگشت ظرفیت به بازرسی باند و تجهیزات، تأمین قطعه و مجوز بازگشت هواپیماها به خدمت وابسته است. کاهش نرخ لغو در منطقه به‌تنهایی نشانهٔ بازگشت پروازهای ایران نیست.','Closures, diversions and cancellations strained passengers and regional connections. Recovery depends on infrastructure inspections, spare parts and aircraft clearance. A lower regional cancellation rate alone cannot establish recovery in Iran.')+'</p>'+refs(['amwaj','c26','more'])+'</div><div><h3>'+t('حدود شواهد','Evidence limits')+'</h3><p>'+t('روزها از ۹ اسفند ۱۴۰۴ تا ۱۹ فروردین ۱۴۰۵ با احتساب ابتدا و انتها هستند. محل‌های نظامی مجاور با نام فرودگاه مربوط نمایش داده می‌شوند. گزارش حمله به بخش نظامی دلیل آسیب پایانه نیست. فهرست ۳۵۲ نقطه شامل ۱۴۲ بالگردگاه و ۲۷ محل ثبت‌شده به‌عنوان بسته است. این طبقه‌بندی وضعیت جنگی نیست.','The 40 days run from 28 February to 8 April inclusive. Nearby military areas are grouped under associated airports. Damage there does not establish terminal damage. The 352 listings include 142 heliports and 27 sites catalogued as closed, independent of wartime status.')+'</p>'+refs(['ourairports','satellitebasemap'])+'</div></div><details><summary>'+t('منابع و پیوندهای پژوهش','Research sources and links')+'</summary>'+refs(Object.keys(D.sources))+'</details>';
 $('sources').insertAdjacentHTML('beforeend','<details><summary>'+t('روش بررسی گزارش‌های نظامی و تغییر روزانهٔ پروازها','Military reports and daily flight calculations')+'</summary><p>'+t('برای ۱۶ روز، مواردی از نامهٔ ایران به سازمان ملل را انتخاب کردیم که تاریخ و کشور محل عبور جنگنده‌های آمریکایی در آن صریح بود. فهرست کشورها ترتیب مسیر را نشان نمی‌دهد. این ادعاها تأیید مستقل ندارند. نمودارهای بمب‌افکن‌ها بر اساس گزارش رسانه‌ای جداگانه هستند. هیچ مسیر پروازی از روی محل اصابت حدس زده نشده است.','For 16 dates we selected Iranian allegations that specify a date and airspace for US fighters. Country names do not indicate sequence. These claims are unverified. Separate press accounts describe bomber missions. Impact sites were not used to infer tracks.')+'</p>'+refs(['s341','q254','b2','b1'])+'<p>'+t('برای هر روز، تعداد پروازهای انجام‌شده برابر است با کل برنامهٔ خروجی خاورمیانه منهای پروازهای لغوشده یا انجام‌نشده. تغییر روزانه از مقایسه با روز تقویمی پیش به دست می‌آید. برای روز اول و دو روز آخر امکان این مقایسه نیست.','Operated departures equal scheduled Middle East departures minus cancellations and other flights that did not operate. Each day is compared with the previous calendar day. The first and last two days lack a valid comparison.')+'</p>'+refs(['c26'])+'</details>');
 $('sources').querySelector('.heading').insertAdjacentHTML('afterend',researchConclusion());
 $('sources').insertAdjacentHTML('beforeend',evidenceCoverage());
 document.querySelector('footer').innerHTML='IRAN AIRSPACE ATLAS &nbsp; / &nbsp; 2026 <a href="#atlas">'+t('بازگشت به نقشه ↑','Back to map ↑')+'</a>';
}

function catalog(){
 stop();
 const list=[...new Map(D.airports.map(a=>[a.province,lang?a.provinceEn:a.province]))].sort((a,b)=>a[1].localeCompare(b[1],t('fa','en')));
 const options=(set,v)=>set.map(([id,n])=>'<option value="'+esc(id)+'" '+(id===v?'selected':'')+'>'+esc(n)+'</option>').join('');
 $('catalog').innerHTML='<div class="line"><h3>'+t('انتخاب فرودگاه','Select an airfield')+'</h3>'+ib('close','x',t('بستن','Close'))+'</div><input id="query" type="search" dir="auto" placeholder="'+t('نام فرودگاه، شهر، کد یاتا یا ایکائو','Airport, city, IATA or ICAO')+'" value="'+esc(query)+'"><div class="filters"><select id="province" aria-label="'+t('استان','Province')+'">'+options([['',t('تمام استان‌ها','All provinces')],...list],province)+'</select><select id="type" aria-label="'+t('نوع','Type')+'">'+options([['',t('انواع محل','All types')],...Object.keys(names).map(k=>[k,names[k][lang]])],type)+'</select><select id="sort" aria-label="'+t('ترتیب','Sort')+'">'+options([['small',t('کوچک به بزرگ','Smallest first')],['large',t('بزرگ به کوچک','Largest first')],['name',t('الفبایی','Alphabetical')]],sort)+'</select></div><div class="line"><label><input id="only" type="checkbox" '+(only?'checked':'')+'> '+t('دارای گزارش در این دوره','Has a period report')+'</label>'+btn('clear',t('پاک کردن','Clear'),'text')+'<b id="count"></b></div><div id="results"></div>';
 $('query').oninput=e=>{query=e.target.value;results()};$('type').onchange=e=>{type=e.target.value;results()};$('province').onchange=e=>{province=e.target.value;results()};$('sort').onchange=e=>{sort=e.target.value;results()};$('only').onchange=e=>{only=e.target.checked;results()};
 results();if(!$('catalog').open)$('catalog').showModal();$('query').focus();
}
function results(){
 const q=norm(query),rank=a=>Object.keys(names).indexOf(a.type),order=a=>sort==='name'?0:sort==='large'&&rank(a)<3?2-rank(a):rank(a);
 const hit=a=>q&&[a.id,a.iata,a.icao].some(c=>norm(c)===q)?-1:0;
 const set=D.airports.filter(a=>(!type||a.type===type)&&(!province||a.province===province)&&(!only||byAirport(a.id).length)&&indexes.get(a.id).includes(q)).sort((a,b)=>hit(a)-hit(b)||order(a)-order(b)||name(a).localeCompare(name(b),t('fa','en')));
 $('count').textContent=n(set.length)+' / '+n(352);
 $('results').innerHTML=set.map(a=>btn('site','<bdi>'+esc(code(a))+'</bdi><span>'+name(a)+'<small>'+esc(lang?a.provinceEn:a.province)+' · '+names[a.type][lang]+' · '+esc(a.icao||a.id)+'</small></span>'+(byAirport(a.id).length?icon('pin'):''),'result','data-id="'+a.id+'"')).join('')||'<p>'+t('موردی پیدا نشد.','No matches.')+'</p>';$('results').scrollTop=0;
}
function dailyCSV(){
 const data=[['day','date','date_persian','republished_notams_starting_today','scheduled_middle_east','cancelled_or_no_fly','percent','OIIX_evidence','description','source','cirium','airport_reports','location_summary','aircraft_damage','operated','operated_change','disrupted_change','disruption_rate_change_pp','daily_comparison','interpretation','military_report','claimed_airspaces','S341_pages','brief_sources','facility_and_time','opening_reports_IRST','ships_in_reporting','aviation_context','aviation_context_sources'],...D.days.map(o=>{let s=status(o.day);return [o.day,o.date,date(o.day,true,true),o.day===1?D.notams.map(a=>a[0]).join(' | '):'',o.scheduled,o.disrupted,o.percent,s.label,s.body,[...s.links.matchAll(/href="([^"]+)"/g)].map(m=>m[1]).join(' | '),o.percent==null?'':D.sources.c26[1],E.filter(e=>e.day===o.day).map(e=>e.title[lang]+' ('+e.refs.map(k=>D.sources[k][1]).join(' ')+')').join(' | '),...dayCSVFields(o.day),(D.aviationContext||[]).filter(r=>r.day===o.day).map(r=>r.body[lang]).join(' | '),(D.aviationContext||[]).filter(r=>r.day===o.day).flatMap(r=>r.refs).map(k=>D.sources[k][1]).join(' | ')]})];
 return data.map(row=>row.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
}
function download(){
 const csv=dailyCSV(),a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='iran-40-days-'+t('fa','en')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function display(url,text,k){
 stop();
 $('viewer').innerHTML='<div class="line"><b>'+esc(text)+'</b>'+ib('close','x',t('بستن','Close'))+'</div><img src="'+esc(url)+'" alt="'+esc(text)+'">'+ref(k);
 $('viewer').showModal();
}
document.addEventListener('error',e=>{if(e.target.tagName==='IMG'){e.target.hidden=true;let p=document.createElement('small');p.className='failed';p.textContent=t('تصویر بارگیری نشد. پیوند منبع را ببینید.','Image unavailable. See the source link.');e.target.after(p)}},true);

function changeDay(i,auto=false){
 if(!auto)stop();resetCamera();if(i!==day)extended=false;airFocus='';day=Math.max(1,Math.min(40,i));pick='';reset();tick();markers();brief();stats();if(auto)tourDay();
}
// Iran Airtour. The public route directory and dated radio observations are distinct evidence.
const fleet=D.fleet, ports=D.routeAirports;
let routeMap,routeLayers,fleetFilter='all',fleetSearch='',tail='EP-MDU',legIndex=-1,showLinks=true;
const fleetExt=(u,l)=>'<a class="source" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer" dir="ltr">'+esc(l)+' ↗</a>';
const regRow=()=>fleet.find(r=>r.id===tail);
const lastLeg=r=>r.legs[r.legs.length-1];
function fDate(iso){
 if(!iso)return '—';
 return new Intl.DateTimeFormat(t('fa-IR-u-ca-persian','en-GB'),{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(iso+'T12:00Z'));
}
function fTime(leg){return '<bdi dir="ltr">'+leg.start.slice(0,5)+' – '+leg.end.slice(0,5)+' UTC</bdi>'}
function portName(c){return c==='IKA'?t('تهران، امام خمینی','Tehran Imam Khomeini'):c==='THR'?t('تهران، مهرآباد','Tehran Mehrabad'):ports[c]?.[2+lang]||c}
function fPair(l){return '<bdi dir="ltr" class="fpair">'+(l?.pair.length?l.pair.join(' → '):'—')+'</bdi>'}
function mhdLabel(r){
 if(r.alias)return t('نام پیشین','Former ID');
 if(r.mh)return lastLeg(r).pair[1]==='MHD'?t('مقصد احتمالی','Possible destination'):t('ارتباط در پرواز قبلی','Earlier route link');
 if(r.parking&&r.parking[1]<'2026-02-28')return t('توقف در تهران','Stored in Tehran');
 return t('نامشخص','Unknown');
}
function fleetView(){
 if(routeMap){routeMap.remove();routeMap=null}
 const count=fleet.filter(r=>!r.alias).length;
 $('fleet').innerHTML='<div class="heading"><span class="num">05</span><div><h2>'+t('آخرین رد پرواز هر هواپیمای ایران‌ایرتور','Iran Airtour · last observed flights')+'</h2><p>'+t('تا ۹ اسفند ۱۴۰۴، ساعت ۱۰ صبح ایران، هم‌زمان با آغاز محدودیت سراسری پرواز','Cutoff at the start of national restrictions, 28 February 2026 at 06:30 UTC')+' '+ref('n1','A0715/26')+'</p></div></div>'+
 '<div class="fstatement"><div><b>'+t('کدام هواپیماها در مشهد بودند؟','Which aircraft were in Mashhad?')+'</b><p>'+t('مشهد مقصد احتمالی EP-MDU بود و دو شماره‌پرواز EP-MDN با مسیر مشهد تطابق دارند. برای هیچ‌یک مدرکی از فرود در مشهد پیدا نشد.','No aircraft could be placed at Mashhad at the cutoff. EP-MDU has a possible Mashhad destination. EP-MDN has two earlier Mashhad-linked callsigns. No trace shows a landing there.')+'</p><a href="#mashhad" class="mjump">'+t('مقایسهٔ تصاویر ماهواره‌ای مشهد','Compare Mashhad satellite images')+' ↓</a></div><div class="fmetrics">'+[[count,t('هواپیمای متمایز','Distinct aircraft')],[fleet.filter(r=>r.legs.length).length,t('دارای رد پرواز','With tracks')],[fleet.filter(r=>r.mh).length,t('مرتبط با مشهد','Mashhad links')]].map(([v,l])=>'<div><strong>'+n(v)+'</strong><span>'+l+'</span></div>').join('')+'</div></div>'+
 '<p class="flimit">'+t('روی شمارهٔ ثبت هر هواپیما بزنید تا مسیرش را ببینید. خط پیوسته بخش ثبت‌شدهٔ پرواز و خط‌چین مسیر احتمالی است. به تاریخچهٔ کامل فوریه در فلایت‌رادار دسترسی نداریم، پس آخرین پرواز واقعی نامعلوم است.','Select a registration to inspect its route. Solid lines show recorded segments and dashes show possible routes. Without full February records, the final flight remains unknown.')+'</p>'+
 '<div class="fboard"><div class="fleft"><div class="fbar"><input id="fquery" autocomplete="off" type="search" dir="auto" value="'+esc(fleetSearch)+'" placeholder="'+t('جست‌وجو در رجیستر، مدل، شهر یا شمارهٔ پرواز','Registration, type, city or flight number')+'"><select id="fselect" aria-label="'+t('فیلتر ناوگان','Fleet filter')+'">'+[['all',t('همهٔ رجیسترها','All registrations')],['mhd',t('مرتبط با مشهد','Mashhad links')],['seen',t('دارای رد پرواز','With tracks')],['park',t('توقف ثبت‌شده','Storage records')],['unknown',t('فاقد رد پرواز','No tracks')]].map(([v,l])=>'<option value="'+v+'" '+(fleetFilter===v?'selected':'')+'>'+l+'</option>').join('')+'</select></div>'+
 '<div id="ftable" tabindex="0"></div><div class="ffoot"><span id="fcount"></span>'+btn('fclear',t('پاک کردن فیلترها','Clear filters'),'text')+btn('fcsv',t('جدول کامل ↓','Full CSV ↓'),'outline')+'</div></div>'+
 '<div class="fright"><div id="fhead"></div><div class="fmapbox"><div id="flightmap" aria-label="'+t('مسیر پروازهای ایران‌ایرتور','Iran Airtour routes')+'"></div><div id="ftile" hidden>'+t('تصویر زمینه بارگیری نشد.','Basemap unavailable.')+'</div></div><div id="flegend"></div><div id="freport"></div></div></div>'+
 '<details class="fmethod"><summary>'+t('روش بررسی و منابع هر رجیستر','How to read the records and sources')+'</summary><p>'+t('فهرست عمومی فلایت‌رادار در ۲۶ دسامبر ۲۰۲۶ شامل ۲۰ رجیستر بود. EP-MNM و EP-MDM دو نام پیاپی برای بدنهٔ شمارهٔ ۷۷۳ هستند. فهرست کنونی وضعیت عملیاتی تمام هواپیماها در روز شروع جنگ را تعیین نمی‌کند.','The Flightradar24 list reviewed on 26 December 2026 contains 20 registrations. EP-MNM and EP-MDM refer to one airframe, MSN 773. This directory cannot establish the exact active fleet at the cutoff.')+'</p><p>'+t('صفحات عمومی فلایت‌رادار تاریخچهٔ کامل فوریه را نشان ندادند. برای هواپیماهای فاقد سابقهٔ توقف قطعی، فایل‌های روزانهٔ adsb.lol را با کد Mode S جست‌وجو کردیم. روزهای بررسی‌شده در کارت هر هواپیما درج شده‌اند. تاریخ‌ها و ساعت‌های ردها جهانی‌اند. ساعت ثبت نخستین و آخرین پیام لزوماً ساعت برخاست و فرود نیست.','Public Flightradar24 pages did not expose February history. For aircraft without an established storage interval we looked up Mode S codes in selected daily adsb.lol files. Each card lists the days checked. Dates and times of observations are UTC. First and last messages do not establish departure and arrival times.')+'</p><p>'+t('شناسهٔ رادیویی IRB با شمارهٔ تجاری B9 در فهرست مسیرهای فلایت‌رادار تطبیق داده شده است. این فهرست از تاریخ دیگری است و مسیر ممکن است تغییر کرده باشد. خط پیوسته، نمونه‌هایی از رد ثبت‌شده را به هم وصل می‌کند. خط‌چین، اتصال تقریبی به فرودگاه یا فاصلهٔ بدون دریافت است. نبود پیام، پرواز یا جابه‌جایی بعدی را رد نمی‌کند.','IRB callsigns were matched to B9 flight numbers in the Flightradar24 directory. That directory covers other dates and routings may change. Solid lines connect sampled observations. Dashes connect inferred endpoints and reception gaps. Missing messages cannot exclude later flights or transfers.')+'</p>'+refs(['frFleet','air773','flightLog','a25','a26','a27','a28','ourairports'])+'<div class="refs">'+['IST','DXB','LHE'].map(k=>fleetExt('https://ourairports.com/airports/'+ports[k][4]+'/',k)).join('')+fleetExt('https://opendatacommons.org/licenses/odbl/1-0/','© adsb.lol · ODbL 1.0')+'</div></details>';
 routeMap=L.map('flightmap',{minZoom:2,maxZoom:15,zoomSnap:.25,zoomDelta:1,scrollWheelZoom:false,fadeAnimation:false});
 L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{attribution:D.map.attribution,maxZoom:16}).on('tileerror',()=>{$('ftile').hidden=false}).on('tileload',()=>{$('ftile').hidden=true}).addTo(routeMap);
 routeLayers=L.layerGroup().addTo(routeMap);
 $('fquery').oninput=e=>{fleetSearch=e.target.value;fleetTable(true)};
 $('fselect').onchange=e=>{fleetFilter=e.target.value;fleetTable(true)};
 fleetTable(false);if(!document.querySelector(".fright").hidden)fleetCard();
}
function fleetTable(changed){
 let q=norm(fleetSearch).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
 const visible=fleet.filter(r=>{
  if(fleetFilter==='mhd'&&!r.mh||fleetFilter==='seen'&&!r.legs.length||fleetFilter==='park'&&!r.parking||fleetFilter==='unknown'&&(r.legs.length||r.alias))return false;
  const keys=[r.id,r.hex,r.model,r.alias?'EP-MDM':'',r.parking?.[0],...r.legs.flatMap(l=>[l.call,'B9'+l.call.slice(3),...l.pair])];
  return keys.some(k=>norm([k,...(ports[k]?.slice(2)||[])].join(' ')).includes(q));
 });
 if(changed&&visible.length&&!visible.some(r=>r.id===tail)){tail=visible[0].id;legIndex=-1}
 $('fleet').querySelector('.fright').hidden=!visible.length;
 if(changed&&visible.length)fleetCard();
 const titles=[t('ثبت و مدل','Tail & type'),t('آخرین رد پرواز','Latest trace'),t('مسیر احتمالی','Likely route'),t('مشهد','Mashhad'),t('توقف','Storage')];
 $('ftable').innerHTML='<table><thead><tr>'+titles.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+visible.map(r=>{
  let l=lastLeg(r);
  return '<tr data-tail="'+r.id+'" class="'+(r.id===tail?'chosenRow':'')+'"><td>'+btn('tail',r.id,'text','data-id="'+r.id+'" aria-pressed="'+(tail===r.id)+'"')+'<small dir="ltr">'+r.model+'</small></td><td>'+(l?'<bdi>'+l.call+'</bdi><small>'+fDate(l.date)+'</small>':r.alias?'<bdi>EP-MDM</bdi>':'—')+'</td><td>'+fPair(l)+'</td><td><span class="'+(r.mh?'fmatch':'')+'">'+mhdLabel(r)+'</span></td><td>'+(r.parking?r.parking[0]:'—')+'</td></tr>';
 }).join('')+'</tbody></table>'+(!visible.length?'<p class="empty">'+t('نتیجه‌ای نیست. فیلتر را پاک کنید.','No matching rows. Clear the filters.')+'</p>':'');
 $('fcount').textContent=n(visible.length)+t(' از ۲۰ رجیستر',' of 20 registrations');
 $('ftable').onclick=e=>{let tr=e.target.closest('tr[data-tail]');if(tr&&!e.target.closest('button'))chooseTail(tr.dataset.tail)};
 if(changed)$('ftable').scrollTop=0;
}
function chooseTail(id){
 tail=id;legIndex=-1;
 $('ftable').querySelectorAll('tr[data-tail]').forEach(tr=>{tr.classList.toggle('chosenRow',tr.dataset.tail===tail);tr.querySelector('button').setAttribute('aria-pressed',String(tr.dataset.tail===tail))});
 fleetCard();
 if(innerWidth<990)$('fhead').scrollIntoView({block:'start'});
}
function fleetCard(){
 let r=regRow(),l=legIndex<0?lastLeg(r):r.legs[legIndex];
 const selected=legIndex<0?r.legs.length-1:legIndex;
 $('fhead').innerHTML='<div class="fbar"><div><bdi class="ftail">'+r.id+'</bdi> <small dir="ltr">'+r.model+' · '+r.hex+'</small></div>'+fleetExt(r.fr,'Flightradar24')+'</div>'+(r.legs.length?'<div class="flegs" dir="ltr">'+r.legs.map((x,i)=>btn('fleg',x.call,'','data-idx="'+i+'" aria-pressed="'+(i===selected)+'"')).join('')+'</div>':'');
 const park=r.parking;
 $('flegend').innerHTML=(l?'<div><i></i>'+t('رد ثبت‌شده','Recorded trace')+'</div><label><input id="fjoin" type="checkbox" '+(showLinks?'checked':'')+'><i></i>'+t('اتصال تقریبی','Inferred link')+'</label>':'')+(park?'<div><u></u>'+t('محل توقف','Storage')+'</div>':'')+btn('ffit',icon('reset')+t('نمای کامل','Fit'),'text');
 if($('fjoin'))$('fjoin').onchange=e=>{showLinks=e.target.checked;drawFlight(r,l)};
 let info='';
 if(l){
  info+='<div class="fbar"><b>'+t('مسیر محتمل','Likely route')+' '+fPair(l)+'</b><span>'+fDate(l.date)+' · '+fTime(l)+'</span></div><p>'+(l.pair.length?t('مبدأ احتمالی ','Likely origin ')+portName(l.pair[0])+t(' و مقصد احتمالی ',' · likely destination ')+portName(l.pair[1])+'. ':'')+t('زمان‌ها مربوط به اولین و آخرین پیام دریافتی این بخش‌اند.','Times refer to the first and last messages in this leg.')+'</p>';
 }
 if(r.alias)info+='<p>'+t('رجیستر قبلی EP-MDM تا ژوئیهٔ ۲۰۲۰. این دو رکورد به بدنهٔ شمارهٔ ۷۷۳ تعلق دارند.','Previous registration of EP-MDM until July 2020. Both entries refer to MSN 773.')+'</p>'+btn('alias','EP-MDM','outline');
 if(!l&&!r.alias)info+='<p>'+t('مسیر آخرین پرواز این هواپیما از شواهد در دسترس مشخص نشد.','The available evidence does not establish this aircraft’s last route.')+'</p>';
 if(park)info+='<p><b>'+t('توقف ثبت‌شده در ','Reported storage at ')+portName(park[0])+' ('+park[0]+')</b> · <bdi dir="ltr">'+park[1]+(park[2]?' → '+park[2]:' …')+'</bdi></p>';
 if(tail==='EP-MDU')info+='<p>'+t('رد ۹۷۳۴ در ترکیه قطع می‌شود. از ۲۸ فوریه توقف در لاهور ثبت شده است. ساعت ورود و مسیر رسیدن به لاهور روشن نیست.','The 9734 trace ends over Türkiye. Storage at Lahore is listed from 28 February. The arrival time and route to Lahore are unknown.')+'</p>';
 if(tail==='EP-MDN')info+='<p>'+t('شماره‌های ۹۷۲۳ و ۹۷۲۲ با رفت و برگشت مشهد سازگارند. رد بعدی ۹۷۲۱ از دبی به سمت ایران دیده می‌شود.','9723 and 9722 are consistent with a Mashhad round trip. The later 9721 trace heads from Dubai towards Iran.')+'</p>';
 if(tail==='EP-MDS')info+='<p>'+t('گزارش توقف در امام خمینی با مقصد احتمالی ۹۷۰۱ هم‌خوان است. ساعت فرود در دسترس نیست.','The storage record at IKA is consistent with the inferred destination of 9701. Landing time is unavailable.')+'</p>';
 if(['EP-MDQ','EP-MDT'].includes(tail))info+='<p>'+t('طبق سابقهٔ ناوگان، ورود به سرویس شرکت بعد از این بازه ثبت شده است.','The fleet record dates entry into airline service after this period.')+'</p>';
 if(r.archiveDays.length)info+='<small>'+t('آرشیو بررسی‌شده در فوریهٔ ۲۰۲۶','February 2026 archives checked')+'</small>';
 $('freport').innerHTML=info+'<div class="refs">'+r.archiveDays.map(day=>ref('a'+day)).join('')+(l?fleetExt(l.link,'FR24 · B9'+l.call.slice(3)):'')+fleetExt(r.url,'Planespotters')+'</div>';
 drawFlight(r,l);
}
function drawFlight(r,l){
 routeLayers.clearLayers();routeMap.invalidateSize({pan:false});let bounds=[];
 const pt=k=>ports[k].slice(0,2);
 const line=(p,link=false)=>{
  if(p.length<2||link&&!showLinks)return;
  L.polyline(p,{color:'#052429',weight:link?4:7,opacity:.65,dashArray:link?'6 8':null,interactive:false}).addTo(routeLayers);
  L.polyline(p,{color:link?'#fff5cd':'#46ffdb',opacity:1,weight:link?2:4,dashArray:link?'6 8':null,interactive:false}).addTo(routeLayers)
 };
 const mark=(k,storage)=>{
  bounds.push(pt(k));
  L.marker(pt(k),{icon:L.divIcon({className:'portpin '+(storage?'parkpin':''),iconSize:[48,25],html:k}),title:portName(k)}).addTo(routeLayers).bindTooltip(portName(k)+(storage?' · '+t('توقف','Storage'):''));
 };
 if(l){
  let end=l.pair.length?pt(l.pair[0]):null;
  for(let seg of l.segments){
   if(end)line([end,seg[0]],true);
   line(seg);bounds.push(...seg);end=seg[seg.length-1];
   for(let p of [seg[0],end])L.circleMarker(p,{radius:3,color:'#062f35',fillColor:'#63ffe1',weight:1,fillOpacity:1}).addTo(routeLayers)
  }
  if(l.pair.length){line([end,pt(l.pair[1])],true);
   L.circleMarker(end,{radius:6,color:'#0c3231',weight:2,fillColor:'#7bffec',fillOpacity:1}).bindTooltip(t('آخرین پیام','Last signal')+' · '+l.end+' UTC').addTo(routeLayers);l.pair.forEach(k=>mark(k,r.parking?.[0]===k))}
 }
 if(r.parking&&!l?.pair.includes(r.parking[0]))mark(r.parking[0],true);
 if(bounds.length>1)routeMap.fitBounds(bounds,{animate:false,padding:[42,42],maxZoom:8});
 else if(bounds.length)routeMap.setView(bounds[0],10,{animate:false});
 else routeMap.fitBounds([[24,43],[40,64]],{animate:false});
 $('flightmap').classList.toggle('no-route',!bounds.length);
 $('flightmap').dataset.empty=t('موقعیت مستند در دسترس نیست','No documented location');
}
function fleetActions(b){
 const {act,id,idx}=b.dataset;
 if(act==='tail')chooseTail(id);
 if(act==='fleg'){legIndex=+idx;fleetCard()}
 if(act==='ffit')fleetCard();
 if(act==='fclear'||act==='alias'){fleetFilter='all';fleetSearch='';$('fquery').value='';$('fselect').value='all';fleetTable(true);if(act==='alias')chooseTail('EP-MDM')}
 if(act==='fcsv'){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+D.fleetCSV],{type:'text/csv;charset=utf-8'}));a.download='iran-airtour.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
}


// Coordinates refer to the unaltered 1008 × 896 provider renders. Site IDs refer to places only.
const mFrames=D.mashhad;
const mState={ids:[3,5],z:1,x:.5,y:.5,marks:true,site:null};
const mSensor=f=>f.radar?t('راداری','Radar'):t('نوری','Optical');
const mDate=f=>fDate(f.date)+(lang?'':' · '+new Intl.DateTimeFormat('en-GB',{month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(f.utc)));
const mSpot=k=>t('نقطهٔ ','Site ')+n(k);
function mashView(){
 const host=$('mashhad');
 const picks=[[3,5,t('نزدیک‌ترین تاریخ‌ها','Closest dates')],[0,5,t('راداری، روز دوم','Radar · day 2')],[2,7,t('راداری، روز هفتم','Radar · day 7')],[3,8,t('نوری، روز نهم','Optical · day 9')]];
 const tool=(id,ic,title)=>`<button data-mcmd="${id}" aria-label="${title}" title="${title}">${icon(ic)}</button>`;
 host.innerHTML=`<div class="heading"><span class="num">06</span><div><h2>${t('محوطهٔ پارک هواپیماهای مشهد از نگاه ماهواره','Mashhad airport apron by satellite')}</h2><p>${t('۹ تصویر از ۱۷ فوریه تا ۸ مارس ۲۰۲۶، پیش از جنگ تا روز نهم','Nine scenes from 17 February to 8 March 2026, before the war through day nine')}</p></div></div>
 <div class="mwrap">
 <div class="mlead"><div><h3>${t('تعداد هواپیماهای ایران‌ایرتور در مشهد نامشخص است','The Iran Airtour aircraft count at Mashhad is unknown')}</h3>
 <p>${t('در بعضی جایگاه‌ها نشانه‌هایی از هواپیمای پارک‌شده دیده می‌شود. رنگ دم و رجیستر خوانا نیست و تصویر راداری هم هویت شرکت را نشان نمی‌دهد. ممکن است هواپیماهای ایران‌ایرتور آنجا بوده باشند.','Some stands show possible parked aircraft. The imagery cannot resolve tail markings or registrations, and radar cannot identify the operator. Iran Airtour aircraft may have been present.')}</p></div>
 <a href="#fleet">${t('رد پروازها','Flight evidence')} ↑</a></div>
 <div class="mbar"><div class="mpicks">${picks.map(([i,j,label])=>`<button data-mpair="${i},${j}" aria-pressed="${i===mState.ids[0]&&j===mState.ids[1]}">${label}</button>`).join('')}</div>
 <div class="mtools"><button data-mcmd="marks" aria-pressed="${mState.marks}">${t('نشان‌ها','Markers')}</button><div dir="ltr">${tool('less','minus',t('کوچک‌نمایی','Zoom out'))}<output id="mzoom"></output>${tool('more','plus',t('بزرگ‌نمایی','Zoom in'))}${tool('fit','reset',t('نمای کامل','Fit both scenes'))}</div></div></div>
 <div class="mgrid">${mState.ids.map((id,i)=>mCard(id,i)).join('')}</div>
 <div class="mfoot"><div id="mread" aria-live="polite"></div><p>${t('شماره‌ها به محل روی زمین اشاره دارند. یک شماره در دو تاریخ، هویت یک هواپیما را ثابت نمی‌کند. برای دیدن همان محل در هر دو تصویر، روی دایره بزنید. پس از بزرگ‌نمایی، تصویر را بکشید.','Numbers refer to locations. A shared number across dates cannot identify an individual aircraft. Select a circle to inspect the same area in both images. Drag either image once zoomed in.')}</p>
 <details><summary>${t('روش بررسی و منابع تصاویر','How to read these images and their sources')}</summary>
 <p>${t('این برش‌ها بخش مسافری فرودگاه را نشان می‌دهند. برای لحظهٔ بسته‌شدن آسمان در ۲۸ فوریه تصویری در این مجموعه نداریم. دایره‌ها را با بررسی چشمی روی چند لکهٔ روشن نزدیک جایگاه‌ها گذاشته‌ایم. تعداد دایره‌ها مبنای شمارش هواپیماها نیست.','These crops cover the passenger apron. No frame captures the airspace closure on 28 February. Circles mark a visual selection of bright features near stands. Their number cannot be used as an aircraft count.')}</p>
 <p>${t('هر پیکسل نوری معادل ۱۰ یا ۳۰ متر روی زمین است. در تصاویر راداری فاصلهٔ نمونه‌ها ۱۰ متر است. روشنایی به جنس و زاویهٔ سطح هم بستگی دارد. برای مقایسهٔ بازتاب‌ها از جفت‌های هم‌مدار استفاده کنید. بزرگ‌نمایی جزئیات تازه‌ای ایجاد نمی‌کند.','Optical pixels span 10 or 30 metres. Radar samples are spaced 10 metres apart. Surface material and viewing angle affect brightness. Use matched orbits to compare radar returns. Zoom enlarges existing pixels only.')}</p>
 <p>${t('ردهای پروازی EP-MDU و EP-MDN فرود در مشهد را تأیید نمی‌کنند. برای تعیین شرکت، تصویری با نشان خوانای شرکت یا مدرک تاریخ‌دار توقف هواپیما لازم است.','The EP-MDU and EP-MDN traces do not confirm a landing at Mashhad. Airline attribution requires readable markings or dated evidence of an aircraft on the ground.')}</p>
 <div class="refs">${fleetExt('https://planetarycomputer.microsoft.com/dataset/group/sentinel-1','Sentinel-1 RTC')}${fleetExt('https://www.esa.int/missions/about-us/directorates/earth-observation-programmes/copernicus/sentinel-2','Sentinel-2')}${fleetExt('https://www.usgs.gov/landsat-missions/landsat-9','Landsat 9')}</div></details>
 <small dir="ltr">Contains modified Copernicus Sentinel data (2026) · Landsat 9 data courtesy of USGS · Microsoft Planetary Computer</small></div></div>`;
 host.onchange=e=>{if(e.target.matches('[data-msel]')){mState.ids[+e.target.dataset.msel]=+e.target.value;mReset();mashView();host.querySelector('[data-msel="'+e.target.dataset.msel+'"]').focus({preventScroll:true})}};
 host.onclick=mClick;
 host.querySelectorAll('.mwindow').forEach(mDrag);
 mUpdate();
}
function mCard(id,i){
 const f=mFrames[id],offset=Math.round((Date.parse(f.date)-Date.parse('2026-02-28'))/86400000);
 const era=offset<0?n(-offset)+t(' روز پیش از جنگ',' days before the war'):dayName(offset+1);
 const label=t('زمان ایران','Iran time'),desc=t('محوطهٔ پارک مشهد','Mashhad apron')+' · '+mSensor(f)+' · '+mDate(f);
 const options=mFrames.map((g,j)=>(g.date<'2026-02-28')===(i===0)?`<option value="${j}" ${j===id?'selected':''}>${mDate(g)} · ${mSensor(g)}</option>`:'').join('');
 const kind=f.radar?t('بازتاب راداری','Radar return'):t('هواپیمای احتمالی','Possible aircraft');
 const rings=Object.entries(f.points).map(([k,[x,y]])=>`<button data-msite="${k}" class="mring" style="left:${x/10.08}%;top:${y/8.96}%" aria-label="${mSpot(k)} · ${kind}" title="${mSpot(k)} · ${kind}"><span>${n(k)}</span></button>`).join('');
 return `<article class="mcard"><div class="mselect"><label for="msc${i}">${era}</label><select data-msel="${i}" id="msc${i}" aria-label="${i?t('تصویر روزهای جنگ','Early-war view'):t('تصویر قبل از جنگ','Prewar view')}">${options}</select></div>
 <div class="minfo"><bdi dir="ltr">${f.sensor} · ${f.radar?'VV':'RGB'} · ${f.spacing} m</bdi><span>${label} <bdi dir="ltr">${f.time}</bdi></span></div>
 <div class="mwindow" dir="ltr" role="group" aria-label="${desc}"><div class="mplane"><img loading="lazy" decoding="async" width="1008" height="896" draggable="false" alt="${desc}" src="${f.src}">${rings}<i class="mtarget" hidden></i></div><b class="mnorth" aria-hidden="true">↑ N</b></div>
 <div class="mcaption"><div class="msites">${rings?`<b>${kind}</b>`+Object.keys(f.points).map(k=>`<button data-msite="${k}" aria-label="${mSpot(k)}">${n(k)}</button>`).join(''):t('برای تشخیص مناسب نیست','Insufficient detail')}</div>
 <p>${f.caption[lang]}</p><div class="refs">${fleetExt(f.scene,t('مشخصات برداشت','Scene record'))}${fleetExt(f.source,t('تصویر منبع','Source view'))}<a download="MHD-${f.date}-${f.sensor.replace(' ','-')}.png" href="${f.src}">${t('ذخیرهٔ عکس','Save PNG')} ↓</a></div></div></article>`;
}
function mReset(){Object.assign(mState,{x:.5,y:.5,z:1,site:null})}
function mPlace(){
 const s=mState,p=.5/s.z;
 s.x=Math.max(p,Math.min(1-p,s.x));s.y=Math.max(p,Math.min(1-p,s.y));
 $('mashhad').querySelectorAll('.mplane').forEach(el=>{
  Object.assign(el.style,{width:100*s.z+'%',left:(.5-s.x*s.z)*100+'%',top:(.5-s.y*s.z)*100+'%'});
  el.parentElement.classList.toggle('zoomed',s.z>1);
 });
}
function mUpdate(){
 const box=$('mashhad'),s=mState,frames=s.ids.map(id=>mFrames[id]),k=s.site;
 mPlace();
 $('mzoom').textContent=n(s.z)+'×';
 box.querySelector('[data-mcmd=marks]').setAttribute('aria-pressed',String(s.marks));
 box.querySelector('[data-mcmd=more]').disabled=s.z>=5;
 box.querySelector('[data-mcmd=less]').disabled=s.z<=1;
 box.querySelectorAll('[data-msite]').forEach(b=>{b.setAttribute('aria-pressed',String(s.marks&&b.dataset.msite===k));if(b.classList.contains('mring'))b.hidden=!s.marks});
 box.querySelectorAll('.mtarget').forEach((el,i)=>{
  el.hidden=!s.marks||!k||!!frames[i].points[k];
  if(!el.hidden){const [x,y]=frames[1-i].points[k];el.style.left=x/10.08+'%';el.style.top=y/8.96+'%'}
 });
 const [a,b]=frames;
 let read=a.radar!==b.radar?t('تصویر نوری و راداری با روش‌های متفاوت تهیه شده‌اند. روشنایی آن‌ها قابل مقایسه نیست.','Optical and radar scenes use different methods. Their brightness cannot be compared directly.'):a.radar?(a.orbit===b.orbit?t('هر دو تصویر راداری از مدار نسبی ','Matched radar views from relative orbit ')+n(a.orbit):t('زاویهٔ دید رادار در این دو مدار متفاوت است.','Different radar orbits have different viewing angles.')):t('هر دو تصویر نوری هستند. به وضوح تصویر و پوشش ابر توجه کنید.','Both views are optical. Check pixel size and cloud cover.');
 if(k&&s.marks)read=mSpot(k)+' · '+(frames.every(f=>f.points[k])?t('در هر دو تصویر نشانه‌ای در این محدوده دیده می‌شود. تعلق آن به ایران‌ایرتور نامشخص است.','A feature is visible in both views. The operator is unknown.'):t('دایرهٔ سفید خط‌چین، محل متناظر را نشان می‌دهد. در آن تصویر نشانه‌ای برای این محل ثبت نشده است.','The dashed white circle locates the same area in the other scene, where no feature was annotated.'))+' '+read;
 $('mread').textContent=read;
}
function mClick(e){
 const b=e.target.closest('button');if(!b)return;
 const {mpair,msite,mcmd}=b.dataset,s=mState;
 if(mpair){s.ids=mpair.split(',').map(Number);mReset();mashView();$('mashhad').querySelector('[data-mpair="'+mpair+'"]').focus({preventScroll:true});return}
 if(msite){
  const [x,y]=mFrames[s.ids[+b.closest('.mcard').querySelector('select').dataset.msel]].points[msite];
  Object.assign(s,{site:msite,marks:true,z:Math.max(s.z,3),x:x/1008,y:y/896});
 }
 if(mcmd==='fit')mReset();
 if(mcmd==='more')s.z=Math.min(5,s.z+1);
 if(mcmd==='less')s.z=Math.max(1,s.z-1);
 if(mcmd==='marks')s.marks=!s.marks;
 mUpdate();
}
function mDrag(el){
 let drag=null;
 el.onpointerdown=e=>{
  if(mState.z===1||e.target.closest('button')||e.button!==0)return;
  drag={x:mState.x,y:mState.y,u:e.clientX,v:e.clientY,id:e.pointerId};
  el.setPointerCapture(e.pointerId);
 };
 el.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  mState.x=drag.x-(e.clientX-drag.u)/(el.clientWidth*mState.z);
  mState.y=drag.y-(e.clientY-drag.v)/(el.clientHeight*mState.z);
  mPlace();
 };
 el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>{drag=null};
}

function paint(){
 staticUI();timeline();tick();brief();deferSection('fleet',fleetView);deferSection('mashhad',mashView);dossier();deferSection('gallery',gallery);archive();airspace();patternView();sources();map.invalidateSize();markers();airRefresh();
}
function action(e){
 const b=e.target.closest('button[data-act]');if(!b)return;
 const {act,id,key,idx,day:d}=b.dataset;
 fleetActions(b);
 switch(act){
 case 'patternMode':patternMode=key;patternAirport='';patternView();$('patterns').querySelector('[data-act=patternMode][data-key="'+key+'"]').focus({preventScroll:true});break;
 case 'patternWindow':patternWindow=patternWindow===+idx&&!patternAirport?-1:+idx;patternAirport='';patternView();$('patterns').querySelector('[data-act=patternWindow][data-idx="'+idx+'"]').focus({preventScroll:true});break;
 case 'patternCell':patternWindow=+idx;patternAirport=id;patternView();$('patternEvidence').scrollIntoView({block:'start'});break;
 case 'patternReset':patternWindow=-1;patternAirport='';patternView();break;
 case 'patternCSV':savePatternCSV();break;
 case 'regionOpen':regionLaunch(key);break;
 case 'regTab':regionReset(key);break;
 case 'regArea':regFilter(key);break;
 case 'regClear':regionReset(regMode);break;
 case 'regShip':regChoice=regChoice===key?'':key;regionRender();if(regChoice)$('rgRows').querySelector('.rgPicked')?.scrollIntoView({block:'nearest'});break;
 case 'regDate':regDate=regDate===+d?0:+d;regKey=regChoice='';$('rgWhere').value=String(regDate);regionRender();break;
 case 'presenceBase':flyToBase(id);break;
 case 'baseLayer':stop();basesShown=!basesShown;drawPresence();break;
 case 'shipLayer':stop();shipsShown=!shipsShown;drawPresence();airDraw();break;
 case 'presenceFit':stop();resetCamera();presenceScope=!presenceScope;reset();break;
 case 'presenceLog':presenceLog();break;
 case 'recalcDiff':recalcDiff(b);break;
 case 'shipDay':airGo(+d);$('atlas').scrollIntoView({block:'start'});break;
 case 'checkPhoto':stop();activeSite=id;showPair(3);break;
 case 'diffToggle':{
  const show=b.getAttribute('aria-pressed')!=='true';
  b.setAttribute('aria-pressed',String(show));$('diffLayer').style.visibility=show?'visible':'hidden';
  b.textContent=show?t('پنهان کردن لایه','Hide layer'):t('نمایش لایه','Show layer');break;
 }
 case 'presentationNotes':showPresentationNotes();break;
 case 'loadSection':loadedSections.add(key);sectionObservers.get(key)?.disconnect();({fleet:fleetView,mashhad:mashView,gallery})[key]?.();break;
 case 'heroShow':openShow();void startFullscreenShow();break;
 case 'showJump':playFromDay(+d);break;
 case 'fullShow':void startFullscreenShow();break;
 case 'showPhase':jumpPhase(+idx);break;
 case 'tourSite':stop();setPhase('airport',id);break;
 case 'tourWide':stop();resetCamera();pick='';reset();markers();break;
 case 'inspectPair':showPair(+idx);break;
 case 'pairMode':pairMode(+idx);break;
 case 'airRange':stop();resetCamera();extended=!extended;airShown=true;pick='';airFocus='';reset();markers();syncStage();break;
 case 'airToggle':stop();airShown=!airShown;airFocus='';reset();break;
 case 'airNext':airGo(+d);break;
 case 'airFit':stop();airShown=true;airFocus='';reset();break;
 case 'airMore':stop();airPanelOpen=!airPanelOpen;airPanel();$('airControls').querySelector('.airMore').focus({preventScroll:true});break;
 case 'airFocus':stop();airFocus=airFocus===key?'':key;reset();break;
 case 'showDay':openShow();break;
 case 'slidePrev':slideStep(-1);break;
 case 'slideNext':slideStep(1);break;
 case 'dayMap':closeShow();$('map').scrollIntoView({block:'center'});break;
 case 'menu':menu(!$('chapters').classList.contains('open'));break;
 case 'size':{largeText=!largeText;textSize();try{localStorage.setItem('atlas-large',largeText?'yes':'no')}catch{}map.invalidateSize();routeMap?.invalidateSize();break}
 case 'metric':stop();metric=key;drawChart();stats();break;
 case 'peak':metric=key;drawChart();changeDay(+d);break;
 case 'lang':{const here=document.querySelector('nav [aria-current]')?.hash?.slice(1);stop();let was=pick;map.closePopup();lang=1-lang;paint();if(was)selectAirport(was,false);else if(here&&here!=='overview')$(here).scrollIntoView();break}
 case 'prev':changeDay(day-1);break;
 case 'next':changeDay(day+1);break;
 case 'day':{const from=b.closest('.pop'),prior=pick;changeDay(+d);if(from&&prior)selectAirport(prior,true);break}
 case 'play':togglePlay();break;
 case 'chart':changeDay(+d);if(b.closest('.daily'))$('summary').scrollIntoView({block:'center'});break;
 case 'catalog':catalog();break;
 case 'clear':query=province=type='';only=false;sort='small';catalog();break;
 case 'close':if(b.closest('dialog')===$('talk'))closeShow();else b.closest('dialog').close();break;
 case 'mode':mode=mode==='history'?'daily':'history';pick='';reset();tick();markers();break;
 case 'site':if($('catalog').open)$('catalog').close();selectAirport(id);break;
 case 'jump':changeDay(+d);selectAirport(id);break;
 case 'reset':if(talk.open){stop();resetCamera()}pick='';reset();markers();break;
 case 'plus':if(talk.open)stop();map.zoomIn();break;
 case 'minus':if(talk.open)stop();map.zoomOut();break;
 case 'retry':$('error').hidden=true;tile.redraw();break;
 case 'backframe':showFrame(frame-1);break;
 case 'nextframe':showFrame(frame+1);break;
 case 'zoom':display(D.comparison[frame].urls[idx],D.comparison[frame].title+' · '+date([2,6,12][idx]),'report');break;
 case 'photo':{let p=D.photos[idx];display(p[3],p[5+lang]+' · '+p[4],p[2]);break}
 case 'filter':filter=key;archive();break;
 case 'csv':download();break;
 }
}
document.addEventListener('click',action);
document.querySelector('header').addEventListener('click',e=>{if(e.target.closest('a'))stop()});

document.querySelectorAll('dialog').forEach(el=>el.addEventListener('click',e=>{if(e.target===el&&e.clientX<el.getBoundingClientRect().left||e.target===el&&e.clientX>el.getBoundingClientRect().right)el===$('talk')?closeShow():el.close()}));
window.addEventListener('resize',()=>{map.invalidateSize();if(pick)selectAirport(pick,false)});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
paint();reset();prepareMapTiles();window.ATLAS_READY=true;$('bootStatus')?.remove();
if(document.fonts)document.fonts.ready.then(()=>{map.invalidateSize();routeMap?.invalidateSize();requestTrack()});

