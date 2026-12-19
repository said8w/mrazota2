// ===== Напоминание о тренировках на главном экране =====
let trOpen=false,measSel='';
const TR_DEF=['Спина + бицепс','Подсобка','Грудь + трицепс','Подсобка','Руки: бицепс + трицепс','Подсобка'];
function trCfg(){const c=S.tr=S.tr||{};if(!Array.isArray(c.cyc)||!c.cyc.length)c.cyc=[...TR_DEF];if(typeof c.pos!=='number')c.pos=-1;c.log=c.log||{};c.min=c.min>0?c.min:10;if(c.pos>=c.cyc.length)c.pos=c.cyc.length-1;return c}
const trDone=d=>{const c=trCfg();if(c.log[d]!==undefined)return true;return d<iso(new Date())&&(((S.gymMeta||{})[d]||{}).dur||0)>=c.min};
// вызывается при сбросе секундомера: если шла тренировка — отметка ставится сама
function trAuto(){const c=trCfg(),t=iso(new Date()),ms=swAcc+(swStart?Date.now()-swStart:0),mins=Math.round(ms/60000);
 if(mins<c.min)return;
 if(c.log[t]===undefined){c.pos=(c.pos+1)%c.cyc.length;c.log[t]=c.pos}
 setDayMeta(t,{dur:Math.max(mins,dayMeta(t).dur||0),grp:dayMeta(t).grp||prog});save()}
function trStrip(){
 const c=trCfg(),n=c.cyc.length,t=iso(new Date()),W=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'],ds=[];
 for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);ds.push([iso(d),W[d.getDay()],d.getDate()])}
 const cnt=ds.filter(x=>trDone(x[0])).length,dn=trDone(t),nx=c.cyc[(c.pos+1)%n]||'—',cu=c.cyc[c.log[t]!==undefined?c.log[t]:c.pos]||'';
 const pl=x=>$(x).replace(/\+/g,'<span class="pl">+</span>');const line=dn?`✓ Сегодня: <b>${pl(cu)}</b><span class="mut"> · дальше: ${$(nx)}</span>`:`🏋 Сегодня: <b>${pl(nx)}</b>`;
 return`<div class="card trstrip"><div class="row between" style="flex-wrap:nowrap"><div class="trl">${line}</div><div class="row" style="flex:none;gap:6px;flex-wrap:nowrap"><b class="trc">${cnt}/7</b>${btn('tr_open',trOpen?'▲':'⚙','','pill')}</div></div><div class="trdots" role="img" aria-label="Тренировок за 7 дней: ${cnt}">${ds.map(([d,w,n])=>{const on=trDone(d);return`<span class="trd${on?' on':''}${d==t?' now':''}"><i>${on?'✓':''}</i><em data-n="${n}">${w}</em></span>`}).join('')}</div>${trOpen?trPanel(c,n,t):''}</div>`}
function trPanel(c,n,t){
 return`<div class="trset"><div class="mut">Круг тренировок: идёт по порядку и начинается заново. Отметка за день ставится сама, когда сбрасываешь секундомер после тренировки.</div>${c.cyc.map((x,j)=>`<div class="row" style="flex-wrap:nowrap;gap:6px"><span class="mut" style="width:18px">${j+1}</span><input data-tr="${j}" value="${$(x)}" aria-label="День ${j+1}" style="text-align:left">${j?btn('tr_up','↑',j):''}${btn('tr_del','✕',j)}</div>`).join('')}
 <div class="row" style="flex-wrap:nowrap;gap:6px"><input id="tr_new" placeholder="Новый день, например «Ноги»" style="text-align:left" aria-label="Новый день">${btn('tr_add','+','')}</div>
 <div class="mut">Следующая тренировка:</div><div class="row">${c.cyc.map((x,j)=>btn('tr_next',(j+1)+'. '+$(x),j,(c.pos+1)%n==j?'on':'')).join('')}</div>
 <label class="mut">Засчитывать тренировку от, минут<input data-tr="min" inputmode="numeric" value="${c.min}"></label>
 ${c.log[t]!==undefined?btn('tr_undo','Снять отметку за сегодня'):''}</div>`}
document.addEventListener('input',e=>{const t=e.target;
 if(t.dataset&&t.dataset.tr!==undefined){const c=trCfg();if(t.dataset.tr=='min'){c.min=Math.max(1,Math.round(num(t.value))||10)}else{c.cyc[+t.dataset.tr]=t.value}save();return}
 if(t.dataset&&t.dataset.xg){const[i,j]=t.dataset.xg.split('_'),s=day().sh[i];if(s&&s.x&&s.x[j]){s.x[j].g=num(t.value);save()}return}
 if(t.id==='mq'){const el=document.getElementById('b_'+measSel);if(el)el.value=t.value}});
function trClick(a,v){const c=trCfg(),n=c.cyc.length,t=iso(new Date());
 if(a=='tr_open')trOpen=!trOpen;
 if(a=='tr_add'){const el=document.getElementById('tr_new'),x=el&&el.value.trim();if(x)c.cyc.push(x)}
 if(a=='tr_del'&&n>1){const j=+v;c.cyc.splice(j,1);Object.keys(c.log).forEach(d=>{if(c.log[d]>j)c.log[d]--;else if(c.log[d]==j)c.log[d]=Math.min(j,c.cyc.length-1)});if(c.pos>=j)c.pos--;if(c.pos<-1)c.pos=-1}
 if(a=='tr_up'){const j=+v;[c.cyc[j-1],c.cyc[j]]=[c.cyc[j],c.cyc[j-1]];Object.keys(c.log).forEach(d=>{if(c.log[d]==j)c.log[d]=j-1;else if(c.log[d]==j-1)c.log[d]=j});if(c.pos==j)c.pos=j-1;else if(c.pos==j-1)c.pos=j}
 if(a=='tr_next')c.pos=(+v-1+n)%n;
 if(a=='tr_undo'&&c.log[t]!==undefined){if(c.log[t]==c.pos)c.pos=(c.pos-1+n)%n;delete c.log[t]}
}

