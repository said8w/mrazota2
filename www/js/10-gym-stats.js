// Агрегация тренировок по периодам: день / неделя / месяц / год
function periodKey(d,tf){
 if(tf=='day')return d;
 if(tf=='month')return d.slice(0,7);
 if(tf=='year')return d.slice(0,4);
 // week: понедельник недели
 const dt=new Date(d+'T12:00');
 const dayW=(dt.getDay()+6)%7;
 dt.setDate(dt.getDate()-dayW);
 return iso(dt);
}
function periodLabel(k,tf){
 if(tf=='day')return dm(k);
 if(tf=='week')return 'нед '+dm(k);
 if(tf=='month'){
  const M=['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'];
  return M[+k.slice(5,7)-1]+' '+k.slice(2,4);
 }
 return k+' г.';
}

function spanCutoff(span){
 if(span=='all')return '';
 const d=new Date();
 if(span=='month')d.setMonth(d.getMonth()-1);
 else if(span=='halfyear')d.setMonth(d.getMonth()-6);
 else if(span=='year')d.setFullYear(d.getFullYear()-1);
 return iso(d);
}

function getAvailableExercisesForGroups(grpSet){
 const pool=new Set();
 if(!grpSet||grpSet.size===0){
  Object.values(S.prog).forEach(list=>list.forEach(e=>{
   const pairObj=S.dsPairs&&S.dsPairs[e];
   if(pairObj){pool.add(pairObj.a);pool.add(pairObj.b);}
   else pool.add(e);
  }));
 }else{
  [...grpSet].forEach(grp=>{
   (S.prog[grp]||[]).forEach(e=>{
    const pairObj=S.dsPairs&&S.dsPairs[e];
    if(pairObj){pool.add(pairObj.a);pool.add(pairObj.b);}
    else pool.add(e);
   });
  });
 }
 Object.values(S.gym).forEach(g=>{
  Object.keys(g||{}).forEach(ex=>{
   if(!grpSet||grpSet.size===0||[...grpSet].some(grp=>(S.prog[grp]||[]).includes(ex))){
    pool.add(ex);
   }
  });
 });
 return [...pool];
}

function getAvailableGroupExercises(){
 const pool=new Set();
 if(dynGrps.size===0){
  Object.values(S.prog).forEach(list=>list.forEach(e=>pool.add(typeof e==='string'?e:e)));
 }else{
  [...dynGrps].forEach(grp=>{
   (S.prog[grp]||[]).forEach(e=>{
    const pairObj=S.dsPairs&&S.dsPairs[e];
    if(pairObj){pool.add(pairObj.a);pool.add(pairObj.b);}
    else pool.add(e);
   });
  });
 }
 Object.values(S.gym).forEach(g=>{
  Object.keys(g||{}).forEach(ex=>{
   if(dynGrps.size===0||[...dynGrps].some(grp=>(S.prog[grp]||[]).includes(ex))){
    pool.add(ex);
   }
  });
 });
 return [...pool];
}

function getFilteredWorkoutRecords(span){
 const cut=spanCutoff(span);
 const allDates=Object.keys(S.gym).sort();
 const records=[];
 allDates.forEach(d=>{
  if(cut&&d<cut)return;
  const g=S.gym[d]||{};
  let sets=0,reps=0,fails=0,ton=0,maxW=0,matched=false;
  const matchedExs=[];
  Object.entries(g).forEach(([ex,arr])=>{
   if(!arr||!arr.length)return;
   if(dynGrps.size>0){
    const inSelected=[...dynGrps].some(grp=>(S.prog[grp]||[]).includes(ex));
    if(!inSelected&&!dynGrps.has(detectGroup(d)))return;
   }
   if(dynEx!=='ALL'&&ex!==dynEx)return;
   matched=true;
   matchedExs.push(ex);
   const s=stat(arr);
   sets+=s.sets;reps+=(dynEx!=='ALL'&&isStat(ex))?s.t:s.r;fails+=s.f;ton+=s.ton;
   if(s.w>maxW)maxW=s.w;
  });
  if(matched){
   records.push({d,sets,reps,fails,ton,maxW,sessions:1,exs:matchedExs,grp:detectGroup(d)});
  }
 });
 return records;
}

