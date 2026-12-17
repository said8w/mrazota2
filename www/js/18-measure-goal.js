// ===== Замеры на фигуре =====
const MDOT={nk:[248,248,'шея',-28],g:[248,322,'грудь',-28],sh:[126,298,'плечи',-28],t:[248,436,'талия',-28],rr:[80,396,'прав. расслабл.',42],rf:[128,372,'прав. напряж.',-28],fr:[62,502,'прав. предпл.',42],lr:[416,396,'лев. расслабл.',42],lf:[368,372,'лев. напряж.',-28],fl:[434,502,'лев. предпл.',42]};
const MFN=Object.fromEntries(MF.slice(1));
function measFigure(rec){
 const dots=Object.entries(MDOT).map(([k,[x,y,lb,dy]])=>{const v=rec[k],sel=measSel===k,txt=v?(String(v).length>4?Math.round(v):v):'+';
  return`<g data-a="mdot" data-v="${k}" class="mdot${sel?' sel':''}${v?' has':''}" role="button" tabindex="0" aria-label="${$(MFN[k])}"><circle class="hit" cx="${x}" cy="${y}" r="32"/><circle class="dot" cx="${x}" cy="${y}" r="24"/><text x="${x}" y="${y+6}" text-anchor="middle">${txt}</text><text class="lb" x="${x}" y="${y+dy+(dy>0?0:5)}" text-anchor="middle">${lb}</text></g>`}).join('');
 let panel='<div class="mut" style="text-align:center">Нажми на красный кружок и впиши замер</div>';
 if(measSel){const k=measSel,pr=S.body.filter(b=>b[k]&&b.d<date).pop();
  panel=`<div class="mpanel"><div class="row between"><b>${$(MFN[k])}, см</b><span class="mut">${pr?'было '+pr[k]+' ('+dm(pr.d)+')':'раньше не мерил'}</span></div><div class="row" style="flex-wrap:nowrap;gap:8px"><input id="mq" inputmode="decimal" placeholder="см" value="${rec[measSel]??''}" aria-label="${$(MFN[k])}, см">${btn('body','Записать','','main')}</div></div>`}
 return`<div class="mfig"><svg viewBox="0 56 496 590" role="group" aria-label="Фигура для замеров"><image href="${PIC[0]}" width="496" height="1024"/>${dots}</svg>${panel}</div>`}

// ===== Подсобные группы: упражнения «по кругу» =====
let newSide=false;
const circToday=n=>((S.circLog||{})[date]||{})[n]||0;
function circCard(n){
 const c=S.circ[n],r=circToday(n),hd=Object.keys(S.circLog||{}).filter(d=>d<date&&S.circLog[d][n]).sort().reverse()[0];
 return`<div class="card ${r?'green':''}"><div class="row between"><h2 class="xt">${$(n)}</h2><span class="badge ${r?'up':''}">${r?'выполнено':'по кругу'}</span></div>
 ${c.items&&c.items.length?`<div class="mut">Круг: ${c.items.map($).join(' · ')}</div>`:''}
 ${hd?`<div class="mut">Прошлый раз (${dm(hd)}): кругов ${S.circLog[hd][n]}</div>`:''}
 <div class="row between"><span>Кругов: <b>${r||c.rounds}</b></span><span class="row">${btn('circr','−',n+'|-1')}${btn('circr','+',n+'|1')}</span></div>
 ${r?btn('circundo','Снять отметку',n):btn('circdone','Выполнено · без отдыха',n,'main')}
 <div class="row">${btn('circdel',ask=='cx'+n?'Точно убрать из программы?':'Убрать упражнение из списка',n)}</div></div>`}
