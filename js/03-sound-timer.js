function saveClockState(){
 try{
  localStorage.setItem(CLOCK_KEY,JSON.stringify({
   clockMode,end,rest,pausedLeft,swStart,swAcc,savedAt:Date.now()
  }));
 }catch(e){}
}
function loadClockState(){
 try{
  const raw=JSON.parse(localStorage.getItem(CLOCK_KEY)||'null');
  if(!raw)return;
  if(raw.clockMode)clockMode=raw.clockMode;
  if(typeof raw.rest==='number'&&raw.rest>0)rest=raw.rest;
  if(typeof raw.end==='number')end=raw.end;
  if(typeof raw.pausedLeft==='number')pausedLeft=raw.pausedLeft;
  if(typeof raw.swAcc==='number')swAcc=raw.swAcc;
  if(typeof raw.swStart==='number'&&raw.swStart>0)swStart=raw.swStart;
 }catch(e){}
}
loadClockState();

function openSoundDb(){
 return new Promise((resolve,reject)=>{
  if(!('indexedDB' in window))return reject(new Error('no idb'));
  const req=indexedDB.open(SOUND_DB_NAME,1);
  req.onupgradeneeded=()=>{
   const db=req.result;
   if(!db.objectStoreNames.contains(SOUND_STORE)){
    db.createObjectStore(SOUND_STORE,{keyPath:'id'});
   }
  };
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error);
 });
}
async function loadSoundsFromDb(){
 try{
  const db=await openSoundDb();
  const tx=db.transaction(SOUND_STORE,'readonly');
  const req=tx.objectStore(SOUND_STORE).getAll();
  req.onsuccess=()=>{
   customSounds=Array.isArray(req.result)?req.result:[];
   if(tab==='more')render();
   if(!openPlayed){openPlayed=true;playEvent('open',true)}
  };
 }catch(e){}
}
async function saveSoundToDb(item){
 try{
  const db=await openSoundDb();
  const tx=db.transaction(SOUND_STORE,'readwrite');
  tx.objectStore(SOUND_STORE).put(item);
 }catch(e){}
}
async function deleteSoundFromDb(id){
 try{
  const db=await openSoundDb();
  const tx=db.transaction(SOUND_STORE,'readwrite');
  tx.objectStore(SOUND_STORE).delete(id);
 }catch(e){}
}

let activeAudioEl=null;
function playRandomAlarmSound(){
 const pool=timerPool();
 if(pool.length){
  const pick=pool[Math.floor(Math.random()*pool.length)];
  if(pick&&pick.dataUrl){
   try{
    if(activeAudioEl){activeAudioEl.pause();activeAudioEl=null;}
    const au=new Audio(pick.dataUrl);
    au.volume=1;
    activeAudioEl=au;
    au.play().catch(()=>fallbackBeepAndSpeak());
    return;
   }catch(e){}
  }
 }
 fallbackBeepAndSpeak();
}
function playPreviewSound(id){
 const item=customSounds.find(x=>x.id===id);
 if(!item||!item.dataUrl)return;
 try{
  if(activeAudioEl){activeAudioEl.pause();activeAudioEl=null;}
  const au=new Audio(item.dataUrl);
  au.volume=1;
  activeAudioEl=au;
  au.play().catch(()=>{});
 }catch(e){}
}
function playEvent(ev,retry){
 const item=customSounds.find(x=>x.id===sndCfg().map[ev]);
 if(!item||!item.dataUrl)return;
 try{
  if(activeAudioEl){activeAudioEl.pause();activeAudioEl=null;}
  const au=new Audio(item.dataUrl);
  activeAudioEl=au;
  // браузер может не дать звук до первого касания — тогда играем на нём
  au.play().catch(()=>{if(retry)document.addEventListener('click',()=>playEvent(ev),{once:true,capture:true})});
 }catch(e){}
}
function buttonSound(a,v){
 let ev='';
 if(a=='drink'&&day().sh[v].done)ev='drink';
 if((a=='set'&&cur&&Math.round(cur[1])>0)||(a=='dsdone'&&dsCur&&(Math.round(dsCur[1])>0||Math.round(dsCur[3])>0)))ev='set';
 if((a=='adddish'||a=='addpaste'||a=='addfood')&&!panel)ev='food';
 if(a=='body'&&msg=='Сохранено')ev='body';
 if(a=='t_toggle')ev=end?'start':'pause';
 if(a=='sw_toggle')ev=swStart?'start':'pause';
 if(a=='stop'||a=='sw_reset')ev='reset';
 if(a=='rest')ev='rest';
 if(a=='tab')ev='tab';
 if(a=='rem_go')ev='rem';
 if(ev)playEvent(ev);
}
function soundsCard(){
 const c=sndCfg(),open=moreOpen==='sounds';
 const opts=sel=>`<option value="">— без звука —</option>${customSounds.map(x=>`<option value="${x.id}" ${sel===x.id?'selected':''}>${$(x.name)}</option>`).join('')}`;
 return`<div class="card acc ${open?'open':''}">
  <button type="button" data-a="moreopen" data-v="sounds" class="acc-head ${open?'on':''}"><div class="row between"><h2>Звуки</h2><span>${open?'Свернуть ▲':'▼'}</span></div>${open?'':`<div class="mut">${customSounds.length} шт. · таймер, вход, кнопки</div>`}</button>
  <div class="ui-sub">Вход и кнопки</div>
  <div class="mut">Выбери звук из своих или нажми «+», чтобы загрузить новый прямо на эту кнопку.</div>
  ${SND_EVENTS.map(([k,l])=>`<div class="snd-row"><b>${l}</b><select data-snd="${k}" aria-label="Звук: ${l}">${opts(c.map[k])}</select>${btn('snd_ev_play','▶',k)}${btn('snd_pick_open','+',k)}</div>`).join('')}
  <div class="ui-sub">Конец таймера и все твои звуки</div>
  <div class="mut">Когда таймер кончится, играет случайный из отмеченных ⏰.</div>
  <div class="row">
   ${btn('snd_pick_open','+ Добавить звуки для таймера','','main')}
   ${timerPool().length?btn('snd_test_rand','Тест рандома','','blue'):''}
  </div>
  <input type="file" id="snd_files" accept="audio/*,.mp3,.ogg,.wav,.m4a" multiple style="display:none">
  <div role="status">${msg}</div>
  ${customSounds.length?`<div class="plan-list">
   ${customSounds.map(sc=>`<div class="plan-row">
    <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0">${$(sc.name)}</span>
    <div class="row" style="gap:5px;flex:none">
     ${btn('snd_timer',c.off[sc.id]?'⏰ нет':'⏰ да',sc.id,c.off[sc.id]?'':'on')}
     ${btn('snd_play','▶',sc.id)}
     ${btn('snd_del',ask=='snd_'+sc.id?'убрать?':'✕',sc.id,'pink')}
    </div>
   </div>`).join('')}
  </div>`:'<div class="mut">Пока пусто — добавь свои звуки.</div>'}
 </div>`;
}
function fallbackBeepAndSpeak(){
 try{
  const Ctx=window.AudioContext||window.webkitAudioContext;
  if(Ctx){
   const ctx=new Ctx();
   const o=ctx.createOscillator();
   const g=ctx.createGain();
   o.type='sawtooth';
   o.frequency.setValueAtTime(660,ctx.currentTime);
   o.frequency.setValueAtTime(880,ctx.currentTime+0.14);
   g.gain.setValueAtTime(0.25,ctx.currentTime);
   g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.45);
   o.connect(g);g.connect(ctx.destination);
   o.start();o.stop(ctx.currentTime+0.45);
  }
 }catch(e){}
}
function checkTimerFinished(){
 if(clockMode=='timer'&&end&&Date.now()>=end&&timerAlarmFiredFor!==end){
  timerAlarmFiredFor=end;
  try{navigator.vibrate([350,120,350,120,450])}catch(e){}
  playRandomAlarmSound();
  saveClockState();
 }
}