function vGymStatsFreq(){
 const recs=getFilteredWorkoutRecords(dynSpan);
 const spanLabel={month:'за месяц',halfyear:'за полгода',year:'за год',all:'за всё время'}[dynSpan];
 const byMonth=new Map();
 recs.forEach(r=>{
  const m=r.d.slice(0,7);
  const cur=byMonth.get(m)||{k:m,cnt:0};
  cur.cnt+=1;
  byMonth.set(m,cur);
 });
 const months=[...byMonth.values()].sort((a,b)=>a.k.localeCompare(b.k)).slice(-8);
 const maxCnt=Math.max(1,...months.map(x=>x.cnt));
 const avgM=months.length?(months.reduce((a,x)=>a+x.cnt,0)/months.length).toFixed(1):'0';

 return`<div class="card">
  <div class="row between"><h2>Тренировок (${spanLabel})</h2><span class="badge up">${recs.length} шт.</span></div>
  <div class="dyn-pills">
   ${[['month','За месяц'],['halfyear','За полгода'],['year','За год'],['all','Всё время']].map(([k,l])=>btn('dynspan',l,k,dynSpan==k?'on':'')).join('')}
  </div>
  <div class="kpi-grid">
   <div class="kpi"><span class="mut">Всего</span><b>${recs.length}</b></div>
   <div class="kpi"><span class="mut">В месяц</span><b>${avgM}</b></div>
   <div class="kpi"><span class="mut">Упр.</span><b>${dynEx==='ALL'?'Все':$(dynEx)}</b></div>
  </div>
  ${months.length?`
   <svg class="chart days" viewBox="0 0 320 150" role="img" aria-label="Количество тренировок">
    ${months.map((x,i)=>{
     const w=Math.max(22,Math.floor(288/months.length)-8),step=304/months.length,X=8+i*step+(step-w)/2,h=Math.max(8,x.cnt/maxCnt*95);
     return`<rect class="${i==months.length-1?'sel':''}" x="${X}" y="${122-h}" width="${w}" height="${h}" rx="7"/>
     <text x="${X+w/2}" y="${115-h}" text-anchor="middle">${x.cnt}</text>
     <text x="${X+w/2}" y="142" text-anchor="middle">${periodLabel(x.k,'month')}</text>`;
    }).join('')}
   </svg>
  `:'<div class="mut">За этот период записей нет.</div>'}
 </div>`;
}

function vGymStatsVol(){
 const recs=getFilteredWorkoutRecords(dynSpan);
 const map=new Map();
 recs.forEach(r=>{
  const k=periodKey(r.d,anTf);
  const cur=map.get(k)||{k,sets:0,reps:0,ton:0};
  cur.sets+=r.sets;cur.reps+=r.reps;cur.ton+=r.ton;
  map.set(k,cur);
 });
 const series=[...map.values()].sort((a,b)=>a.k.localeCompare(b.k)).slice(-8);
 const valOf=x=>anMetric=='reps'?x.reps:anMetric=='sets'?x.sets:x.ton;
 const maxV=Math.max(1,...series.map(valOf));
 const paceAvg=series.length?r1(series.reduce((a,x)=>a+x.reps,0)/series.length):0;

 return`<div class="card">
  <div class="row between"><h2>Темп и объём</h2><span class="badge up">ср. темп: ${paceAvg} повт.</span></div>
  <div class="dyn-pills">
   ${[['reps','Повторы / темп'],['sets','Подходы'],['ton','Тоннаж']].map(([k,l])=>btn('anmet',l,k,anMetric==k?'on':'')).join('')}
  </div>
  <div class="dyn-pills">
   ${[['day','По дням'],['week','По неделям'],['month','По месяцам'],['year','По годам']].map(([k,l])=>btn('antf',l,k,anTf==k?'on':'')).join('')}
  </div>
  ${series.length?`
   <svg class="chart days" viewBox="0 0 320 152" role="img" aria-label="Динамика повторов, подходов и тоннажа">
    ${series.map((x,i)=>{
     const v=valOf(x),w=Math.max(22,Math.floor(288/series.length)-8),step=304/series.length,X=8+i*step+(step-w)/2,h=Math.max(6,v/maxV*98);
     return`<rect class="${i==series.length-1?'sel':''}" x="${X}" y="${124-h}" width="${w}" height="${h}" rx="7"/>
     <text x="${X+w/2}" y="${117-h}" text-anchor="middle">${v}</text>
     <text x="${X+w/2}" y="144" text-anchor="middle">${periodLabel(x.k,anTf)}</text>`;
    }).join('')}
   </svg>
  `:'<div class="mut">Нет данных по выбранным параметрам.</div>'}
 </div>`;
}

function vGymStats(){
 const grps=Object.keys(S.prog);
 const exs=getAvailableGroupExercises();
 return`<div class="card">
  <div class="row between"><h2>Мышечные группы</h2><span class="mut">${$(grpSelectionTitle())}</span></div>
  <div class="dyn-pills">
   ${btn('dyngrp_all','Все','',dynGrps.size===0?'on':'')}
   ${grps.map(g=>btn('dyngrp_toggle',$(g),g,dynGrps.has(g)?'on':'')).join('')}
  </div>
  <div><b>Упражнение в группе</b></div>
  <div class="dyn-pills">
   ${btn('dynex_pick','Все упражнения','ALL',dynEx==='ALL'?'on':'')}
   ${exs.map(ex=>btn('dynex_pick',$(ex),ex,dynEx===ex?'on':'')).join('')}
  </div>
  <div class="dyn-subnav">
   ${[['freq','Кол-во трен.'],['vol','Повторы, темп и тоннаж']].map(([k,l])=>btn('dynsub',l,k,dynSub==k?'on':'')).join('')}
  </div>
 </div>`+(dynSub=='freq'?vGymStatsFreq():vGymStatsVol());
}

