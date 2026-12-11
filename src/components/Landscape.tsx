import { useEffect, useRef } from "react"

// Render at a low, fixed pixel density to keep the ridge lines and trees crisp.
function draw(canvas: HTMLCanvasElement, light: boolean) {
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  const w = canvas.width = Math.ceil(canvas.clientWidth / 2)
  const h = canvas.height = Math.ceil(canvas.clientHeight / 2)
  let seed = 781
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }

  ctx.fillStyle = light ? "#8073da" : "#c6c1ff"
  for (let i = 0; i < w * h / 1300; i++) {
    const x = Math.floor(random() * w)
    const y = Math.floor(random() * h * 0.87)
    if (y < 36 && (x > w - 105 || x < 52)) continue
    if (Math.abs(x / w - 0.5) < 0.27 && y / h > 0.25 && y / h < 0.72) continue
    ctx.globalAlpha = random() * 0.6 + 0.15
    ctx.fillRect(x, y, 1, 1)
    if (random() < 0.07) {
      ctx.globalAlpha *= 0.6
      ctx.fillRect(x - 1, y, 3, 1)
      ctx.fillRect(x, y - 1, 1, 3)
    }
  }
  ctx.globalAlpha = 1
  const colors = light ? ["#d0caff", "#b7b4f2", "#9d9ce1", "#8588cf", "#686db2"]
    : ["#423a88", "#302c6a", "#232155", "#16173b", "#0d1029"]
  const height = Math.min(h * 0.32, w * 0.58)
  const layers = [
    [0.8, 0.99, 0.82, 0.73, 0.56, 0.62, 0.43, 0.48, 0.4, 0.55, 0.68, 0.62, 0.79, 0.89, 0.75, 0.94],
    [0.7, 0.75, 0.62, 0.54, 0.46, 0.38, 0.32, 0.27, 0.34, 0.39, 0.49, 0.57, 0.6, 0.77, 0.69],
    [0.68, 0.52, 0.45, 0.29, 0.24, 0.19, 0.33, 0.37, 0.56, 0.63],
    [0.49, 0.38, 0.27, 0.18, 0.13, 0.23, 0.26, 0.46],
    [0.35, 0.24, 0.14, 0.11, 0.09, 0.18, 0.29, 0.34],
  ]
  layers.forEach((points, layer) => {
    ctx.fillStyle = colors[layer]
    let noise = 0
    let nextTree = 0
    for (let x = 0; x < w; x++) {
      const part = x / w * (points.length - 1)
      const index = Math.floor(part)
      const ridge = points[index] + (points[index + 1] - points[index]) * (part - index)
      noise = noise * 0.85 + random() * 2.4 - 1.2
      const y = Math.round(h - ridge * height + noise + 1.6 * Math.sin(x * 0.24 + layer))
      ctx.fillRect(x, y, 1, h - y)
      if (layer < 2 || x < nextTree) continue
      const size = Math.floor((0.035 + random() ** 2 * 0.18) * (layer - 1) * height * ridge)
      nextTree = x + Math.max(1, Math.floor(size * 0.21))
      ctx.fillRect(x, y - size, 1, size + 3)
      for (let t = 2; t < size; t++) {
        const r = Math.floor(t * (0.08 + (t % 5) * 0.025) + random())
        ctx.fillRect(x - r, y - size + t, 2 * r + 1, 1)
      }
    }
  })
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
