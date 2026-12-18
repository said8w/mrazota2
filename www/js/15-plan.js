// План похудения: заполняется один раз в «Тело → Калькулятор», прогресс виден в «Еда»
const PK={KCAL:8000,FAT_LIM:70,STEP:5,SESS:{'1.2':0,'1.375':2,'1.55':4,'1.725':6,'1.9':10},PH:98,BR:14,FLOOR:{m:1400,f:1200},MINFAT:{m:.10,f:.18},EA:{m:[25,20],f:[30,30]}};
const PDEF={sex:'m',age:35,h:178,w:100,af:1.375,know:false,fat:30,gmode:'kg',goal:20,tfat:20,pace:1,steps:0,ath:false,indef:false,peak:false,start:'',on:false};
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),plan=()=>(S.plan=Object.assign({},PDEF,S.plan||{}));
function cunBae(sex,age,h,w){const b=w/(h/100)**2,f=sex=='f'?1:0;return cl(-44.988+.503*age+10.689*f+3.172*b-.026*b*b+.181*b*f-.005*b*b*f-.02*b*age+.00021*b*b*age,5,60)}
function pBmr(p,w,fat){const ffm=w-fat,a=p.age;if(p.ath)return 40.4*ffm**.932;
 if(p.know)return ffm**.7*(50.2+40.5*Math.max(fat,.1)**.066)-(a<=60?1.1*a:66+2.75*(a-60));
 return 129.6*w**.55+.011*p.h*p.h-(a<=60?1.96*a:117.6+4.9*(a-60))-213.8*(p.sex=='f'?1:0)}
const pAdapt=p=>p.indef&&p.peak?.92:p.indef?.95:p.peak?.97:1,pSteps=(p,w)=>p.steps/10000*PK.STEP*w;
const pTdee=(p,w,fat)=>Math.round(Math.round(pBmr(p,w,fat)*pAdapt(p))*p.af),pEee=(p,w)=>(p.ath?.1:.07)*w*60*(PK.SESS[String(p.af)]||0)/7+pSteps(p,w);
function pSim(p,pct){const ffm=p.w-p.fat0;let fat=p.fat0,w=p.w,lost=0,exact=0,total=0,inPh=0,limAt=null,floorAt=null,segs=[],seg=null,g=0,minEA=1e9,first=null;const ws=[w];
 const open=(type,intake)=>{seg={type,start:total,end:total,intake};segs.push(seg)};
 while(lost<p.goalKg-1e-9&&g++<40000){
  if(inPh>=PK.PH){open('b',pTdee(p,w,fat)+pSteps(p,w));for(let i=0;i<PK.BR;i++)ws.push(w);total+=PK.BR;seg.end=total;inPh=0;seg=null;continue}
  const t=pTdee(p,w,fat)+pSteps(p,w),want=pct/100*w*PK.KCAL/7,lim=PK.FAT_LIM*fat,byFloor=t-PK.FLOOR[p.sex],d=Math.min(want,lim,byFloor);
  if(d<=50)return{bad:true};
  if(limAt===null&&lim<want*.97&&lim<=byFloor)limAt=total;if(floorAt===null&&byFloor<want*.97&&byFloor<lim)floorAt=total;
  const ea=(t-d-pEee(p,w))/ffm;if(ea<minEA)minEA=ea;if(!first)first={tdee:t,want,d,ea,pct:d*7/PK.KCAL/w*100};
  if(!seg)open('d',t-d);const loss=d/PK.KCAL;let part=1;if(lost+loss>=p.goalKg-1e-9)part=(p.goalKg-lost)/loss;
  lost+=loss*part;fat-=loss*part;w-=loss*part;exact+=part;total++;inPh++;seg.end=total;ws.push(w)}
 return{bad:false,defDays:Math.floor(exact+1e-6),breakDays:total-Math.ceil(exact-1e-6),total,segs,limAt,floorAt,minEA,first,ws}}
