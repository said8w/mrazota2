let remMsg='',measHidden=false,hiddenAt=0;
const lastMeasDate=()=>{const mk=MF.slice(1).map(x=>x[0]);return S.body.filter(b=>mk.some(k=>b[k])).map(b=>b.d).sort().pop()};
// даты системных уведомлений о замерах: через 7, 14, 21... дней после последних замеров
function measDates(last,h,m,now=new Date()){
 const at=n=>{const d=last?new Date(last+'T12:00'):new Date(now);d.setDate(d.getDate()+n);d.setHours(h,m,0,0);return d};
 const out=[];for(let n=last?7:0;out.length<12;n+=7){const d=at(n);if(d>now)out.push(d)}
 return out;
}
function remCfg(){return{notif:false,time:'09:00',wd:1,...(S.rem||{})}}
function remindCards(){
 const now=iso(new Date()),sn=remCfg().snooze||{},out=[];
 if(!S.body.some(b=>b.d===now&&b.w)&&sn.w!==now)out.push(`<div class="card yellow"><div class="row between"><b>⚖️ Запиши вес за сегодня</b><div class="row" style="gap:6px;flex:none">${btn('rem_go','Внести','w','main')}${btn('rem_snooze','✕','w')}</div></div></div>`);
 const mk=MF.slice(1).map(x=>x[0]),lm=S.body.filter(b=>mk.some(k=>b[k])).map(b=>b.d).sort().pop();
 const days=lm?Math.floor((Date.parse(now)-Date.parse(lm))/864e5):null;
 if((days===null||days>=7)&&!measHidden)out.push(`<div class="card yellow"><div class="row between"><div><b>📏 Пора сделать замеры</b><div class="mut">${days===null?'Замеров ещё не было':'Последние были '+days+' дн. назад'}</div></div><div class="row" style="gap:6px;flex:none">${btn('rem_go','Внести','m','main')}${btn('rem_snooze','✕','m')}</div></div></div>`);
 return out.join('');
}
async function scheduleReminders(){
 const P=window.Capacitor&&window.Capacitor.Plugins,LN=P&&P.LocalNotifications,r=remCfg();
 if(!LN){remMsg=r.notif?'Системные уведомления работают только в APK. В браузере напоминания видны на главной.':'';if(tab==='more')render();return}
 try{
  await LN.cancel({notifications:[101,...Array.from({length:12},(_,i)=>102+i)].map(id=>({id}))});
  if(r.notif){
   const perm=await LN.requestPermissions();
   if(perm.display!=='granted'){S.rem=remCfg();S.rem.notif=false;save();remMsg='Разреши уведомления для приложения в настройках телефона и включи снова.';if(tab==='more')render();return}
   const[h,m]=r.time.split(':').map(Number);
   await LN.schedule({notifications:[
    {id:101,title:'Вес',body:'Запиши вес за сегодня ⚖️',schedule:{on:{hour:h,minute:m},allowWhileIdle:true}},
    ...measDates(lastMeasDate(),h,m).map((at,i)=>({id:102+i,title:'Замеры',body:'Пора сделать замеры 📏',schedule:{at,allowWhileIdle:true}}))
   ]});
   remMsg='Готово: вес напоминаю каждый день в '+r.time+', замеры через каждые 7 дней после последних.';
  }else remMsg='Уведомления выключены.';
 }catch(e){remMsg='Не вышло настроить уведомления: '+((e&&e.message)||e)}
 if(tab==='more')render();
}

