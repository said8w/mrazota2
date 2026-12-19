const UI_FONTS={nunito:"Nunito,ui-rounded,system-ui,sans-serif",sys:"system-ui,-apple-system,'Segoe UI',Roboto,sans-serif",serif:"Georgia,'Times New Roman',serif",mono:"ui-monospace,'SF Mono',Menlo,Consolas,monospace",narrow:"'Arial Narrow','Roboto Condensed',sans-serif-condensed,Arial,sans-serif",round:"ui-rounded,'Trebuchet MS','Segoe UI',sans-serif"};
const UI_SH_C={none:'none',soft:'0 4px 16px rgba(10,20,50,.12)',strong:'0 10px 28px rgba(10,20,50,.3)',hard:'0 5px 0 var(--ink)',glow:'0 8px 24px color-mix(in srgb,var(--acc) 50%,transparent)'};
const UI_SH_B={none:'none',soft:'0 2px 6px rgba(10,20,50,.18)',strong:'0 6px 14px rgba(10,20,50,.34)',hard:'0 4px 0 rgba(0,0,0,.38)',glow:'0 4px 14px color-mix(in srgb,var(--acc) 55%,transparent)'};
const UI_DEF={bri:100,con:100,sat:100,hue:0};
function hexLum(h){const n=parseInt(h.slice(1),16),r=n>>16&255,g=n>>8&255,b=n&255;return(0.299*r+0.587*g+0.114*b)/255}
function themeCSS(){
 let el=document.getElementById('thcss');if(!el){el=document.createElement('style');el.id='thcss';document.head.appendChild(el)}
 const u=S.ui||{},v={};
 if(S.th&&S.look){for(const sh of document.styleSheets){try{for(const q of sh.cssRules)if(q.selectorText&&q.selectorText.split(',').some(x=>x.trim()=='.'+S.look||x.trim()==':root .'+S.look))for(const p of q.style)if(p.startsWith('--'))v[p]=q.style.getPropertyValue(p)}catch(e){}}}
 if(u.acc){v['--acc']=u.acc;v['--on']=hexLum(u.acc)>.62?'#1d1208':'#fff'}
 for(const k of['bg','card','ink'])if(u[k])v['--'+k]=u[k];
 const d=Object.entries(v).map(([k,x])=>k+':'+x+'!important').join(';');let c='';
 if(d){c='html[class] body,html[class] body *{'+d+'}';
  if(v['--bg'])c+='html[class] body{background:var(--bg)!important;color:var(--ink)!important}';
  if(v['--card'])c+='html[class] body #root .card,html[class] body #root nav.top-nav{background:var(--card)!important;color:var(--ink)!important}';
  if(v['--acc'])c+='html[class] body #root button.on,html[class] body #root button.main{background:var(--acc)!important;color:var(--on)!important}html[class] body #root nav.top-nav button.on{background:transparent!important;color:var(--acc)!important}';}
 if(UI_SH_C[u.csh])c+='html body #root[data-csh] .card{box-shadow:var(--csh)!important}';
 if(UI_SH_B[u.bsh])c+='html body #root[data-bsh] button{box-shadow:var(--bsh)!important}';
 if(u.rad=='s'||u.rad=='r')c+='html body #root[data-rad] .card,html body #root[data-rad] button,html body #root[data-rad] input,html body #root[data-rad] select{border-radius:'+(u.rad=='s'?'6px':'24px')+'!important;clip-path:none!important}';
 el.textContent=c}