function timerLabel(){
 const now=Date.now();
 if(end&&now<end)return'⏸ Пауза';
 if(end&&now>=end)return'↻ Снова';
 if(pausedLeft)return'▶ Дальше';
 return'▶ Старт';
}
function clockText(){
 if(clockMode=='timer'){
  const s=end?Math.max(0,Math.ceil((end-Date.now())/1000)):(pausedLeft?Math.ceil(pausedLeft/1000):rest);
  return end&&!s?'Работай!':Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
 }else{
  const ms=swAcc+(swStart?Date.now()-swStart:0);
  const tot=Math.floor(ms/1000),m=Math.floor(tot/60),s=tot%60,d=Math.floor((ms%1000)/100);
  return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')+'.'+d;
 }
}

setInterval(()=>{
 checkNewDay();
 checkTimerFinished();
 const c=document.getElementById('clock');
 if(!c)return;
 c.textContent=clockText();
 const tb=document.getElementById('tbtn');if(tb){const L=timerLabel();if(tb.textContent!==L)tb.textContent=L}
},150);
document.addEventListener('visibilitychange',()=>{
 checkNewDay();
 checkTimerFinished();
 if(swStart||end)saveClockState();
 const c=document.getElementById('clock');
 if(c)c.textContent=clockText();
});
window.addEventListener('pageshow',()=>{
 checkNewDay();
 loadClockState();
 checkTimerFinished();
 const c=document.getElementById('clock');
 if(c)c.textContent=clockText();
});

function timerCard(){
 const isT=clockMode=='timer';
 return`<div class="card timer yellow">
  <div class="trow" style="margin-bottom:6px">
   <div class="seg" style="flex:1">
    ${btn('cmode','Таймер','timer',isT?'on':'')}
    ${btn('cmode','Секундомер','sw',!isT?'on':'')}
   </div>
   <span class="big" id="clock" style="flex:none;font-size:26px">${clockText()}</span>${clockMode=='timer'?`<button type="button" id="tbtn" data-a="t_toggle" class="go">${timerLabel()}</button>`:''}
  </div>
  ${isT?`<div class="chips">${[60,120,180,240].map(s=>btn('rest',(s/60)+'м',s,rest==s?'on':'')).join('')}${btn('adj10','−15с',-15)}${btn('adj10','+15с',15)}${btn('stop','Сброс')}</div>`:`<div class="t-grid"><span class="mut" style="grid-column:span 2;align-self:center">Подход / трен.</span>${btn('sw_reset','Сброс')}${btn('sw_toggle',swStart?'⏸ Пауза':'▶ Старт','','go')}</div>`}
 </div>`;
}

