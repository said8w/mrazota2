// новый вход после паузы: снова напоминаем о замерах и играем звук входа
document.addEventListener('visibilitychange',()=>{
 if(document.visibilityState==='hidden'){hiddenAt=Date.now();return}
 if(measHidden){measHidden=false;if(tab==='food'&&!panel&&!open_)render()}
 if(hiddenAt&&Date.now()-hiddenAt>60000)playEvent('open',true);
});
render();
loadSoundsFromDb();
setTimeout(()=>{if(remCfg().notif)scheduleReminders()},1500);

// случайный взгляд в шапке тренировок: при входе и при возврате в приложение
(function hbRand(){const set=()=>{try{const n=Math.floor(Math.random()*12);document.documentElement.style.setProperty('--hband','var(--hb'+n+')')}catch(e){}};set();document.addEventListener('visibilitychange',()=>{if(!document.hidden)set()});window.addEventListener('pageshow',set);})();

// случайные лица на плитках и случайный фон страницы
(function hbRand2(){const set=()=>{try{const st=document.documentElement.style;const ids=[...Array(16).keys()].sort(()=>Math.random()-.5);['a','b','c'].forEach((k,i)=>st.setProperty('--hf'+k,'var(--hf'+ids[i]+')'));st.setProperty('--hbg','var(--hg'+Math.floor(Math.random()*8)+')')}catch(e){}};set();document.addEventListener('visibilitychange',()=>{if(!document.hidden)set()});window.addEventListener('pageshow',set);})();

document.addEventListener('click',e=>{const n=e.target;if(n&&n.matches&&n.matches('nav.top-nav')&&document.documentElement.classList.contains('baki')&&typeof vBtn!=='undefined'){const r=n.getBoundingClientRect(),x=(e.clientX-r.left)/r.width;if(x>.36&&x<.64)vBtn.click()}},true);
// Капли крови под меню — только в теме «Красный» (html.baki), на нажатия не влияют
(function bloodDrips(){
 const de=document.documentElement,FR=[.053,.095,.263,.433,.567,.625,.78,.92,.955],Y0=.9;
 let cv=null,cx=null,dr=[],last=0,W=0,H=0,CH=0,dpr=1;
 const rnd=(a,b)=>a+Math.random()*(b-a);
 const mk=i=>({i,ph:'wait',t:0,wait:rnd(.4,6),dur:rnd(1.8,3.4),y:0,v:0,max:0,a:1,wob:rnd(-.22,.22),sz:rnd(.9,1.35),tr:rnd(70,130)});
 function ensure(nav){
  if(!cv){cv=document.createElement('canvas');cv.className='bd';cv.setAttribute('aria-hidden','true');
   cv.style.cssText='position:absolute;left:0;top:0;pointer-events:none;z-index:5;display:block';cx=cv.getContext('2d');dr=FR.map((f,i)=>mk(i))}
  if(cv.parentNode!==nav)nav.appendChild(cv);
  const w=nav.offsetWidth,h=nav.offsetHeight;dpr=Math.min(window.devicePixelRatio||1,3);
  const ch=Math.max(260,Math.round((window.innerHeight||700)*(h?1:1))-Math.round(h*.0)-10);
  if(w!==W||h!==H||ch!==CH){W=w;H=h;CH=ch;cv.style.width=w+'px';cv.style.height=ch+'px';cv.width=Math.round(w*dpr);cv.height=Math.round(ch*dpr)}
 }
 function drawDrip(d,x,y0){
  const c=cx,s=d.sz;
  if(d.ph==='grow'){const p=d.t/d.dur,r=(.8+2.9*p*p)*s,len=(1+6*p)*s;
   c.fillStyle='rgba(150,10,20,.95)';c.beginPath();c.ellipse(x,y0+len*.5+r*.5,r*.85,r+len*.5,0,0,7);c.fill();
   c.fillStyle='rgba(255,175,175,.55)';c.beginPath();c.arc(x-r*.3,y0+r*.5+len*.4,r*.3,0,7);c.fill()}
  else{const yh=y0+d.y,xx=x+d.wob*d.y*.04,top=Math.max(y0,yh-d.tr);
   const g=c.createLinearGradient(0,top,0,yh);g.addColorStop(0,'rgba(110,6,12,0)');g.addColorStop(.5,'rgba(140,8,16,'+(.5*d.a)+')');g.addColorStop(1,'rgba(190,14,26,'+(.92*d.a)+')');
   c.strokeStyle=g;c.lineCap='round';c.lineWidth=2.1*s;c.beginPath();c.moveTo(x+d.wob*(top-y0)*.04,top);c.lineTo(xx,yh);c.stroke();
   c.fillStyle='rgba(180,12,24,'+d.a+')';c.beginPath();c.ellipse(xx,yh,3.1*s,4.6*s,0,0,7);c.fill();
   c.fillStyle='rgba(255,180,180,'+(.6*d.a)+')';c.beginPath();c.arc(xx-1,yh-1.4*s,1.05*s,0,7);c.fill()}
 }
 function frame(ts){
  const dt=Math.min((ts-last)/1000||0,.05);last=ts;
  const nav=document.querySelector('nav.top-nav');
  if(!de.classList.contains('baki')||!nav||document.hidden){if(cv&&cv.parentNode)cv.style.display='none';setTimeout(()=>requestAnimationFrame(frame),400);return}
  ensure(nav);cv.style.display='block';
  cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,CH);
  dr.forEach(d=>{const x=W*FR[d.i],y0=H*Y0,room=CH-y0-8;
   if(d.ph==='wait'){d.t+=dt;if(d.t>=d.wait){d.ph='grow';d.t=0}}
   else if(d.ph==='grow'){d.t+=dt;if(d.t>=d.dur){d.ph='fall';d.y=4;d.v=8;d.a=1;d.t=0;d.max=room*rnd(.55,.98)}else drawDrip(d,x,y0)}
   else{d.v+=62*dt;d.y+=d.v*dt;if(d.y>=d.max){d.a-=dt*1.5;if(d.a<=0){Object.assign(d,mk(d.i));return}}drawDrip(d,x,y0)}});
  requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
})();

