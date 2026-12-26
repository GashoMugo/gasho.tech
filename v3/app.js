const $ = s => document.querySelector(s);
const menu = $('#menu'), nav = $('#nav');
function toggle(open){
 nav.classList.toggle('open',open);
 menu.setAttribute('aria-expanded',open);
 menu.textContent=open?'Close':'Menu';
}
menu.onclick=()=>toggle(!nav.classList.contains('open'));
nav.onclick=()=>toggle(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape' && nav.classList.contains('open')){toggle(false);menu.focus()}});
const fan=$('.fan'), prints=[...fan.children], captions=document.querySelectorAll('article');
let current=1, drag, suppress=false;
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const [prev,turn,next]=$('.controls').children;
function show(i){
 current=(i+3)%3;
 prints.forEach((el,j)=>{
  el.className='print pos'+((j-current+3)%3);
  el.setAttribute('aria-label',(j===current?'Turn over ':'Show ')+captions[j].querySelector('a').textContent);
  el.tabIndex=j===current?0:-1;
  captions[j].hidden=j!==current;
 });
}
show(current);
const viewer=$('dialog'), inspect=$('#inspect');
inspect.hidden=false;
inspect.onclick=()=>{
 const image=prints[current].querySelector(fan.classList.contains('wide')?'.reverse img':'img');
 const copy=viewer.querySelector('img');
 copy.width=Number(image.getAttribute('width'));
 copy.src=image.src;copy.alt=image.alt;
 viewer.showModal();
 const pane=viewer.querySelector('div');
 const centre=()=>pane.scrollTo((pane.scrollWidth-pane.clientWidth)/2,0);
 if(copy.complete)centre();else copy.onload=centre;
};
viewer.querySelector('button').onclick=()=>viewer.close();
prev.onclick=()=>show(current-1);
next.onclick=()=>show(current+1);
turn.onclick=()=>{turn.textContent=fan.classList.toggle('wide')?'Back to phone':'Turn print over'};
prints.forEach((el,i)=>el.onclick=e=>{
 if(e.detail && suppress)return;
 if(i===current)turn.click();else show(i);
});
$('#work').onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();show(current+(e.key==='ArrowLeft'?-1:1));
 if(fan.contains(e.target))prints[current].focus({preventScroll:true});
};
fan.onpointerdown=e=>{
 if(!e.isPrimary || e.button)return;
 suppress=false;
 const el=e.target.closest('.pos0');if(!el)return;
 el.setPointerCapture(e.pointerId);
 drag={el,x:e.clientX,t:e.timeStamp,last:e.clientX,v:0};
};
fan.onpointermove=e=>{
 if(!drag || !e.isPrimary)return;
 const dx=e.clientX-drag.x;
 drag.v=(e.clientX-drag.last)/Math.max(1,e.timeStamp-drag.t);
 drag.last=e.clientX;drag.t=e.timeStamp;
 if(Math.abs(dx)>6)suppress=true;
 if(suppress&&!calm.matches){
  drag.el.style.transition='none';
  drag.el.style.transform=`translate(${dx}px,-8px) rotate(${dx/14}deg) scale(1.025)`;
 }
};
fan.onpointerup=fan.onpointercancel=e=>{
 if(!drag||!e.isPrimary)return;
 const {el,x,v,t}=drag,dx=e.clientX-x;
 drag=null;el.removeAttribute('style');
 if(e.type==='pointerup' && (Math.abs(dx)>el.offsetWidth*.21 || (Math.abs(dx)>16 && Math.abs(v)>.45 && e.timeStamp-t<90))){
  suppress=true;show(current-Math.sign(dx));
 }
};
const files=$('.files'), tabs=document.createElement('div');
tabs.className='tabs';files.prepend(tabs);
const rows=[...files.querySelectorAll('.row')];
function select(i){
 rows.forEach((row,k)=>{
  row.hidden=k!==i;tabs.children[k].setAttribute('aria-pressed',k===i);
 });
}
rows.forEach((row,i)=>{
 const tab=document.createElement('button');tab.textContent=row.firstChild.textContent;
 tab.onclick=()=>select(i);tabs.append(tab);
});
select(0);
for(const f of document.forms){
 f.onsubmit=e=>{e.preventDefault();f.querySelector('output').textContent='This is a preview, so nothing was sent.'};
 f.querySelector('button').disabled=false;
}
document.documentElement.classList.add('ready');