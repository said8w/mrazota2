function vBody(){return vBodyBase()+aiMini('body')}
// Анализы: фото -> ИИ достаёт показатели -> записи по датам, лабораториям и периодам
const LPH=['Натурал','На курсе','ПКТ','Другое'],labs=()=>S.labs||(S.labs=[]);
let labPhase='Натурал',labFilter='',labTrend='',labNote='',labBusy=false,labPending=[],labOpen='';
const labNum=v=>parseFloat(String(v).replace(',','.')),labDate=d=>{d=String(d||'');let m=d.match(/(\d{4})-(\d{2})-(\d{2})/);if(m)return m[0];m=d.match(/(\d{1,2})[.\/](\d{1,2})[.\/](\d{4})/);return m?`${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`:''};
const labFlag=it=>{const v=labNum(it.v);if(isNaN(v))return'';return it.lo!=null&&v<it.lo?'↓':it.hi!=null&&v>it.hi?'↑':''};
function labsText(){return'\nАнализы (дата · период · показатели):\n'+labs().slice().sort((a,b)=>a.d<b.d?-1:1).map(e=>`${e.d} · ${e.ph}${e.note?' ('+e.note+')':''} · ${e.lab||''}: `+e.items.map(i=>`${i.n} ${i.v} ${i.u||''}${labFlag(i)}`).join('; ')).join('\n')}
function imgB64(f,max){return new Promise((ok,no)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.9).split(',')[1])};im.onerror=()=>no(Error('не открылось фото'));im.src=u})}
const labPrompt='Это фото или скриншот лабораторного анализа. Перепиши показатели точно как напечатано, ничего не угадывай и не исправляй. Ответь только JSON: {"date":"YYYY-MM-DD или null (дата взятия крови)","lab":"название лаборатории или null","items":[{"name":"","value":"","unit":"","ref_low":число или null,"ref_high":число или null}]}. ФИО и личные данные не возвращай. Нечитаемое пропускай.';
async function labScan(files){
 const id=['gemini','openai','anthropic'].find(k=>aiKeys[k]);if(!id){labNote='Сначала добавь API-ключ: Ещё → ИИ';return}
 labBusy=true;let n=0,failed=[],errs=[];
 for(const f of files){labNote=`Читаю ${++n} из ${files.length}…`;labDraw();
  try{const t=await aiCall(id,labPrompt,await imgB64(f,2000)),j=JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1)),d=labDate(j.date)||iso(new Date()),lab=(j.lab||'').trim();
   const items=(j.items||[]).filter(x=>x&&x.name&&x.value!=null).map(x=>({n:String(x.name).trim(),v:String(x.value).trim(),u:x.unit||'',lo:x.ref_low==null?null:+x.ref_low,hi:x.ref_high==null?null:+x.ref_high}));
   if(!items.length)throw Error('показатели не найдены');
   let e=labs().find(q=>q.d==d&&(q.lab||'').toLowerCase()==lab.toLowerCase()&&q.ph==labPhase);
   if(!e){e={id:'l'+Date.now()+n,d,lab,ph:labPhase,note:'',items:[],noDate:!labDate(j.date)};labs().push(e)}
   items.forEach(x=>{if(!e.items.some(q=>q.n.toLowerCase()==x.n.toLowerCase()))e.items.push(x)});save();labOpen=e.id;labFilter=''}
  catch(err){const m=err.message;failed.push(f);errs.push(/quota/i.test(m)?'Кончился дневной лимит бесплатного Gemini. Повтори завтра или добавь другой ключ.':/high demand|overload/i.test(m)?'Нейросеть перегружена. Жми ещё раз через пару минут.':'Не получилось: '+m)}}
 labBusy=false;labPending=failed;labNote=errs.length?errs[0]:'Готово ✓ результат ниже, в истории';labDraw()}
