// новый вход после паузы: снова напоминаем о замерах и играем звук входа
document.addEventListener('visibilitychange',()=>{
 if(document.visibilityState==='hidden'){hiddenAt=Date.now();return}
 if(measHidden){measHidden=false;if(tab==='food'&&!panel&&!open_)render()}
 if(hiddenAt&&Date.now()-hiddenAt>60000)playEvent('open',true);
});
render();
loadSoundsFromDb();
setTimeout(()=>{if(remCfg().notif)scheduleReminders()},1500);