function circClick(a,v,was){
 if(a=='circr'){const k=v.lastIndexOf('|'),n=v.slice(0,k),d=+v.slice(k+1),c=(S.circ||{})[n];if(c){if(circToday(n))S.circLog[date][n]=Math.max(1,S.circLog[date][n]+d);else c.rounds=Math.max(1,c.rounds+d)}}
 if(a=='circdone'&&S.circ&&S.circ[v]){S.circLog=S.circLog||{};(S.circLog[date]=S.circLog[date]||{})[v]=S.circ[v].rounds}
 if(a=='circundo'){const l=(S.circLog||{})[date];if(l){delete l[v];if(!Object.keys(l).length)delete S.circLog[date]}}
 if(a=='circdel'){if(was=='cx'+v){S.prog[prog]=S.prog[prog].filter(x=>x!=v);if(S.circ)delete S.circ[v]}else ask='cx'+v}
 if(a=='addcirc'){const g=id=>document.getElementById(id),n=(g('newcirc').value||'').trim();
  if(n&&!S.prog[prog].includes(n)){S.prog[prog].push(n);S.circ=S.circ||{};S.circ[n]={rounds:Math.max(1,Math.round(num(g('newcircr').value))||3),items:(g('newcircitems').value||'').split(',').map(q=>q.trim()).filter(Boolean)}}}
 if(a=='side_flag')newSide=!newSide;
 if(a=='addgrp_open')newSide=false;
}
// старая «Подсобная тренировка» → обычная подсобная группа (один раз, только если ею пользовались)
function migSide(){const o=S.side;if(!o||S.sideMig)return;
 const used=Object.keys(o.log||{}).length||(o.tpl||[]).some(t=>String(t.id).startsWith('u'));
 if(used&&!S.prog['Подсобная']){S.prog['Подсобная']=[];S.circ=S.circ||{};S.circLog=S.circLog||{};S.sideG=S.sideG||{};S.sideG['Подсобная']=true;
  (o.tpl||[]).forEach(t=>{if(!S.prog['Подсобная'].includes(t.name)){S.prog['Подсобная'].push(t.name);S.circ[t.name]={rounds:t.rounds||3,items:t.items||[]}}});
  Object.keys(o.log||{}).forEach(d=>o.log[d].forEach(r=>{(S.circLog[d]=S.circLog[d]||{})[r.name]=r.rounds}));
  S.muscles=S.muscles||{};S.muscles['Подсобная']=['neck','forearms','delts']}
 S.sideMig=1;delete S.side;save()}
migSide();

// ===== Цель этапа (сушка / масса / поддержка / курс / Рамадан) =====
let pgSetup=false,pgEdit=false;
const pgNum=id=>{const e=document.getElementById(id);if(!e)return null;const v=String(e.value).replace(',','.').replace('−','-').trim();return v===''||!isFinite(+v)?null:+v};
function lastVal(k,upto){for(let i=S.body.length-1;i>=0;i--){const b=S.body[i];if(b[k]&&(!upto||b.d<=upto))return b[k]}return null}
// формула ВМФ США (мужская): рост, талия, шея в см
function navyBF(h,wa,nk){if(!(h>0&&wa>0&&nk>0)||wa<=nk)return null;const v=495/(1.0324-.19077*Math.log10(wa-nk)+.15456*Math.log10(h))-450;return isFinite(v)?v:null}
// Оценка % жира сейчас: от опорной точки (старт или твой последний замер жира) двигаемся по весу и по талии/шее
function pgEst(g){
 const w=lastVal('w');if(!w)return null;
 const wd=[...S.body].reverse().find(b=>b.w);
 const man=[...S.body].reverse().find(b=>b.bf&&b.d>=g.start);
 if(man&&wd&&man.d>=wd.d)return man.bf;
 const an=man?{w:man.w||lastVal('w',man.d)||g.w0,f:man.bf,wa:lastVal('t',man.d)||g.wa0,nk:lastVal('nk',man.d)||g.nk0}:{w:g.w0,f:g.f0,wa:g.wa0,nk:g.nk0};
 const dW=w-an.w,fm=an.w*an.f/100,e1=(fm+(dW<0?.8:.4)*dW)/w*100;
 const n1=navyBF(g.h,lastVal('t'),lastVal('nk')),n0=navyBF(g.h,an.wa,an.nk);
 return cl(n1!=null&&n0!=null?(e1+an.f+(n1-n0))/2:e1,3,60)}
const pgProg=(a,b,c,band)=>Math.abs(b-a)<.01?cl(1-Math.abs(c-a)/band,0,1):cl((c-a)/(b-a),0,1);
function pgScale(lb,u,a,b,c,band){
 if(b==null||c==null)return{h:'',p:null};
 const p=pgProg(a,b,c,band),left=b-c,hold=Math.abs(b-a)<.01;
 return{p,h:`<div class="pgs"><div class="row between"><b>${lb}</b><span class="mut">${fl1(a)} → ${fl1(b)} ${u}</span></div><div class="pgbar"><i style="width:${Math.round(p*100)}%"></i><em style="left:${Math.round(p*100)}%"></em></div><div class="row between"><span>сейчас <b>${fl1(c)}</b> ${u}</span><span class="mut">${hold?'держишь, отклонение '+fl1(Math.abs(c-a))+' '+u:Math.abs(left)<.05?'цель достигнута':'осталось '+(left>0?'+':'−')+fl1(Math.abs(left))+' '+u}</span></div></div>`}}
