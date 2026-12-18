let coach={on:false,min:15,next:0,start:0,tip:'',at:'',seen:'',busy:false};
try{Object.assign(coach,JSON.parse(localStorage.getItem('irontoon_coach'))||{},{busy:false})}catch(e){}
const coachSave=()=>{try{localStorage.setItem('irontoon_coach',JSON.stringify(coach))}catch(e){}};
const coachLog=()=>Object.entries(S.gym[iso(new Date())]||{}).map(([ex,a])=>ex+': '+fmt(a)).join('\n');
function coachDraw(){const f=document.activeElement;if(tab=='gym'&&!(f&&/INPUT|TEXTAREA/.test(f.tagName)))render()}
async function coachRun(force){
 const id=Object.keys(AIP).find(k=>aiKeys[k]),log=coachLog();
 coach.next=Date.now()+coach.min*6e4;
 if(!id||coach.busy||!log||(!force&&log==coach.seen)){coachSave();return}
 coach.busy=true;coachDraw();
 const prev=findPreviousWorkout(prog);
 try{coach.tip=await aiCall(id,'Ты тренер в зале. По логу идущей тренировки дай 2-3 коротких подсказки по-русски: веса, повторы, отдых, что делать дальше. Без вступлений, не выдумывай.\nФормат подхода: вес×повторы, отдых перед подходом.\nГруппа: '+prog+'\nПрошло минут: '+Math.round((Date.now()-coach.start)/6e4)+'\nСегодня:\n'+log+(prev?'\nПрошлая тренировка группы:\n'+prev.exercises.map(x=>x.ex+': '+fmt(x.sets)).join('\n'):''));
  coach.seen=log;coach.at=new Date().toTimeString().slice(0,5);if(navigator.vibrate)navigator.vibrate(200)}
 catch(e){coach.tip='Не получилось: '+e.message;coach.at=''}
 coach.busy=false;coachSave();coachDraw();
}
function coachTick(){if(!coach.on)return;if(Date.now()-coach.start>3*36e5){coach.on=false;coachSave();coachDraw()}else if(Date.now()>=coach.next)coachRun()}
setInterval(coachTick,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)coachTick()});
function coachCard(){
 if(!Object.keys(aiKeys).length)return'';
 if(!coach.on)return btn('coach','Включить тренера','on');
 return`<div class="card"><div class="row between"><b>Тренер</b><span class="row">${btn('coach',coach.min+' мин','min','pill')}${btn('coach','Сейчас','now','pill')}${btn('coach','Выкл','off','pill')}</span></div>
 <div style="white-space:pre-wrap">${coach.busy?'Смотрю лог…':$(coach.tip||'Делай подходы, подскажу по ходу.')}</div>${coach.at?`<div class="mut">в ${coach.at}</div>`:''}</div>`}
function coachClick(v){
 if(v=='on')Object.assign(coach,{on:true,start:Date.now(),next:Date.now()+coach.min*6e4,tip:'',at:'',seen:''});
 if(v=='off')coach.on=false;
 if(v=='min'){coach.min=coach.min==15?20:15;coach.next=Date.now()+coach.min*6e4}
 if(v=='now')coachRun(true);
 coachSave();
}
