// ===== Дизайн =====
function designCard(){
 return`<div class="card"><h2>Дизайн</h2><div class="compact-grid4">${Object.entries(SKIN_NAME).map(([k,l])=>btn('skin_set',l,k,skin===k?'on':'')).join('')}</div></div>`}
function designClick(a,v){
 if(a=='skin_set'&&SKIN_NAME[v]){S.th=0;save();skin=v;try{localStorage.setItem('irontoon_design',skin=='iron'?'new':skin)}catch(e){}applySkin()}
 if(a=='mdot'){measSel=v;setTimeout(()=>{const q=document.getElementById('mq');if(q){q.focus();q.select&&q.select()}},60)}
}
function vFood(){return vFoodBase()}
function vFoodBase(){
const f=S.food[date]||blank(),t=totals(f);const bar=(l,v,g,c)=>`<div><div class="row between"><b>${l}</b><b>${Math.round(v)} из ${g}</b></div><div class="bar ${c}"><i style="width:${Math.min(100,v/g*100)}%"></i></div></div>`;
 return`${remindCards()}${date==iso(new Date())?'':`<div class="card yellow"><div class="row between"><b>Не сегодня: ${dm(date)}</b>${btn('gotoday','Вернуться на сегодня','','main')}</div></div><div class="card blue"><div class="row between">${face(t[1]>=200?'happy':t[0]?'ok':'sleep')}<div style="flex:1;display:grid;gap:8px">${bar('Белок, г',t[1],goals().p,'')}${bar('Ккал',t[0],goals().k,'k')}</div></div><div>Жиры ${t[2]} г · Углеводы ${t[3]} г</div></div>`}`+f.sh.map(mealCard).join('')
 +`<div class="card"><div class="row between"><h2>Ещё ел</h2>${f.ex.length?`<b class="fsum">${Math.round(f.ex.reduce((x,e)=>x+e.m[0],0))} ккал</b>`:''}</div><div class="fgrid">${Array.from({length:Math.max(10,f.ex.length+1)},(_,i)=>{const e=f.ex[i];if(!e)return btn('panel','<i>+</i>','pick','fadd');const[p,j,c]=[1,2,3].map(k=>Math.round(e.m[k]||0)),t=p*4+j*9+c*4||1,x=p*400/t,y=x+j*900/t;return btn('delfood',ask=='f'+i?'<i class="fx">✕</i>убрать?':`<span class="fring" style="background:conic-gradient(#4cc9f0 0 ${x}%,#ffb703 0 ${y}%,#ef476f 0)"><b>${Math.round(e.m[0])}</b></span><span class="fm p">Б ${p}</span><span class="fm j">Ж ${j}</span><span class="fm c">У ${c}</span>`,i,'ffull')}).join('')}</div>${panel?addBox():''}</div>${chartCard()}<div class="card">${dayBar()}</div>`}
function weekKeyOf(d){
 const dt=new Date(d+'T12:00');
 const dayW=(dt.getDay()+6)%7;
 dt.setDate(dt.getDate()-dayW);
 return iso(dt);
}

function computeWeeklyAverages(rows){
 const weekMap=new Map();
 rows.forEach(b=>{
  const wk=weekKeyOf(b.d);
  const cur=weekMap.get(wk)||{wk,items:[],phase:b.phase||'Сушка'};
  cur.items.push(b);
  cur.phase=b.phase||'Сушка';
  weekMap.set(wk,cur);
 });
 return[...weekMap.values()].sort((a,b)=>a.wk.localeCompare(b.wk)).map((wkObj,idx,arr)=>{
  const avg=r1(wkObj.items.reduce((acc,x)=>acc+x.w,0)/wkObj.items.length);
  const minW=Math.min(...wkObj.items.map(x=>x.w));
  const maxW=Math.max(...wkObj.items.map(x=>x.w));
  const prevAvg=idx>0?arr[idx-1].avg:null;
  const delta=prevAvg!==null?r1(avg-prevAvg):null;
  const endDt=new Date(wkObj.wk+'T12:00');
  endDt.setDate(endDt.getDate()+6);
  return{...wkObj,avg,minW,maxW,delta,wkEnd:iso(endDt)};
 });
}

