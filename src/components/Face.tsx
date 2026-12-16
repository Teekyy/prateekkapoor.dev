import { useEffect, useRef, useState } from 'react'
import glassImage from '../assets/face-glass.jpg'
import wireImage from '../assets/face-wire.jpg'
import createPortraitRenderer, { type Region } from '../lib/portraitRenderer'
import useElementSize from '../lib/useElementSize'

const FRAME_TIME = 1000 / 30 // the motion is slow, so 30fps is plenty
const NOSE_AT = 0.32 // of the panel width, leaving a gap to the text
const STACKED_CROP = [0.25, 0.05, 0.95, 0.8] // eye and nose, as image fractions: left, top, right, bottom

// nose: x of the nose tip as a fraction of the image width
// still: eye, far eye, nose, lips; the eye comes first, as the image breathes around it
const STYLES: Record<'glass' | 'wire', { src: string; nose: number; still: Region[] }> = {
  glass: {
    src: glassImage,
    nose: 0.33,
    still: [
      [0.714, 0.289, 0.17, 0.14],
      [0.325, 0.452, 0.07, 0.12],
      [0.384, 0.693, 0.09, 0.16],
      [0.475, 0.94, 0.14, 0.08],
    ],
  },
  wire: {
    src: wireImage,
    nose: 0.29,
    still: [
      [0.705, 0.289, 0.19, 0.13],
      [0.325, 0.434, 0.06, 0.12],
      [0.344, 0.663, 0.08, 0.18],
      [0.452, 0.904, 0.14, 0.09],
    ],
  },
}

function placeImage(width: number, height: number, image: HTMLImageElement, nose: number, isStacked: boolean) {
  if (isStacked) {
    // The crop spans the band's width, centred in its height, never leaving a gap
    const [left, top, right, bottom] = STACKED_CROP
    const scale = Math.max(width / ((right - left) * image.width), height / image.height)
    const [w, h] = [image.width * scale, image.height * scale]
    const y = (height - (bottom - top) * h) / 2 - top * h
    return [Math.max(width - w, -left * w), Math.min(0, Math.max(height - h, y)), w, h]
  }
  // Fills the height, pushed right far enough to keep the profile clear of the text
  const scale = Math.max(width / image.width, height / image.height)
  const [w, h] = [image.width * scale, image.height * scale]
  // Wide screens crop more off the bottom than the top, keeping the eye whole
  return [Math.max(width - w, width * NOSE_AT - nose * w), (height - h) * 0.25, w, h]
}

export default function Face({ style = 'glass' }: { style?: keyof typeof STYLES }) {
  const { src, nose, still } = STYLES[style]
  const { ref, width, height } = useElementSize<HTMLDivElement>()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [failed, setFailed] = useState(false)
  const rendererRef = useRef<ReturnType<typeof createPortraitRenderer>>(null)
  const isStacked = width > 0 && width >= document.documentElement.clientWidth

  useEffect(() => {
    rendererRef.current = null
    setImage(null)
    const next = new Image()
    next.onload = () => setImage(next)
    next.src = src
  }, [src])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !image || width === 0 || height === 0) return

    const ratio = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = width * ratio
    canvas.height = height * ratio
    rendererRef.current ??= createPortraitRenderer(canvas, image, still)
    const render = rendererRef.current
    if (!render) return setFailed(true)

    const frame = placeImage(width, height, image, nose, isStacked).map((v) => v * ratio)
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let animationFrameId = 0
    let visible = true
    let last = 0

    const drawFrame = (timestamp: number) => {
      if (reducedMotion.matches) return render(0, frame)
      if (timestamp - last >= FRAME_TIME) {
        last = timestamp
        render(timestamp / 1000, frame)
      }
      if (visible) animationFrameId = requestAnimationFrame(drawFrame)
    }
    const start = () => {
      cancelAnimationFrame(animationFrameId)
      animationFrameId = requestAnimationFrame(drawFrame)
    }

    // Stops drawing once scrolled out of view
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
    })
    observer.observe(canvas)
    reducedMotion.addEventListener('change', start)
    start()

    return () => {
      cancelAnimationFrame(animationFrameId)
      observer.disconnect()
      reducedMotion.removeEventListener('change', start)
    }
  }, [image, width, height, isStacked, nose, still])

  // Fades toward the text, and along the bottom
  const mask = isStacked
    ? 'linear-gradient(to bottom, #000 55%, transparent)'
    : 'linear-gradient(to right, transparent, #000 30%), linear-gradient(to top, transparent, #000 7%)'
  const fade = { maskImage: mask, maskComposite: 'intersect' }

  // A new canvas per style, so the old image never lingers
  return (
    <div ref={ref} className="h-full w-full select-none">
      {failed ? (
        <img src={src} alt="" className="h-full w-full object-cover object-right" style={fade} />
      ) : (
        <canvas key={src} ref={canvasRef} aria-hidden="true" className="h-full w-full" style={fade} />
      )}
    </div>
  )
}
