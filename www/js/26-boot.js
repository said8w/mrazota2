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
 let cv=null,cx=null,dr=[],last=0,W=0,H=0,dpr=1;
 const rnd=(a,b)=>a+Math.random()*(b-a);
 const mk=i=>({i,ph:'wait',t:0,wait:rnd(.5,7),dur:rnd(1.6,3.2),y:0,v:0,max:rnd(55,115),a:1,wob:rnd(-.25,.25)});
 function ensure(nav){
  if(!cv){cv=document.createElement('canvas');cv.className='bd';cv.setAttribute('aria-hidden','true');
   cv.style.cssText='position:absolute;left:0;top:0;pointer-events:none;z-index:5;display:block';cx=cv.getContext('2d');dr=FR.map((f,i)=>mk(i))}
  if(cv.parentNode!==nav)nav.appendChild(cv);
  const w=nav.offsetWidth,h=nav.offsetHeight;dpr=Math.min(window.devicePixelRatio||1,3);
  if(w!==W||h!==H){W=w;H=h;cv.style.width=w+'px';cv.style.height=(h+135)+'px';cv.width=Math.round(w*dpr);cv.height=Math.round((h+135)*dpr)}
 }
 function drawDrip(d,x,y0){
  const c=cx;
  if(d.ph==='grow'){const p=d.t/d.dur,r=.5+2*p*p,len=1+3*p;
   c.fillStyle='rgba(150,10,20,.92)';c.beginPath();c.ellipse(x,y0+len*.5+r*.4,r*.85,r+len*.5,0,0,7);c.fill();
   c.fillStyle='rgba(255,170,170,.5)';c.beginPath();c.arc(x-r*.3,y0+r*.4+len*.4,r*.28,0,7);c.fill()}
  else{const yh=y0+d.y,top=y0;
   const g=c.createLinearGradient(0,top,0,yh);g.addColorStop(0,'rgba(110,6,12,0)');g.addColorStop(.35,'rgba(140,8,16,'+(.55*d.a)+')');g.addColorStop(1,'rgba(185,14,26,'+(.95*d.a)+')');
   c.strokeStyle=g;c.lineCap='round';c.lineWidth=1.5;c.beginPath();c.moveTo(x,top);c.lineTo(x+d.wob*d.y*.04,yh);c.stroke();
   const xx=x+d.wob*d.y*.04;
   c.fillStyle='rgba(176,12,24,'+d.a+')';c.beginPath();c.ellipse(xx,yh,2.2,3.1,0,0,7);c.fill();
   c.fillStyle='rgba(255,175,175,'+(.55*d.a)+')';c.beginPath();c.arc(xx-.7,yh-.9,.75,0,7);c.fill()}
 }
 function frame(ts){
  const dt=Math.min((ts-last)/1000||0,.05);last=ts;
  const nav=document.querySelector('nav.top-nav');
  if(!de.classList.contains('baki')||!nav||document.hidden){if(cv&&cv.parentNode)cv.style.display='none';setTimeout(()=>requestAnimationFrame(frame),400);return}
  ensure(nav);cv.style.display='block';
  cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H+135);
  dr.forEach(d=>{const x=W*FR[d.i],y0=H*Y0;
   if(d.ph==='wait'){d.t+=dt;if(d.t>=d.wait){d.ph='grow';d.t=0}}
   else if(d.ph==='grow'){d.t+=dt;if(d.t>=d.dur){d.ph='fall';d.y=3;d.v=7;d.a=1;d.t=0}else drawDrip(d,x,y0)}
   else{d.v+=55*dt;d.y+=d.v*dt;if(d.y>=d.max){d.a-=dt*1.8;if(d.a<=0){Object.assign(d,mk(d.i));return}}drawDrip(d,x,y0)}});
  requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
})();
