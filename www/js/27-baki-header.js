/* Даты над днями в шапке тренировок (12 13 14 …). Только оформление, данные не трогает. */
(function(){
  function decorate(){
    try{
      var boxes=document.querySelectorAll('.trstrip .trdots');
      for(var k=0;k<boxes.length;k++){
        var items=boxes[k].querySelectorAll('.trd');
        if(!items.length) continue;
        var now=items.length-1;
        for(var i=0;i<items.length;i++){ if(items[i].classList.contains('now')){ now=i; break; } }
        var base=new Date(); base.setHours(12,0,0,0);
        for(var j=0;j<items.length;j++){
          var d=new Date(base.getTime()); d.setDate(d.getDate()-(now-j));
          var t=String(d.getDate());
          var b=items[j].querySelector('.trdate');
          if(!b){ b=document.createElement('b'); b.className='trdate'; items[j].insertBefore(b,items[j].firstChild); }
          if(b.textContent!==t) b.textContent=t;
        }
      }
    }catch(e){}
  }
  var pend=false;
  function sched(){ if(pend) return; pend=true; requestAnimationFrame(function(){ pend=false; decorate(); }); }
  try{
    var root=document.getElementById('app')||document.body;
    new MutationObserver(sched).observe(root,{childList:true,subtree:true});
  }catch(e){}
  decorate();
})();
