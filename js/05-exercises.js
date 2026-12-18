let gymPage='',avgSpan='5w';
// Движок упражнений: название -> движение, главные и вспомогательные мышцы
// кадр: голова, плечо, локоть, кисть, таз, колено, стопа; два кадра = начало и конец
const STAND='50,28 50,44 56,56 50,56 50,74 52,92';
function exInfo(n){const t=n.toLowerCase(),narrow=/узк/.test(t),rev=/обратн|молот/.test(t);
 const R=(k,p,q)=>({k,p,q:q||[]});
 if(/брус/.test(t))return/груд|широк|наклон/.test(t)?R('dips',['chest'],['triceps','delts']):narrow||/трицеп/.test(t)?R('dips',['triceps'],['chest','delts']):R('dips',['triceps','chest'],['delts']);
 if(/подтяг/.test(t))return rev?R('pull',['back','biceps'],['forearms']):R('pull',['back'],['biceps','forearms']);
 if(/француз|разгиб/.test(t)&&!/ног/.test(t))return R('ext',['triceps'],['forearms']);
 if(/бицеп|сгиб|молот|паук/.test(t)&&!/ног|кист/.test(t))return rev?R('curl',['forearms','biceps']):R('curl',['biceps'],['forearms']);
 if(/мах|разводк|средн[а-я]* дельт/.test(t))return R('raise',['delts'],['traps']);
 if(/отжим/.test(t))return narrow?R('pushup',['triceps'],['chest','delts']):R('pushup',['chest'],['triceps','delts','abs']);
 if(/присед|выпад/.test(t))return R('squat',['legs','glutes'],['calves','abs']);
 if(/икр|носк/.test(t))return R('calf',['calves']);
 if(/пресс|скручив|планк/.test(t)&&!/жим л|гантел|штанг/.test(t))return/кос|боков/.test(t)?R('crunch',['obliques'],['abs']):R('crunch',['abs'],['obliques']);
 if(/станов|румын/.test(t))return R('row',['back','glutes'],['legs','traps']);
 if(/тяга/.test(t))return R('row',['back'],['biceps','traps']);
 if(/жим/.test(t)&&/стоя|сидя|арнольд|армейск/.test(t))return R('press',['delts'],['triceps','traps']);
 if(/жим л|жим штанг|жим гантел|груд/.test(t))return narrow?R('bench',['triceps'],['chest','delts']):R('bench',['chest'],['triceps','delts']);
 if(/жим/.test(t))return R('press',['delts'],['triceps','traps']);
 return R('',musByText(t))}
function exDemo(n){const e=exInfo(n);if(!e.p.length)return'';const names=a=>a.map(k=>MUS[k][0]).join(', ');
 return`<div class="demo">${picture(e.p,e.q)}<div class="mut">Главные: ${names(e.p)}${e.q.length?' · помогают: '+names(e.q):''}</div></div>`}
function gymSummary(){const list=S.prog[prog]||[],st=list.map(state),done=st.filter(x=>x[1]!='не начато').length,won=st.filter(x=>x[0]=='green').length,sum=sessionSummary(date);return`<div class="brutal-box">
  <div class="brutal-top">
   <span class="brutal-title">ЗАРУБА · ${$(prog)}</span>
   <span class="brutal-pct ${done>=list.length&&list.length?'full':''}">${list.length?Math.round(done/list.length*100):0}%</span>
  </div>
  <div class="brutal-track">
   <div class="brutal-fill ${done>=list.length&&list.length?'full':''}" style="width:${list.length?Math.min(100,Math.round(done/list.length*100)):0}%"></div>
  </div>
  <div class="brutal-sub">
   <span>Упражнений: <b>${done}/${list.length}</b> · Рекордов: <b>${won}</b></span>
   <span>${sum?sum.reps+' повт. · '+sum.fails+' отказ.':'Жми на упражнение и ломай'}</span>
  </div>
 </div>`}
// Новый тёмный дизайн: только внешний вид, выключается в «Ещё»
let skin='iron',neo=true;try{const q=localStorage.getItem('irontoon_design');skin=q==='old'||q==='clean'||q==='baki'?q:'iron'}catch(e){}
const SKIN_NAME={iron:'Железо',clean:'Чисто',baki:'Красный',old:'Старый'};
function applySkin(){neo=skin!='old';const h=document.documentElement.classList;h.toggle('neo',neo);h.toggle('carbon',false);h.toggle('clean',skin=='clean');h.toggle('baki',skin=='baki');if(skin=='baki')document.documentElement.style.setProperty('--hero','url('+PIC[0]+')')}
// Силуэт с подсветкой: мышцы по названию группы, по упражнениям или выбранные вручную
const MUS={chest:['Грудь',/груд|жим л[её]жа|отжим|брус/],back:['Спина',/спин|широч|подтяг|тяга/],delts:['Плечи',/плеч|дельт/],traps:['Трапеции',/трапец|шраг/],biceps:['Бицепс',/рук|бицеп/],triceps:['Трицепс',/рук|трицеп|французск/],forearms:['Предплечья',/рук|предплеч|кист/],abs:['Пресс',/пресс|кор\b|планк|живот/],legs:['Ноги',/ног|присед|квадр|бедр|выпад/],glutes:['Ягодицы',/ягод|ног/],calves:['Икры',/икр|голен|ног/],neck:['Шея',/шея|шеи/],obliques:['Косые',/косы[ем]|косые|боков[а-я]* пресс/]};
let newGrpName='',newMus=[];
const musByText=t=>{t=String(t).toLowerCase();return/вс[её] тело|фулл?бод/.test(t)?Object.keys(MUS):Object.keys(MUS).filter(k=>MUS[k][1].test(t))};
function musOf(g){const own=(S.muscles||{})[g];if(own&&own.length)return own;const a=musByText(g);return a.length?a:musByText((S.prog[g]||[]).join(' '))}
const two=d=>d+`<g transform="matrix(-1 0 0 1 100 0)">${d}</g>`,E=(x,y,rx,ry,r)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r||0} ${x} ${y})"/>`;