function buildExportText(){
 const allDates=Object.keys(S.gym).sort().reverse();
 const hasGrpFilter=exGrps.size>0;
 const filtered=allDates.filter(d=>{
  const g=S.gym[d]||{};
  const exEntries=Object.entries(g).filter(([ex,arr])=>{
   if(!arr||!arr.length)return false;
   if(exEx!=='ALL'&&ex!==exEx)return false;
   if(hasGrpFilter){
    const inSelected=[...exGrps].some(grp=>(S.prog[grp]||[]).includes(ex));
    const pairObj=S.dsPairs&&Object.values(S.dsPairs).some(p=>(p.a===ex||p.b===ex));
    if(!inSelected&&!pairObj&&!exGrps.has(detectGroup(d)))return false;
   }
   return true;
  });
  if(!exEntries.length)return false;
  if(exCount=='month'){
   const cut=new Date();cut.setDate(cut.getDate()-30);
   if(d<iso(cut))return false;
  }else if(exCount=='3month'){
   const cut=new Date();cut.setDate(cut.getDate()-90);
   if(d<iso(cut))return false;
  }else if(exCount=='year'){
   const cut=new Date();cut.setDate(cut.getDate()-365);
   if(d<iso(cut))return false;
  }
  return true;
 });

 const limit=(['1','2','5','10','20'].includes(exCount))?+exCount:filtered.length;
 const picked=filtered.slice(0,limit).reverse();
 if(!picked.length)return'Нет записей по выбранным фильтрам.';

 const blocks=picked.map(d=>{
  const g=S.gym[d]||{};
  const meta=dayMeta(d);
  const wRec=S.body.find(b=>b.d==d&&b.w);
  let exEntries=Object.entries(g).filter(([ex,arr])=>{
   if(!arr||!arr.length)return false;
   if(exEx!=='ALL'&&ex!==exEx)return false;
   if(hasGrpFilter){
    const inSelected=[...exGrps].some(grp=>(S.prog[grp]||[]).includes(ex));
    const pairObj=S.dsPairs&&Object.values(S.dsPairs).some(p=>(p.a===ex||p.b===ex));
    if(!inSelected&&!pairObj&&!exGrps.has(detectGroup(d)))return false;
   }
   return true;
  });
  const lines=exEntries.map(([ex,arr])=>{
   const ns=arr.map(normSet);
   const st=stat(ns);
   const setStr=ns.map(([w,r,tg,dr,sx,rs])=>{
    const prefix=dr?'↓ ':'';
    const wStr=sx?((w>0?'+'+w+'кг · ':'')+fmtT(r)):(w>0?`+${w}кг×${r}`:`${r} повт.`);
    const tagStr=tg==3?' (отказ)':tg==2?' (1-2 до отк.)':tg==1?' (разм.)':'';
    return prefix+wStr+tagStr+restTxt(rs);
   }).join(', ');
   return`${ex}: ${setStr} — итого ${st.sets} подх., ${repsTxt(st)}${st.w?`, макс +${st.w} кг`:''}`;
  });
  const topLine=`${dmy(d)} · ${detectGroup(d)}${meta.dur?` · ${meta.dur} мин`:''}${wRec?` · вес ${wRec.w} кг`:''}`;
  return[topLine,...lines].join('\n');
 });

 return blocks.join('\n\n');
}

function vGymExport(){
 const txt=buildExportText();
 const grps=Object.keys(S.prog);
 const exs=getAvailableExercisesForGroups(exGrps);
 const grpTitle=exGrps.size===0?'Все группы':[...exGrps].join(' + ');
 return`<div class="card">
  <div class="row between"><h2>Лог для ИИ</h2><span class="mut">${$(grpTitle)}</span></div>
  <div class="dyn-pills">
   ${btn('exgrp_all','Все','',exGrps.size===0?'on':'')}
   ${grps.map(g=>btn('exgrp_toggle',$(g),g,exGrps.has(g)?'on':'')).join('')}
  </div>
  <div><b>Упражнение</b></div>
  <div class="dyn-pills">
   ${btn('exex_pick','Все упражнения','ALL',exEx==='ALL'?'on':'')}
   ${exs.map(ex=>btn('exex_pick',$(ex),ex,exEx===ex?'on':'')).join('')}
  </div>
  <div><b>Сколько взять</b></div>
  <div class="dyn-pills">
   ${[['1','1 посл.'],['2','2 посл.'],['5','5 посл.'],['10','10 посл.'],['20','20 посл.'],['month','За месяц'],['3month','За 3 мес.'],['year','За год'],['all','Все']].map(([k,l])=>btn('excnt',l,k,exCount==k?'on':'')).join('')}
  </div>
  ${btn('copylog','Скопировать лог','','main')}
  <div role="status">${msg}</div>
  <textarea id="exout" class="exp" rows="14" readonly aria-label="Готовый лог">${$(txt)}</textarea>
 </div>`;
}

