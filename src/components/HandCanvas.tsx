import { useEffect, useRef } from 'react'
import createHandRenderer from '../lib/handRenderer'
import { HAND_PINCH, HAND_TRIANGLES, HAND_VERTICES, HAND_WRIST } from '../lib/handMesh'
import useElementSize from '../lib/useElementSize'
import NodeNetwork from './NodeNetwork'

type Vec = [number, number, number]
type Point = { x: number; y: number }

const UNIT = 1 / 10000
const CAMERA_DISTANCE = 1.3
const SCALE_FACTOR = 2.8 // screen px per metre, relative to the panel size
const NODE_RADIUS = 1.6
const NODE_GAP = 8 // px between dots, so a small hand doesn't clump into a bright blob
const TEXT_HEIGHT = 420 // px, roughly the intro block that phones centre below the hand

const toVec = (values: number[], i = 0): Vec => [values[i] * UNIT, values[i + 1] * UNIT, values[i + 2] * UNIT]
const vertices = Array.from({ length: HAND_VERTICES.length / 3 }, (_, i) => toVec(HAND_VERTICES, i * 3))
const triangles = Array.from(
  { length: HAND_TRIANGLES.length / 3 },
  (_, i) => HAND_TRIANGLES.slice(i * 3, i * 3 + 3) as Vec,
)
const pinch = toVec(HAND_PINCH)
const wrist = toVec(HAND_WRIST)
const center = pinch.map((v, i) => v + (wrist[i] - v) * 0.65) as Vec

// The forearm runs off screen, so only its cut end fades
const elbow = Math.max(...vertices.map((v) => v[0]))
const fades = vertices.map((v) => Math.max(0, Math.min(1, (elbow - v[0]) / 0.03)))
const elbowRing = vertices.filter((v) => v[0] > elbow - 0.01)
const elbowCenter = [0, 1, 2].map((i) => elbowRing.reduce((sum, v) => sum + v[i], 0) / elbowRing.length) as Vec

// Fingertips are brightest, dimming back along the arm
const glows = vertices.map((v) => 1 - 0.4 * Math.min(1, (v[0] - pinch[0]) / (elbow - pinch[0])))

// Chosen once per size, so dots never swap as the hand turns
function pickNodes(spacing: number) {
  return vertices.reduce<number[]>((picked, v, i) => {
    const crowded = picked.some((j) => Math.hypot(...v.map((value, k) => value - vertices[j][k])) < spacing)
    return crowded || fades[i] < 0.05 ? picked : [...picked, i]
  }, [])
}

function rotate(v: Vec, sway: number): Vec {
  const [ax, ay, az] = [0.38 + sway * 0.05, -0.34 + sway * 0.16, 0.56]
  let [x, y, z] = [v[0] - center[0], v[1] - center[1], v[2] - center[2]]
  ;[x, y] = [x * Math.cos(az) - y * Math.sin(az), x * Math.sin(az) + y * Math.cos(az)]
  ;[x, z] = [x * Math.cos(ay) + z * Math.sin(ay), z * Math.cos(ay) - x * Math.sin(ay)]
  ;[y, z] = [y * Math.cos(ax) - z * Math.sin(ax), y * Math.sin(ax) + z * Math.cos(ax)]
  return [x, y, z]
}

function project([x, y, z]: Vec, scale: number, origin: Point): Point {
  const depth = CAMERA_DISTANCE / (CAMERA_DISTANCE - z)
  return { x: origin.x + x * scale * depth, y: origin.y - y * scale * depth }
}

function vertexNormals(rotated: Vec[]) {
  const normals = rotated.map((): Vec => [0, 0, 0])
  for (const [a, b, c] of triangles) {
    const u = rotated[b].map((v, i) => v - rotated[a][i])
    const w = rotated[c].map((v, i) => v - rotated[a][i])
    const normal = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]
    for (const index of [a, b, c]) normal.forEach((v, i) => (normals[index][i] += v))
  }
  return normals.flatMap((n) => {
    const length = Math.hypot(...n) || 1
    return n.map((v) => v / length)
  })
}

// Dots ease in and out as fingers cover them, instead of popping
function drawNodes(
  context: CanvasRenderingContext2D,
  nodeIds: number[],
  rotated: Vec[],
  screen: Point[],
  shown: Map<number, number>,
) {
  context.fillStyle = '#f5f7fb'
  for (const index of nodeIds) {
    const target = isHidden(index, rotated, screen) ? 0 : 1
    const previous = shown.get(index) ?? target
    const visibility = previous + (target - previous) * 0.08
    shown.set(index, visibility)
    context.globalAlpha = 0.55 * glows[index] * fades[index] * visibility
    context.beginPath()
    context.arc(screen[index].x, screen[index].y, NODE_RADIUS, 0, Math.PI * 2)
    context.fill()
  }
  context.globalAlpha = 1
}

