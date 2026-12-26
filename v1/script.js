const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
document.documentElement.classList.add('js');

// Menu
const bar = $('.bar'), menuButton = $('.menu-button');
const setMenu = open => { bar.classList.toggle('open', open); menuButton.setAttribute('aria-expanded', open); menuButton.textContent = open ? 'Close' : 'Menu'; document.documentElement.style.overflow = open ? 'hidden' : ''; };
menuButton.addEventListener('click', () => setMenu(!bar.classList.contains('open')));
$$('.bar nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape' && bar.classList.contains('open')) { setMenu(false); menuButton.focus(); } });
matchMedia('(min-width: 801px)').addEventListener('change', () => setMenu(false));

// The crew talks
const hero = $('.hero'), bubble = $('.bubble'), crew = $$('.crew button'); let hush;
crew.forEach((b, i) => b.style.setProperty('--i', Math.abs(i - 3)));
function say(b) {
  crew.forEach(x => x.classList.toggle('on', x === b)); bubble.classList.remove('on'); bubble.textContent = b.dataset.say; void bubble.offsetWidth;
  const h = hero.getBoundingClientRect(), r = b.getBoundingClientRect(), w = bubble.offsetWidth, mid = r.left + r.width / 2, flip = mid + w * .75 > h.width;
  bubble.classList.toggle('flip', flip); const small = innerWidth < 900; bubble.style.left = small ? (h.width - w) / 2 + 'px' : Math.max(12, Math.min(h.width - w - 12, flip ? mid - w : mid)) + 'px'; bubble.style.bottom = small ? '1rem' : h.bottom - r.top - 6 + 'px'; bubble.classList.add('on');
  clearTimeout(hush); hush = setTimeout(() => { bubble.classList.remove('on'); b.classList.remove('on'); }, 3800);
}
crew.forEach(b => b.addEventListener('click', () => say(b)));
if (matchMedia('(hover: hover)').matches) crew.forEach(b => b.addEventListener('mouseenter', () => say(b)));
setTimeout(() => { if (scrollY < 60 && !$('.crew .on')) say($('.crew .lead')); }, 1700);

// The job slip
const JOBS = [
  ['sara', 'Orders and payments', ['Reads every message, even the voice notes', 'Checks stock and saves the order', 'Replies with a delivery time', 'Leaves you the two it isn’t sure about']],
  ['review', 'Checking and matching', ['Reads each payment as it lands', 'Matches the name, amount and invoice', 'Sends the receipt', 'Puts the odd ones on your desk']],
  ['aegis', 'Security', ['Signs that account out everywhere', 'Checks what was opened', 'Closes the gap', 'Tells you what happened, in plain words']],
  ['scout', 'Research', ['Reads all 60 pages of it', 'Says whether it fits you', 'Drafts the first response', 'Hands it to you to sign']],
  ['gima', 'Reports', ['Pulls the numbers from your sheets', 'Adds them up the same way every time', 'Writes the three lines people read', 'Sends it at 7am']],
];
const worker = $('.worker'), printer = $('.printer'), picks = $$('.picks button');
JOBS.slice(1).forEach(([who]) => { const i = new Image(); i.loading = 'lazy'; i.src = `../assets/crew-${who}-work1.webp`; });
function print(n) {
  const [who, title, steps] = JOBS[n];
  picks.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
  worker.src = `../assets/crew-${who}-work1.webp`; $('.slip b').textContent = title;
  $('.slip ol').replaceChildren(...steps.map(t => Object.assign(document.createElement('li'), { textContent: t })));
  worker.classList.remove('in'); printer.classList.remove('print'); void printer.offsetWidth; worker.classList.add('in'); printer.classList.add('print');
}
picks.forEach((b, i) => b.addEventListener('click', () => { print(i); if (innerWidth < 900) $('.desk').scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }));
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); print(0); } }, { threshold: .5 }).observe($('.desk'));

// The mascot walks the path as you scroll
const path = $('.path'), walker = $('.walker'); let queued = false;
function walk() { queued = false; const r = path.getBoundingClientRect(), wide = innerWidth >= 900; path.style.setProperty('--len', (wide ? r.width - walker.offsetWidth : r.height - walker.offsetHeight) + 'px'); path.style.setProperty('--walk', Math.min(1, Math.max(0, (innerHeight * .8 - r.top) / (wide ? innerHeight * .75 : r.height + innerHeight * .15))).toFixed(3)); }
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(walk); } };
addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); walk();

$$('form[data-preview]').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); $('.note', f).textContent = 'This is a preview, so nothing was sent.'; }));
