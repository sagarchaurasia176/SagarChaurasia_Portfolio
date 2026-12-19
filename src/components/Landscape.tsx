import { useEffect, useRef } from "react"

// Sample a folded surface in perspective. Rows of dots form the two ridgelines.
function draw(canvas: HTMLCanvasElement, light: boolean) {
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  const scale = Math.min(devicePixelRatio, 2)
  canvas.width = w * scale
  canvas.height = h * scale
  ctx.scale(scale, scale)
  const color = ctx.createLinearGradient(0, 0, w, 0)
  color.addColorStop(0, light ? "#3863c8" : "#7199ff")
  color.addColorStop(.51, light ? "#416eab" : "#668bcb")
  color.addColorStop(1, light ? "#007e62" : "#63ffbf")
  ctx.fillStyle = color
  let seed = 137
  function random() {
    seed = seed * 16807 % 2147483647
    return seed / 2147483647
  }
  for (let i = 0; i < w * h / 6000; i++) {
    const x = random() * w
    const y = random() * h
    ctx.globalAlpha = .15 + random() * .45
    if (i % 9 === 0) {
      ctx.fillRect(x - 3, y, 7, 1)
      ctx.fillRect(x, y - 3, 1, 7)
    } else ctx.fillRect(x, y, 1.5, 1.5)
  }
  for (let i = 0; i < 88; i++) {
    const depth = i / 87
    const step = 4 + 4 * depth
    for (let x = (i * 0.3) % step; x < w; x += step) {
      const u = x / w
      const edge = Math.abs(u - .5) * 2
      const curve = Math.sin(9 * u + depth * 5) * .105 + Math.cos(u * 16 - 3 * depth) * .049
      const y = h * (.75 - .29 * edge + depth * .61 + curve)
      ctx.globalAlpha = (.1 + .63 * edge ** 2) * (1 - depth ** 1.3) * (.5 + .5 * random())
      ctx.beginPath()
      ctx.arc(x, y, .75 + depth * .65, 0, 2 * Math.PI)
      ctx.fill()
    }
  }
}

export default function Landscape({ light }: { light: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const observer = new ResizeObserver(() => draw(canvas, light))
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [light])
  return <canvas className="landscape" aria-hidden ref={ref} />
}
