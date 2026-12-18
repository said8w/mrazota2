function gymInside(){const back=btn('gpage','← '+$(prog),'');
 return back+(vGymLog().replace(timerCard(),m=>m+coachCard())+gymSummary()+(Object.keys(S.prog).length>1?btn('delgrp',ask=='delgrp'?'Точно удалить «'+$(prog)+'»?':'✕ Удалить группу',prog):''))}
function vGymLog(){
 const list=S.prog[prog]||[],st=list.map(state),done=st.filter(x=>x[1]!='не начато').length,won=st.filter(x=>x[0]=='green').length;
 const sum=sessionSummary(date);
 const meta=dayMeta(date);
 const allExChoices=[...new Set(Object.values(S.prog).flat().concat(Object.values(S.gym).flatMap(Object.keys)))];
 const full=list.includes(open_);const cards=list.map((n,i)=>{if(full&&n!==open_)return'';if(S.circ&&S.circ[n])return circCard(n);
  const pairObj=S.dsPairs&&S.dsPairs[n];
  if(pairObj){
   const eA=pairObj.a, eB=pairObj.b;
   const tA=today(eA), tB=today(eB);
   const pA=prev(eA), pB=prev(eB);
   const hasDone=tA.length>0||tB.length>0;
   const cardCls=hasDone?'green':'';
   if(open_!==n){
    return`<button type="button" class="card ${cardCls}" data-a="open" data-v="${$(n)}" style="text-align:left">
     <div class="row between">${exThumb(eA,eB)}<h2 class="xt grow">↓ ${$(eA)} + ${$(eB)}</h2><span class="badge ${hasDone?'up':''}">${hasDone?'записано':'дропсет'}</span></div>
     <div class="mut dsl"><b>${$(eA)}:</b> ${tA.length?fmt(tA):'не начато'}</div>
     <div class="mut dsl"><b>${$(eB)}:</b> ${tB.length?fmt(tB):'не начато'}</div>
    </button>`;
   }
   if(!dsCur){
    const lastA=tA[tA.length-1]||(pA&&pA.s[0])||[0,10,3,1];
    const lastB=tB[tB.length-1]||(pB&&pB.s[0])||[0,10,3,1];
    dsCur=[lastA[0]||0, lastA[1]||10, lastB[0]||0, lastB[1]||10];
   }
   const dstep=(idx,label,delta)=>`<div><div class="mut">${label}</div><div class="step">${btn('dsinc','−',idx+'_'+(-delta))}<input inputmode="decimal" value="${dsCur[idx]}" data-dscur="${idx}" aria-label="${label}">${btn('dsinc','+',idx+'_'+delta)}</div></div>`;
   return`<div class="card">
    <button type="button" data-a="open" data-v="" class="${cardCls}"><div class="row between"><h2 class="xt">↓ ${$(eA)} + ${$(eB)}</h2><span>Свернуть ▲</span></div></button>
    ${exBig(eA,eB)}
    <div class="ds-block">
     <b>1. ${$(eA)}</b>
     ${pA?`<div class="mut">Прошлый (${dm(pA.d)}): ${fmt(pA.s)}</div>`:''}
     ${dstep(0,'Вес / доп. вес, кг',2.5)}
     ${dstep(1,'Повторы',1)}
     ${tA.length?`<div class="chip-row">${tA.map((s,k)=>btn('deldset',ask=='da'+k?'убрать?':fmtSet(s),'a_'+k,'pill drop')).join('')}</div>`:''}
    </div>
    <div class="ds-block">
     <b>2. ${$(eB)}</b>
     ${pB?`<div class="mut">Прошлый (${dm(pB.d)}): ${fmt(pB.s)}</div>`:''}
     ${dstep(2,'Вес / доп. вес, кг',2.5)}
     ${dstep(3,'Повторы',1)}
     ${tB.length?`<div class="chip-row">${tB.map((s,k)=>btn('deldset',ask=='db'+k?'убрать?':fmtSet(s),'b_'+k,'pill drop')).join('')}</div>`:''}
    </div>
    ${btn('dsdone','Записать дропсет + отдых','','main')}
    <div class="row">
     ${btn('delex',ask=='ex'?'Точно убрать дропсет?':'Убрать дропсет',n)}
    </div>
   </div>`;
  }
  const[c,label]=st[i],t=today(n),p=prev(n),ts=stat(t),isS=isStat(n);
  if(open_!==n){
   return`<button type="button" class="card ${c}" data-a="open" data-v="${$(n)}" style="text-align:left">
    <div class="row between">${exThumb(n)}<h2 class="xt grow">${$(n)}</h2><span class="badge ${c=='green'?'up':''}">${label}</span></div>
    ${t.length?`<div class="mut">${fmt(t)} <b>(${isS?fmtT(ts.t):ts.r+' повт.'}${ts.f?', '+ts.f+' отказ.':''})</b></div>`:''}
   </button>`;
  }
  if(!cur){const x=t[t.length-1]||(p&&p.s[0])||[0,isS?30:10,3,0];cur=[x[0],x[1]];if(x[2]&&[1,2,3].includes(x[2]))setTag=x[2]}
  const stp=(j,l,k)=>`<div><div class="mut">${l}</div><div class="step">${btn('inc','−',j+'_'+-k)}<input id="c${j}" data-cur="${j}" inputmode="decimal" value="${cur[j]}" aria-label="${l}">${btn('inc','+',j+'_'+k)}</div></div>`;
  return`<div class="card">
   <button type="button" data-a="open" data-v="" class="${c}"><div class="row between"><h2 class="xt">${$(n)}</h2><span>Свернуть ▲</span></div></button>
    ${exBig(n)}
   <div>${p?`Прошлый (${dm(p.d)}): <b>${fmt(p.s)}</b> (${isS?fmtT(stat(p.s).t):stat(p.s).r+' повт.'})`:'Первый раз — задай планку'}</div>
   ${p?`<div class="bar"><i style="width:${Math.min(100,(isS?ts.t/(stat(p.s).t+1):ts.r/(stat(p.s).r+1))*100)}%"></i></div><div class="mut">Сегодня: ${isS?fmtT(ts.t):ts.r+' повт.'}, ${ts.sets} подх., отказных: ${ts.f} · ${label}</div>`:''}
   ${stp(0,'Доп. вес, кг',2.5)}
   ${isS?stp(1,'Время, сек',5)+`<div class="compact-grid5">${[15,30,45,60,90].map(x=>btn('tset',x+'с',x,Math.round(cur[1])==x?'on':'')).join('')}</div>`:stp(1,'Повторы',1)}
   <div class="tag-row">
    ${btn('settag','Разминка','1','tag-btn '+(setTag===1?'on-warm':''))}
    ${btn('settag','1–2 до отказа','2','tag-btn '+(setTag===2?'on-near':''))}
    ${btn('settag','Отказной','3','tag-btn '+(setTag===3?'on-fail':''))}
   </div>
   <div class="mut">${isS?'Всего за день: '+fmtT(ts.t)+(ts.tm?' · лучший подход: '+fmtT(ts.tm):''):'Тоннаж подхода: '+Math.round(cur[0]*cur[1])+' кг'}</div>
   ${btn('set','Записать подход + отдых','','main')}
   <div class="chip-row">${t.map((s,k)=>btn('delset',ask=='s'+k?'убрать?':fmtSet(s),k,'pill '+(s[3]?'drop':(s[2]==3?'fail':(s[2]==2?'near':(s[2]==1?'warm':'sup')))))).join('')}</div>
   ${t.length?'<div class="mut">Нажми дважды по подходу, чтобы удалить · ⚡ = до отказа · ↓ = дропсет</div>':''}
   ${barsChart(n)}
   <div class="row">
    ${t.length?btn('resetexsets',ask=='resetex'?'Точно обнулить все подходы?':'Сбросить подходы упр.',n,'yellow'):''}
    ${btn('delex',ask=='ex'?'Точно убрать из программы?':'Убрать упражнение из списка',n)}
   </div>
  </div>`;
 }).join('');
  if(full)return timerCard()+cards+btn('open','← Назад к упражнениям','','main');
  return timerCard()+cards
  +`<div class="card" style="gap:10px">
  <div class="seg">
   ${btn('addmode','Обычное','single',addMode=='single'?'on':'')}
   ${btn('addmode','Дропсет','dropset',addMode=='dropset'?'on':'')}
   ${btn('addmode','Статика','static',addMode=='static'?'on':'')}${S.sideG&&S.sideG[prog]?btn('addmode','По кругу','circ',addMode=='circ'?'on':''):''}
  </div>
  ${(addMode=='circ'&&S.sideG&&S.sideG[prog])?`<div class="mut">По кругу: без веса и отдыха, только сколько кругов сделал (шея на все стороны, пресс-круг и т.п.).</div><input id="newcirc" placeholder="Напр. Шея" aria-label="Название упражнения"><input id="newcircitems" placeholder="Состав круга через запятую (по желанию)" aria-label="Состав круга"><div class="row"><label class="mut">Кругов<input id="newcircr" inputmode="numeric" value="3" style="width:70px"></label>${btn('addcirc','Добавить','','main')}</div>`:addMode=='static'
   ?`<div class="mut">Время вместо повторов: планка, вис на турнике, удержания и негативы.</div><div class="row"><input id="newstat" placeholder="Напр. Планка, Вис на турнике" aria-label="Новое статическое упражнение" style="flex:1">${btn('addstat','Добавить','','main')}</div>`
   :(addMode=='single'||addMode=='circ')
   ?`<div class="row"><input id="newex" placeholder="Новое упражнение в «${$(prog)}»" aria-label="Новое упражнение" style="flex:1">${btn('addex','Добавить','','main')}</div>`
   :`<div class="mut">Выбери или впиши два упражнения в одном дропсете (идут связкой друг за другом):</div>
    <input id="ds1" placeholder="1-е упражнение (напр. Брусья узко)" aria-label="Первое упражнение дропсета">
    <select id="ds2_sel" aria-label="Выбрать второе упражнение">
     <option value="">2-е упражнение из списка или впиши ниже…</option>
     ${allExChoices.map(e=>`<option value="${$(e)}" ${dsEx2===e?'selected':''}>${$(e)}</option>`).join('')}
    </select>
    <input id="ds2" placeholder="2-е упражнение (напр. EZ-гриф бицепс)" aria-label="Второе упражнение дропсета" value="${$(dsEx2)}">
    ${btn('add_ds_pair','Добавить дропсет (2 упр.)','','main')}`
  }
 </div>
`+prevWorkoutBlock();
}