const labDraw=()=>{const a=document.activeElement;if(tab=='body'&&bodySub=='labs'&&!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)))render()};
function labsCard(){
 const all=labs(),shown=all.filter(e=>!labFilter||e.ph==labFilter).sort((a,b)=>a.d<b.d?1:-1);
 if(bodySub!='labs')return`<div class="card"><button type="button" data-a="bodysub" data-v="labs"><div class="row between"><div><h2>Анализы</h2><div class="mut">${all.length?all.length+' записей · последняя '+dmy(all.map(e=>e.d).sort().pop()):'Фото анализов, разбор ИИ по датам'}</div></div><span>▼</span></div></button></div>`;
 const trend=labTrend?`<div class="card"><b>${$(labTrend)}</b>${all.flatMap(e=>e.items.filter(i=>i.n.toLowerCase()==labTrend.toLowerCase()).map(i=>({e,i}))).sort((a,b)=>a.e.d<b.e.d?-1:1).map(({e,i})=>`<div class="row between"><span>${dmy(e.d)} · ${$(e.ph)}</span><b>${$(i.v)} ${$(i.u)} ${labFlag(i)}</b></div>`).join('')}${btn('labtr','Закрыть','')}</div>`:'';
 return`<div class="card"><button type="button" data-a="bodysub" data-v="labs" class="on"><div class="row between"><h2>Анализы</h2><span>Свернуть ▲</span></div></button>
 <span class="mut">Период для новых фото:</span><div class="row" style="flex-wrap:wrap">${LPH.map(p=>btn('labph',p,p,'pill '+(p==labPhase?'on':''))).join('')}</div>
 <label class="mut">${labBusy?'Идёт чтение…':'Добавить фото или скриншоты анализов'}<input type="file" id="labfile" accept="image/*" multiple ${labBusy?'disabled':''}></label>${labPending.length&&!labBusy?btn('labgo','Отсканировать ('+labPending.length+' фото)','','main'):''}
 ${labNote?`<div role="status">${$(labNote)}</div>`:''}<div class="mut">Снимки уходят выбранной нейросети. ИИ мог ошибиться: сверяй с бланком, значения можно поправить.</div>
 <div class="row" style="flex-wrap:wrap">${btn('labf','Все','','pill '+(labFilter?'':'on'))}${LPH.map(p=>btn('labf',p,p,'pill '+(labFilter==p?'on':''))).join('')}</div></div>${trend}
 ${shown.length?'<h2>История анализов</h2>':''}${shown.map(e=>labOpen!=e.id?btn('labopen',`<b>${dmy(e.d)}</b> · ${$(e.ph)}<br>${e.items.length} показ. · вне нормы: ${e.items.filter(labFlag).length} ▼`,e.id,'card'):btn('labopen','Свернуть '+dmy(e.d)+' ▲',e.id,'on')+`<div class="card" data-lab="${e.id}"><div class="row between"><input type="date" data-labf="${e.id}|d" value="${e.d}" aria-label="Дата"><span>${btn('labdel',ask=='ld'+e.id?'Точно?':'Удалить',e.id,'pill')}</span></div>${e.noDate?'<div class="mut">Дату на снимке не нашёл, поставь верную.</div>':''}
  <input data-labf="${e.id}|lab" value="${$(e.lab||'')}" placeholder="Лаборатория" aria-label="Лаборатория"><div class="row" style="flex-wrap:wrap">${LPH.map(p=>btn('labsetph',p,e.id+'|'+p,'pill '+(e.ph==p?'on':''))).join('')}</div>
  <input data-labf="${e.id}|note" value="${$(e.note||'')}" placeholder="Заметка: что принимал, доза, неделя курса" aria-label="Заметка">
  ${e.items.map((i,x)=>`<div class="row between"><button type="button" data-a="labtr" data-v="${$(i.n)}" class="pill">${$(i.n)}</button><span class="row"><input data-labv="${e.id}|${x}" value="${$(i.v)}" style="width:70px" aria-label="${$(i.n)}"><span class="mut">${$(i.u)} ${i.lo!=null||i.hi!=null?'('+(i.lo??'')+'–'+(i.hi??'')+')':''}</span><b>${labFlag(i)}</b></span></div>`).join('')}</div>`).join('')||'<div class="mut">Пока пусто.</div>'}`}
