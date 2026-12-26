const $ = s => document.querySelector(s);
const menu = $('#menu');
const mobile = matchMedia('(max-width:900px)');
function toggle(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
}
function sizeMenu(){menu.hidden = !mobile.matches; toggle(false)}
sizeMenu(); mobile.addEventListener('change',sizeMenu);
document.body.classList.add('enhanced');
menu.onclick = () => toggle(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click',e => {if(e.target !== menu) toggle(false)});
document.addEventListener('keydown',e => {
  if(e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true'){toggle(false);menu.focus()}
});
$('header').onfocusout = e => {if(e.relatedTarget && !$('header').contains(e.relatedTarget)) toggle(false)};
for(const form of document.forms){
  form.onsubmit = e => {e.preventDefault(); form.querySelector('output').textContent='This is a preview, so nothing was sent.'};
  form.querySelector('button').disabled=false;
}
const all = s => [...document.querySelectorAll(s)];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const jobs = [
  ['WhatsApp','Two loaves','Make it three','Stock sheet','Bread: 3 sold'],
  ['M-Pesa','Payment in','Which invoice?','Ledger','Invoice paid'],
  ['WhatsApp','Tomorrow?','After lunch','Bookings','2pm confirmed']
];
let job = 0;
const figure = $('figure');
function run(){
  if(motion.matches) figure.classList.remove('run');
  job = (job + 1) % jobs.length;
  all('.mess > *, .ticket > *').forEach((node,i) => node.textContent = jobs[job][i]);
  figure.classList.remove('run');
  void figure.offsetWidth;
  if(!motion.matches) figure.classList.add('run');
}
figure.onanimationend = e => {if(e.animationName === 'print') figure.classList.remove('run')};
$('#dial').disabled = $('#next').hidden = false;
$('#dial').onclick = $('#next').onclick = run;
const bank = $('.bank');
bank.hidden = false;
const services = all('.service');
services.forEach((link,i) => {
  const key = document.createElement('button');
  key.textContent = link.querySelector('h3').textContent;
  key.onclick = () => services.forEach((a,j) => {
    a.hidden = j !== i;
    bank.children[j].setAttribute('aria-pressed', i === j);
  });
  bank.append(key);
});
bank.firstChild.click();
$('.readout').setAttribute('aria-live','polite');
const loom = $('#loom');
const screens = all('picture');
// Measure only after layout changes. Round the cable around the outer rails, away from copy.
const charge = document.createElement('i');
charge.id = 'charge';
loom.after(charge);
let track = [], frame;
function advance(){
  frame = 0;
  if(motion.matches || !track.length) return;
  const row = Math.round(scrollY + innerHeight*.65 - origin);
  const p = track[Math.min(track.length-1,Math.max(0,row))];
  charge.style.transform = `translate3d(${p.x}px,${p.y}px,0)`;
}
let origin;
function route(){
  const box = loom.getBoundingClientRect();
  function point(el,x=.5,y=.5){
    const b = el.getBoundingClientRect();
    return [b.left-box.left+x*b.width,b.top-box.top+y*b.height];
  }
  const left = box.width*.03, right = box.width-left;

  let [x,y] = point($('#dial'));
  let d = `M${x} ${y}`;
  function go([a,b]){
    const bend = Math.min(65,Math.abs(b-y)/2,Math.abs(a-x)/2);
    const dx = Math.sign(a-x)*bend;
    d += ` V${b-bend} Q${x} ${b} ${x+dx} ${b} H${a}`;
    x=a; y=b;
  }
  go([right,point($('figure'),0,1)[1]+16]);
  const keys = [...bank.children];

  // Snake back along alternate rows, without doubling over the same run.
  const rows = new Map();
  for(const key of keys){
    const [a,b] = point(key);
    if(!rows.has(b)) rows.set(b,[]);
    rows.get(b).push([a,b]);
  }
  [...rows.values()].forEach((row,i) => (i%2 ? row : row.reverse()).forEach(go));
  go(point($('.readout'),.5,0));
  go([left,point($('.readout'),0,1)[1]+38]);
  screens.forEach((screen,i) => {
    go(point(screen,i%2));
    go(point(screen,1-i%2));
    go([i%2 ? left:right,point(screen,0,1)[1]+32]);
  });
  all('li').forEach(el => {
    const [start,top] = point(el,0,0);
    const axis = start + (innerWidth<=560?18:26);
    go([axis,top]);
    go([axis,point(el)[1]]);
  });
  go([left,point($('ol'),0,1)[1]+36]);
  go(point($('.paper'),.5,0));
  go([right,point($('.paper'),0,1)[1]+42]);
  go(point($('#contact button')));
  all('#loom path').forEach(path => path.setAttribute('d',d));
  // Map screen height to distance including the horizontal stretches.
  const path = loom.firstElementChild;
  if(motion.matches) return;
  const length = path.getTotalLength();
  const first = point($('#dial'))[1];
  origin = box.top + scrollY + first;
  track = [];
  const span = y-first;
  for(let i=0;i<=span;i+=2){
    const p = path.getPointAtLength(length*i/span);
    const stop = Math.round(p.y-first + 140*Math.tanh((i-(p.y-first))/430));
    while(track.length<=stop) track.push(p);
  }
  advance();
}
addEventListener('scroll',() => {if(!frame && !motion.matches) frame=requestAnimationFrame(advance)}, {passive:true});
motion.addEventListener('change',route);
new ResizeObserver(route).observe($('main'));
document.fonts.ready.then(route);
const power = new IntersectionObserver(entries => {
  entries.forEach(({target,isIntersecting}) => target.classList.toggle('off',!isIntersecting && target.getBoundingClientRect().top>0));
},{rootMargin:'0px 0px -15% 0px'});
screens.forEach(el => power.observe(el));