function applyUI(){
 const u=S.ui||{},r=document.getElementById('root');if(!r)return;
 document.documentElement.setAttribute('data-lay','');
 const st=r.style,set=(k,v)=>v?st.setProperty(k,v):st.removeProperty(k),attr=(k,v)=>v?r.setAttribute(k,v):r.removeAttribute(k);
 set('--ff',UI_FONTS[u.font]||'');
 set('--acc',u.acc||'');set('--on',u.acc?(hexLum(u.acc)>.62?'#1d1208':'#fff'):'');
 set('--bg',u.bg||'');set('--card',u.card||'');set('--ink',u.ink||'');
 attr('data-csh',UI_SH_C[u.csh]?u.csh:'');set('--csh',UI_SH_C[u.csh]||'');
 attr('data-bsh',UI_SH_B[u.bsh]?u.bsh:'');set('--bsh',UI_SH_B[u.bsh]||'');
 attr('data-rad',u.rad==='s'||u.rad==='r'?u.rad:'');
 const b=+u.bri||100,c=+u.con||100,sa=+u.sat||100,h=+u.hue||0,f=[];
 if(b!==100)f.push('brightness('+b+'%)');if(c!==100)f.push('contrast('+c+'%)');if(sa!==100)f.push('saturate('+sa+'%)');if(h)f.push('hue-rotate('+h+'deg)');
 document.documentElement.style.filter=f.join(' ');themeCSS();
 const app=document.getElementById('app');if(app){const z=u.size&&u.size!=='100'?(+u.size/100):'';app.style.zoom=z;document.documentElement.style.setProperty('--z',z||1);app.style.boxSizing=z?'border-box':'';app.style.marginLeft=app.style.marginRight=z?'0':'';app.style.maxWidth=z?'none':'';app.style.width=z?'min(100%,'+(468/z)+'px)':''}
}
function setUI(k,v){S.ui=S.ui||{};S.ui[k]=v;applyUI();save();const el=document.getElementById('uiv_'+k);if(el)el.textContent=v+(k==='hue'?'°':'%')}
function cssHex(prop,kind){
 try{const r=document.getElementById('root'),d=document.createElement('div');d.style[kind]='var('+prop+')';r.appendChild(d);const c=getComputedStyle(d)[kind];d.remove();const m=c.match(/\d+(\.\d+)?/g);if(!m||m.length<3)return'#888888';if(m.length>3&&+m[3]===0)return'#888888';return'#'+m.slice(0,3).map(x=>Math.round(+x).toString(16).padStart(2,'0')).join('')}catch(e){return'#888888'}
}
function uiCards(){
 const u=S.ui||{};
 const ob=(k,val,label,cur,st='')=>`<button type="button" data-a="ui" data-v="${k}:${val}" class="${(cur||'def')===val?'on':''}" style="${st}">${label}</button>`;
 const sl=(k,label,min,max,step,unit)=>{const cur=+u[k]||(k==='hue'?+u[k]||0:UI_DEF[k]);return`<label class="mut"><span class="row between"><span>${label}</span><b id="uiv_${k}">${cur}${unit}</b></span><input type="range" data-ui="${k}" min="${min}" max="${max}" step="${step}" value="${cur}" aria-label="${label}"></label>`};
 const shOpts=k=>[['def','Стандарт'],['none','Нет'],['soft','Мягкие'],['strong','Сильные'],['hard','Объёмные'],['glow','Цветные']].map(([v,l])=>ob(k,v,l,u[k])).join('');
 const sw=['#e8590c','#e03131','#d6336c','#9c36b5','#7048e8','#1c7ed6','#0c8599','#2f9e44','#f08c00','#343a40'].map(c=>`<button type="button" data-a="ui" data-v="acc:${c}" class="${u.acc===c?'on':''}" style="background:${c}" aria-label="Акцент ${c}"></button>`).join('');
 return`<div class="card acc ${moreOpen==='font'?'open':''}">
  <button type="button" data-a="moreopen" data-v="font" class="acc-head ${moreOpen==='font'?'on':''}"><div class="row between"><h2>Шрифт и размер</h2><span>${moreOpen==='font'?'Свернуть ▲':'▼'}</span></div>${moreOpen==='font'?'':`<div class="mut">на всё приложение</div>`}</button>
  <div class="ui-sub">Шрифт</div>
  <div class="compact-grid3">${[['def','Nunito'],['sys','Системный'],['serif','С засечками'],['mono','Моно'],['narrow','Узкий'],['round','Мягкий']].map(([v,l])=>{const key=v==='def'?'nunito':v;return ob('font',v,l,u.font&&u.font!=='nunito'?u.font:'def','font-family:'+UI_FONTS[key])}).join('')}</div>
  <div class="ui-sub">Размер интерфейса</div>
  <div class="compact-grid5">${[['80','80%'],['90','90%'],['100','100%'],['110','110%'],['120','120%']].map(([v,l])=>ob('size',v,l,u.size||'100')).join('')}</div>
 </div>
 <div class="card acc ${moreOpen==='light'?'open':''}">
  <button type="button" data-a="moreopen" data-v="light" class="acc-head ${moreOpen==='light'?'on':''}"><div class="row between"><h2>Свет и цвета</h2><span>${moreOpen==='light'?'Свернуть ▲':'▼'}</span></div>${moreOpen==='light'?'':`<div class="mut">для любой темы</div>`}</button>
  ${sl('bri','Яркость',80,120,5,'%')}
  ${sl('con','Контраст',80,130,5,'%')}
  ${sl('sat','Насыщенность',50,150,5,'%')}
  ${sl('hue','Сдвиг оттенка',-40,40,5,'°')}
  <div class="ui-sub">Акцентный цвет</div>
  <div class="swatches">${sw}</div>
  <div class="grid2">
   <label class="mut">Акцент<input type="color" data-ui="acc" value="${u.acc||cssHex('--acc','color')}"></label>
   <label class="mut">Фон<input type="color" data-ui="bg" value="${u.bg||cssHex('--bg','backgroundColor')}"></label>
   <label class="mut">Карточки<input type="color" data-ui="card" value="${u.card||cssHex('--card','backgroundColor')}"></label>
   <label class="mut">Текст<input type="color" data-ui="ink" value="${u.ink||cssHex('--ink','color')}"></label>
  </div>
 </div>
 <div class="card acc ${moreOpen==='shadow'?'open':''}">
  <button type="button" data-a="moreopen" data-v="shadow" class="acc-head ${moreOpen==='shadow'?'on':''}"><div class="row between"><h2>Тени и формы</h2><span>${moreOpen==='shadow'?'Свернуть ▲':'▼'}</span></div>${moreOpen==='shadow'?'':`<div class="mut">кнопки и карточки</div>`}</button>
  <div class="ui-sub">Тень кнопок</div>
  <div class="compact-grid3">${shOpts('bsh')}</div>
  <div class="ui-sub">Тень карточек</div>
  <div class="compact-grid3">${shOpts('csh')}</div>
  <div class="ui-sub">Скругление</div>
  <div class="compact-grid3">${[['s','Острые'],['def','Стандарт'],['r','Круглые']].map(([v,l])=>ob('rad',v,l,u.rad)).join('')}</div>
  ${btn('ui_reset','Сбросить оформление','','pink')}
 </div>`;
}

