function barsChart(n){
 const d=dates(n).slice(-8);if(!d.length)return'';
 const sf=isStat(n)?(x=>x.t):(x=>x.r),v=d.map(x=>stat(S.gym[x][n])),max=Math.max(1,...v.map(sf));
 return`<svg class="chart" viewBox="0 0 320 130" role="img" aria-label="Повторы по тренировкам">${d.map((x,i)=>{const h=sf(v[i])/max*80,X=i*40+6;return`<rect x="${X}" y="${105-h}" width="28" height="${h}" rx="8" fill="${i==d.length-1?'#7be08a':'#6cc7ff'}" stroke="#2b2150" stroke-width="3"/><text x="${X+14}" y="${99-h}" text-anchor="middle">${sf(v[i])}</text><text x="${X+14}" y="122" text-anchor="middle">${dm(x)}</text>`}).join('')}</svg><div class="mut">${isStat(n)?'Секунды':'Повторы'} за сессию${v.some(x=>x.w)?' · Макс. вес: '+v.map(x=>x.w).join(' → ')+' кг':''}</div>`;
}

function dayBar(){return`<div class="row between">${btn('day','‹',-1)}<h2>${date==iso(new Date())?'Сегодня, ':''}${dm(date)}</h2>${btn('day','›',1)}</div>`}

// Определение группы дня по упражнениям или метаданным
function detectGroup(d){
 const meta=dayMeta(d);
 if(meta.grp)return meta.grp;
 const exs=Object.keys(S.gym[d]||{});
 if(!exs.length)return'';
 let best='',bestCnt=0;
 for(const[g,list]of Object.entries(S.prog)){
  const c=exs.filter(e=>list.includes(e)).length;
  if(c>bestCnt){bestCnt=c;best=g}
 }
 return best||'Тренировка';
}

// Сводка по всей тренировке за день
function sessionSummary(d){
 const g=S.gym[d]||{};
 const exNames=Object.keys(g).filter(k=>g[k]&&g[k].length);
 if(!exNames.length)return null;
 let sets=0,reps=0,fails=0,ton=0,maxW=0;
 exNames.forEach(n=>{
  const s=stat(g[n]);
  sets+=s.sets;reps+=s.r;fails+=s.f;ton+=s.ton;
  if(s.w>maxW)maxW=s.w;
 });
 return{exNames,sets,reps,fails,ton,maxW,grp:detectGroup(d),meta:dayMeta(d)};
}



let prevSheetOpen = false;
let crossedSets = new Set();

function findPreviousWorkout(grp){
 const allD=Object.keys(S.gym).filter(d=>d<date).sort().reverse();
 const grpList=S.prog[grp]||[];
 for(const d of allD){
  const g=S.gym[d]||{};
  const entries=Object.entries(g).filter(([_,arr])=>arr&&arr.length);
  if(!entries.length)continue;
  const matched=entries.filter(([e])=>grpList.includes(e));
  if(matched.length||detectGroup(d)===grp){
   const use=matched.length?matched:entries;
   return{
    d,
    grp:detectGroup(d),
    dur:dayMeta(d).dur||0,
    exercises:use.map(([ex,arr])=>({
     ex,
     sets:arr.map(normSet)
    }))
   };
  }
 }
 return null;
}

function prevWorkoutBlock(){
 const w=findPreviousWorkout(prog);
 if(!prevSheetOpen){
  return`<button type="button" class="card" data-a="toggle_prev" style="text-align:left">
   <div class="row between"><div><h2>Прошлая тренировка</h2><div class="mut">${w?$(w.grp)+' · '+dmy(w.d):'по группе «'+$(prog)+'» пока нет'}</div></div><span>▼</span></div>
  </button>`;
 }
 const head=`<button type="button" data-a="toggle_prev" class="on"><div class="row between"><h2>Прошлая тренировка${w?' · '+dmy(w.d):''}</h2><span>Свернуть ▲</span></div></button>`;
 if(!w)return`<div class="card">${head}<div class="mut">По группе «${$(prog)}» пока нет прошлой тренировки.</div></div>`;
 return`<div class="card">
  ${head}
  <div class="mut">${$(w.grp)}${w.dur?' · '+w.dur+' мин':''} · нажми на подход, чтобы вычеркнуть</div>
  <div class="prev-ex-list">
   ${w.exercises.map((item,ei)=>{
    const hasWt=item.sets.some(s=>s[0]>0);
    const wtTag=hasWt?`<span class="wt-tag">доп. вес ${Math.max(...item.sets.map(s=>s[0]))} кг</span>`:`<span class="wt-tag bw">без веса</span>`;
    return`<div class="prev-ex-card">
     <div class="row between"><b>${$(item.ex)}</b>${wtTag}</div>
     <div class="prev-sets">
      ${item.sets.map((s,si)=>{
       const key=w.d+'_'+ei+'_'+si;
       const done=crossedSets.has(key);
       const wPart=s[0]>0?`+${s[0]}кг · `:'';
       const dPart=s[3]?'↓':'';
       const fPart=(s[2]?' · '+TAG_LABEL[s[2]]:'')+restTxt(s[5]);
       const label=`${si+1}. ${dPart}${wPart}${s[4]?fmtT(s[1]):s[1]+' повт.'}${fPart}`;
       return`<button type="button" class="prev-set-btn ${done?'done':''}" data-a="cross_set" data-v="${$(key)}">${$(label)}</button>`;
      }).join('')}
     </div>
    </div>`;
   }).join('')}
  </div>
  ${crossedSets.size?btn('clear_crossed','Снять вычёркивание',''):''}
 </div>`;
}

// Тренировки: сначала список групп, внутри группы таймер и упражнения
