let phId=0;const LOW=['legs','glutes','calves'];
const view=(v,on,sec=[])=>{const all=[...on,...sec],id='ph'+(++phId),low=all.filter(k=>LOW.includes(k)).length,
 box=all.length&&low==all.length?'104 420 288 604':low?'0 0 496 1024':'20 0 456 500';
 return`<svg viewBox="${box}"><mask id="${id}" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="496" height="1024"><image href="${PIC[v]}" width="496" height="1024"/></mask><image href="${PIC[v]}" width="496" height="1024"/>${all.flatMap(k=>(REG[v][k]||[]).map(q=>`<polygon mask="url(#${id})" class="red ${on.includes(k)?'':'sec'}" points="${q}"/>`)).join('')}</svg>`};
// мышцы упражнения по названию: первое совпавшее правило, первая мышца — главная
const EXM=[[/французск|разгибан(?!.*(ног|спин|гипер))|трицеп/,'triceps'],[/брус/,'triceps chest delts'],
 [/подтяг.*(обратн|узк)/,'back biceps forearms'],[/подтяг/,'back biceps'],[/становая|румынск/,'back glutes legs'],
 [/жим.*ног|присед|выпад|разгибан.*ног|сгибан.*ног/,'legs glutes'],[/икр|носк/,'calves'],[/ягод/,'glutes legs'],
 [/отжим|жим.*(л[её]ж|груд|гантел)|сведен|бабочк/,'chest triceps delts'],[/шраг/,'traps'],[/мах|дельт|плеч|жим/,'delts'],
 [/предплеч|кист|запяст|хват.*вис|^вис/,'forearms'],[/(бицеп|сгибан|молот).*(обратн|молот)|молот/,'biceps forearms'],[/бицеп|сгибан|паук/,'biceps'],
 [/тяга|гипер|широч|спин/,'back biceps'],[/пресс|планк|скручив|подъ[её]м ног|уголок/,'abs'],[/ше[яи]|на лоб|на затыл/,'neck'],[/груд/,'chest']];
const exMus=n=>{const e=exInfo(n);if(e.k&&e.p.length)return e.p;const t=String(n).toLowerCase(),r=EXM.find(x=>x[0].test(t));return r?r[1].split(' '):musOf(prog)};
function exThumb(...names){const on=[...new Set(names.flatMap(exMus))],v=REG[0][on[0]]?0:1;
 return`<span class="thumb">${view(v,on)}</span>`}
const exBig=(...names)=>names.map(exDemo).join('');
function picture(on,sec=[]){
 const all=[...on,...sec],fits=v=>all.every(k=>REG[v][k]),views=!all.length?[0]:all.some(k=>LOW.includes(k))?[0,1]:fits(0)?[0]:fits(1)?[1]:[0,1];
 return`<span class="ph ${views.length>1?'two':''}" role="img" aria-label="${all.map(k=>MUS[k][0]).join(', ')}">${views.map(v=>view(v,on,sec)).join('')}</span>`}
function body(on,sec=[]){
 const m=(k,d)=>`<g class="${on.includes(k)?'hot':sec.includes(k)?'hot sec':'mu'}">${d}</g>`;
 const base=`<g class="bd">${E(50,11,8,10)}<path d="M44 19h12l2 7 17 5-4 30-7 2-3 22 4 8h-30l4-8-3-22-7-2-4-30 17-5z"/>${two(E(22,46,6,17,12)+E(16,72,4.5,17,10)+E(13,93,3.5,6)+E(41,115,8.5,26,4)+E(39,158,5.5,22,3)+E(38,183,6,4))}</g>`;
 const arms=two(E(19,73,4,14,10)),shoulders=two(E(27,34,7.5,7,25));
 const front=base+m('neck','<path d="M45 19h10v7H45z"/>')+m('traps',two('<path d="M44 23l-10 6 10 1z"/>'))+m('delts',shoulders)+m('chest',two(E(41,38,9,7,-8)))+m('biceps',two(E(23,48,4,10,12)))+m('forearms',arms)+m('abs',two('<path d="M43 48h6v9h-6zM43 59h6v9h-6zM43 70h6v12l-6-4z"/>'))+m('obliques',two('<path d="M36 49l6 2v25l-5-8z"/>'))+m('legs',two(E(41,113,7,22,4)))+m('calves',two(E(39,154,3.5,14,3)));
 const back=base+m('neck','<path d="M45 19h10v7H45z"/>')+m('traps','<path d="M50 22l15 9-11 6-4 17-4-17-11-6z"/>')+m('delts',shoulders)+m('back',two('<path d="M33 40l12 4 4 30-10-7-6-17z"/>'))+m('triceps',two(E(22,48,4.5,11,12)))+m('forearms',arms)+m('glutes',two(E(43,91,7,8)))+m('legs',two(E(41,121,6.5,19,4)))+m('calves',two(E(39,152,5,13,3)));
 return`<svg class="sil" viewBox="0 0 200 190" role="img" aria-label="Подсвечены: ${on.map(k=>MUS[k][0]).join(', ')||'нет'}">${front}<g transform="translate(100 0)">${back}</g></svg>`}
