function head(){const g=goals(),now=iso(new Date()),t=totals(S.food[now]||blank()),w=S.body.filter(b=>b.w),l=w[w.length-1],f=w[0],hr=new Date().getHours();
 const col=(tab,lab,val,sub,pct,k,st)=>`<button type="button" data-a="${tab=='body'?'tab':'tab'}" data-v="${tab}" class="stt ${st||''}"><span class="mut">${lab}</span><b>${val}</b><span class="bar ${k}"><i style="width:${Math.min(100,pct)}%"></i></span><span class="mut">${sub}</span>${st=='ok'?'<em class="stb">✓</em>':st=='late'?'<em class="stb">!</em>':st=='over'?'<em class="stb">↑</em>':''}</button>`;
 const wp=S.goal&&f&&f.w>S.goal?Math.max(0,(f.w-l.w)/(f.w-S.goal)*100):0;
 // статус: добито — зелёная галочка; не добито — просто остаток, а с 18:00 красный «добрать»; перебор калорий — оранжевый
 const stat=(v,norm,unit,isK)=>{const d=Math.round(norm-v);if(v>=norm*.97&&!(isK&&v>norm*1.05))return['ok',isK?'норма добита':'белок добит'];if(isK&&v>norm*1.05)return['over','сверх нормы +'+Math.abs(d)+' '+unit];if(hr>=18)return['late','добрать '+d+' '+unit];return['','осталось '+d+' '+unit]};
 const sk=stat(t[0],g.k,'ккал',true),sp=stat(t[1],g.p,'г',false);
 return`<header class="card"><div class="stats">${l?col('body',l.d==now?'Вес, кг':'Вес на '+dm(l.d),l.w,(l.w>f.w?'+':'−')+r1(Math.abs(l.w-f.w))+' с '+dm(f.d),wp,''):''}${col('food','Ккал',Math.round(t[0]),sk[1]+' · из '+g.k,t[0]/g.k*100,'k',sk[0])}${col('food','Белок, г',Math.round(t[1]),sp[1]+' · из '+g.p,t[1]/g.p*100,'',sp[0])}</div></header>`}
function preview(){const d=S.dishes[sel],g=num(grams);return d&&g?`${g} ${unit} = ${Math.round(d.kcal*g/100)} ккал, белок ${r1(d.prot*g/100)}, жиры ${r1(d.fat*g/100)}, угли ${r1(d.carb*g/100)}`:d?`На 100 ${unit}: ${d.kcal} ккал, белок ${d.prot}, жиры ${d.fat}, угли ${d.carb}`:''}
const four=()=>`<div class="grid2">${['Ккал','Белки','Жиры','Угли'].map((l,i)=>`<label class="mut">${l}<input id="m${i}" inputmode="decimal"></label>`).join('')}</div>`;
function addBox(){if(!panel)return btn('panel','+ Добавить еду','pick','main');
 const tabs=`<div class="row">${[['pick','Из списка'],['new','Новое блюдо'],['once','Разово'],['ai','ИИ 📷']].map(([k,l])=>btn('panel',l,k,panel==k?'on':'')).join('')}</div>`;
 const body=panel=='ai'?aiFood():panel=='pick'?(S.dishes.length?`<select id="dishsel" aria-label="Блюдо"><option value="">Выбери блюдо…</option>${S.dishes.map((d,i)=>`<option value="${i}" ${sel===String(i)?'selected':''}>${$(d.name)}</option>`).join('')}</select>${S.dishes[sel]?`<div class="unit-row">${btn('unit','Граммы (г)','г',unit=='г'?'on':'')}${btn('unit','Миллилитры (мл)','мл',unit=='мл'?'on':'')}</div><input id="grams" inputmode="decimal" placeholder="${unit=='мл'?'Сколько мл?':'Сколько грамм?'}" aria-label="Сколько ${unit=='мл'?'мл':'грамм'}" value="${$(grams)}"><div class="mut" id="prev">${preview()}</div>${btn('adddish','Добавить','','main')}${btn('deldish',ask=='dd'?'Точно удалить из списка?':'Удалить блюдо из списка')}`:''}`:'<div class="mut">Список пуст, добавь новое блюдо.</div>')
 :panel=='new'?`<input id="fn" placeholder="Название блюда" aria-label="Название блюда"><div class="unit-row">${btn('unit','Еда, г','г',unit=='г'?'on':'')}${btn('unit','Напиток, мл','мл',unit=='мл'?'on':'')}</div><div class="mut">КБЖУ на 100 ${unit}</div>${four()}${btn('savedish','Сохранить в список','','main')}`
 :`<textarea id="paste" rows="2" placeholder="Плов 650 | 30 | 25 | 70" aria-label="КБЖУ порции в любом формате">${$(paste)}</textarea><div id="pinfo">${pasteInfo()||'<span class="mut">Пиши или вставляй как угодно: ккал, белки, жиры, углеводы за всю порцию.</span>'}</div>${btn('addpaste','Засчитать','','main')}${btn('copyq','Скопировать запрос для нейросети')}<div class="mut" id="qtext">${PROMPT}</div>`;
 return tabs+body+`<div role="status">${msg}</div>`+btn('panel','Закрыть','')}
let exWas=false,exY=0;
function render(){document.getElementById('root').className=S.look||'sand';applyUI();
  const topNav=`<nav class="top-nav" aria-label="Разделы">${[['food','Еда'],['gym','Трени'],['body','Тело'],['more','Ещё']].map(([k,l])=>btn('tab',l,k,k==tab?'on':'')).join('')}</nav>`;
 const full=tab=='gym'&&gymPage=='group'&&gymSub=='log'&&(S.prog[prog]||[]).includes(open_);if(full&&!exWas)exY=scrollY;
  document.getElementById('root').classList.toggle('exfull',full);
  document.getElementById('app').innerHTML=full?vGymLog():topNav+(tab=='food'?trStrip()+head():'')+(ok?'':'<div class="card pink">Браузер не даёт сохранять, записи пропадут.</div>')+{gym:vGym,food:vFood,body:vBody,more:vMore,}[tab]();if(full!==exWas){scrollTo(0,full?0:exY);exWas=full}}
document.addEventListener('input',e=>{const t=e.target;if(t.id==='rem_time'&&t.value){S.rem=remCfg();S.rem.time=t.value;save();scheduleReminders();return}
 if(t.dataset&&t.dataset.ui){setUI(t.dataset.ui,t.value);return}
 if(t.id=='ds2'){dsEx2=t.value;return}
 if(t.id=='gnote'){setDayMeta(date,{note:t.value});save();return}
 if(t.id=='exq'){exCustom=t.value;const o=document.getElementById('exout');if(o)o.value=buildExportText();return}
 if(t.id=='more_from'){moreFrom=t.value;const o=document.getElementById('moreout');if(o)o.value=buildMoreExport();return}
 if(t.id=='more_to'){moreTo=t.value;const o=document.getElementById('moreout');if(o)o.value=buildMoreExport();return}
 if(t.id=='paste'){paste=t.value;document.getElementById('pinfo').innerHTML=pasteInfo()}else if(t.id=='mg'){mg=t.value}else if(t.id=='grams'){grams=t.value;document.getElementById('prev').textContent=preview()}else if(t.dataset.cur){cur[t.dataset.cur]=num(t.value)}else if(t.dataset.dscur){dsCur[t.dataset.dscur]=num(t.value)}else if(t.dataset.sh){const[i,k]=t.dataset.sh.split('_');day().sh[i][k]=num(t.value);save()}else if(t.id=='goal'&&num(t.value)){S.goal=num(t.value);save()}});
