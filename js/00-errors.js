// Если приложение упало при запуске, вместо чёрного экрана показываем ошибку.
(()=>{const errs=[];
window.addEventListener('error',e=>{if(e.message)errs.push(e.message+' — '+String(e.filename).split('/').pop()+':'+e.lineno)});
window.addEventListener('load',()=>{const app=document.getElementById('app');if(app&&app.innerHTML.trim())return;
 const box=document.createElement('div');box.style.cssText='position:fixed;inset:0;z-index:999;overflow:auto;padding:20px;background:#111;color:#fff;font:15px sans-serif';
 const p=document.createElement('pre');p.style.whiteSpace='pre-wrap';p.textContent='Приложение не запустилось. Сделай скрин и кинь Claude:\n\n'+(errs.join('\n')||'ошибка неизвестна');
 const b=document.createElement('textarea');b.style.cssText='width:100%;height:40vh';b.readOnly=true;b.value=localStorage.getItem('irontoon2')||'';
 box.append(p,'Твои данные (скопируй и сохрани):',b);document.body.appendChild(box)})})();