function labClick(a,v,was){
 if(a=='labgo'&&labPending.length&&!labBusy)labScan(labPending);if(a=='labopen')labOpen=labOpen==v?'':v;if(a=='labph')labPhase=v;if(a=='labf')labFilter=v;if(a=='labtr')labTrend=labTrend==v?'':v;
 if(a=='labsetph'){const [id,p]=v.split('|'),e=labs().find(q=>q.id==id);if(e)e.ph=p}
 if(a=='labdel'){if(was=='ld'+v)S.labs=labs().filter(q=>q.id!=v);else ask='ld'+v}
}
document.addEventListener('change',e=>{const t=e.target;if(t.id=='labfile'&&t.files.length&&!labBusy){labPending=[...t.files];labNote='';render();return}
 const f=t.dataset&&(t.dataset.labf||t.dataset.labv);if(!f)return;const [id,k]=f.split('|'),en=labs().find(q=>q.id==id);if(!en)return;
 if(t.dataset.labv)en.items[+k].v=t.value.trim();else{en[k]=t.value;if(k=='d')en.noDate=false}save()});
function vBodyBase(){
 const curPhase=S.phase||'Сушка';
 const wAll=S.body.filter(b=>b.w);
 const wPhase=wAll.filter(b=>(b.phase||'Сушка')===curPhase);
 const w=wPhase.length?wPhase:wAll;
 const last=w[w.length-1],first=w[0];
 const weeks=computeWeeklyAverages(w);
 const lastWk=weeks[weeks.length-1];
 const measFields=MF.slice(1);
 const allMeas=S.body.filter(b=>measFields.some(([k])=>b[k]));
 const lastMeas=allMeas[allMeas.length-1];

 let chartHtml='';
 if(wAll.length>=2){
  const A=wAll,f0=A[0],l0=A[A.length-1];
  const lo=Math.min(...A.map(b=>b.w))-.5,hi=Math.max(...A.map(b=>b.w))+.5,t0=Date.parse(f0.d),t1=Date.parse(l0.d);
  const X=b=>t1==t0?160:16+(Date.parse(b.d)-t0)/(t1-t0)*288,Y=v=>115-(v-lo)/(hi-lo)*95,pts=A.map(b=>X(b)+','+Y(b.w)).join(' ');
  let marks='';
  A.forEach((b,i)=>{const p=b.phase||'Сушка',pp=i?(A[i-1].phase||'Сушка'):p;if(i&&p!==pp){const x=X(b);marks+=`<line x1="${x}" x2="${x}" y1="20" y2="118" stroke="var(--mut)" stroke-width="2" stroke-dasharray="5 4"/><text x="${x>240?x-4:x+4}" y="30" text-anchor="${x>240?'end':'start'}">${$(p)}</text>`}});
  chartHtml=`<div class="card"><svg class="chart" viewBox="0 0 320 140" role="img" aria-label="График веса"><polygon fill="#d9f3ff" points="${X(f0)},118 ${pts} ${X(l0)},118"/>${marks}<polyline fill="none" stroke="#2b2150" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" points="${pts}"/><circle cx="${X(l0)}" cy="${Y(l0.w)}" r="7" fill="#ff8fb1" stroke="#2b2150" stroke-width="3"/><text x="16" y="12">${f0.w}</text><text x="304" y="12" text-anchor="end">${l0.w}</text><text x="16" y="135">${dm(f0.d)}</text><text x="304" y="135" text-anchor="end">${dm(l0.d)}</text></svg></div>`;
 }

 // Блок этапа: раскрывается прямо на месте в колонку вниз
 const _g=goals(),normaRow=`<div class="row between" style="flex-wrap:nowrap;gap:8px"><button type="button" data-a="toggle_phase_open" class="${phaseOpen?'on':''}" style="flex:1;text-align:left"><span class="mut">Этап: </span><b>${$(curPhase)}</b> ${phaseOpen?'▲':'▼'}</button>${btn('goals',goalOpen?'Закрыть':'Норма ✎')}</div>`,
  normaForm=goalOpen?`<div class="mut">Норма на этапе «${$(curPhase)}»</div><div class="grid2"><label class="mut">Ккал в день<input id="gk" inputmode="numeric" value="${_g.k}"></label><label class="mut">Белок, г<input id="gp" inputmode="numeric" value="${_g.p}"></label></div>${btn('savegoal','Сохранить норму: '+curPhase,'','main')}`:`<div class="mut">Норма: ${_g.k} ккал · белок ${_g.p} г</div>`;
 const phaseCard=`<div class="card">${normaRow}${phaseOpen?`<div style="display:grid;gap:8px">${PHASES.map(p=>`<button type="button" class="plan-row ${curPhase===p?'green':''}" data-a="phase_pick" data-v="${$(p)}" style="width:100%;border:0;text-align:left"><b>${$(p)}</b><span class="plan-goal">${curPhase===p?'Выбран ✓':'Выбрать'}</span></button>`).join('')}</div>`:''}${normaForm}</div>`;

 // Блок 1: Масса тела (свёрнут в строку -> раскрывается вниз)
 let massCard='';
 if(bodySub!=='mass'){
  massCard=`<button type="button" class="card ${last?'green':''}" data-a="bodysub" data-v="mass" style="text-align:left">
   <div class="row between">
    <div><h2>Масса тела</h2><div class="mut">${last?'Посл.: '+last.w+' кг ('+dm(last.d)+')'+(lastWk?' · ср. нед.: '+lastWk.avg+' кг':''):'Ежедневные записи веса'}</div></div>
    <span>▼</span>
   </div>
  </button>`;
 }else{
  const recent=[...w].reverse().slice(0,14);
  massCard=`<div class="card">
   <button type="button" data-a="bodysub" data-v="" class="green"><div class="row between"><h2>Масса тела · ${$(curPhase)}</h2><span>Свернуть ▲</span></div></button>
   ${dayBar()}
   <label class="mut">Вес за ${dm(date)}, кг<input id="b_w" inputmode="decimal" value="${(S.body.find(b=>b.d==date)||{}).w??''}"></label>
   ${btn('body','Сохранить вес','','main')}
   <div role="status">${msg}</div>
   ${recent.length?`<div class="plan-list">
    ${recent.map(r=>`<div class="plan-row">
     <span>${dmy(r.d)} <span class="mut">· ${$(r.phase||'Сушка')}</span></span>
     <b>${r.w} кг</b>
    </div>`).join('')}
   </div>`:'<div class="mut">Записей пока нет.</div>'}
  </div>`;
 }

 // Блок 2: Замеры (свёрнут в строку -> раскрывается вниз)
 let measCard='';
 if(bodySub!=='meas'){
  measCard=`<button type="button" class="card" data-a="bodysub" data-v="meas" style="text-align:left">
   <div class="row between">
    <div><h2>Замеры</h2><div class="mut">${lastMeas?'Посл.: '+dm(lastMeas.d)+(lastMeas.t?' · талия '+lastMeas.t+' см':'')+(lastMeas.g?' · грудь '+lastMeas.g+' см':''):'Еженедельные замеры'}</div></div>
    <span>▼</span>
   </div>
  </button>`;
 }else{
  const ordered=[...allMeas].reverse().slice(0,8);
  const curRec=S.body.find(b=>b.d==date)||{};
  measCard=`<div class="card">
   <button type="button" data-a="bodysub" data-v="" class="on"><div class="row between"><h2>Замеры · ${$(curPhase)}</h2><span>Свернуть ▲</span></div></button>
   ${dayBar()}
   ${measFigure(curRec)}
   <details class="mlist"><summary>Все замеры списком</summary><div class="grid2">
    ${measFields.map(([k,l])=>`<label class="mut">${l}<input id="b_${k}" inputmode="decimal" value="${curRec[k]??''}"></label>`).join('')}
   </div>
   ${btn('body','Сохранить замеры','','main')}</details>
   <div role="status">${msg}</div>
   ${ordered.length?`<div class="scroll"><table><tr><th>Дата</th><th>Этап</th>${measFields.map(m=>`<th>${m[1]}</th>`).join('')}</tr>${ordered.map(b=>`<tr><td>${dm(b.d)}</td><td>${$(b.phase||'Сушка')}</td>${measFields.map(([k])=>`<td>${b[k]??'·'}</td>`).join('')}</tr>`).join('')}</table></div>`:'<div class="mut">Замеров пока нет.</div>'}
  </div>`;
 }

 // Блок 3: Средний вес за 5 недель (свёрнут в строку -> раскрывается вниз)
 let weeksCard='';
 if(bodySub!=='weeks'){
  weeksCard=`<button type="button" class="card" data-a="bodysub" data-v="weeks" style="text-align:left">
   <div class="row between">
    <div><h2>Средний вес</h2><div class="mut">${lastWk?'Текущая неделя: '+lastWk.avg+' кг ('+dm(lastWk.wk)+'–'+dm(lastWk.wkEnd)+')':'Средние показатели по неделям'}</div></div>
    <span>▼</span>
   </div>
  </button>`;
 }else{
  const days={'5w':0,m:31,q:92,y:366,all:1e5}[avgSpan],byMonth=avgSpan=='y'||avgSpan=='all';
   const rows=days?wAll.filter(b=>Date.parse(b.d)>=Date.now()-days*864e5):w;
   let last5=computeWeeklyAverages(rows).reverse();
   if(!days)last5=last5.slice(0,5);
   const used=days?rows:last5.flatMap(x=>x.items),mean=a=>r1(a.reduce((q,x)=>q+x.w,0)/a.length);
   if(byMonth){const g={};rows.forEach(b=>(g[b.d.slice(0,7)]=g[b.d.slice(0,7)]||[]).push(b));
    last5=Object.keys(g).sort().map((k,i,all)=>({label:k.slice(5)+'.'+k.slice(0,4),items:g[k],phase:g[k][g[k].length-1].phase||'Сушка',avg:mean(g[k]),minW:Math.min(...g[k].map(x=>x.w)),maxW:Math.max(...g[k].map(x=>x.w)),delta:i?r1(mean(g[k])-mean(g[all[i-1]])):null})).reverse()}
   const spanBar=`<div class="row" style="flex-wrap:wrap">${[['5w','5 недель'],['m','Месяц'],['q','3 месяца'],['y','Год'],['all','Всё']].map(([k,l])=>btn('avgspan',l,k,'pill '+(avgSpan==k?'on':''))).join('')}</div>${used.length?`<div>Средний за период: <b>${mean(used)} кг</b></div>`:''}`;
  weeksCard=`<div class="card">
   <button type="button" data-a="bodysub" data-v="" class="on"><div class="row between"><h2>Средний вес</h2><span>Свернуть ▲</span></div></button>${spanBar}
   ${last5.length?`<div class="plan-list">
    ${last5.map(wk=>`<div class="plan-row">
     <div>
      <b>${wk.label||dm(wk.wk)+' – '+dm(wk.wkEnd)}</b>
      <div class="mut">Этап: ${$(wk.phase)} · записей: ${wk.items.length} · ${wk.minW}–${wk.maxW} кг</div>
     </div>
     <div style="text-align:right">
      <div class="cal-big">${wk.avg} кг</div>
      <div class="mut">${wk.delta===null?'старт':((wk.delta>0?'+':'')+wk.delta+' кг')}</div>
     </div>
    </div>`).join('')}
   </div>`:'<div class="mut">Недостаточно записей для расчёта.</div>'}
  </div>`;
 }

 return phaseCard + goalCard() + chartHtml + massCard + measCard + weeksCard + labsCard();
}