function pgRate(){const t0=Date.parse(iso(new Date()))-21*864e5,a=S.body.filter(b=>b.w&&Date.parse(b.d)>=t0);if(a.length<2)return null;
 const x=a.map(b=>Date.parse(b.d)/864e5),y=a.map(b=>b.w),mx=x.reduce((s,v)=>s+v,0)/x.length,my=y.reduce((s,v)=>s+v,0)/y.length,sx=x.reduce((s,v)=>s+(v-mx)**2,0);
 return sx?x.reduce((s,v,i)=>s+(v-mx)*(y[i]-my),0)/sx:null}
function pgForm(ph,edit){
 const g=(S.pg||{})[ph]||{},t=iso(new Date()),f=(id,l,v,p2='')=>`<label class="mut">${l}<input id="${id}" inputmode="decimal" value="${v??''}" placeholder="${p2}"></label>`;
 const hint={'Сушка':'Хочу прийти к…','Массонабор':'Хочу набрать до…','Поддержка':'Хочу держать…','Курс':'Цель на курс…','Рамадан':'Цель на Рамадан…'}[ph]||'Цель…';
 return`<div class="card"><h2>${edit?'Цель':'Старт'} · ${$(ph)}</h2>
 ${edit?'':`<label class="mut">Дата старта<input id="pgd" type="date" value="${t}"></label><div class="mut">Первые замеры</div><div class="grid2">${f('pgh','Рост, см',S.pgH||plan().h)}${f('pgw','Вес, кг',lastVal('w'))}${f('pgt','Талия, см',lastVal('t'))}${f('pgn','Шея, см',lastVal('nk'))}</div>${f('pgf','% жира, если знаешь (иначе посчитаю)','','авто')}`}
 <div class="mut">${hint}</div><div class="grid2">${f('pgtw','Целевой вес, кг',edit?g.tw:'')}${f('pgdw','или изменить на, кг','','например −8 или +6')}${f('pgtf','Целевой % жира',edit?g.tf:'')}${f('pgtwa','Целевая талия, см',edit?g.twa:'')}</div>
 ${msg?`<div role="status">${$(msg)}</div>`:''}
 <div class="row">${btn(edit?'pg_save':'pg_start',edit?'Сохранить цель':'Начать этап','','main')}${btn('pg_cancel','Отмена')}</div></div>`}
function goalCard(){
 const ph=S.phase||'Сушка',g=(S.pg||{})[ph];
 if(pgSetup)return pgForm(ph,pgEdit&&g&&g.on);
 const hist=(S.pgHist||[]).filter(h=>h.ph==ph).slice().reverse();
 const histH=hist.length?`<details><summary>Прошлые этапы «${$(ph)}»</summary>${hist.map(h=>`<div class="mut">${dmy(h.start)} – ${dmy(h.end)}: ${fl1(h.w0)} → ${h.w1==null?'—':fl1(h.w1)} кг${h.f1==null?'':', жир ≈ '+fl1(h.f0,0)+' → '+fl1(h.f1,0)+'%'}</div>`).join('')}</details>`:'';
 if(!g||!g.on)return`<div class="card"><h2>Цель этапа · ${$(ph)}</h2><div class="mut">Нажми «Начать»: впиши первые замеры и цель (вес, % жира, талия). Дальше здесь будет шкала прогресса и оценка % жира.</div>${msg?`<div role="status">${$(msg)}</div>`:''}${btn('pg_setup','▶ Начать «'+$(ph)+'»','','main')}${histH}</div>`;
 const today=iso(new Date()),days=Math.max(0,Math.round((Date.parse(today)-Date.parse(g.start))/864e5)),w=lastVal('w'),wa=lastVal('t'),fe=pgEst(g);
 const sc=[pgScale('Вес','кг',g.w0,g.tw,w,2),pgScale('Жир','%',g.f0,g.tf,fe,2),pgScale('Талия','см',g.wa0,g.twa,wa,3)],ps=sc.map(s=>s.p).filter(p=>p!=null),pct=ps.length?Math.round(ps.reduce((a,b)=>a+b,0)/ps.length*100):0;
 const rate=pgRate(),moving=g.tw!=null&&rate!=null&&Math.abs(g.tw-g.w0)>=.01&&w!=null&&((g.tw-w)*rate>0);
 let eta='';if(moving){const d=Math.round((g.tw-w)/rate);if(d>=0&&d<730)eta=`<div class="mut">Темп ${rate>0?'+':'−'}${fl1(Math.abs(rate*7),2)} кг в неделю → цель примерно ${dmy(addD(today,d))}</div>`}
 else if(rate!=null)eta=`<div class="mut">Темп ${rate>0?'+':'−'}${fl1(Math.abs(rate*7),2)} кг в неделю</div>`;
 return`<div class="card"><div class="row between" style="align-items:flex-start"><div><div class="mut">${$(ph)} · день ${days+1} (с ${dmy(g.start)})</div><div class="pgbig">${pct}%</div><div class="mut">пути до цели</div></div><div style="text-align:right"><div class="mut">Жир сейчас</div><b style="font-size:22px">${fe==null?'—':'≈ '+fl1(fe)+'%'}</b><div class="mut">оценка, ±2–3%</div></div></div>
 ${sc.map(s=>s.h).join('')}${w==null?'<div class="mut">Внеси вес в «Масса тела», и шкала оживёт.</div>':''}${eta}
 <div class="row" style="flex-wrap:nowrap;gap:6px"><input id="pgbf" inputmode="decimal" placeholder="Замерил % жира (калипер, весы)" aria-label="Мой замер процента жира" style="flex:1;min-width:0">${btn('pg_bf','Записать')}</div>
 ${msg?`<div role="status">${$(msg)}</div>`:''}
 <div class="row">${btn('pg_edit','Изменить цель')}${btn('pg_end',ask=='pgend'?'Точно завершить?':'Завершил этап','','main')}</div>${histH}</div>`}
