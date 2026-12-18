const SEED=[];
const KEY='irontoon2',OLD={"selectedDate":"","phase":"Сушка","baseMacros":{"curd":{"kcal":78,"prot":18.8,"fat":0.6,"carb":2},"oats":{"kcal":365,"prot":12.5,"fat":6.2,"carb":61}},"dishes":[],"days":{},"workouts":{}};

const fromOld=d=>({
 food:Object.fromEntries(Object.entries(d.days).map(([k,x])=>[k,{sh:x.shakes.map(h=>({c:h.curd,o:h.oats,done:h.done})),ex:x.extras.map(e=>({n:e.text,m:[e.kcal,e.prot,e.fat,e.carb]}))}])),
 gym:Object.fromEntries(Object.entries(d.workouts).map(([k,w])=>{
  const g={};
  w.sets.forEach(x=>{
   (g[x.exercise]=g[x.exercise]||[]).push([x.weight,x.reps,x.failure?3:0]);
  });
  return[k,g];
 })),
 gymMeta:Object.fromEntries(Object.entries(d.workouts).map(([k,w])=>[k,{grp:w.title,dur:w.duration||0,note:w.notes||''}]))
});

const DEFAULT_PROG={
 'Спина':['Подтягивания широкий хват','Подтягивания обычный хват','Подтягивания обратный узкий хват','Подтягивания с резинкой','EZ-гриф на бицепс узкий хват','EZ-гриф бицепс паук'],
 'Руки':['Брусья узко','EZ-гриф бицепс','EZ-гриф бицепс обратный хват'],
 'Грудь + трицепс':['Брусья грудь','Брусья трицепс','Разгибание EZ за головой'],
 'Подсобка':['Шея','Средняя дельта','Предплечья']
};

const MF=[['w','Вес, кг'],['t','Талия'],['g','Грудь'],['sh','Плечи'],['nk','Шея'],['rr','Правая рассл.'],['lr','Левая рассл.'],['rf','Правая напр.'],['lf','Левая напр.'],['fr','Предпл. прав.'],['fl','Предпл. лев.']];
let S={v:1,...fromOld(OLD),body:SEED,goal:0,dishes:OLD.dishes,prog:DEFAULT_PROG,dsPairs:{}};S.dsPairs=S.dsPairs||{};
const valid=x=>x&&x.v===1&&x.food&&x.gym&&Array.isArray(x.body)&&x.prog&&Array.isArray(x.dishes);
try{
 const x=JSON.parse(localStorage.getItem(KEY));
 if(valid(x)){S=x;S.gymMeta=S.gymMeta||{}}
 else{const o=JSON.parse(localStorage.getItem('irontoon1'));if(o&&o.look)S.look=o.look}
}catch(e){}

const iso=t=>t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');
let tab='food',date=iso(new Date()),prog=Object.keys(S.prog)[0],open_=null,cur=null,dsCur=null,msg='',ask='',ok=true,panel=null,sel='',grams='',goalOpen=false;

// Таймер и секундомер (независимые, не сбиваются при переключении вкладок)
let clockMode='timer',end=0,rest=120,pausedLeft=0,swStart=0,swAcc=0,setTag=3,addingGrp=false,addMode='single',dsEx2='';
const CLOCK_KEY='irontoon2_clock';
let timerAlarmFiredFor=0;
let customSounds=[];
let soundSlot='',openPlayed=false;
const SND_EVENTS=[['open','Вход в приложение'],['drink','Кнопка «Выпил / Съел»'],['set','Записал подход'],['food','Добавил еду'],['body','Сохранил вес / замеры'],['start','Старт таймера и секундомера'],['pause','Пауза'],['reset','Сброс'],['rest','Кнопки 1м–4м'],['tab','Вкладки Еда / Трени / Тело / Ещё'],['rem','Кнопка «Внести» в напоминании']];
const sndCfg=()=>{S.snd=S.snd||{};S.snd.map=S.snd.map||{};S.snd.off=S.snd.off||{};return S.snd};
const timerPool=()=>customSounds.filter(x=>!sndCfg().off[x.id]);
const SOUND_DB_NAME='irontoon_sounds_db';
const SOUND_STORE='sounds';

let gymSub='log'; // 'log' | 'stats' | 'export'
let dynGrps=new Set(),dynEx='ALL',dynSub='freq',dynSpan='month',anEx='ALL',anTf='week',anMetric='reps';
const isGrpSelected=g=>dynGrps.size===0||dynGrps.has(g);
const grpSelectionTitle=()=>dynGrps.size===0?'Все группы':[...dynGrps].join(' + ');
let exGrps=new Set(),exEx='ALL',exCount='5',exCustom='';
let moreCats=new Set(['food','gym','weight','meas']),moreSpan='month',moreFrom='',moreTo='',bkMsg='',bkPasteOpen=false,customThemeOpen=false;
let phaseOpen=false,bodySub='',moreOpen='';
let tabDate={},lastToday=iso(new Date());
function checkNewDay(){
 const n=iso(new Date());if(n===lastToday)return;
 const old=lastToday;lastToday=n;
 if(date===old)date=n;
 for(const k in tabDate)if(tabDate[k]===old)tabDate[k]=n;
 open_=cur=null;render();
}

const PHASES=['Сушка','Массонабор','Поддержка','Курс','Рамадан'];
const goals=()=>{if(!PHASES.includes(S.phase))S.phase='Сушка';S.goals=S.goals||{};return S.goals[S.phase]||(S.goals[S.phase]={k:3000,p:200})};
