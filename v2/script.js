const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const bar = $('.bar'), night = $('.night'), menuButton = $('.menu-button');
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// Menu
const setMenu = open => { bar.classList.toggle('open', open); menuButton.setAttribute('aria-expanded', open); menuButton.textContent = open ? 'Close' : 'Menu'; document.documentElement.style.overflow = open ? 'hidden' : ''; };
menuButton.addEventListener('click', () => setMenu(!bar.classList.contains('open')));
$$('.bar nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape' && bar.classList.contains('open')) { setMenu(false); menuButton.focus(); } });
matchMedia('(min-width: 801px)').addEventListener('change', () => setMenu(false));

// Forms send nothing in this preview
$$('form[data-preview]').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); $('.note', f).textContent = 'This is a preview, so nothing was sent.'; }));

// Lit windows inside the buildings: x, y, columns, rows, and how late people work there
const NS = 'http://www.w3.org/2000/svg', lights = $('.lights');
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
[[260, 160, 4, 13, .35], [358, 274, 5, 7, .3], [462, 314, 4, 5, .25], [576, 296, 5, 6, .3], [1026, 188, 5, 12, .4], [1140, 316, 3, 5, .25], [1218, 150, 5, 14, .4], [1332, 280, 5, 6, .3], [1458, 326, 7, 4, .25], [10, 360, 4, 2, .3], [134, 282, 4, 5, .25]].forEach(([x, y, cols, rows, p]) => {
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (rnd() < p) {
    const w = document.createElementNS(NS, 'rect');
    Object.entries({ x: x + c * 15, y: y + r * 18, width: 7, height: 9, opacity: (.45 + rnd() * .55).toFixed(2) }).forEach(([k, v]) => w.setAttribute(k, v));
    lights.append(w);
  }
});
const windows = $$('rect', lights);

// Stars, drawn once per size
const canvas = $('.stars');
function drawStars() {
  const dpr = Math.min(devicePixelRatio, 2), w = canvas.clientWidth, h = canvas.clientHeight, c = canvas.getContext('2d');
  canvas.width = w * dpr; canvas.height = h * dpr; c.scale(dpr, dpr); seed = 42;
  for (let i = 0; i < Math.min(260, w * h / 3600); i++) { c.globalAlpha = .25 + rnd() * .75; c.fillStyle = rnd() < .12 ? '#ffdfa6' : '#e8fbf6'; c.beginPath(); c.arc(rnd() * w, rnd() * h * .72, .5 + rnd() ** 3 * 1.5, 0, 7); c.fill(); }
}

// The clock
const items = $$('.events > li'), minutes = t => { const [h, m] = t.split(':').map(Number); return (h < 12 ? h + 24 : h) * 60 + m; };
const times = items.map(li => minutes(li.dataset.at)), time = $('.time'), skies = $$('.s'), moon = $('.moon'), sun = $('.sun'), far = $('.far'), near = $('.near');
const mix = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
let queued = false, last = '';
function frame() {
  queued = false;
  const span = night.offsetHeight - innerHeight, raw = Math.min(1, Math.max(0, scrollY / span)), story = mix(raw, .045, .97), n = items.length;
  const beat = Math.min(n - 1, Math.floor(story * n)), within = story * n - beat;                 // each event holds, then the clock runs to the next one
  const now = beat === n - 1 ? times[beat] : times[beat] + (times[beat + 1] - times[beat]) * mix(within, .68, 1);
  const label = `${String(Math.floor(now / 60) % 24).padStart(2, '0')}:${String(Math.floor(now % 60)).padStart(2, '0')}`;
  if (label !== last) time.textContent = last = label;
  const told = raw > .03; night.classList.toggle('told', told);
  items.forEach((li, i) => { const on = told && i === beat && (within < .86 || i === n - 1); li.classList.toggle('on', on); li.classList.toggle('past', i < beat || (i === beat && !on && told)); });
  const t = (now - times[0]) / (times[n - 1] - times[0]);                                         // 0 at 23:42, 1 at 06:30
  skies[1].style.opacity = mix(t, .1, .4); skies[2].style.opacity = mix(t, .66, .86); skies[3].style.opacity = mix(t, .87, 1);
  canvas.style.opacity = 1 - mix(t, .62, .84);
  const w = innerWidth, h = innerHeight;
  const wide = w > 899, drop = Math.max(t, mix(raw, 0, .05) * .12);                               // the moon sets behind the towers, clear of the clock
  moon.style.transform = wide ? `translate3d(${w * (.7 + drop * .16)}px, ${h * (.17 + drop * 1.15)}px, 0)` : `translate3d(${w * (.69 - drop * .1)}px, ${h * (.6 + drop * .5)}px, 0)`;
  sun.style.transform = `translate3d(${w * .62}px, ${h * (1.02 - mix(t, .84, 1) * .56)}px, 0)`; sun.style.opacity = mix(t, .82, .92);
  far.style.transform = `translate3d(0, ${raw * -14}px, 0) scale(1.03)`; near.style.transform = `scale(${1 + raw * .06})`; near.style.transformOrigin = '50% 100%';
  const lit = Math.round(windows.length * (1 - mix(t, 0, .45) * .7) * (1 - mix(t, .88, 1))); windows.forEach((r, i) => { r.style.display = i * 7919 % windows.length < lit ? '' : 'none'; });
  const inNight = scrollY < span + innerHeight - 70, day = t > .9 && inNight;
  night.classList.toggle('day', t > .9); bar.classList.toggle('day', day); bar.classList.toggle('solid', !inNight);
}
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
function setUp() {
  const live = !calm.matches; night.classList.toggle('live', live); drawStars();
  if (live) frame(); else { bar.classList.add('solid'); [night, bar].forEach(e => e.classList.remove('day', 'told')); $$('.sky [style], .stars').forEach(e => e.removeAttribute('style')); moon.style.transform = `translate(${innerWidth * .76}px, 7rem)`; }
}
addEventListener('scroll', () => { if (night.classList.contains('live')) queue(); }, { passive: true });
let width = innerWidth; addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; setUp(); } else if (night.classList.contains('live')) queue(); });
calm.addEventListener('change', setUp); setUp();
