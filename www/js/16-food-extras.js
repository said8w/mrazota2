// ===== Коктейли: доп. ингредиенты =====
const xPool=()=>[...(S.dishes||[]).map(d=>({n:d.name,m:[d.kcal,d.prot,d.fat,d.carb]})),...(S.ingr||[])];
function xBlock(s,i){
 const pool=xPool(),xs=s.x||[];
 return`<div><b>Другие ингредиенты</b></div>${xs.map((x,j)=>`<div class="row" style="flex-wrap:nowrap;gap:6px"><span style="flex:1;min-width:0">${$(x.n)}<div class="mut">${Math.round(x.m[0]*x.g/100)} ккал · Б ${r1(x.m[1]*x.g/100)}</div></span><input data-xg="${i}_${j}" inputmode="decimal" value="${x.g}" style="width:84px" aria-label="Граммы: ${$(x.n)}"><span class="mut">г</span>${btn('xdel','✕',i+'_'+j)}</div>`).join('')}
 <div class="ex-box"><div class="mut">Добавить ингредиент (КБЖУ на 100 г)</div>${pool.length?`<select id="xpick" aria-label="Из сохранённых"><option value="">Выбрать из списка…</option>${pool.map((p,k)=>`<option value="${k}">${$(p.n)}</option>`).join('')}</select>`:''}<input id="xn" placeholder="Название, например «Банан»" aria-label="Название ингредиента"><input id="xgr" inputmode="decimal" placeholder="Сколько грамм" aria-label="Граммы"><div class="grid2">${['Ккал','Белки','Жиры','Угли'].map((l,k)=>`<label class="mut">${l}<input id="xm${k}" inputmode="decimal" value="0"></label>`).join('')}</div>${btn('xadd','+ Добавить в коктейль',i,'main')}</div>`}
function xClick(a,v){
 if(a=='xdel'){const[i,j]=v.split('_').map(Number),s=day().sh[i];if(s.x)s.x.splice(j,1)}
 if(a=='xadd'){const s=day().sh[v],g=id=>document.getElementById(id),n=(g('xn').value||'').trim(),gr=num(g('xgr').value),m=[0,1,2,3].map(k=>num(g('xm'+k).value));
  if(!n||!gr){msg='Впиши название и граммы.';return}
  (s.x=s.x||[]).push({n,g:gr,m});
  S.ingr=S.ingr||[];const q=S.ingr.find(z=>z.n==n);if(q)q.m=m;else S.ingr.push({n,m});
  msg='Добавлено: '+n+' '+gr+' г'}
}
document.addEventListener('change',e=>{const t=e.target;if(t.id!=='xpick')return;const p=xPool()[+t.value];if(!p)return;
 const g=id=>document.getElementById(id);g('xn').value=p.n;[0,1,2,3].forEach(k=>g('xm'+k).value=p.m[k]||0)});

