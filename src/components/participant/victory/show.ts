interface Point {
  x: number
  y: number
}

interface Particle extends Point {
  vx: number
  vy: number
  color: string
  size: number
  /** In seconds. */
  age: number
  life: number
  /** The part of the speed lost in a second, as an exponent. */
  drag: number
  gravity: number
  /** How it is turned and how fast it spins. */
  angle: number
  spin: number
  isRound: boolean
}

/** What happens when, in seconds from the start. */
type Script = [at: number, run: () => void][]

const COLORS = ['--primary', '--card', '--celebration-glow', '--alert-glow', '--destructive']
const MAX_RATIO = 2
/** When the cup has nearly risen: its animation is in `VictoryScreen.vue`. In seconds. */
const BURST_AT = 2.8
/** A page that was hidden must not leap ahead, in seconds. */
const MAX_FRAME = 1 / 20

const between = (from: number, to: number) => from + Math.random() * (to - from)

function drawPaper(context: CanvasRenderingContext2D, paper: Particle) {
  const { x, y, age, life, angle, spin, size, isRound } = paper
  const turn = angle + spin * age
  context.globalAlpha = Math.min(1, (life - age) * 2)
  context.translate(x, y)
  context.rotate(turn)
  // Seen from the edge and from the face by turns, as paper in the air.
  context.scale(1, Math.cos(turn * 1.7))
  context.beginPath()
  if (isRound) context.arc(0, 0, size / 2, 0, Math.PI * 2)
  else context.rect(-size / 2, -size / 3, size, size / 1.5)
  context.fill()
}

/** Draws until everything has fallen, then calls `onEnd`. Returns what stops it earlier. */
export function playVictory(canvas: HTMLCanvasElement, cup: Point, onEnd: () => void) {
  const context = canvas.getContext('2d')
  if (!context) {
    onEnd()
    return () => {}
  }

  const styles = getComputedStyle(canvas)
  const colors = COLORS.map((name) => styles.getPropertyValue(name))
  const pickColor = () => colors[Math.floor(Math.random() * colors.length)] ?? 'white'

  const width = canvas.clientWidth
  const height = canvas.clientHeight
  const ratio = Math.min(devicePixelRatio, MAX_RATIO)
  canvas.width = width * ratio
  canvas.height = height * ratio
  /** Speeds are for a phone 800px high. */
  const scale = height / 800

  let particles: Particle[] = []

  function add(from: Point, angle: number, speed: number, rest: Partial<Particle>) {
    particles.push({
      ...from,
      vx: Math.cos(angle) * speed * scale,
      vy: Math.sin(angle) * speed * scale,
      color: pickColor(),
      size: between(8, 14),
      age: 0,
      life: between(3.5, 5.5),
      drag: 1.6,
      gravity: 420,
      angle: between(0, Math.PI * 2),
      spin: between(-7, 7),
      isRound: Math.random() < 0.25,
      ...rest,
    })
  }

  function burst() {
    for (let count = 0; count < 130; count++) {
      add(cup, between(0, Math.PI * 2), between(250, 1500), { drag: 2.4, gravity: 300 })
    }
  }

  function rain() {
    for (let count = 0; count < 12; count++) {
      const from = { x: between(0, width), y: between(-60, -10) }
      add(from, Math.PI / 2, between(40, 120), { drag: 1.2, gravity: 200, life: 7 })
    }
  }

  let script: Script = [
    [BURST_AT, burst],
    ...Array.from({ length: 8 }, (_, step): Script[number] => [BURST_AT + 0.7 + step * 0.35, rain]),
  ]

  let request = 0
  let previous = performance.now()
  let passed = 0

  function frame(now: number) {
    if (!context) return
    const step = Math.min(Math.max(0, now - previous) / 1000, MAX_FRAME)
    previous = now
    passed += step

    const due = script.filter(([at]) => at <= passed)
    script = script.filter(([at]) => at > passed)
    for (const [, run] of due) run()

    context.setTransform(1, 0, 0, 1, 0, 0)
    context.clearRect(0, 0, canvas.width, canvas.height)
    particles = particles.filter((particle) => {
      const slowed = Math.exp(-particle.drag * step)
      particle.vx *= slowed
      particle.vy = particle.vy * slowed + particle.gravity * scale * step
      particle.x += particle.vx * step
      particle.y += particle.vy * step
      particle.age += step
      if (particle.age >= particle.life) return false
      if (particle.y > height + 40 && particle.vy > 0) return false
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.fillStyle = particle.color
      drawPaper(context, particle)
      return true
    })

    if (particles.length > 0 || script.length > 0) request = requestAnimationFrame(frame)
    else onEnd()
  }
  request = requestAnimationFrame(frame)

  return () => cancelAnimationFrame(request)
}
