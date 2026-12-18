document.addEventListener('change',e=>{if(e.target.id=='anex'){anEx=e.target.value;render();return}
 if(e.target.id=='ds2_sel'){dsEx2=e.target.value;render();return}
 if(e.target.id=='bk_file'){
  const f=e.target.files&&e.target.files[0];if(!f)return;
  const r=new FileReader();
  r.onload=()=>{
   try{
    const x=JSON.parse(String(r.result||''));
    if(!valid(x))throw 0;
    S=x;S.gymMeta=S.gymMeta||{};S.dsPairs=S.dsPairs||{};fixOldTags();prog=Object.keys(S.prog)[0];
    save();if(remCfg().notif)scheduleReminders();bkMsg='Воскрешено из файла ✓ ('+Object.keys(S.food).length+' дн. питания, '+Object.keys(S.gym).length+' трен.)';
   }catch(err){bkMsg='Ошибка: файл повреждён или не от этого дневника.'}
   render();
  };
  r.readAsText(f);
  return;
 }
 if(e.target.id=='snd_files'){
  const files=[...(e.target.files||[])];
  if(!files.length)return;
  let loaded=0;const slot=soundSlot;soundSlot='';
  files.forEach(file=>{
   const reader=new FileReader();
   reader.onload=()=>{
    const item={
     id:'snd_'+Date.now()+'_'+Math.random().toString(36).slice(2,7),
     name:file.name.replace(/\.[^.]+$/,'')||file.name,
     dataUrl:String(reader.result||'')
    };
    customSounds.push(item);
    saveSoundToDb(item);
    if(slot){sndCfg().map[slot]=item.id;sndCfg().off[item.id]=true;save()}
    loaded++;
    if(loaded===files.length){
     msg=slot?'Звук поставлен ✓':'Добавлено звуков: '+loaded+' ✓';
     render();
    }
   };
   reader.readAsDataURL(file);
  });
  e.target.value='';
  return;
 }
 if(e.target.dataset.snd){const c=sndCfg(),k=e.target.dataset.snd;c.map[k]=e.target.value;save();playEvent(k);return}
 if(e.target.id=='phase'){S.phase=e.target.value;save();render()}if(e.target.id=='msel'){msel=e.target.value}if(e.target.id=='dishsel'){sel=e.target.value;grams='';unit=(S.dishes[sel]&&S.dishes[sel].u)||'г';render()}if(e.target.dataset.sh||e.target.dataset.xg)render()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v,was=ask;ask='';msg='';const val=id=>document.getElementById(id).value;
  sideClick(a,v,was);planClick(a,v);trClick(a,v);xClick(a,v);designClick(a,v);circClick(a,v,was);goalClick(a,v,was);labClick(a,v,was);musClick(a,v);if(a=='design'){skin=({iron:'clean',clean:'baki',baki:'old',old:'iron'})[skin];S.th=0;save();try{localStorage.setItem('irontoon_design',skin=='iron'?'new':skin)}catch(e){}applySkin()}if(a=='coach')coachClick(v);aiClick(a,v,was);
 if(a=='look'){S.th=1;S.look=v;S.acc='';if(S.ui){delete S.ui.acc;delete S.ui.bg;delete S.ui.card;delete S.ui.ink}}
 if(a=='ui'){const i=v.indexOf(':'),k=v.slice(0,i),x=v.slice(i+1);S.ui=S.ui||{};if(x==='def')delete S.ui[k];else S.ui[k]=x}
 if(a=='rem_go'){tabDate[tab]=date;tab='body';date=iso(new Date());phaseOpen=false;bodySub=v=='w'?'mass':'meas';scrollTo(0,0)}
 if(a=='rem_snooze'&&v=='m'){measHidden=true}
 if(a=='rem_snooze'&&v=='w'){S.rem=remCfg();S.rem.snooze={...(S.rem.snooze||{}),[v]:iso(new Date())}}
 if(a=='rem_notif'){S.rem=remCfg();S.rem.notif=!S.rem.notif;scheduleReminders()}
 if(a=='moreopen'){moreOpen=moreOpen===v?'':v}
 if(a=='ui_reset'){S.ui={}}
 if(a=='toggle_phase_open'){phaseOpen=!phaseOpen}
 if(a=='phase_pick'){S.phase=v;phaseOpen=false}
 if(a=='bodysub'){bodySub=bodySub===v?'':v}
 if(a=='toggle_prev'){prevSheetOpen=!prevSheetOpen}
 if(a=='cross_set'){if(crossedSets.has(v))crossedSets.delete(v);else crossedSets.add(v)}
 if(a=='clear_crossed'){crossedSets.clear()}

 if(a=='adj10'){const now=Date.now(),d=+v*1000;if(end){if(now>=end){if(d>0){end=now+d;timerAlarmFiredFor=0}}else{end=Math.max(now+1000,end+d)}}else if(pausedLeft){pausedLeft=Math.max(10000,pausedLeft+d)}{}rest=Math.max(10,rest+ +v);S.restDef=rest;save();saveClockState()}
 if(a=='addmode'){addMode=v}
 if(a=='add_ds_pair'){
  const e1=(val('ds1')||'').trim()||(S.prog[prog]&&S.prog[prog][0])||'Упражнение 1';
  const e2=(val('ds2')||dsEx2||'').trim()||'Упражнение 2';
  const pairLabel=e1+' ↓ '+e2;
  S.prog[prog]=S.prog[prog]||[];
  S.dsPairs=S.dsPairs||{};
  S.dsPairs[pairLabel]={a:e1,b:e2};
  if(!S.prog[prog].some(x=>(typeof x==='string'?x:x.pair)===pairLabel))S.prog[prog].push(pairLabel);
  dsEx2='';addMode='single';open_=pairLabel;cur=null;
 }
 if(a=='addgrp_open'){addingGrp=!addingGrp}
 if(a=='addgrp_save'){const gn=val('newgrp').trim();if(gn){S.prog[gn]=S.prog[gn]||[];if(newSide){S.sideG=S.sideG||{};S.sideG[gn]=true}newSide=false;prog=gn;addingGrp=false;open_=cur=null}}
 if(a=='delgrp'){if(was=='delgrp'){const keys=Object.keys(S.prog);if(keys.length>1){const idx=keys.indexOf(prog);delete S.prog[prog];const nextKeys=Object.keys(S.prog);prog=nextKeys[Math.max(0,idx-1)]||nextKeys[0];dynGrps.delete(v);exGrps.delete(v);dynEx='ALL';exEx='ALL';open_=cur=null;msg='Группа удалена'}}else ask='delgrp'}

 if(a=='snd_pick_open'){const fi=document.getElementById('snd_files');if(fi){soundSlot=v;fi.multiple=!v;fi.click()}return}
 if(a=='snd_ev_play'){playEvent(v);return}
 if(a=='snd_timer'){const c=sndCfg();if(c.off[v])delete c.off[v];else c.off[v]=true}
 if(a=='snd_test_rand'){playRandomAlarmSound();msg='Запустил случайный звук ✓';save();render();return}
 if(a=='snd_play'){playPreviewSound(v);return}
 if(a=='snd_del'){
  if(was=='snd_'+v){
   customSounds=customSounds.filter(x=>x.id!==v);
   deleteSoundFromDb(v);
   const c=sndCfg();delete c.off[v];for(const k in c.map)if(c.map[k]===v)delete c.map[k];
   msg='Звук удалён';
  }else ask='snd_'+v;
 }
 if(a=='gymsub'){gymSub=v;open_=cur=null}
 if(a=='cmode'){clockMode=v;saveClockState()}
 if(a=='sw_toggle'){if(swStart){swAcc+=Date.now()-swStart;swStart=0;const mins=Math.max(1,Math.round(swAcc/60000));setDayMeta(date,{dur:mins,grp:dayMeta(date).grp||prog});msg='Длительность тренировки записана автоматом: '+mins+' мин'}else{swStart=Date.now()}saveClockState()}
 if(a=='sw_reset'){trAuto();swStart=0;swAcc=0;saveClockState()}
 if(a=='sw_lap'){const mins=Math.max(1,Math.round((swAcc+(swStart?Date.now()-swStart:0))/60000));setDayMeta(date,{dur:mins});msg='Записал '+mins+' мин в длительность'}
 if(a=='settag'){setTag=+v}
 if(a=='dyngrp_all'){dynGrps.clear();dynEx='ALL'}
 if(a=='dyngrp_toggle'){if(dynGrps.has(v))dynGrps.delete(v);else dynGrps.add(v);dynEx='ALL'}
 if(a=='dynex_pick'){dynEx=v||'ALL'}
 if(a=='dynsub'){dynSub=v}
 if(a=='dynspan'){dynSpan=v}
 if(a=='antf'){anTf=v}
 if(a=='anmet'){anMetric=v}
 if(a=='exgrp_all'){exGrps.clear();exEx='ALL'}
 if(a=='exgrp_toggle'){if(exGrps.has(v))exGrps.delete(v);else exGrps.add(v);exEx='ALL'}
 if(a=='exex_pick'){exEx=v||'ALL'}
 if(a=='excnt'){exCount=v}
 if(a=='morecat_all'){moreCats=new Set(['food','gym','weight','meas'])}
 if(a=='morecat_toggle'){if(moreCats.has(v)){if(moreCats.size>1)moreCats.delete(v)}else moreCats.add(v)}
 if(a=='morespan'){moreSpan=v;if(v==='custom'&&!moreTo)moreTo=iso(new Date())}
 if(a=='bk_download'){
  const name='zheleznyj-dnevnik-backup-'+iso(new Date())+'.json',text=JSON.stringify(S,null,2);
  const C=window.Capacitor,P=C&&C.Plugins,native=!!(C&&C.isNativePlatform&&C.isNativePlatform());
  const done=m=>{bkMsg=m;render()};
  const copyFallback=why=>{try{navigator.clipboard.writeText(text)}catch(e){}done('Файл не сохранился ('+why+'). Бэкап скопирован в буфер: вставь его в заметки или в «Избранное» мессенджера, этого достаточно.')};
  const mkFile=()=>{try{return new File([text],name,{type:'application/json'})}catch(e){return null}};
  if(P&&P.Filesystem&&P.Share){
   P.Filesystem.writeFile({path:name,data:text,directory:'CACHE',encoding:'utf8'})
    .then(r=>P.Share.share({title:'Бэкап дневника',dialogTitle:'Сохранить бэкап',files:[r.uri]}))
    .then(()=>done('Открылось меню «Поделиться»: выбери Файлы, Диск или Telegram. Потом проверь, что файл там лежит ✓'))
    .catch(err=>{const m=(err&&err.message)||String(err);if(/cancel|dismiss/i.test(m))done('Отменено.');else copyFallback(m)});
   bkMsg='Готовлю файл…';
  }else if(native){
   copyFallback('в этой сборке нет плагинов сохранения');
  }else if(navigator.canShare&&mkFile()&&navigator.canShare({files:[mkFile()]})){
   navigator.share({files:[mkFile()],title:name}).then(()=>done('Готово ✓')).catch(err=>{if(err&&err.name==='AbortError')done('Отменено.');else copyFallback((err&&err.message)||'share')});
   bkMsg='Открываю «Поделиться»…';
  }else{
   try{
    const blob=new Blob([text],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download=name;document.body.appendChild(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),3000);
    bkMsg='Файл бэкапа скачан ✓';
   }catch(err){copyFallback((err&&err.message)||'download')}
  }
 }
 if(a=='bk_upload_open'){const fi=document.getElementById('bk_file');if(fi)fi.click();return}
 if(a=='bk_copy_json'){
  const raw=JSON.stringify(S);
  try{navigator.clipboard.writeText(raw).then(()=>{bkMsg='Полный JSON скопирован в буфер ✓';render()},()=>{bkPasteOpen=true;bkMsg='Не дал скопировать — вставь вручную.';render()})}catch(err){bkPasteOpen=true;render()}
  return;
 }
 if(a=='bk_paste_toggle'){bkPasteOpen=!bkPasteOpen}
 if(a=='bk_restore_text'){
  try{
   const x=JSON.parse(val('bk_text'));
   if(!valid(x))throw 0;
   S=x;S.gymMeta=S.gymMeta||{};S.dsPairs=S.dsPairs||{};fixOldTags();prog=Object.keys(S.prog)[0];
   if(remCfg().notif)scheduleReminders();bkPasteOpen=false;bkMsg='Данные полностью воскрешены ✓';
  }catch(err){bkMsg='Неверный формат JSON. Вставь полную резервную копию.'}
 }
 if(a=='copymore'){
  const el=document.getElementById('moreout'),t=el.value;
  const fallback=()=>{el.select();msg='Выделил текст — нажми «Копировать».'};
  try{navigator.clipboard.writeText(t).then(()=>{msg='Скопировано ✓ Вставляй в любой ИИ';render()},fallback)}catch(x){fallback();render()}
  return;
 }
 if(a=='copylog'){
  const el=document.getElementById('exout'),t=el.value;
  const fallback=()=>{el.select();msg='Выделил текст — нажми «Копировать».'};
  try{navigator.clipboard.writeText(t).then(()=>{msg='Скопировано ✓ Вставляй в любой ИИ';render()},fallback)}catch(x){fallback();render()}
  return;
 }
 if(a=='tab'){tabDate[tab]=date;tab=v;date=tabDate[v]||iso(new Date());panel=null;open_=cur=null;phaseOpen=false;bodySub='';scrollTo(0,0)}
 if(a=='gotoday'){date=iso(new Date());open_=cur=null}
 if(a=='day'){const d=new Date(date+'T12:00');d.setDate(d.getDate()+ +v);date=iso(d);open_=cur=null}
 if(a=='prog'){prog=v;open_=cur=null;gymPage='group';window.scrollTo(0,0)}
  if(a=='gpage'){gymPage=v;open_=cur=dsCur=null;window.scrollTo(0,0)}
  if(a=='delgrp'&&!ask)gymPage='';
  if(a=='tab'&&v=='gym')gymPage='';
  if(a=='avgspan')avgSpan=v;
 if(a=='open'){open_=v||null;cur=null;mm=null;msel=mg=''}
 if(a=='mm')mm=v;
 if(a=='met')met=+v;
 if(a=='toshake'){day().sh[v]={c:360,o:0,done:false};mm='shake'}
 if(a=='swaplist'){const d=S.dishes[msel],g=num(mg);if(!d||!g)msg='Выбери блюдо и впиши граммы.';else{day().sh[v]={name:d.name+' '+g+' '+(d.u||'г'),m:[d.kcal,d.prot,d.fat,d.carb].map(x=>r1(x*g/100)),done:false};open_=null;mm=null}}
 if(a=='swapown'){const r=parseKbju(val('oline'));if(r.err){const el=document.getElementById('oline').closest('.card').querySelector('[role=status]');el.textContent=r.err;return}day().sh[v]={name:val('oname').trim()||(r.n=='От нейросети'?'Приём '+(+v+1):r.n),m:r.m,done:false};open_=null;mm=null}
 if(a=='always'){const{done,skip,...x}=day().sh[v];(S.base=S.base||[])[v]=JSON.parse(JSON.stringify(x));msg='Запомнил: новые дни будут с этим приёмом.'}
 if(a=='addpaste'){const r=parseKbju(paste);if(r.err){document.getElementById('pinfo').textContent=r.err;return}day().ex.push({n:r.n=='От нейросети'?'Перекус':r.n,m:r.m});paste='';panel=null}
 if(a=='copyq'){const el=document.getElementById('qtext'),sel_=()=>getSelection().selectAllChildren(el);try{navigator.clipboard.writeText(PROMPT).then(()=>{b.textContent='Скопировано ✓'},sel_)}catch(x){sel_()}return}
 if(a=='inc'){const[j,k]=v.split('_').map(Number);cur[j]=Math.max(0,cur[j]+k)}
 if(a=='dsinc'){const[idx,delta]=v.split('_').map(Number);dsCur=dsCur||[0,10,0,10];dsCur[idx]=Math.max(0,dsCur[idx]+delta)}
 if(a=='dsdone'){
  const pairObj=S.dsPairs&&S.dsPairs[open_];
  if(pairObj&&dsCur){
   const g=S.gym[date]||(S.gym[date]={});
   const gap=restGap(pairObj.a);if(Math.round(dsCur[1])>0)(g[pairObj.a]=g[pairObj.a]||[]).push([dsCur[0],Math.round(dsCur[1]),3,1,0,gap]);
   if(Math.round(dsCur[3])>0)(g[pairObj.b]=g[pairObj.b]||[]).push([dsCur[2],Math.round(dsCur[3]),3,1,0,gap]);
   if(!dayMeta(date).grp)setDayMeta(date,{grp:prog});
   clockMode='timer';rest=restFor(open_),end=Date.now()+rest*1000;
  }
 }
 if(a=='deldset'){
  const pairObj=S.dsPairs&&S.dsPairs[open_];
  const[part,idx]=v.split('_');
  if(pairObj&&S.gym[date]){
   const exName=part==='a'?pairObj.a:pairObj.b;
   if(was=='d'+part+idx&&S.gym[date][exName])S.gym[date][exName].splice(+idx,1);
   else ask='d'+part+idx;
  }
 }
 if(a=='set'&&Math.round(cur[1])>0){const g=S.gym[date]||(S.gym[date]={});(g[open_]=g[open_]||[]).push([cur[0],Math.round(cur[1]),setTag,0,isStat(open_)?1:0,restGap(open_)]);if(!dayMeta(date).grp)setDayMeta(date,{grp:prog});clockMode='timer';pausedLeft=0;timerAlarmFiredFor=0;rest=restFor(open_);end=Date.now()+rest*1000;saveClockState()}
 if(a=='delset'){if(was=='s'+v)S.gym[date][open_].splice(+v,1);else ask='s'+v}
 if(a=='rest'){clockMode='timer';rest=+v;end=0;pausedLeft=0;timerAlarmFiredFor=0;saveClockState()}
 if(a=='t_toggle'){clockMode='timer';const now=Date.now();if(end&&now<end){pausedLeft=end-now;end=0}else if(end&&now>=end){end=now+rest*1000;pausedLeft=0;timerAlarmFiredFor=0}else if(pausedLeft){end=now+pausedLeft;pausedLeft=0;timerAlarmFiredFor=0}else{end=now+rest*1000;timerAlarmFiredFor=0}saveClockState()}
 if(a=='stop'){end=0;pausedLeft=0;timerAlarmFiredFor=0;saveClockState()}
 if(a=='tset'){if(cur)cur[1]=+v}
 if(a=='addstat'){const n=val('newstat').trim();if(n&&!S.prog[prog].includes(n)){S.prog[prog].push(n);S.statEx=S.statEx||{};S.statEx[n]=true;open_=n;cur=null}}
 if(a=='addex'){const n=val('newex').trim();if(n&&!S.prog[prog].includes(n)){S.prog[prog].push(n);open_=n;cur=null}}
 if(a=='resetexsets'){if(was=='resetex'){if(S.gym[date]){delete S.gym[date][v]};cur=null;msg='Подходы по упражнению обнулены'}else ask='resetex'}
 if(a=='delex'){if(was=='ex'){S.prog[prog]=S.prog[prog].filter(n=>n!=v);open_=cur=null}else ask='ex'}
 if(a=='savebase'){const g=p=>['kcal','prot','fat','carb'].map((k,n)=>num(val(p+n)));const c=g('bc'),o=g('bo');if(!c.some(x=>x)||!o.some(x=>x))msg='Впиши КБЖУ и творога, и овсянки.';else{const mk=a=>({kcal:a[0],prot:a[1],fat:a[2],carb:a[3]});S.baseMacros={curd:mk(c),oats:mk(o)};msg='КБЖУ творога и овсянки сохранено'}}
 if(a=='span_toggle'){chartSpanOpen=!chartSpanOpen}
 if(a=='span_pick'){chartSpan=+v;chartSpanOpen=false}
 if(a=='drink'){const s=day().sh[v];s.done=!s.done;if(s.done)s.skip=false}
 if(a=='skip'){const s=day().sh[v];s.skip=!s.skip;if(s.skip)s.done=false}
 if(a=='curd'||a=='oat'){const[i,x]=v.split('_').map(Number);day().sh[i][a=='curd'?'c':'o']=x}
 if(a=='panel'){aiPick=null;if(!panel)unit='г';panel=v||null;sel='';grams=''}
 if(a=='unit'){unit=v}
 if(a=='adddish'){const g=num(grams),d=S.dishes[sel];if(!g)msg='Впиши '+(unit=='мл'?'миллилитры.':'граммы.');else{day().ex.push({n:d.name+' '+g+' '+unit,m:[d.kcal,d.prot,d.fat,d.carb].map(x=>r1(x*g/100))});panel=null;sel='';grams=''}}
 if(a=='deldish'){if(was=='dd'){S.dishes.splice(+sel,1);sel='';grams=''}else ask='dd'}
 if(a=='savedish'||a=='addfood'){const n=val('fn').trim(),m=[0,1,2,3].map(i=>num(val('m'+i)));
  if(a=='savedish'){if(!n||!m.some(x=>x)){msg='Нужны название и КБЖУ.';document.querySelector('#app [role=status]').textContent=msg;return}const d={name:n,kcal:m[0],prot:m[1],fat:m[2],carb:m[3],u:unit};let i=S.dishes.findIndex(x=>x.name.toLowerCase()==n.toLowerCase());if(i<0)i=S.dishes.push(d)-1;else S.dishes[i]=d;panel='pick';sel=String(i);grams=''}
  else{if(!m.some(x=>x)){document.querySelector('#app [role=status]').textContent='Впиши хотя бы калории.';return}day().ex.push({n:n||'Перекус',m});panel=null}}
 if(a=='goals')goalOpen=!goalOpen;
 if(a=='savegoal'){const k=num(val('gk')),p=num(val('gp'));if(k&&p){S.goals[S.phase]={k,p};goalOpen=false}}
 if(a=='delfood'){if(was=='f'+v)day().ex.splice(+v,1);else ask='f'+v}
 if(a=='body'){
  let r=S.body.find(x=>x.d==date),touched=false,typed=false;const upd={};
  MF.forEach(([k])=>{const el=document.getElementById('b_'+k);if(!el)return;touched=true;const raw=el.value.trim();if(raw===''){upd[k]=null}else{const n=num(raw);if(n){upd[k]=n;typed=true}}});
  const erases=r&&Object.keys(upd).some(k=>upd[k]===null&&r[k]);
  if(!touched||(!typed&&!erases))msg='Впиши хотя бы одно число.';
  else{
   if(!r){r={d:date,phase:S.phase||'Сушка'};S.body.push(r);S.body.sort((p,q)=>p.d.localeCompare(q.d))}else if(!r.phase){r.phase=S.phase||'Сушка'}
   Object.entries(upd).forEach(([k,x])=>{if(x===null)delete r[k];else r[k]=x});
   if(!MF.some(([k])=>r[k])){S.body=S.body.filter(x=>x!==r);msg='Запись за день удалена'}
   else msg=typed?'Сохранено':'Стёрто';
   if(remCfg().notif)scheduleReminders();
  }
 }
 if(a=='export'){const io=document.getElementById('io'),st=document.getElementById('st');io.value=JSON.stringify(S);const sel=()=>{io.select();st.textContent='Выдели и скопируй текст вручную.'};try{navigator.clipboard.writeText(io.value).then(()=>st.textContent='Скопировано',sel)}catch(x){sel()}return}
 if(a=='import'){try{const x=JSON.parse(val('io'));if(!valid(x))throw 0;S=x;S.gymMeta=S.gymMeta||{};S.dsPairs=S.dsPairs||{};fixOldTags();prog=Object.keys(S.prog)[0];msg='Восстановлено'}catch(x){msg='Это не копия. Вставь текст целиком.'}}
 buttonSound(a,v);
 save();render()});