let planMemo=['',null];
function planCalc(){const o=plan(),k=JSON.stringify(o);if(planMemo[0]==k)return planMemo[1];
 const p={sex:o.sex,age:cl(+o.age||35,18,80),h:cl(+o.h||178,140,220),w:cl(+o.w||100,40,250),af:+o.af||1.375,know:!!o.know,ath:!!o.ath,indef:!!o.indef,peak:!!o.peak,steps:cl(+o.steps||0,0,15000)};
 const pct=p.know?cl(+o.fat||30,5,60):cunBae(p.sex,p.age,p.h,p.w);p.fat0=p.w*pct/100;
 let goal=o.gmode=='pct'?p.w-(p.w-p.fat0)/(1-cl(+o.tfat||20,5,60)/100):cl(+o.goal||20,1,80);
 const mf=PK.MINFAT[p.sex],mg=Math.floor((p.fat0-mf*p.w)/(1-mf)*2)/2,c={p,pct,goal,pace:cl(+o.pace||1,.25,1.5)};
 if(goal<.5)c.state='already';else if(mg<1)c.state='low';else{if(goal>mg){goal=mg;c.capped=true}p.goalKg=c.goal=goal;
  c.r=pSim(p,c.pace);c.state=c.r.bad?'bad':'ok';c.speeds=[.25,.5,1].map(v=>({v,r:pSim(p,v)}))}
 planMemo=[k,c];return c}
const r10=x=>Math.round(x/10)*10,fl1=(x,d=1)=>(Math.round(x*10**d)/10**d).toLocaleString('ru-RU'),addD=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return iso(x)};
const dwords=n=>n+(n%100>10&&n%100<20?' дней':n%10==1?' день':n%10>1&&n%10<5?' дня':' дней');
function planNow(){const o=plan(),c=planCalc();if(c.state!='ok')return null;const st=o.start||iso(new Date()),idx=Math.floor((Date.parse(iso(new Date()))-Date.parse(st))/864e5),r=c.r,i=cl(idx,0,r.total),
 seg=r.segs.find(q=>i>=q.start&&i<q.end)||r.segs[r.segs.length-1],bw=S.body.filter(b=>b.w).sort((a,b)=>a.d<b.d?-1:1),cur=bw.length?bw[bw.length-1].w:null;
 return{c,st,idx,finish:addD(st,r.total),left:Math.max(0,r.total-idx),plannedW:r.ws[Math.min(i,r.ws.length-1)],cur,intake:r10(seg.intake),brk:seg.type=='b',prot:Math.round(2*25*(c.p.h/100)**2/5)*5}}
function planCard(){const o=plan();
 if(!o.on)return`<button type="button" class="card" data-a="plango" style="text-align:left"><b>План похудения</b><div class="mut">Заполни один раз и смотри прогресс здесь ›</div></button>`;
 const n=planNow();if(!n)return`<button type="button" class="card" data-a="plango" style="text-align:left"><b>План похудения</b><div class="mut">Проверь данные плана ›</div></button>`;
 const lost=n.cur==null?null:n.c.p.w-n.cur,pr=lost==null?0:cl(lost/n.c.goal,0,1),diff=n.cur==null?null:n.cur-n.plannedW;
 return`<button type="button" class="card" data-a="plango" style="text-align:left"><div class="row between"><b>До цели ${dmy(n.finish)}</b><span class="mut">${n.idx<0?'старт '+dmy(n.st):dwords(n.left)}</span></div>
 <div class="bar"><i style="width:${Math.round(pr*100)}%"></i></div>
 <div class="row between"><span>${n.cur==null?'Внеси вес в «Тело»':fl1(n.cur)+' кг · минус '+fl1(lost)+' из '+fl1(n.c.goal)}</span><span class="mut">${n.idx<0?'':'по плану '+fl1(n.plannedW)+' кг'}</span></div>
 ${diff==null||n.idx<0?'':`<div class="${diff>.4?'':'mut'}">${diff>.4?'Отстаёшь от плана на '+fl1(diff)+' кг':diff<-.4?'Впереди плана на '+fl1(-diff)+' кг':'Идёшь по плану'}</div>`}
 <div class="mut">${n.brk?'Сейчас перерыв: ':'По плану сегодня: '}около ${n.intake} ккал, белок ${n.prot} г</div></button>`}
