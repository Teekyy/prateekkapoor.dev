// Smoothly shaded mesh and its edges, in plain WebGL
const VERTEX_SHADER = `
attribute vec3 position, normal;
attribute float fade;
varying vec3 n;
varying float a;
void main() { n = normal; a = fade; gl_Position = vec4(position, 1.0); }
`

const FRAGMENT_SHADER = `
precision mediump float;
uniform vec4 line;
varying vec3 n;
varying float a;
void main() {
  vec3 m = normalize(n);
  float rim = pow(max(0.0, 1.0 - abs(m.z)), 2.2);
  float light = max(0.0, dot(m, normalize(vec3(-0.4, 0.7, 0.6))));
  vec3 surface = vec3(0.024, 0.027, 0.04) + light * vec3(0.07, 0.08, 0.11) + rim * vec3(0.34, 0.37, 0.47);
  vec3 color = line.a > 0.0 ? line.rgb : surface;
  float alpha = a * (line.a > 0.0 ? line.a : 1.0);
  gl_FragColor = vec4(color * alpha, alpha);
}
`

export default function createHandRenderer(canvas: HTMLCanvasElement, triangles: number[], fades: number[]) {
  const gl = canvas.getContext('webgl')
  if (!gl) return null

  const program = gl.createProgram()!
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX_SHADER], [gl.FRAGMENT_SHADER, FRAGMENT_SHADER]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  gl.useProgram(program)

  const attribute = (name: string, size: number) => {
    const buffer = gl.createBuffer()
    const location = gl.getAttribLocation(program, name)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.enableVertexAttribArray(location)
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0)
    return (values: ArrayLike<number>) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(values), gl.DYNAMIC_DRAW)
    }
  }
  const setPositions = attribute('position', 3)
  const setNormals = attribute('normal', 3)
  attribute('fade', 1)(fades)

  const edges = new Map<string, [number, number]>()
  for (let i = 0; i < triangles.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      const [a, b] = [triangles[i + k], triangles[i + ((k + 1) % 3)]].sort((x, y) => x - y)
      edges.set(`${a},${b}`, [a, b])
    }
  }
  const indexBuffer = (values: number[]) => {
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(values), gl.STATIC_DRAW)
    return buffer
  }
  const faceBuffer = indexBuffer(triangles)
  const edgeBuffer = indexBuffer([...edges.values()].flat())
  const line = gl.getUniformLocation(program, 'line')

  gl.enable(gl.DEPTH_TEST)
  gl.depthFunc(gl.LEQUAL)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.enable(gl.POLYGON_OFFSET_FILL)
  gl.polygonOffset(2, 2)

  // Positions are in clip space
  return (positions: number[], normals: number[]) => {
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    setPositions(positions)
    setNormals(normals)

    gl.uniform4f(line, 0, 0, 0, 0)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, faceBuffer)
    gl.drawElements(gl.TRIANGLES, triangles.length, gl.UNSIGNED_SHORT, 0)

    gl.uniform4f(line, 0x7c / 255, 0x8a / 255, 0xa8 / 255, 0.46)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, edgeBuffer)
    gl.drawElements(gl.LINES, edges.size * 2, gl.UNSIGNED_SHORT, 0)
  }
}