// Кровь стекает с металлических кнопок — только тема «Красный» (html.baki), на нажатия не влияет
(function btnDrips(){
 const de=document.documentElement,SEL='button[data-a="drink"],button.main:not(.tile),button[data-a="skip"],.card button[data-a="open"]:not(.card),button[data-a="rem_snooze"]';
 let cv=null,cx=null,W=0,H=0,dpr=1,last=0;const st=new WeakMap();
 const rnd=(a,b)=>a+Math.random()*(b-a);
 const mk=()=>({fx:rnd(.14,.86),ph:'wait',t:0,wait:rnd(.5,7),dur:rnd(1.4,2.6),y:0,v:0,max:rnd(26,62),a:1,sz:rnd(.8,1.1)});
 function ensure(){
  if(!cv){cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');cv.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:40';document.body.appendChild(cv);cx=cv.getContext('2d')}
  const w=window.innerWidth,h=window.innerHeight;dpr=Math.min(window.devicePixelRatio||1,3);
  if(w!==W||h!==H){W=w;H=h;cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
 }
 function draw(d,x,y0){
  const c=cx,s=d.sz;
  if(d.ph==='grow'){const p=d.t/d.dur,r=(.7+2*p*p)*s,len=(.5+4*p)*s;
   c.fillStyle='rgba(165,10,22,.95)';c.beginPath();c.ellipse(x,y0+len*.5+r*.5,r*.85,r+len*.5,0,0,7);c.fill();
   c.fillStyle='rgba(255,170,170,.5)';c.beginPath();c.arc(x-r*.3,y0+r*.5+len*.4,r*.28,0,7);c.fill()}
  else{const yh=y0+d.y,top=Math.max(y0,yh-34);
   const g=c.createLinearGradient(0,top,0,yh);g.addColorStop(0,'rgba(110,6,12,0)');g.addColorStop(1,'rgba(190,14,26,'+(.9*d.a)+')');
   c.strokeStyle=g;c.lineCap='round';c.lineWidth=1.7*s;c.beginPath();c.moveTo(x,top);c.lineTo(x,yh);c.stroke();
   c.fillStyle='rgba(185,12,24,'+d.a+')';c.beginPath();c.ellipse(x,yh,2.3*s,3.3*s,0,0,7);c.fill();
   c.fillStyle='rgba(255,180,180,'+(.55*d.a)+')';c.beginPath();c.arc(x-.8,yh-1,.8*s,0,7);c.fill()}
 }
 function frame(ts){
  const dt=Math.min((ts-last)/1000||0,.05);last=ts;
  if(!de.classList.contains('baki')||document.hidden){if(cv)cv.style.display='none';setTimeout(()=>requestAnimationFrame(frame),500);return}
  ensure();cv.style.display='block';cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);
  document.querySelectorAll(SEL).forEach(b=>{
   const r=b.getBoundingClientRect();if(r.width<20||r.bottom<0||r.top>H)return;
   let a=st.get(b);if(!a){a=[mk(),mk()];st.set(b,a)}
   a.forEach((d,i)=>{const x=r.left+r.width*d.fx,y0=r.bottom-5;
    if(d.ph==='wait'){d.t+=dt;if(d.t>=d.wait){d.ph='grow';d.t=0}}
    else if(d.ph==='grow'){d.t+=dt;if(d.t>=d.dur){d.ph='fall';d.y=3;d.v=6;d.a=1;d.t=0}else draw(d,x,y0)}
    else{d.v+=70*dt;d.y+=d.v*dt;if(d.y>=d.max){d.a-=dt*2;if(d.a<=0){a[i]=mk();return}}draw(d,x,y0)}});
  });
  requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
})();
