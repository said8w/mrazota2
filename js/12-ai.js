// AI: ключи моделей хранятся только на сервере; адрес и токен приложения — отдельно и не попадают в копию дневника
let aiCfg={url:'',token:''},aiModels=[],aiOff={},aiRes=[],aiPick=null,aiText='',aiW='',aiImg='',aiNote='',aiSet=false,aiBusy=false;
try{aiCfg=JSON.parse(localStorage.getItem('irontoon_ai_cfg'))||aiCfg}catch(e){}
const AIF=[['name','Название'],['weight','Вес, г'],['kcal','Калории'],['protein','Белки'],['fat','Жиры'],['carbs','Углеводы']];
const AIP={gemini:['Gemini','gemini-flash-latest'],openai:['ChatGPT','gpt-6.2-sol'],anthropic:['Claude','claude-sonnet-5-5']};
let aiKeys={};try{aiKeys=JSON.parse(localStorage.getItem('irontoon_ai_keys'))||{}}catch(e){}
const aiList=()=>{aiModels=Object.keys(AIP).filter(k=>aiKeys[k]).map(k=>({id:k,name:AIP[k][0],enabled:true}))};aiList();
async function aiPost(url,headers,body){const c=new AbortController(),tm=setTimeout(()=>c.abort(),90000);
 try{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(body),signal:c.signal}),j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.error&&j.error.message||'ошибка '+r.status);return j}finally{clearTimeout(tm)}}
async function aiCall(id,text,img,wav){const key=aiKeys[id],model=AIP[id][1];
 if(id=='gemini'){const parts=[{text}];if(img)parts.push({inline_data:{mime_type:'image/jpeg',data:img}});if(wav)parts.push({inline_data:{mime_type:'audio/wav',data:wav}});
  const j=await aiPost(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,{'x-goog-api-key':key},{contents:[{parts}]});return j.candidates[0].content.parts.map(p=>p.text||'').join('')}
 if(id=='openai'){const j=await aiPost('https://api.openai.com/v1/chat/completions',{Authorization:'Bearer '+key},{model,messages:[{role:'user',content:[{type:'text',text},...(img?[{type:'image_url',image_url:{url:'data:image/jpeg;base64,'+img}}]:[])]}]});return j.choices[0].message.content}
 const j=await aiPost('https://api.anthropic.com/v1/messages',{'x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},{model,max_tokens:4000,messages:[{role:'user',content:[...(img?[{type:'image',source:{type:'base64',media_type:'image/jpeg',data:img}}]:[]),{type:'text',text}]}]});return j.content.map(p=>p.text||'').join('')
}
async function aiApi(path,method,b){
 if(path=='/ask')return{answer:await aiCall(b.modelId,b.prompt)};
 const t=await aiCall(b.modelId,`Оцени блюдо по фото и описанию. Ответь только JSON: {"name":"","weight":0,"kcal":0,"protein":0,"fat":0,"carbs":0,"ingredients":[],"explanation":"","uncertainty":""}. На всю порцию, по-русски. Неизвестные вес, состав, масло укажи в uncertainty, чего оценить нельзя — null.\nВес: ${b.weight||'не указан'}\nОписание: ${b.text||'нет'}`,b.image);
 const j=JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1));['weight','kcal','protein','fat','carbs'].forEach(k=>j[k]=j[k]==null||!(+j[k]>=0)?null:Math.round(j[k]*10)/10);return j}