function vMore(){return aiFull?vAiFull():vMoreBase()+designCard()+btn('aiopen','ИИ — полный разбор и настройки','','main')}
function vMoreBase(){
 const txt=buildMoreExport();
 const catList=[['food','Питание'],['gym','Трени'],['weight','Вес'],['meas','Замеры']];
 const spanList=[['today','Сегодня'],['3d','3 дня'],['week','Неделя'],['2week','2 нед.'],['month','Месяц'],['3month','3 мес.'],['all','Всё время'],['custom','Даты ✎']];
 const allSelected=catList.every(([k])=>moreCats.has(k));
 const foodDays=Object.keys(S.food).length,gymDays=Object.keys(S.gym).length,bodyDays=S.body.length;
 const themes=[
  ['sand','Песок'],['forest','Лес'],['amber','Янтарь'],
  ['moss','Мох'],['terracotta','Терракота'],['linen','Лён'],
  ['pine','Хвоя'],['dune','Дюна'],['slate','Сланец'],
  ['sage','Шалфей'],['canyon','Каньон']
 ];
 const curLook=S.look||'sand';
 return`
 <div class="card acc ${moreOpen==='export'?'open':''}">
  <button type="button" data-a="moreopen" data-v="export" class="acc-head ${moreOpen==='export'?'on':''}"><div class="row between"><h2>Выгрузка для ИИ</h2><span>${moreOpen==='export'?'Свернуть ▲':'▼'}</span></div>${moreOpen==='export'?'':`<div class="mut">текст</div>`}</button>
  <div><b>Что включить</b></div>
  <div class="compact-grid5">
   ${btn('morecat_all','Всё','',allSelected?'on':'')}
   ${catList.map(([k,l])=>btn('morecat_toggle',l,k,moreCats.has(k)?'on':'')).join('')}
  </div>
  <div><b>За какой период</b></div>
  <div class="compact-grid4">
   ${spanList.map(([k,l])=>btn('morespan',l,k,moreSpan===k?'on':'')).join('')}
  </div>
  ${moreSpan==='custom'?`<div class="grid2">
   <label class="mut">С даты<input type="date" id="more_from" value="${$(moreFrom)}"></label>
   <label class="mut">По дату<input type="date" id="more_to" value="${$(moreTo||iso(new Date()))}"></label>
  </div>`:''}
  ${btn('copymore','Скопировать отчёт','','main')}
  <div role="status">${msg}</div>
  <textarea id="moreout" class="exp" rows="13" readonly aria-label="Готовый отчёт для ИИ">${$(txt)}</textarea>
 </div>
 <div class="card acc ${moreOpen==='backup'?'open':''}">
  <button type="button" data-a="moreopen" data-v="backup" class="acc-head ${moreOpen==='backup'?'on':''}"><div class="row between"><h2>Бэкап и перенос</h2><span>${moreOpen==='backup'?'Свернуть ▲':'▼'}</span></div>${moreOpen==='backup'?'':`<div class="mut">JSON</div>`}</button>
  <div class="mut">В базе: ${foodDays} дн. питания · ${gymDays} тренировок · ${bodyDays} замеров. Скачай файл, чтобы воскресить всё на другом телефоне.</div>
  <div class="grid2">
   ${btn('bk_download','Скачать файл','','main')}
   ${btn('bk_upload_open','Загрузить файл','','blue')}
  </div>
  <input type="file" id="bk_file" style="display:none">
  <div class="grid2">
   ${btn('bk_copy_json','Скопировать JSON','')}
   ${btn('bk_paste_toggle',bkPasteOpen?'Скрыть вставку':'Вставить текстом','',bkPasteOpen?'on':'')}
  </div>
  ${bkPasteOpen?`<textarea id="bk_text" rows="4" class="exp" placeholder="Вставь сюда JSON из бэкапа..."></textarea>${btn('bk_restore_text','Воскресить из текста','','main')}`:''}
  <div role="status">${bkMsg}</div>
 </div>
 ${soundsCard()}
 <div class="card acc ${moreOpen==='remind'?'open':''}">
  <button type="button" data-a="moreopen" data-v="remind" class="acc-head ${moreOpen==='remind'?'on':''}"><div class="row between"><h2>Напоминания</h2><span>${moreOpen==='remind'?'Свернуть ▲':'▼'}</span></div>${moreOpen==='remind'?'':`<div class="mut">вес каждый день · замеры каждые 7 дней</div>`}</button>
  <div class="mut">Замеры: через 7 дней после последних появляется напоминание на главной и висит при каждом входе, пока не внесёшь новые. Крестик прячет его только до следующего входа. Системные уведомления (только в APK) приходят в выбранное время.</div>
  <label class="mut">Время напоминаний<input type="time" id="rem_time" value="${remCfg().time}"></label>
  ${btn('rem_notif',remCfg().notif?'🔔 Уведомления включены':'🔕 Включить уведомления','',remCfg().notif?'on':'main')}
  <div role="status">${remMsg}</div>
 </div>
 <div class="card acc ${moreOpen==='theme'?'open':''}">
  <button type="button" data-a="moreopen" data-v="theme" class="acc-head ${moreOpen==='theme'?'on':''}"><div class="row between"><h2>Тема и оттенки</h2><span>${moreOpen==='theme'?'Свернуть ▲':'▼'}</span></div>${moreOpen==='theme'?'':`<div class="mut">${$(themes.find(x=>x[0]===curLook)?.[1]||curLook)}</div>`}</button>
  <div class="compact-grid3">
   ${themes.map(([k,l])=>btn('look',l,k,curLook==k?'on':'')).join('')}
  </div>
 </div>`+uiCards();
}

