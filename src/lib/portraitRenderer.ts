// A still image brought to life in one shader pass: hair sway, twinkles, a slow light sweep
const VERTEX_SHADER = `
attribute vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }
`

const FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D image, maps;
uniform vec2 resolution;
uniform vec4 frame;
uniform vec4 still[4];
uniform float time;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
}

void main() {
  vec2 uv = (vec2(gl_FragCoord.x, resolution.y - gl_FragCoord.y) - frame.xy) / frame.zw;
  uv = still[0].xy + (uv - still[0].xy) / (1.0 + 0.012 * sin(time * 0.5));

  // Eyes, nose and lips hold still; strands elsewhere sway
  float hold = 1.0;
  for (int i = 0; i < 4; i++) hold *= smoothstep(0.8, 1.3, length((uv - still[i].xy) / still[i].zw));
  vec4 map = texture2D(maps, uv);
  // Slow waves travelling along the strands, each area slightly out of step
  float phase = noise(uv * 2.0) * 6.0;
  vec2 wave = vec2(sin(uv.y * 3.0 - time * 1.3 + phase), sin(uv.x * 2.5 + time * 1.0 + phase));
  uv += wave * map.r * hold * 0.006;

  vec3 color = texture2D(image, uv).rgb;

  float twinkle = pow(0.5 + 0.5 * sin(time * 1.6 + noise(uv * 60.0) * 40.0), 10.0);
  color += map.g * twinkle * 1.4;
  float band = uv.x * 0.8 + uv.y * 0.5 - mod(time * 0.08, 2.6) + 0.6;
  color += map.r * exp(-band * band * 40.0) * 0.3 * vec3(0.85, 0.9, 1.0);
  // Clear left of the image; the page shows through there
  float alpha = step(0.0, uv.x);
  gl_FragColor = vec4(color * alpha, alpha);
}
`

// Separable box blur with running sums
function blur(values: Float32Array, width: number, height: number, radius: number) {
  const pass = (source: Float32Array, step: number, count: number, lines: number, lineStep: number) => {
    const out = new Float32Array(source.length)
    for (let line = 0; line < lines; line++) {
      const start = line * lineStep
      let sum = 0
      for (let i = -radius; i <= radius; i++) sum += source[start + Math.min(count - 1, Math.max(0, i)) * step]
      for (let i = 0; i < count; i++) {
        out[start + i * step] = sum / (radius * 2 + 1)
        sum += source[start + Math.min(count - 1, i + radius + 1) * step] - source[start + Math.max(0, i - radius) * step]
      }
    }
    return out
  }
  return pass(pass(values, 1, width, height, width), width, height, width, 1)
}

// Red: bright thin strands, softened. Green: small bright points that twinkle.
function buildMaps(image: HTMLImageElement) {
  const width = 584
  const height = Math.round((width * image.height) / image.width)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d', { willReadFrequently: true })!
  context.drawImage(image, 0, 0, width, height)
  const pixels = context.getImageData(0, 0, width, height)

  const light = new Float32Array(width * height)
  for (let i = 0; i < light.length; i++) {
    light[i] = (pixels.data[i * 4] * 0.3 + pixels.data[i * 4 + 1] * 0.59 + pixels.data[i * 4 + 2] * 0.11) / 255
  }
  const local = blur(light, width, height, 8)
  const strands = blur(light.map((v, i) => Math.min(1, Math.max(0, (v - local[i] - 0.03) * 8))), width, height, 3)

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x
      let peak = light[i] > 0.7 && light[i] - local[i] > 0.2 && x > 0 && y > 0 && x < width - 1 && y < height - 1
      for (let dy = -1; peak && dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && light[i + dy * width + dx] > light[i]) peak = false
      }
      pixels.data[i * 4] = Math.min(255, strands[i] * 380)
      pixels.data[i * 4 + 1] = peak ? 255 : 0
      pixels.data[i * 4 + 2] = 0
      pixels.data[i * 4 + 3] = 255
    }
  }
  return pixels
}

export type Region = [x: number, y: number, radiusX: number, radiusY: number]

// still: up to four regions in image fractions, the first being the eye the image breathes around
export default function createPortraitRenderer(canvas: HTMLCanvasElement, image: HTMLImageElement, still: Region[]) {
  const gl = (canvas.getContext('webgl2', { premultipliedAlpha: true }) ??
    canvas.getContext('webgl', { premultipliedAlpha: true })) as WebGLRenderingContext | null
  if (!gl) return null
  const mipmaps = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext

  const program = gl.createProgram()!
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX_SHADER], [gl.FRAGMENT_SHADER, FRAGMENT_SHADER]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program, 'corner')
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)

  const texture = (unit: number, name: string, source: TexImageSource, smooth: boolean) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    // Mipmaps keep fine lines from shimmering when the image is drawn smaller
    if (smooth) gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, smooth ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR)
    gl.uniform1i(gl.getUniformLocation(program, name), unit)
  }
  texture(0, 'image', image, mipmaps)
  texture(1, 'maps', buildMaps(image), false)

  const regions = [0, 1, 2, 3].flatMap((i) => still[i] ?? [-9, -9, 1, 1])
  gl.uniform4fv(gl.getUniformLocation(program, 'still'), regions)
  const resolution = gl.getUniformLocation(program, 'resolution')
  const frame = gl.getUniformLocation(program, 'frame')
  const time = gl.getUniformLocation(program, 'time')

  // frame: where the image sits, in canvas pixels
  return (seconds: number, [x, y, width, height]: number[]) => {
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(resolution, canvas.width, canvas.height)
    gl.uniform4f(frame, x, y, width, height)
    gl.uniform1f(time, seconds % 3600)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
}
