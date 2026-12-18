function buildMoreExport(){
 const cats=moreCats.size?moreCats:new Set(['food','gym','weight','meas']);
 const todayStr=iso(new Date());
 let dFrom='',dTo=todayStr;
 if(moreSpan==='today'){dFrom=todayStr;dTo=todayStr}
 else if(moreSpan==='3d'){const d=new Date();d.setDate(d.getDate()-2);dFrom=iso(d)}
 else if(moreSpan==='week'){const d=new Date();d.setDate(d.getDate()-6);dFrom=iso(d)}
 else if(moreSpan==='2week'){const d=new Date();d.setDate(d.getDate()-13);dFrom=iso(d)}
 else if(moreSpan==='month'){const d=new Date();d.setMonth(d.getMonth()-1);dFrom=iso(d)}
 else if(moreSpan==='3month'){const d=new Date();d.setMonth(d.getMonth()-3);dFrom=iso(d)}
 else if(moreSpan==='custom'){dFrom=moreFrom||'';dTo=moreTo||'9999-12-31'}
 else if(moreSpan==='all'){dFrom='';dTo='9999-12-31'}

 const inRange=d=>(!dFrom||d>=dFrom)&&(!dTo||d<=dTo);
 const sections=[];

 // 1. ПИТАНИЕ (в том же стиле, как дневник питания и расчёты КБЖУ)
 if(cats.has('food')){
  const fDates=Object.keys(S.food).filter(d=>{
   if(!inRange(d))return false;
   const f=S.food[d];
   return f&&(f.ex.length||f.sh.some(s=>s.done));
  }).sort();
  if(fDates.length){
   let sumK=0,sumP=0,sumF=0,sumC=0;
   const lines=fDates.map(d=>{
    const f=S.food[d];
    const t=totals(f);
    sumK+=t[0];sumP+=t[1];sumF+=t[2];sumC+=t[3];
    const wRec=S.body.find(b=>b.d===d&&b.w);
    const items=[];
    f.sh.forEach((s,idx)=>{
     if(s.skip&&!s.done){items.push(`  • Коктейль ${idx+1}: пропущен`);return}
     if(!s.done)return;
     if(s.m){
      items.push(`  • ${s.name}: ${Math.round(s.m[0])} ккал (Б ${r1(s.m[1])} / Ж ${r1(s.m[2])} / У ${r1(s.m[3])})`);
     }else{
      const xs=s.x||[],xk=xs.reduce((a,x)=>a+x.m[0]*x.g/100,0),xp=xs.reduce((a,x)=>a+x.m[1]*x.g/100,0),k=Math.round((BM().curd.kcal*s.c+BM().oats.kcal*s.o)/100+xk);
      const p=r1((BM().curd.prot*s.c+BM().oats.prot*s.o)/100+xp);
      items.push(`  • Коктейль ${idx+1}: творог ${s.c} г${s.o?' + овсянка '+s.o+' г':''}${xs.map(x=>' + '+x.n+' '+x.g+' г').join('')} — ${k} ккал (Б ${p} г)`);
     }
    });
    f.ex.forEach(e=>{
     items.push(`  • ${e.n}: ${Math.round(e.m[0])} ккал (Б ${r1(e.m[1])} / Ж ${r1(e.m[2])} / У ${r1(e.m[3])})`);
    });
    const head=`${dmy(d)}${wRec?' · вес '+wRec.w+' кг':''} — ИТОГО: ${Math.round(t[0])} ккал | Б ${r1(t[1])} г | Ж ${r1(t[2])} г | У ${r1(t[3])} г`;
    return [head,...items].join('\n');
   });
   const n=fDates.length;
   const avgLine=`Среднее за ${n} дн.: ${Math.round(sumK/n)} ккал/день | Б ${r1(sumP/n)} г | Ж ${r1(sumF/n)} г | У ${r1(sumC/n)} г`;
   sections.push(`=== ПИТАНИЕ (${dmy(fDates[0])} – ${dmy(fDates[n-1])}) ===\n${avgLine}\n\n${lines.join('\n\n')}`);
  }else{
   sections.push('=== ПИТАНИЕ ===\nЗаписей за выбранный период нет.');
  }
 }

 // 2. ВЕС
 if(cats.has('weight')){
  const wRows=S.body.filter(b=>b.w&&inRange(b.d)).sort((a,b)=>a.d.localeCompare(b.d));
  if(wRows.length){
   const first=wRows[0],last=wRows[wRows.length-1];
   const diff=r1(last.w-first.w);
   const avgW=r1(wRows.reduce((a,x)=>a+x.w,0)/wRows.length);
   const wLines=wRows.map(b=>`${dmy(b.d)} (${b.phase||'Сушка'}): ${b.w} кг`);
   sections.push(`=== МАССА ТЕЛА (${dmy(first.d)} – ${dmy(last.d)}) ===\nСтарт: ${first.w} кг → Крайний: ${last.w} кг (${diff>0?'+':''}${diff} кг) · Средний: ${avgW} кг\n${wLines.join('\n')}`);
  }else{
   sections.push('=== МАССА ТЕЛА ===\nЗаписей за выбранный период нет.');
  }
 }

 // 3. ЗАМЕРЫ
 if(cats.has('meas')){
  const mFields=MF.slice(1);
  const mRows=S.body.filter(b=>inRange(b.d)&&mFields.some(([k])=>b[k])).sort((a,b)=>a.d.localeCompare(b.d));
  if(mRows.length){
   const mLines=mRows.map(b=>{
    const parts=mFields.filter(([k])=>b[k]).map(([k,l])=>`${l}: ${b[k]} см`);
    return`${dmy(b.d)} (${b.phase||'Сушка'})${b.w?' · вес '+b.w+' кг':''}: ${parts.join(', ')}`;
   });
   sections.push(`=== ЗАМЕРЫ ТЕЛА ===\n${mLines.join('\n')}`);
  }else{
   sections.push('=== ЗАМЕРЫ ТЕЛА ===\nЗамеров за выбранный период нет.');
  }
 }

 // 4. ТРЕНИРОВКИ
 if(cats.has('gym')){
  const gDates=Object.keys(S.gym).filter(d=>{
   if(!inRange(d))return false;
   const g=S.gym[d]||{};
   return Object.values(g).some(arr=>arr&&arr.length);
  }).sort();
  if(gDates.length){
   const gBlocks=gDates.map(d=>{
    const g=S.gym[d]||{};
    const meta=dayMeta(d);
    const wRec=S.body.find(b=>b.d===d&&b.w);
    const exLines=Object.entries(g).filter(([_,arr])=>arr&&arr.length).map(([ex,arr])=>{
     const ns=arr.map(normSet);
     const st=stat(ns);
     const setStr=ns.map(([w,r,tg,dr,sx,rs])=>{
      const pfx=dr?'↓ ':'';
      const wStr=sx?((w>0?'+'+w+'кг · ':'')+fmtT(r)):(w>0?`+${w}кг×${r}`:`${r} повт.`);
      const tStr=tg===3?' (отказ)':tg===2?' (1-2 до отк.)':tg===1?' (разм.)':'';
      return pfx+wStr+tStr+restTxt(rs);
     }).join(', ');
     return`  • ${ex}: ${setStr} — итого ${st.sets} подх., ${repsTxt(st)}${st.w?', макс +'+st.w+' кг':''}`;
    });
    const head=`${dmy(d)} · ${detectGroup(d)}${meta.dur?' · '+meta.dur+' мин':''}${wRec?' · вес '+wRec.w+' кг':''}`;
    return [head,...exLines].join('\n');
   });
   sections.push(`=== ТРЕНИРОВКИ (${gDates.length} шт.) ===\n${gBlocks.join('\n\n')}`);
  }else{
   sections.push('=== ТРЕНИРОВКИ ===\nТренировок за выбранный период нет.');
  }
 }

 const sl=cats.has('gym')?Object.keys(side().log).filter(inRange).sort().flatMap(d=>side().log[d].map(r=>`${dmy(d)} — ${r.name} — кругов: ${r.rounds} — выполнено`)):[];
  if(sl.length)sections.push('=== ПОДСОБНЫЕ ТРЕНИРОВКИ ===\n'+sl.join('\n'));
  return sections.join('\n\n==============================\n\n');
}


