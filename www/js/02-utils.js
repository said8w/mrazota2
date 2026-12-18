const $=h=>String(h).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const num=v=>{const n=parseFloat(String(v).replace(',','.'));return isFinite(n)&&n>=0?n:0};
const dm=d=>d.slice(8,10)+'.'+d.slice(5,7);
const dmy=d=>d.slice(8,10)+'.'+d.slice(5,7)+'.'+d.slice(2,4);
const r1=n=>Math.round(n*10)/10;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));ok=true}catch(e){ok=false}};
const BM=()=>S.baseMacros||OLD.baseMacros;
function cleanShakes(){
 const fix=x=>{if(x&&x.custom){delete x.m;delete x.name;delete x.custom}};
 Object.values(S.food||{}).forEach(d=>(d.sh||[]).forEach(fix));
 (S.base||[]).forEach(fix);
}
function fixOldTags(){
 cleanShakes();
 if(S.fixTags===1)return;
 try{
  Object.entries(OLD.workouts).forEach(([d,w])=>{
   const g=S.gym[d];if(!g)return;
   const by={};
   w.sets.forEach(x=>(by[x.exercise]=by[x.exercise]||[]).push(x));
   Object.entries(by).forEach(([ex,list])=>{
    const arr=g[ex];if(!arr)return;
    list.forEach((x,i)=>{const t=arr[i];if(t&&t[0]===x.weight&&t[1]===x.reps&&t[2]===(x.failure?1:0)&&x.failure)t[2]=3});
   });
  });
  S.fixTags=1;save();
 }catch(e){}
}
fixOldTags();
const btn=(a,l,v='',c='')=>`<button type="button" data-a="${a}" data-v="${$(v)}" class="${c}">${l}</button>`;
function face(mood){const m={happy:'M34 62 Q50 80 66 62',ok:'M36 66 Q50 74 64 66',sleep:'M40 68 L60 68'}[mood];return`<svg class="mascot" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="#2b2150" stroke-width="5" stroke-linecap="round"><path d="M22 34 H78 L72 90 Q50 98 28 90 Z" fill="#fff"/><path d="M18 34 Q24 12 42 22 Q54 4 66 22 Q84 16 82 34 Z" fill="#ff8fb1"/>${mood=='sleep'?'<path d="M34 50h10M56 50h10"/>':'<circle cx="39" cy="49" r="3" fill="#2b2150"/><circle cx="61" cy="49" r="3" fill="#2b2150"/>'}<path d="${m}"/></svg>`}

// Работа с подходами: [weight, reps, tag(0=обычный, 1=разминка, 2=1-2 до отказа, 3=отказной), drop(0/1)]
const TAG_LABEL={0:'',1:'разм.',2:'1–2 до отк.',3:'отказ'};
const normSet=s=>{
 let t=3;
 if(typeof s[2]==='number'&&[0,1,2,3].includes(s[2]))t=s[2];
 return[s[0]||0,s[1]||0,t,s[3]?1:0,s[4]?1:0,s[5]||0];
};
const dates=n=>Object.keys(S.gym).filter(d=>S.gym[d][n]&&S.gym[d][n].length).sort();
const prev=n=>{const d=dates(n).filter(d=>d<date).pop();return d&&{d,s:S.gym[d][n].map(normSet)}};
const isStat=n=>!!(S.statEx&&S.statEx[n]);
const fmtT=x=>x>=60?Math.floor(x/60)+':'+String(x%60).padStart(2,'0'):x+' с';
const stat=s=>{
 const ns=s.map(normSet),rs=ns.filter(x=>!x[4]),ts=ns.filter(x=>x[4]);
 const r=rs.reduce((a,x)=>a+x[1],0);
 const w=Math.max(0,...ns.map(x=>x[0]));
 const f=ns.reduce((a,x)=>a+(x[2]==3?1:0),0);
 const dr=ns.reduce((a,x)=>a+(x[3]?1:0),0);
 const ton=rs.reduce((a,x)=>a+(x[0]*x[1]),0);
 const e1rm=Math.max(0,...rs.map(x=>{
  if(!x[1])return 0;
  return x[0]>0?Math.round(x[0]*(1+x[1]/30)*10)/10:0;
 }));
 const t=ts.reduce((a,x)=>a+x[1],0),tm=Math.max(0,...ts.map(x=>x[1]));
 return{r,w,f,dr,ton:Math.round(ton),sets:ns.length,e1rm,t,tm};
};
const repsTxt=st=>[(st.r||!st.t)?st.r+' повт.':'',st.t?fmtT(st.t):''].filter(Boolean).join(', ');
const fmtSet=([w,r,tg,dr,sx,rs])=>(dr?'↓':'')+(sx?(w?'+'+w+'кг · ':'')+fmtT(r):(w?w+'×'+r:r))+(tg?' · '+TAG_LABEL[tg]:'')+restTxt(rs);
const fmt=s=>s.map(fmtSet).join(', ');
const today=n=>((S.gym[date]||{})[n]||[]).map(normSet);
const dayMeta=d=>(S.gymMeta&&S.gymMeta[d])||{grp:'',dur:0,note:''};
const setDayMeta=(d,patch)=>{S.gymMeta=S.gymMeta||{};S.gymMeta[d]={...dayMeta(d),...patch}};

const work=s=>s.map(normSet).filter(x=>x[2]!==1);
function state(n){if(S.circ&&S.circ[n]){return circToday(n)?['green','выполнено']:['','не начато']}
 const t=today(n),p=prev(n);
 if(!t.length)return['','не начато'];
 if(!p)return['blue','записано'];
 const pw=work(p.s),tw=work(t);
 if(!tw.length)return['blue','только разм.'];
 if(!pw.length)return['blue','записано'];
 const a=stat(pw),b=stat(tw);
 if(a.t||b.t){if(b.t>a.t)return['green','побил!'];return['yellow',b.t==a.t?'сравнял':'ещё '+(a.t-b.t+1)+' с']}
 if((b.r>a.r&&b.w>=a.w)||(b.w>a.w&&b.r>=a.r))return['green','побил!'];
 if(b.w!=a.w)return['yellow','вес другой'];
 return['yellow',b.r==a.r?'сравнял':'ещё '+(a.r-b.r+1)];
}