const aiDraw=()=>{if(document.querySelector('[data-aihere]'))render()};
async function aiDo(fn){try{await fn()}catch(e){aiNote='Ошибка: '+e.message}aiDraw()}
const aiLoad=()=>aiDo(async()=>{aiModels=await aiApi('/models')});
const inp=(id,l,v,t)=>`<label class="mut">${l}<input id="${id}" type="${t||'text'}" value="${$(v==null?'':v)}"></label>`;
function aiRun(){
 const list=aiModels.filter(m=>m.enabled&&!aiOff[m.id]);
 if(!list.length){aiNote='Нет выбранных моделей';return}
 if(!aiImg&&!aiText.trim()){aiNote='Добавь фото или описание';return}
 const input={text:aiText,weight:aiW,image:aiImg};aiPick=null;aiNote='';aiBusy=list.length;
 aiRes=list.map(m=>({title:m.name,wait:true}));
 const res=aiRes;
 list.forEach(async(m,i)=>{ // каждая модель получает только исходные данные
  try{Object.assign(res[i],await aiApi('/analyze','POST',{modelId:m.id,...input}))}catch(e){res[i].error=e.message}
  res[i].wait=false;if(res===aiRes){aiBusy--;aiDraw()}
 });
}
function aiFood(){
 const d=date,f=S.food[d],mine=f?f.ex.map((e,i)=>[e,i]).filter(x=>x[0].ai):[];
 const v=x=>x==null?'?':x;
 return`<div data-aihere>${aiModels.some(m=>m.enabled)?'':btn('aigoset','Сначала подключи нейросеть →')}
 <label class="mut">Сфотографировать еду<input type="file" id="aicam" accept="image/*" capture="environment"></label>
 <label class="mut">Выбрать из галереи<input type="file" id="aigal" accept="image/*"></label>
 ${aiImg?`<img src="data:image/jpeg;base64,${aiImg}" alt="Фото блюда" style="max-height:200px;object-fit:contain">${btn('aiclr','Убрать фото')}`:''}
 <textarea id="aitext" rows="4" placeholder="Состав, способ приготовления, масло, соусы" aria-label="Описание">${$(aiText)}</textarea>
 ${inp('aiw','Вес, г (если знаешь)',aiW,'number')}
 <div class="row" style="flex-wrap:wrap">${aiModels.filter(m=>m.enabled).map(m=>btn('aisel',(aiOff[m.id]?'':'✓ ')+$(m.name),m.id,'pill')).join('')}</div>
 ${btn('aigo',aiBusy?'Анализирую…':'Анализировать','','main')}
 ${aiNote?`<div role="status">${$(aiNote)}</div>`:''}
 ${aiRes.length>1?`<div class="card" style="overflow-x:auto"><table style="width:100%;text-align:right"><tr><th style="text-align:left">Модель</th><th>ккал</th><th>Б</th><th>Ж</th><th>У</th></tr>${aiRes.filter(r=>!r.wait&&!r.error).map(r=>`<tr><td style="text-align:left">${$(r.title)}</td><td>${v(r.kcal)}</td><td>${v(r.protein)}</td><td>${v(r.fat)}</td><td>${v(r.carbs)}</td></tr>`).join('')}</table></div>`:''}
 ${aiRes.map((r,i)=>`<div class="card"><b>${$(r.title)}</b>${r.wait?'<div class="mut">Жду ответ…</div>':r.error?`<div>Не ответила: ${$(r.error)}</div>`:`
  <div>${$(r.name)}, ${v(r.weight)} г</div><div><b>${v(r.kcal)} ккал</b> · Б ${v(r.protein)} · Ж ${v(r.fat)} · У ${v(r.carbs)}</div>
  <details><summary>Объяснение</summary><div>Ингредиенты: ${$([].concat(r.ingredients||[]).join(', '))}</div><div>${$(r.explanation||'')}</div></details>
  <div class="mut">${$(r.uncertainty||'')}</div>${btn('aipick','Выбрать',i)}`}</div>`).join('')}
 ${aiPick?`<div class="card"><h2 class="xt">Проверь перед записью</h2>${AIF.map(([k,l])=>inp('aie_'+k,l,aiPick[k],k=='name'?'text':'number')).join('')}
  ${btn('aiadd',aiPick.at==null?'Добавить в дневник':'Сохранить изменения','','main')}${btn('aicancel','Отмена')}</div>`:''}
 ${mine.length?`<div class="card"><b>Записано через AI за ${dmy(d)}</b>${mine.map(([e,i])=>`<div class="row between"><span>${$(e.n)}: ${e.m[0]} ккал</span><span class="row">${btn('aiedit','Изменить',i,'pill')}${btn('aidel',ask=='ai'+i?'Точно?':'Отменить',i,'pill')}</span></div>`).join('')}</div>`:''}
 </div>`;
}
function aiSettings(){return`<div class="card"><h2 class="xt">Ключи нейросетей</h2>${Object.keys(AIP).map(k=>`<label class="mut">${AIP[k][0]} ${aiKeys[k]?'✓ подключено':''}<input id="aik_${k}" type="password" placeholder="Вставь API-ключ" autocomplete="off"></label>${aiKeys[k]?btn('airm',ask=='rm'+k?'Точно удалить?':'Удалить ключ '+AIP[k][0],k,'pill'):''}`).join('')}${btn('aisave','Сохранить','','main')}${aiNote?`<div role="status">${$(aiNote)}</div>`:''}<div class="mut">Ключи лежат только в этом телефоне и в копию дневника не попадают.</div></div>`}
let aiFull=false,aiSpan='month',aiTalk={};
function aiData(cats){const c=moreCats,sp=moreSpan;moreCats=new Set(cats);moreSpan=aiSpan;const t=buildMoreExport();moreCats=c;moreSpan=sp;return t.slice(-60000)}
const AIS={dyn:['ИИ: разбор динамики',['gym'],'Разбери прогресс по выбранным упражнениям: веса, повторы, отказы, частота. Что делать дальше.'],gym:['ИИ-тренер',['gym'],'Разбери мои тренировки: прогресс, слабые места, что делать дальше.'],body:['ИИ: разбор веса и замеров',['weight','meas'],'Разбери динамику веса и замеров.'],all:['Полный разбор',['food','gym','weight','meas'],'Сделай полный разбор: питание, тренировки, вес и замеры. Что идёт хорошо, что плохо, что изменить.']};
function aiAsk(k){const t=aiTalk[k]||(aiTalk[k]={q:'',ans:[]}),on=aiModels.filter(m=>m.enabled);
 return`<div class="card" data-aihere><h2 class="xt">${AIS[k][0]}</h2>
 <label class="mut">Период<select id="aispan">${[['week','Неделя'],['month','Месяц'],['3month','3 месяца'],['all','Всё время']].map(([v,l])=>`<option value="${v}" ${aiSpan==v?'selected':''}>${l}</option>`).join('')}</select></label>
 <textarea id="aiq_${k}" rows="2" placeholder="Свой вопрос (можно оставить пустым)" aria-label="Вопрос ИИ">${$(t.q)}</textarea>
 <div class="row" style="flex-wrap:wrap">${on.map(m=>btn('aisel',(aiOff[m.id]?'':'✓ ')+$(m.name),m.id,'pill')).join('')}</div>
 ${on.length?btn('aiask','Спросить ИИ',k,'main'):btn('aigoset','Подключить нейросеть →')}
 ${t.ans.map(r=>`<div><b>${$(r.title)}</b><div style="white-space:pre-wrap">${$(r.wait?'Думает…':r.error?'Не ответила: '+r.error:r.answer)}</div></div>`).join('')}</div>`}