function calcCard(){
 if(bodySub!='calc')return`<div class="card"><button type="button" data-a="bodysub" data-v="calc"><div class="row between"><div><h2>Калькулятор похудения</h2><div class="mut">${plan().on?'План сохранён':'Дата финиша, калории, белок'}</div></div><span>▼</span></div></button></div>`;
 const o=plan(),c=planCalc(),f=(k,l,t='number',st='')=>`<label class="mut">${l}<input type="${t}" data-pl="${k}" value="${$(o[k]??'')}" ${st} inputmode="decimal"></label>`,chk=(k,l)=>`<label class="mut"><input type="checkbox" data-pl="${k}" ${o[k]?'checked':''}> ${l}</label>`,pl=(k,v,l)=>btn('plset',l,k+'|'+v,'pill '+(String(o[k])==String(v)?'on':''));
 let res='';
 if(c.state=='already')res='<div class="card">Ты уже на этом уровне жира. Поставь процент пониже.</div>';
 else if(c.state=='low')res='<div class="card">Лишнего жира мало: калькулятор рассчитан на тех, кому есть что скидывать. Если оценка неверна, впиши свой процент жира.</div>';
 else if(c.state=='bad')res='<div class="card">Такой темп не подходит: еды остаётся слишком мало. Выбери темп мягче.</div>';
 else{const r=c.r,fi=r.first,st=o.start||iso(new Date()),ea=r.minEA,lv=PK.EA[c.p.sex],lim=fi.d<fi.want*.97;let n=0;
  const tile=(k,v,t)=>`<div class="card"><div class="mut">${k}</div><b>${v}</b><div class="mut">${t||''}</div></div>`;
  res=`<div class="card"><div class="mut">Ты придёшь к цели</div><h2>${dmy(addD(st,r.total))}</h2><div>${dwords(r.defDays)} на дефиците${r.breakDays?' и '+dwords(r.breakDays)+' перерыва':''}. Минус ${fl1(c.goal)} кг жира.</div><div class="mut">Будешь весить ${fl1(c.p.w-c.goal)} кг</div></div>
  <div class="tiles">${tile('Жира сейчас',fl1(c.p.fat0,0)+' кг',fl1(c.pct,0)+'% от веса'+(o.know?'':', оценка по ИМТ'))}${tile('Дефицит на старте','−'+r10(fi.d)+' ккал',fl1(fi.d*7/PK.KCAL,2)+' кг в неделю')}${tile('Есть на старте',r10(fi.tdee-fi.d)+' ккал','расход около '+r10(fi.tdee))}${tile('Белок',Math.round(2*25*(c.p.h/100)**2/5)*5+' г в день','2 г на кг нормального веса')}${tile('Энергия на тело',Math.round(ea)+' ккал/кг',ea<lv[1]&&c.p.sex=='m'?'очень низко':ea<lv[0]?'низко':'в норме')}${tile('Нужно сжечь',(c.goal*PK.KCAL).toLocaleString('ru-RU')+' ккал','1 кг жира ≈ 8000 ккал')}</div>
  ${btn('planapply','Поставить калории и белок в дневник','','main')}
  <div class="card"><b>Этапы</b>${r.segs.map(g=>{if(g.type=='d')n++;return`<div class="row between"><span>${g.type=='d'?'Этап '+n+' · дефицит':'Перерыв'}</span><span class="mut">${dmy(addD(st,g.start))} – ${dmy(addD(st,g.end-1))} · есть ~${r10(g.intake)}</span></div>`}).join('')}<div class="mut">После 14 недель дефицита 2 недели на поддержке.</div></div>
  ${lim?`<div class="card">Темп ${fl1(c.pace,2)}% сейчас недоступен (потолок по жиру 70 ккал на кг или минимум еды). Считаю по максимуму: ${fl1(fi.pct,2)}% в неделю.</div>`:''}
  ${r.limAt>0?`<div class="card">С ${Math.floor(r.limAt/7)+1}-й недели жира остаётся мало, и дефицит сам снижается до потолка: так уходит жир, а не мышцы.</div>`:''}
  ${ea<lv[0]?`<div class="card">Мало энергии на тело (${Math.round(ea)} ккал на кг сухой массы). Это ориентир, а не граница, но при таком уровне чаще страдают сон, силы и восстановление. Выбери темп мягче, если плохо себя чувствуешь.</div>`:''}
  ${c.capped?'<div class="card">Цель уменьшена: жира останется слишком мало.</div>':''}<div class="mut">Это оценка, а не медицинское назначение. Беременность, болезни или вес в норме: сначала к врачу.</div>`}
 return`<div class="card"><button type="button" data-a="bodysub" data-v="calc" class="on"><div class="row between"><h2>Калькулятор похудения</h2><span>Свернуть ▲</span></div></button>
 <div class="row">${pl('sex','m','Мужской')}${pl('sex','f','Женский')}</div>${f('age','Возраст')}${f('h','Рост, см')}${f('w','Вес на старте, кг')}
 <label class="mut">Активность<select data-pl="af">${[['1.2','Малоподвижный'],['1.375','Лёгкая: 1–3 тренировки'],['1.55','Умеренная: 3–5 тренировок'],['1.725','Высокая: 6–7 тренировок'],['1.9','Экстремальная']].map(([v,l])=>`<option value="${v}" ${String(o.af)==v?'selected':''}>${l}</option>`).join('')}</select></label>
 ${chk('know','Знаю свой процент жира')}${o.know?f('fat','Процент жира, %'):''}
 <div class="row">${pl('gmode','kg','Скинуть кг')}${pl('gmode','pct','Дойти до % жира')}</div>${o.gmode=='pct'?f('tfat','Желаемый процент жира'):f('goal','Сколько скинуть, кг')}
 ${f('start','Когда начинаю','date')}<span class="mut">Темп, % веса в неделю:</span><div class="row" style="flex-wrap:wrap">${[.25,.5,1].map(v=>pl('pace',v,{.25:'Медленно 0,25',.5:'Средний 0,5',1:'Быстрый 1'}[v])).join('')}</div>${f('pace','Свой темп, %')}
 <label class="mut">Шагов в день сверх обычного<select data-pl="steps">${[0,2000,4000,6000,8000,10000,15000].map(v=>`<option value="${v}" ${+o.steps==v?'selected':''}>${v?'+'+v:'нет'}</option>`).join('')}</select></label>
 <details><summary>Уточнить расход</summary>${chk('ath','Опытный спортсмен, мышц заметно больше обычного')}${chk('indef','Уже худею последние недели')}${chk('peak','Уже скинул больше 10% от максимума')}</details>
 ${o.on?btn('plano','Убрать план с главной','', 'pill'):btn('planon','Сохранить как мой план','','main')}</div>${res}`}
document.addEventListener('change',e=>{const t=e.target,k=t.dataset&&t.dataset.pl;if(!k)return;const o=plan();o[k]=t.type=='checkbox'?t.checked:t.type=='date'?t.value:+t.value;save();render()});
function planClick(a,v){const o=plan();
 if(a=='plset'){const [k,x]=v.split('|');o[k]=k=='sex'||k=='gmode'?x:+x}
 if(a=='planon'){o.on=true;if(!o.start)o.start=iso(new Date())}
 if(a=='plano')o.on=false;
 if(a=='plango'){tabDate[tab]=date;tab='body';date=tabDate.body||iso(new Date());bodySub='calc';scrollTo(0,0)}
 if(a=='planapply'){const n=planNow();if(n){const g=goals();g.k=n.intake;g.p=n.prot}}
}
