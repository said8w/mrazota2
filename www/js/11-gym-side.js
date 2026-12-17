// Отдых по упражнениям и подсобные тренировки (только новые поля в S, старые не меняются)
S.restDef=S.restDef||rest;
const restFor=()=>S.restDef||120;
// фактический отдых: время от прошлой записи этого упражнения (хранится 6-м элементом подхода)
function restGap(k){const now=Date.now(),l=S.lastSet;S.lastSet={k,d:date,t:now};if(!l||l.k!==k||l.d!==date||date!==iso(new Date()))return 0;const g=Math.round((now-l.t)/1000);return g>=5&&g<=1200?g:0}
const restTxt=x=>x?' · отдых '+(x<60?x+' с':Math.floor(x/60)+':'+String(x%60).padStart(2,'0')):'';
let accSel='';
const side=()=>{if(!S.side)S.side={tpl:[{id:'neck',name:'Шея',items:['Блины на лоб','Блины на затылок','Блины на боковые стороны'],rounds:3},{id:'arm',name:'Предплечья',items:[],rounds:3},{id:'delt',name:'Средние дельты',items:[],rounds:3}],log:{}};return S.side};
const restRow=n=>`<div class="row between"><span class="mut">Отдых после подхода: <b>${restFor(n)} с</b></span><span class="row">${btn('rex','−15с',-15)}${btn('rex','+15с',15)}</span></div>`;
function sideCard(){
 const x=side(),t=x.tpl.find(q=>q.id===accSel),today=x.log[date]||[];
 const hist=Object.keys(x.log).sort().reverse().flatMap(d=>x.log[d].map(r=>`<div class="mut">${d.split('-').reverse().join('.')} — ${$(r.name)} — кругов: ${r.rounds} — выполнено</div>`)).slice(0,30);
 return`<div class="card"><h2 class="xt">Подсобная тренировка</h2>
 <div class="row" style="flex-wrap:wrap">${x.tpl.map(q=>btn('sidesel',$(q.name),q.id,'pill '+(q.id===accSel?'on':''))).join('')}${btn('sidesel','+ Своя','new','pill')}</div>
 ${t?`${t.items.length?'<div class="mut">Круг: '+t.items.map($).join(' · ')+'</div>':''}
  <div class="row between"><span>Кругов: <b>${t.rounds}</b></span><span class="row">${btn('sider','−',-1)}${btn('sider','+',1)}</span></div>
  ${btn('sidedone','Выполнено','','main')}${btn('sidedeltpl',ask=='sdt'?'Точно убрать шаблон?':'Убрать шаблон')}`:''}
 ${accSel==='new'?`<input id="sidename" placeholder="Название" aria-label="Название"><input id="sideitems" placeholder="Состав круга через запятую" aria-label="Состав круга">${btn('sideadd','Добавить','','main')}`:''}
 ${today.map((r,i)=>`<div class="row between"><span>✓ ${$(r.name)}, кругов: ${r.rounds}</span>${btn('sidedel',ask=='sd'+i?'удалить?':'×',i,'pill')}</div>`).join('')}
 ${hist.length?`<details><summary>История подсобных</summary>${hist.join('')}</details>`:''}</div>`;
}
function sideClick(a,v,was){
 const x=side(),t=x.tpl.find(q=>q.id===accSel),el=id=>document.getElementById(id);
 if(a=='sidesel')accSel=accSel===v?'':v;
 if(a=='sider'&&t)t.rounds=Math.max(1,t.rounds+ +v);
 if(a=='sidedone'&&t)(x.log[date]=x.log[date]||[]).push({name:t.name,rounds:t.rounds,done:true});
 if(a=='sidedeltpl'){if(was=='sdt'){x.tpl=x.tpl.filter(q=>q!==t);accSel=''}else ask='sdt'}
 if(a=='sideadd'){const n=el('sidename').value.trim();if(n){const id='u'+Date.now();x.tpl.push({id,name:n,items:el('sideitems').value.split(',').map(q=>q.trim()).filter(Boolean),rounds:3});accSel=id}}
 if(a=='sidedel'){if(was=='sd'+v){x.log[date].splice(+v,1);if(!x.log[date].length)delete x.log[date]}else ask='sd'+v}
 if(a=='rex'&&open_){S.restBy=S.restBy||{};S.restBy[open_]=Math.max(15,restFor(open_)+ +v)}
 if(a=='tskip'){end=Date.now();pausedLeft=0;timerAlarmFiredFor=end;saveClockState()}
 if(a=='tsnd')S.tSnd=S.tSnd===false;
 if(a=='rest')S.restDef=+v;
}