const aiShow={};
const aiMini=k=>aiShow[k]?btn('aiat','Свернуть ИИ',k)+aiAsk(k):btn('aiat',AIS[k][0]+' ▸',k);
function dynData(){const ex=dynEx==='ALL'?getAvailableGroupExercises():[dynEx],n={week:7,month:31,'3month':92,all:1e5}[aiSpan],from=Date.now()-n*864e5;
 return 'Формат подхода: [вес, повторы, …]\n'+Object.keys(S.gym).sort().filter(d=>Date.parse(d)>=from).map(d=>{const r=ex.filter(e=>S.gym[d][e]).map(e=>e+': '+JSON.stringify(S.gym[d][e]));return r.length?d+' '+r.join('; '):''}).filter(Boolean).join('\n').slice(-60000)}
function aiSend(k){const t=aiTalk[k],list=aiModels.filter(m=>m.enabled&&!aiOff[m.id]);
 const prompt='Ты спортивный помощник. Отвечай по-русски, коротко и по делу, только по этим данным; чего не хватает — скажи прямо.\nЗадача: '+(t.q.trim()||AIS[k][2])+'\nСегодня: '+iso(new Date())+'\nЦели и фаза: '+JSON.stringify({goal:S.goal,goals:S.goals,pg:S.pg,phase:S.phase})+'\nДневник:\n'+(k=='dyn'?dynData():aiData(AIS[k][1]))+(k=='body'||k=='all'?labsText():'');
 t.ans=list.map(m=>({title:m.name,wait:true}));const res=t.ans;
 list.forEach(async(m,i)=>{try{Object.assign(res[i],await aiApi('/ask','POST',{modelId:m.id,prompt}))}catch(e){res[i].error=e.message}res[i].wait=false;aiDraw()});
}
function vAiFull(){return`${btn('aiclose','← Назад')}${aiAsk('all')}<div data-aihere>${aiSettings()}</div>`}
document.addEventListener('input',e=>{const id=e.target.id;if(id.startsWith('aiq_'))aiTalk[id.slice(4)].q=e.target.value});
document.addEventListener('change',e=>{if(e.target.id=='aispan')aiSpan=e.target.value});
function aiClick(a,v,was){
 if(!a.startsWith('ai'))return;
 const el=id=>document.getElementById(id),m=aiModels.find(q=>q.id===v),d=date;
 if(a=='aiopen')aiFull=true;
 if(a=='aiat')aiShow[v]=!aiShow[v];
 if(a=='aiclose')aiFull=false;
 if(a=='aigoset'){tabDate[tab]=date;tab='more';date=tabDate.more||iso(new Date());panel=null;aiFull=true;aiSet=true}
 if(a=='aiask')aiSend(v);
 if(a=='aiset')aiSet=!aiSet;
 if(a=='aiclr')aiImg='';
 if(a=='aisel')aiOff[v]=!aiOff[v];
 if(a=='aigo'&&!aiBusy)aiRun();
 if(a=='aipick')aiPick={...aiRes[+v]};
 if(a=='aicancel')aiPick=null;
 if(a=='aiadd'){const g=k=>el('aie_'+k).value.trim(),n=g('name'),nums=['kcal','protein','fat','carbs'].map(k=>g(k)===''?NaN:+g(k));
  if(!n||nums.some(x=>!(x>=0))){aiNote='Заполни название и КБЖУ';AIF.forEach(([k])=>aiPick[k]=g(k));return}
  const e={n:n+(g('weight')?', '+g('weight')+' г':''),m:nums,ai:{name:n,weight:g('weight')}};
  const list=(S.food[d]||(S.food[d]=blank())).ex;if(aiPick.at==null)list.push(e);else list[aiPick.at]=e;aiPick=null;aiRes=[];aiText=aiW=aiImg=aiNote='';panel=null}
 if(a=='aiedit'){const e=S.food[d].ex[+v];aiPick={at:+v,name:e.ai.name,weight:e.ai.weight,kcal:e.m[0],protein:e.m[1],fat:e.m[2],carbs:e.m[3]}}
 if(a=='aidel'){if(was=='ai'+v){S.food[d].ex.splice(+v,1);aiPick=null}else ask='ai'+v}
 if(a=='aisave'||(a=='airm'&&was=='rm'+v)){if(a=='airm')delete aiKeys[v];else Object.keys(AIP).forEach(k=>{const x=el('aik_'+k).value.trim();if(x)aiKeys[k]=x});
  try{localStorage.setItem('irontoon_ai_keys',JSON.stringify(aiKeys));aiNote='Сохранено'}catch(e){aiNote='Не удалось сохранить'}aiList()}
 else if(a=='airm')ask='rm'+v;
}
document.addEventListener('input',e=>{if(e.target.id=='aitext')aiText=e.target.value;if(e.target.id=='aiw')aiW=e.target.value});
document.addEventListener('change',e=>{if(e.target.id!='aicam'&&e.target.id!='aigal')return;const f=e.target.files[0];if(!f)return;
 const u=URL.createObjectURL(f),im=new Image();
 im.onload=()=>{const k=Math.min(1,1280/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);aiImg=c.toDataURL('image/jpeg',.82).split(',')[1];URL.revokeObjectURL(u);aiDraw()};
 im.onerror=()=>{aiNote='Не удалось открыть фото';aiDraw()};im.src=u});

