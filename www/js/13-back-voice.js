// Кнопка и жест «назад»: сначала закрываем то, что открыто
function appBack(){
 if(!vBox.hidden){vHide();return true}
 if(aiPick)aiPick=null;else if(aiFull&&tab=='more')aiFull=false;else if(panel)panel=null;else if(open_)open_=cur=dsCur=null;else if(goalOpen)goalOpen=false;
 else if(phaseOpen)phaseOpen=false;else if(bodySub)bodySub='';else if(moreOpen)moreOpen='';else if(accSel)accSel='';else if(addingGrp)addingGrp=false;
 else if(tab=='gym'&&gymPage)gymPage='';
 else if(tab=='gym'&&gymSub!='log')gymSub='log';
 else if(tab!='food'){tabDate[tab]=date;tab='food';date=tabDate.food||iso(new Date())}
 else return false;
 render();return true;
}
// APK: кнопку/жест ловит MainActivity.java и зовёт эту функцию (true = что-то закрыли)
window.nativeBack=()=>appBack();
// Браузер: Chrome учитывает только записи истории, созданные во время нажатия,
// поэтому добавляем их на каждое касание (не больше 8 про запас)
let backDepth=(history.state&&history.state.d)||0;
document.addEventListener('click',()=>{if(backDepth<8)history.pushState({d:++backDepth},'')},true);
window.addEventListener('popstate',e=>{backDepth=(e.state&&e.state.d)||0;
 if(!appBack()&&backDepth>0)history.go(-backDepth)});

let vq=null,vRec=null;
const vEl=(t,p)=>Object.assign(document.createElement(t),p);
const vBtn=vEl('button',{type:'button',innerHTML:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg>'});vBtn.setAttribute('aria-label','Спросить ИИ');
vBtn.style.cssText='position:fixed;right:14px;bottom:calc(16px + env(safe-area-inset-bottom,0px));width:38px;height:38px;min-height:0;border-radius:50%;padding:0;display:flex;align-items:center;justify-content:center;opacity:.6;z-index:60';
const vBox=vEl('div',{hidden:true});vBox.style.cssText='position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.45);display:flex;align-items:flex-end';
function vShow(){const n={food:'Еда',gym:'Тренировки',body:'Тело',more:'Всё'}[tab];
 vBox.hidden=false;vBox.style.display='flex';
 vBox.innerHTML=`<div class="card" style="width:100%;max-height:80%;overflow:auto"><div class="row between"><b>Спросить ИИ · ${n}</b><button type="button" id="vx">✕</button></div><textarea id="vt" rows="3" placeholder="Напиши или скажи, что узнать"></textarea><div class="row"><button type="button" id="vm">🎤 Говорить</button><button type="button" class="main" id="vs">Спросить</button></div><div id="va" role="status"></div></div>`;
 const g=id=>vBox.querySelector('#'+id),say=t=>g('va').textContent=t;
 g('vx').onclick=vHide;
 g('vm').onclick=()=>vListen(g('vt'),g('vm'),say);
 g('vs').onclick=()=>{const q=g('vt').value.trim(),list=Object.keys(AIP).filter(k=>aiKeys[k]);
  if(!q)return say('Сначала задай вопрос');if(!list.length)return say('Добавь API-ключ: Ещё → ИИ — полный разбор и настройки');
  const prompt='Ты помощник по питанию и тренировкам. Отвечай по-русски, коротко, по данным дневника.\nРаздел: '+n+(tab=='gym'&&gymPage=='group'?', группа '+prog+(open_?', упражнение '+open_:''):'')+'\nСегодня: '+iso(new Date())+'\nЦели: '+JSON.stringify({goal:S.goal,goals:S.goals,pg:S.pg,phase:S.phase})+'\nДневник:\n'+aiData({food:['food'],gym:['gym'],body:['weight','meas']}[tab]||['food','gym','weight','meas'])+(tab=='body'||tab=='more'?labsText():'')+'\nВопрос: '+q;
  g('va').textContent='';list.forEach(async k=>{const d=vEl('div',{textContent:AIP[k][0]+': думает…'});d.style.whiteSpace='pre-wrap';g('va').appendChild(d);try{d.textContent=AIP[k][0]+': '+await aiCall(k,prompt)}catch(e){d.textContent=AIP[k][0]+' не ответила: '+e.message}})};
}
function vHide(){vStop();vBox.hidden=true;vBox.style.display='none'}
function vStop(){if(vRec){const r=vRec;vRec=null;r.stop()}}
// голос: запись и расшифровка через Gemini, иначе распознавание браузера, иначе микрофон клавиатуры
async function vListen(box,b,say){
 if(vRec)return vStop();
 const done=()=>{b.textContent='🎤 Говорить';vRec=null},add=t=>box.value=(box.value+' '+t).trim();
 try{
  if(aiKeys.gemini&&window.MediaRecorder&&navigator.mediaDevices){
   const st=await navigator.mediaDevices.getUserMedia({audio:true}),mr=new MediaRecorder(st),ch=[];
   mr.ondataavailable=e=>ch.push(e.data);
   mr.onstop=async()=>{done();st.getTracks().forEach(t=>t.stop());if(vBox.hidden)return;say('Расшифровываю…');
    try{add(await aiCall('gemini','Запиши речь из аудио. Ответь только текстом.','',await toWav(new Blob(ch,{type:mr.mimeType}))));say('')}catch(e){say('Не расшифровалось: '+e.message)}};
   mr.start();vRec=mr;
  }else{const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)throw Error();
   const r=new R();r.lang='ru-RU';r.onresult=e=>add(e.results[0][0].transcript);r.onerror=()=>say('Не слышу. Нажми на поле и говори через микрофон клавиатуры.');r.onend=done;r.start();vRec=r}
  b.textContent='■ Стоп';say('Говори…');
 }catch(e){done();box.focus();say('Нет доступа к микрофону. Используй микрофон на клавиатуре.')}
}
async function toWav(blob){const A=window.AudioContext||window.webkitAudioContext,c=new A({sampleRate:16000}),d=(await c.decodeAudioData(await blob.arrayBuffer())).getChannelData(0);c.close();
 const v=new DataView(new ArrayBuffer(44+d.length*2)),w=(o,t)=>[...t].forEach((x,i)=>v.setUint8(o+i,x.charCodeAt(0)));
 w(0,'RIFF');v.setUint32(4,36+d.length*2,true);w(8,'WAVEfmt ');[[16,16,4],[20,1,2],[22,1,2],[24,16000,4],[28,32000,4],[32,2,2],[34,16,2]].forEach(([o,x,n])=>n==4?v.setUint32(o,x,true):v.setUint16(o,x,true));w(36,'data');v.setUint32(40,d.length*2,true);
 d.forEach((x,i)=>v.setInt16(44+i*2,Math.max(-1,Math.min(1,x))*32767,true));
 let t='';new Uint8Array(v.buffer).forEach(x=>t+=String.fromCharCode(x));return btoa(t)}
vBtn.onclick=vShow;vBox.style.display='none';document.body.append(vBtn,vBox);

