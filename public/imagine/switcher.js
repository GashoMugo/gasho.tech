// Written by scripts/sync-imagine.mjs
// Keeps the design switcher off the page's own buttons and links: it moves to the
// other corner, or steps aside until there is room. Focus always brings it back.
(() => {
  const box = document.querySelector('details.gt-switch')
  if (!box) return
  const pill = box.querySelector('summary')
  const covers = () => {
    const a = pill.getBoundingClientRect()
    return [...document.querySelectorAll('a[href], button, input, textarea, select')].some((el) => {
      if (box.contains(el)) return false
      const b = el.getBoundingClientRect()
      // Very tall links are whole cards: a corner of one is still easy to press.
      return b.width && b.height && b.height < 120 && b.left < a.right && b.right > a.left &&
        b.top < a.bottom && b.bottom > a.top && getComputedStyle(el).visibility !== 'hidden'
    })
  }
  let queued = false
  const place = () => {
    queued = false
    if (box.open) return
    box.classList.remove('gt-right', 'gt-tucked')
    if (!covers()) return
    box.classList.add('gt-right')
    if (covers()) box.classList.add('gt-tucked')
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(place) } }
  addEventListener('scroll', queue, { passive: true })
  addEventListener('resize', queue)
  addEventListener('load', queue)
  setTimeout(queue, 1500)
  queue()
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && box.open) { box.open = false; pill.focus() }
  })
  addEventListener('click', (e) => { if (!box.contains(e.target)) box.open = false })
})()
