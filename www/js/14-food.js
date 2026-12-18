function vGym(){return vGymBase()+(gymSub=='log'&&!gymPage?aiMini('gym'):gymSub=='stats'?aiMini('dyn'):'')}
function vGymBase(){
 const navSub=`<div class="seg">
  ${[['log','Тренировка'],['stats','Динамика'],['export','Лог для ИИ']].map(([k,l])=>btn('gymsub',l,k,gymSub==k?'on':'')).join('')}
 </div>`;
 if(gymSub=='log'&&gymPage)return gymInside();
  return navSub+(gymSub=='log'?gymList():gymSub=='stats'?vGymStats():vGymExport());
}

function parseWords(text){
 const t=String(text).toLowerCase().replace(/[*_`]/g,'').replace(/(\d),(\d)/g,'$1.$2').replace(/(\d) (\d{3})(?=\s*(?:ккал|kcal))/g,'$1$2');
 const N='[~≈±]?\\s*(\\d+(?:\\.\\d+)?(?:\\s*[-–—]\\s*\\d+(?:\\.\\d+)?)?)',B='(?<![а-яёa-z])',E='(?![а-яёa-z])',SEP='\\s*[:=\\-–—]?\\s*';
 const val=s=>{const a=s.split(/[-–—]/).map(Number);return Math.round(a.reduce((x,y)=>x+y,0)/a.length*10)/10};
 const KW='(?:ккал|килокалори[а-яё]*|калори[а-яё]*|kcal)';
 let k=[...t.matchAll(new RegExp(N+'\\s*(?:ккал|kcal|кал'+E+'|к'+E+')','g'))];
 const kl=[...t.matchAll(new RegExp(KW+SEP+N,'g'))];
 const labelFirst=kl.length&&(!k.length||kl[0].index<k[0].index);if(labelFirst)k=kl;
 if(!k.length)return{err:'Не вижу калорий. Нужна строка вроде: 600 ккал Б 40 Ж 20 У 60'};
 if(k.length>1)return{err:'Тут калории встречаются несколько раз. Вставь одну строку с итогом.'};
 const L=['(?:белк[а-яё]*|белок|бел|б|protein|p)','(?:жир[а-яё]*|ж|fat|f)','(?:углевод[а-яё]*|угл[а-яё]*|уг|у|carbs?|c)'];
 const after=L.map(l=>t.match(new RegExp(B+l+E+'\\.?'+SEP+N))),before=L.map(l=>t.match(new RegExp(N+'\\s*(?:(?:гр|г)\\.?\\s*)?'+l+E)));
 const first=a=>Math.min(...a.map(m=>m?m.index:1e9));const order=first(before)<first(after)?[before,after]:[after,before];
 const bju=L.map((_,i)=>{const m=order[0][i]||order[1][i];return m?val(m[1]):null});
 if(bju.every(x=>x===null))return{err:'Калории вижу, а белки, жиры и углеводы нет.'};
 const cut=t.search(new RegExp('\\d|'+B+'(?:'+KW+'|белк|белок|б'+E+')'));
 let name=String(text).replace(/[*_`]/g,'').slice(0,Math.max(0,cut)).replace(/[\s:;|,.~≈\-–—(]+$/,'').trim();
 if(name.length<2||name.length>60)name='От нейросети';
 const miss=['белки','жиры','углеводы'].filter((_,i)=>bju[i]===null);
 return{n:name,m:[val(k[0][1]),...bju.map(x=>x||0)],warn:[miss.length?'Не нашёл: '+miss.join(', ')+', посчитаю как 0.':'',/на\s*100/.test(t)?'Похоже, цифры на 100 г, а не на всю порцию.':''].filter(Boolean).join(' ')};
}
function parseKbju(text){
 const r=parseWords(text);if(r.m)return r;
 // голые цифры без подписей: 600/30/25/70, 600 | 30 | 25 | 70 — порядок К Б Ж У
 const s=String(text).replace(/[*_`]/g,'').replace(/к\s*\/?\s*б\s*\/?\s*ж\s*\/?\s*у/ig,' ').replace(/(\d),(\d)(?!\d)/g,'$1.$2');
 if(/белк|белок|жир|угл|ккал|калори|kcal|(?<![а-яё])[бжу](?![а-яё])/i.test(s))return r;
 let q=[...s.matchAll(/\d+(?:\.\d+)?/g)];
 if(q.length>4)q=q.filter(x=>!/^\s*(?:г|гр|мл|шт)(?![а-яё])/i.test(s.slice(x.index+x[0].length)));
 if(q.length!==4)return r;
 const name=s.slice(0,s.indexOf(q[0][0])).replace(/[\s:;|\/,.\-–—(]+$/,'').trim();
 return{n:name.length>1&&name.length<=60?name:'Перекус',m:q.map(x=>+x[0]),warn:'Цифры без подписей, читаю по порядку: ккал, белки, жиры, углеводы.'};
}
let paste='',mm=null,msel='',mg='',unit='г';
const PROMPT='Посчитай КБЖУ всей порции и ответь ОДНОЙ строкой в формате: Название; 000 ккал | Б 00 | Ж 00 | У 00';
function pasteInfo(){if(!paste.trim())return'';const r=parseKbju(paste);return r.err?r.err:`<b>${$(r.n)}</b>: ${r.m[0]} ккал, белок ${r.m[1]}, жиры ${r.m[2]}, угли ${r.m[3]}${r.warn?'<br><span class="mut">'+r.warn+'</span>':''}`}
const blank=()=>({sh:[0,1,2].map(i=>{const b=(S.base||[])[i]||{c:360,o:i?0:50};return{...b,x:(b.x||[]).map(e=>({...e,m:[...e.m]})),done:false}}),ex:[]});
const day=()=>S.food[date]||(S.food[date]=blank());
function totals(f){const t=[0,0,0,0];f.sh.filter(s=>s.done).forEach(s=>{if(s.m){s.m.forEach((v,i)=>t[i]+=v);return}['kcal','prot','fat','carb'].forEach((k,i)=>t[i]+=(BM().curd[k]*s.c+BM().oats[k]*s.o)/100);(s.x||[]).forEach(x=>x.m.forEach((v,i)=>t[i]+=v*x.g/100))});f.ex.forEach(e=>e.m.forEach((v,i)=>t[i]+=v));return t.map(r1)}
function mealCard(s,i){const ed=open_===('f'+i),mode=mm||(s.m?'own':'shake'),eat=!!s.m;
 const subTxt=s.m?`${Math.round(s.m[0])} ккал · Б ${r1(s.m[1])} · Ж ${r1(s.m[2])} · У ${r1(s.m[3])}`:`Творог ${s.c} г · овсянка ${s.o} г${(s.x||[]).map(x=>' · '+$(x.n)+' '+x.g+' г').join('')}`;
 let h=`<div class="card ${s.done?'green':s.skip?'skip':''}" style="padding:10px 13px;gap:7px"><div class="row between"><h2>${s.m?$(s.name):'Коктейль '+(i+1)}</h2><span class="mut">${subTxt}</span></div>`;
 if(!ed)return h+`<div class="row between">${btn('open','Изменить','f'+i)}<div class="row mbtns">${btn('skip',s.skip?(eat?'✗ Не съел':'✗ Не выпито'):(eat?'Не съел':'Не выпито'),i,s.skip?'red':'')}${btn('drink',s.done?(eat?'✓ Съел':'✓ Выпит'):(eat?'Съел':'Выпил'),i,s.done?'on':'')}</div></div></div>`;
 h+=`<div class="row">${[['shake','Коктейль'],['list','Из списка'],['own','Своё']].map(([k,l])=>btn('mm',l,k,mode==k?'on':'')).join('')}</div>`;
  if(mode=='shake')h+=eat?btn('toshake','Вернуть творожный коктейль',i,'main'):`<div>Творог, г</div><div class="row">${[0,200,270,300,350,360].map(v=>btn('curd',v,i+'_'+v,s.c==v?'on':'')).join('')}</div><input id="cu${i}" data-sh="${i}_c" inputmode="decimal" value="${s.c}" aria-label="Творог, г"><div>Овсянка, г</div><div class="row">${[0,50,70,100].map(v=>btn('oat',v,i+'_'+v,s.o==v?'on':'')).join('')}</div><input id="ou${i}" data-sh="${i}_o" inputmode="decimal" value="${s.o}" aria-label="Овсянка, г">${xBlock(s,i)}<div><b>КБЖУ творога на 100 г</b></div><div class="grid2">${['Ккал','Белки','Жиры','Угли'].map((l,k)=>`<label class="mut">${l}<input id="bc${k}" inputmode="decimal" value="${[BM().curd.kcal,BM().curd.prot,BM().curd.fat,BM().curd.carb][k]}"></label>`).join('')}</div><div><b>КБЖУ овсянки на 100 г</b></div><div class="grid2">${['Ккал','Белки','Жиры','Угли'].map((l,k)=>`<label class="mut">${l}<input id="bo${k}" inputmode="decimal" value="${[BM().oats.kcal,BM().oats.prot,BM().oats.fat,BM().oats.carb][k]}"></label>`).join('')}</div>${btn('savebase','Сохранить КБЖУ творога и овсянки','','main')}<div class="mut">Меняет расчёт всех коктейлей, и в прошлых днях тоже.</div>`;
 if(mode=='list')h+=`<select id="msel" aria-label="Блюдо на замену"><option value="">Выбери блюдо…</option>${S.dishes.map((d,k)=>`<option value="${k}" ${msel===String(k)?'selected':''}>${$(d.name)}</option>`).join('')}</select><input id="mg" inputmode="decimal" placeholder="Сколько грамм?" aria-label="Сколько грамм на замену" value="${$(mg)}">${btn('swaplist','Поставить вместо этого приёма',i,'main')}<div class="mut">Нет блюда в списке? Добавь его внизу через «Новое блюдо» или выбери «Своё».</div>`;
 if(mode=='own')h+=`<input id="oname" placeholder="Название, например «Гречка с курицей»" aria-label="Название приёма" value="${s.m?$(s.name):''}"><input id="oline" placeholder="КБЖУ строкой: 600 ккал Б40 Ж20 У60" aria-label="КБЖУ порции одной строкой" value="${s.m?`${s.m[0]} ккал Б ${s.m[1]} Ж ${s.m[2]} У ${s.m[3]}`:''}">${btn('swapown','Поставить вместо этого приёма',i,'main')}`;
 return h+`<div role="status">${msg}</div>${btn('always','Так и на следующие дни',i)}${btn('open','Готово','')}</div>`}
let met=0;
let chartSpan=7,chartSpanOpen=false;
const CH_SPANS=[[7,'7 дней'],[30,'30 дней'],[90,'3 месяца'],[365,'Год'],[0,'Всё время']];
function chartCard(){const M=[['Ккал',goals().k],['Белки',goals().p],['Жиры'],['Угли']];
 const shift=(n,base)=>{const d=new Date((base||date)+'T12:00');d.setDate(d.getDate()+n);return iso(d)};
 const get=d=>{const f=S.food[d];return f&&(f.ex.length||f.sh.some(x=>x.done))?totals(f):null};
 const val=d=>{const t=get(d);return t?Math.round(t[met]):null};
 const avgOf=a=>{const h=a.filter(x=>x!==null);return h.length?Math.round(h.reduce((x,y)=>x+y,0)/h.length):null};
 const MN=['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'];
 const monthKey=d=>d.slice(0,7);
 let bk=[],range=[];
 if(chartSpan===7||chartSpan===30){
  for(let i=-(chartSpan-1);i<=0;i++){const d=shift(i);range.push(d);bk.push({l:dm(d),v:val(d)})}
 }else if(chartSpan===90){
  for(let w=12;w>=0;w--){const days=[];for(let k=6;k>=0;k--)days.push(shift(-(w*7+k)));range.push(...days);bk.push({l:dm(days[0]),v:avgOf(days.map(val))})}
 }else{
  let first=date;
  if(chartSpan===365){first=shift(-364)}
  else{const ks=Object.keys(S.food).filter(k=>k<=date&&get(k)).sort();first=ks.length?ks[0]:shift(-364)}
  const months=new Map();
  for(let d=first;d<=date;d=shift(1,d)){range.push(d);const k=monthKey(d);if(!months.has(k))months.set(k,[]);months.get(k).push(val(d))}
  months.forEach((arr,k)=>bk.push({l:MN[+k.slice(5,7)-1]+(months.size>12?' '+k.slice(2,4):''),v:avgOf(arr)}));
  if(chartSpan===0&&bk.length>36)bk=bk.slice(-36);
 }
 const n=bk.length,goal=M[met][1],max=Math.max(1,goal||0,...bk.map(x=>x.v||0)),rot=n>14&&n<=31,Y=x=>130-x/max*(rot?78:105);
 const step=312/n,bw=Math.min(34,step*.76),lk=Math.max(1,Math.ceil(n/8));
 const isToday=date==iso(new Date());
 const now=get(date),was=get(shift(-1)),a=isToday?'Сегодня':dm(date),b=isToday?'Вчера':dm(shift(-1));
 const past=range.filter(d=>d!==date).map(val),have=past.filter(x=>x!==null),avg=avgOf(past);
 const spanLbl=(CH_SPANS.find(x=>x[0]===chartSpan)||CH_SPANS[0])[1];
 const aggr=chartSpan>=90||chartSpan===0;
 const bars=bk.map((x,i)=>{
  const X=i*step+(step-bw)/2,last=i===n-1,showV=n<=14||rot||last,showL=(n-1-i)%lk===0;
  return(x.v===null?(n<=14?`<text x="${X+bw/2}" y="124" text-anchor="middle">нет</text>`:''):`<rect class="${last?'sel':''}" x="${X}" y="${Y(x.v)}" width="${bw}" height="${130-Y(x.v)}" rx="${Math.min(7,bw/3)}"/>${showV?(rot?`<text transform="rotate(-90 ${X+bw/2+3.5} ${Y(x.v)-4})" x="${X+bw/2+3.5}" y="${Y(x.v)-4}" text-anchor="start" style="font-size:9.5px">${x.v}</text>`:`<text x="${X+bw/2}" y="${Y(x.v)-5}" text-anchor="middle">${x.v}</text>`):''}`)+(showL?`<text x="${X+bw/2}" y="147" text-anchor="middle">${x.l}</text>`:'');
 }).join('');
 return`<div class="card"><h2>Динамика питания</h2>
 <div class="mrow">${M.map((m,i)=>btn('met',m[0],i,met==i?'on':'')).join('')}${btn('span_toggle',spanLbl+' '+(chartSpanOpen?'▴':'▾'),'','pill')}</div>
 ${chartSpanOpen?`<div class="uni-grid drop-in">${CH_SPANS.map(([v,l])=>btn('span_pick',l,v,chartSpan===v?'on':'')).join('')}</div>`:''}
 <svg class="chart days" viewBox="0 0 320 152" role="img" aria-label="${M[met][0]}, ${spanLbl}">${goal?`<line x1="4" x2="316" y1="${Y(goal)}" y2="${Y(goal)}"/>`:''}${bars}</svg>
 <div class="mut">${goal?'Пунктир: норма '+goal+'. ':''}${aggr?'Столбик — среднее за '+(chartSpan===90?'неделю':'месяц')+'. ':''}${avg===null?'':'Среднее за период (дней с записями: '+have.length+'): '+avg+'.'}</div>
 <table class="cmp"><tr><th></th><th>${b}</th><th>${a}</th><th>Разница</th></tr>${M.map((m,i)=>{const x=was&&Math.round(was[i]),y=now&&Math.round(now[i]);return`<tr><td>${m[0]}</td><td>${was?x:'нет'}</td><td><b>${now?y:'нет'}</b></td><td>${was&&now?(y>x?'+':'')+(y-x):'·'}</td></tr>`}).join('')}</table>${isToday?'<div class="mut">Сегодняшний день ещё идёт, цифры растут по мере записей.</div>':''}</div>`}
