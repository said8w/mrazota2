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

(function navHide(){let last=0,t=0;const de=document.documentElement;
const upd=()=>{t=0;const y=window.scrollY||de.scrollTop||0,h=window.innerHeight,H=Math.max(de.scrollHeight,document.body.scrollHeight);
 const dy=y-last;
 if(y<=12)de.classList.add('nvh');
 else if(y+h>=H-6||dy>6)de.classList.remove('nvh');
 else if(dy<-6)de.classList.add('nvh');
 if(Math.abs(dy)>6||y<=12)last=y};
window.addEventListener('scroll',()=>{if(!t)t=requestAnimationFrame(upd)},{passive:true});
window.addEventListener('resize',upd);})();
