const COLORS = [
  '#f7c56b',
  '#f08c7a',
  '#8ed1c8',
  '#88a7f2',
  '#cba6f7',
  '#f2a6d7',
  '#8dcf7d',
  '#f2e394',
]

const randomBetween = (min, max) => Math.random() * (max - min) + min

export const runConfetti = (canvas, durationMs = 2000) => {
  if (!canvas) return () => {}
  const context = canvas.getContext('2d')
  if (!context) return () => {}

  let animationFrame
  let isRunning = true
  const start = performance.now()
  let lastTime = start
  const dpr = window.devicePixelRatio || 1

  const resize = () => {
    const width = window.innerWidth
    const height = window.innerHeight
    canvas.width = width * dpr
    canvas.height = height * dpr
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    context.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  resize()

  const particleCount = Math.min(240, Math.floor(window.innerWidth / 4))
  const particles = Array.from({ length: particleCount }, () => ({
    x: randomBetween(0, window.innerWidth),
    y: randomBetween(-window.innerHeight, 0),
    vx: randomBetween(-1.2, 1.2),
    vy: randomBetween(2.5, 6.5),
    size: randomBetween(6, 12),
    rotation: randomBetween(0, Math.PI * 2),
    rotationSpeed: randomBetween(-0.1, 0.1),
    swayOffset: randomBetween(0, Math.PI * 2),
    swaySpeed: randomBetween(0.6, 1.4),
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
  }))

  const gravity = 0.22
  const drag = 0.995
  const baseWind = randomBetween(-0.4, 0.4)

  const draw = () => {
    if (!isRunning) return
    const now = performance.now()
    const elapsed = now - start
    const delta = Math.min((now - lastTime) / 16.67, 1.5)
    lastTime = now
    const wind = baseWind + Math.sin(now / 900) * 0.45

    context.clearRect(0, 0, canvas.width, canvas.height)

    particles.forEach((particle) => {
      const sway = Math.sin((now / 1000) * particle.swaySpeed + particle.swayOffset) * 0.6
      particle.vx += wind * 0.02 + sway * 0.04
      particle.vy += gravity * delta
      particle.vx *= drag
      particle.vy *= drag
      particle.x += particle.vx * delta
      particle.y += particle.vy * delta
      particle.rotation += particle.rotationSpeed * delta

      if (particle.y - particle.size > window.innerHeight) {
        particle.y = randomBetween(-window.innerHeight * 0.3, 0)
        particle.x = randomBetween(0, window.innerWidth)
        particle.vy = randomBetween(2, 5)
        particle.vx = randomBetween(-1, 1)
      }

      context.save()
      context.translate(particle.x, particle.y)
      context.rotate(particle.rotation)
      context.fillStyle = particle.color
      context.fillRect(
        -particle.size / 2,
        -particle.size / 2,
        particle.size,
        particle.size * 0.6
      )
      context.restore()
    })

    if (elapsed < durationMs) {
      animationFrame = requestAnimationFrame(draw)
    } else {
      isRunning = false
    }
  }

  window.addEventListener('resize', resize)
  animationFrame = requestAnimationFrame(draw)

  return () => {
    isRunning = false
    if (animationFrame) cancelAnimationFrame(animationFrame)
    window.removeEventListener('resize', resize)
    context.clearRect(0, 0, canvas.width, canvas.height)
  }
}
