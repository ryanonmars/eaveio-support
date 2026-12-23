const menu = document.querySelector('.menu')
const links = document.querySelector('.links')
menu.hidden = false

function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  if (open) links.querySelector('a').focus()
}

document.querySelector('.nav').addEventListener('focusout', (event) => {
  if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) toggleMenu(false)
})

menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true'))
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false)
    menu.focus()
  }
})
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target)) toggleMenu(false)
})

function animateHero(hero) {
  const canvas = hero.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  const phones = hero.querySelectorAll('.phone')
  const speeds = [0.12, 0.2, -0.06]
  const motion = hero.querySelector('.motion')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let paused = false
  let visible = true
  let frame
  let last = 0
  let time = 0

  // A family of phase-shifted curves forms the ribbon. Its highlights move out from the broadcaster.
  function signal() {
    ctx.clearRect(0, 0, 1200, 760)
    const paint = ctx.createLinearGradient(0, 0, 1200, 0)
    paint.addColorStop(0, 'transparent')
    paint.addColorStop(0.18, '#cff700')
    paint.addColorStop(0.28, '#d4f90444')
    paint.addColorStop(0.34, '#d4f90408')
    paint.addColorStop(0.42, '#edff86')
    paint.addColorStop(0.65, '#d4f904')
    paint.addColorStop(0.72, '#d4f90477')
    paint.addColorStop(0.75, '#d4f904')
    paint.addColorStop(1, '#cced00')
    ctx.strokeStyle = paint
    ctx.globalCompositeOperation = 'lighter'
    for (let line = 0; line < 38; line++) {
      const s = line / 37
      ctx.beginPath()
      for (let x = 0; x <= 1200; x += 5) {
        const angle = x / 90 - time * 0.75
        const swell = 1 - 0.87 * Math.cos((x - 385) / 77)
        const y =
          393 -
          92 * Math.cos((x - 363) / 147) +
          swell * (36 * Math.sin(angle + 3.4 * s) + 27 * Math.cos(x / 52 + s * 4 - time) + (s - 0.5) * 44)
        ctx.lineTo(x, y)
      }
      ctx.lineWidth = line % 9 === 0 ? 1.6 : 0.85
      ctx.globalAlpha = line % 9 === 0 ? 0.82 : 0.42
      ctx.stroke()
      if (line % 6 === 0) {
        ctx.globalAlpha = 0.065
        ctx.lineWidth = 13
        ctx.stroke()
      }
    }
  }

  function resize() {
    const scale = Math.min(2, devicePixelRatio)
    canvas.width = canvas.clientWidth * scale
    canvas.height = canvas.clientHeight * scale
    ctx.setTransform(canvas.width / 1200, 0, 0, canvas.height / 760, 0, 0)
    signal()
  }

  function tick(now) {
    const elapsed = now - last
    if (elapsed >= 32) {
      time += Math.min(elapsed, 60) / 1000
      last = now
      signal()
    }
    frame = requestAnimationFrame(tick)
  }

  function depth() {
    const offset = reduced.matches || paused ? 0 : Math.min(scrollY, innerHeight)
    phones.forEach((phone, i) => {
      phone.style.setProperty('--depth', offset * speeds[i] + 'px')
    })
  }

  function sync() {
    cancelAnimationFrame(frame)
    document.body.classList.toggle('paused', paused)
    motion.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation')
    if (visible && !paused && !reduced.matches && !document.hidden) frame = requestAnimationFrame(tick)
    if (reduced.matches || !paused) depth()
  }

  motion.hidden = false
  motion.addEventListener('click', () => {
    paused = !paused
    sync()
  })
  reduced.addEventListener('change', sync)
  document.addEventListener('visibilitychange', sync)
  window.addEventListener(
    'scroll',
    () => {
      if (visible && !paused && !reduced.matches) depth()
    },
    { passive: true },
  )
  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  }).observe(hero)
  sync()
}

const hero = document.querySelector('.hero')
if (hero) {
  function supportAnchor() {
    const link = document.querySelector('.legacy a:target')
    if (link) location.replace(link.href)
  }
  supportAnchor()
  window.addEventListener('hashchange', supportAnchor)
  animateHero(hero)
}