function isHidden(index: number, rotated: Vec[], screen: Point[]) {
  const { x, y } = screen[index]
  return triangles.some(([a, b, c]) => {
    if (a === index || b === index || c === index) return false
    const [p, q, r] = [screen[a], screen[b], screen[c]]
    if (x < Math.min(p.x, q.x, r.x) || x > Math.max(p.x, q.x, r.x)) return false
    if (y < Math.min(p.y, q.y, r.y) || y > Math.max(p.y, q.y, r.y)) return false
    const area = (q.y - r.y) * (p.x - r.x) + (r.x - q.x) * (p.y - r.y)
    const s = ((q.y - r.y) * (x - r.x) + (r.x - q.x) * (y - r.y)) / area
    const t = ((r.y - p.y) * (x - r.x) + (p.x - r.x) * (y - r.y)) / area
    if (s < 0 || t < 0 || s + t > 1) return false
    return s * rotated[a][2] + t * rotated[b][2] + (1 - s - t) * rotated[c][2] > rotated[index][2] + 0.004
  })
}

function drawThread(context: CanvasRenderingContext2D, from: Point, c1: Point, c2: Point, to: Point, steps: number) {
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps
    const u = 1 - t
    const at = (k: keyof Point) => u * u * u * from[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t * t * t * to[k]
    return { x: at('x'), y: at('y') }
  })

  context.globalAlpha = 0.7
  context.strokeStyle = context.fillStyle = '#a8646f'
  context.lineWidth = 1.3
  context.beginPath()
  points.forEach((p, i) => (i ? context.lineTo(p.x, p.y) : context.moveTo(p.x, p.y)))
  context.stroke()
  for (const p of points) {
    context.beginPath()
    context.arc(p.x, p.y, 1.8, 0, Math.PI * 2)
    context.fill()
  }
  context.globalAlpha = 1
}

export default function HandCanvas() {
  const { ref, width, height } = useElementSize<HTMLDivElement>()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const meshRef = useRef<HTMLCanvasElement>(null)
  const rendererRef = useRef<ReturnType<typeof createHandRenderer>>(null)

  // Phones keep the hand above the centred text, in whatever room is left there
  const isPhone = width > 0 && window.innerWidth < 768
  const room = Math.max(120, (height - TEXT_HEIGHT) / 2)
  const anchor = isPhone ? { x: width * 0.14, y: room * 0.6 } : { x: width * 0.2, y: height * 0.54 }

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context || width === 0 || height === 0) return

    const ratio = window.devicePixelRatio || 1
    canvas.width = width * ratio
    canvas.height = height * ratio
    const mesh = meshRef.current!
    mesh.width = width * ratio
    mesh.height = height * ratio
    rendererRef.current ??= createHandRenderer(mesh, HAND_TRIANGLES, fades)
    const shown = new Map<number, number>()
    context.setTransform(ratio, 0, 0, ratio, 0, 0)

    const scale = isPhone ? Math.min(width * SCALE_FACTOR, room / 0.16) : Math.min(width, window.innerHeight * 0.8) * SCALE_FACTOR
    const nodeIds = pickNodes(NODE_GAP / scale)
    const restPinch = project(rotate(pinch, 0), scale, { x: 0, y: 0 })
    const restElbow = project(rotate(elbowCenter, 0), scale, { x: 0, y: 0 })
    const origin = { x: width + 30 - restElbow.x, y: (isPhone ? room - 16 : height * 0.37) - restPinch.y }
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let animationFrameId = 0

    const drawFrame = (timestamp: number) => {
      const sway = reducedMotion.matches ? 0 : Math.sin(timestamp / 4800)
      const rotated = vertices.map((v) => rotate(v, sway))
      context.clearRect(0, 0, width, height)
      const screen = rotated.map((v) => project(v, scale, origin))
      rendererRef.current?.(
        screen.flatMap((p, i) => [(p.x / width) * 2 - 1, 1 - (p.y / height) * 2, -rotated[i][2] * 3]),
        vertexNormals(rotated),
      )
      drawNodes(context, nodeIds, rotated, screen, shown)

      const end = project(rotate(pinch, sway), scale, origin)
      const span = end.x - anchor.x
      const drop = isPhone ? room * 0.25 : height * 0.07 // how far the thread hangs
      const pull = { x: anchor.x + span * 0.4, y: anchor.y + drop * 0.7 }
      drawThread(context, anchor, pull, { x: end.x - span * 0.3, y: end.y + drop }, end, 30)
      const swing = sway * 14
      const tail = isPhone ? drop * 0.55 : drop * 1.55
      drawThread(
        context,
        end,
        { x: end.x + 8, y: end.y + tail * 0.4 },
        { x: end.x - 20 + swing, y: end.y + tail * 0.55 },
        { x: end.x - 8 + swing * 1.6, y: end.y + tail },
        8,
      )

      animationFrameId = requestAnimationFrame(drawFrame)
    }

    animationFrameId = requestAnimationFrame(drawFrame)
    return () => cancelAnimationFrame(animationFrameId)
  }, [width, height, isPhone, room, anchor.x, anchor.y])

  const mask = isPhone
    ? undefined
    : `radial-gradient(ellipse 70% 34% at ${anchor.x}px ${anchor.y}px, #000 40%, transparent 100%)`

  // Spans the whole screen on phones, so the network sits behind the text
  return (
    <div ref={ref} className="relative w-full h-full select-none max-md:absolute max-md:top-0 max-md:right-0 max-md:w-screen">
      {width > 0 && (
        <div className="max-md:opacity-60" style={{ maskImage: mask }}>
          <NodeNetwork width={width} height={height} anchor={anchor} />
        </div>
      )}
      <canvas ref={meshRef} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />
    </div>
  )
}