const newPreview=()=>picture(newMus.length?newMus:musByText(newGrpName));
function newGroupBox(){return`<div class="card"><div id="musprev">${newPreview()}</div><input id="newgrp" value="${$(newGrpName)}" placeholder="Название группы, например «Руки»" aria-label="Новая мышечная группа"><span class="mut">Мышцы подберутся по названию. Можно выбрать самому:</span><div class="row" style="flex-wrap:wrap">${Object.keys(MUS).map(k=>btn('mus',MUS[k][0],k,'pill '+(newMus.includes(k)?'on':''))).join('')}</div>${btn('side_flag','Подсобная тренировка'+(newSide?' ✓':''),'','pill '+(newSide?'on':''))}<span class="mut">Для шеи, предплечий, планки и т.п. Внутри можно добавлять упражнения «по кругу» без веса и отдыха.</span><div class="row">${btn('addgrp_save','Создать','','main')}${btn('addgrp_open','✕','')}</div></div>`}
document.addEventListener('input',e=>{if(e.target.id!='newgrp')return;newGrpName=e.target.value;const q=document.getElementById('musprev');if(q)q.innerHTML=newPreview()});
function musClick(a,v){
 if(a=='mus'){if(!newMus.length)newMus=musByText(newGrpName);newMus=newMus.includes(v)?newMus.filter(k=>k!=v):[...newMus,v]}
 if(a=='addgrp_open'){newGrpName='';newMus=[]}
 if(a=='addgrp_save'){const n=newGrpName.trim();if(n&&!S.prog[n]){S.muscles=S.muscles||{};if(newMus.length)S.muscles[n]=[...newMus];else delete S.muscles[n]}}
}
function gymList(){
 return`<div class="tiles">${Object.keys(S.prog).map(g=>`<button type="button" class="tile" data-a="prog" data-v="${$(g)}">${picture(musOf(g))}<b>${$(g)}</b><span class="mut">${S.sideG&&S.sideG[g]?'подсобная · ':''}${S.prog[g].length} упр.</span></button>`).join('')}</div>
 
 ${addingGrp?newGroupBox():btn('addgrp_open','+ Группа')}`}
function gymListOld(){return Object.keys(S.prog).map(g=>`<button type="button" class="card" data-a="prog" data-v="${$(g)}" style="text-align:left"><div class="row between"><h2 class="xt">${$(g)}</h2><span class="mut">${S.prog[g].length} упр. ›</span></div></button>`).join('')
 +`<button type="button" class="card" data-a="gpage" data-v="side" style="text-align:left"><div class="row between"><h2 class="xt">Подсобная тренировка</h2><span>›</span></div></button>`
 +(addingGrp?`<div class="row"><input id="newgrp" placeholder="Название группы" aria-label="Новая мышечная группа" style="flex:1">${btn('addgrp_save','Создать','','main')}${btn('addgrp_open','✕','')}</div>`:btn('addgrp_open','+ Группа'))}
// тему применяем только здесь: ей нужны PIC из 06-images.js
applySkin();