function goalClick(a,v,was){
 if(a=='pg_setup'){pgSetup=true;pgEdit=false}
 if(a=='pg_edit'){pgSetup=true;pgEdit=true}
 if(a=='pg_cancel'){pgSetup=false;pgEdit=false}
 const ph=S.phase||'Сушка';
 if(a=='pg_start'){
  const d=document.getElementById('pgd').value||iso(new Date()),h=pgNum('pgh'),w=pgNum('pgw'),wa=pgNum('pgt'),nk=pgNum('pgn'),bf=pgNum('pgf'),tw0=pgNum('pgtw'),dw=pgNum('pgdw'),tf=pgNum('pgtf'),twa=pgNum('pgtwa');
  if(!w){msg='Впиши вес на старте.';return}
  const tw=tw0!=null?tw0:(dw!=null?Math.round((w+dw)*10)/10:null);
  if(tw==null&&tf==null&&twa==null){msg='Поставь хотя бы одну цель: вес, % жира или талию.';return}
  let f0=bf,src='твой замер';
  if(f0==null){f0=navyBF(h,wa,nk);src='по росту, талии и шее';if(f0==null){f0=cunBae('m',plan().age||35,h||178,w);src='по росту и весу, примерно'}}
  f0=Math.round(cl(f0,3,60)*10)/10;S.pgH=h||S.pgH;S.pg=S.pg||{};S.pg[ph]={on:true,start:d,h,w0:w,wa0:wa,nk0:nk,f0,src,tw,tf,twa};
  let r=S.body.find(b=>b.d==d);if(!r){r={d,phase:ph};S.body.push(r);S.body.sort((p,q)=>p.d.localeCompare(q.d))}else if(!r.phase)r.phase=ph;
  r.w=w;if(wa)r.t=wa;if(nk)r.nk=nk;if(bf!=null)r.bf=bf;
  pgSetup=false;msg='Этап начат. Жир на старте ≈ '+fl1(f0)+'% ('+src+').'}
 if(a=='pg_save'&&S.pg&&S.pg[ph]){const g=S.pg[ph],tw0=pgNum('pgtw'),dw=pgNum('pgdw');
  g.tw=tw0!=null?tw0:(dw!=null?Math.round((g.w0+dw)*10)/10:null);g.tf=pgNum('pgtf');g.twa=pgNum('pgtwa');pgSetup=pgEdit=false;msg=''}
 if(a=='pg_bf'){const x=pgNum('pgbf');if(!x||x<3||x>60){msg='Впиши % жира от 3 до 60.';return}
  let r=S.body.find(b=>b.d==date);if(!r){r={d:date,phase:ph};S.body.push(r);S.body.sort((p,q)=>p.d.localeCompare(q.d))}r.bf=x;msg='Записано: жир '+x+'%'}
 if(a=='pg_end'){if(was=='pgend'&&S.pg&&S.pg[ph]){const g=S.pg[ph];(S.pgHist=S.pgHist||[]).push({ph,start:g.start,end:iso(new Date()),w0:g.w0,w1:lastVal('w'),f0:g.f0,f1:pgEst(g)});delete S.pg[ph];msg='Этап завершён'}else ask='pgend'}
}

