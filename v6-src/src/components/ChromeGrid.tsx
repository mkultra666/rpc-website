import { useEffect, useRef } from 'react'
import { useDemo } from '../store/demo'

/**
 * Fondo WebGL de la V4: grilla cromada que se deforma siguiendo el mouse.
 * Shader idéntico al de rpc-web-v4.html. Si no hay WebGL o el usuario pidió
 * reducir movimiento, no se dibuja y el sitio sigue funcionando.
 */
const VS = 'attribute vec2 aPos;void main(){gl_Position=vec4(aPos,0.0,1.0);}'
const FS = `precision mediump float;
uniform vec2 uRes;uniform float uTime;uniform vec2 uMouse;
const vec3 ink=vec3(0.008,0.016,0.039);const vec3 blue=vec3(0.086,0.545,1.0);const vec3 green=vec3(0.616,1.0,0.0);
float gridLine(vec2 uv,float cell,float thickness){vec2 g=fract(uv*cell);vec2 d=min(g,1.0-g);float line=min(d.x,d.y);return 1.0-smoothstep(0.0,thickness,line);}
void main(){vec2 uv=gl_FragCoord.xy/uRes.xy;vec2 p=uv*2.0-1.0;p.x*=uRes.x/uRes.y;vec2 m=uMouse*2.0-1.0;m.x*=uRes.x/uRes.y;
float md=distance(p,m);float pull=exp(-md*2.2)*0.4;float t=uTime*0.05;
vec2 flow=vec2(sin(p.y*1.6+t*1.3)*0.055+sin(p.x*0.7-t*0.8)*0.03,cos(p.x*1.4-t*1.1)*0.055+cos(p.y*0.9+t*0.6)*0.03);
vec2 dir=p-m;float dlen=length(dir);vec2 warped=p+flow+(dir/(dlen+0.0001))*pull;
float g1=gridLine(warped,11.0,0.05);float g2=gridLine(warped*0.5,5.0,0.06)*0.55;float lines=clamp(g1*0.55+g2,0.0,1.0);
float diag=(p.x+p.y)*0.5-uTime*0.035;float sweep=1.0-smoothstep(0.0,0.55,abs(fract(diag)-0.5));
vec3 col=mix(ink,blue,0.08+lines*0.5);col=mix(col,green,sweep*0.05);col+=blue*pull*0.9;
float vig=1.0-smoothstep(0.2,1.4,length(p));col*=mix(0.35,1.0,vig);gl_FragColor=vec4(col,1.0);}`

export function ChromeGrid({ opacity = 0.4 }: { opacity?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = ref.current
    const gl = canvas?.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
    if (!canvas || !gl) return
    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null
    }
    const vs = compile(gl.VERTEX_SHADER, VS), fs = compile(gl.FRAGMENT_SHADER, FS)
    if (!vs || !fs) return
    const prog = gl.createProgram()!
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const aPos = gl.getAttribLocation(prog, 'aPos')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)
    const uRes = gl.getUniformLocation(prog, 'uRes'), uTime = gl.getUniformLocation(prog, 'uTime'), uMouse = gl.getUniformLocation(prog, 'uMouse')
    const fine = matchMedia('(pointer: fine)').matches
    const dpr = Math.min(devicePixelRatio || 1, fine ? 2 : 1.4)
    const mouse = [0.6, 0.55], target = [0.6, 0.55]
    const resize = () => {
      const w = Math.max(1, Math.floor(innerWidth * dpr)), h = Math.max(1, Math.floor(innerHeight * dpr))
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h) }
    }
    const move = (e: PointerEvent) => { target[0] = e.clientX / innerWidth; target[1] = 1 - e.clientY / innerHeight }
    resize()
    addEventListener('resize', resize, { passive: true })
    addEventListener('pointermove', move, { passive: true })
    let raf = 0, running = true
    const start = performance.now()
    const frame = (now: number) => {
      if (!running) return
      mouse[0] += (target[0] - mouse[0]) * 0.06
      mouse[1] += (target[1] - mouse[1]) * 0.06
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uTime, (now - start) / 1000)
      gl.uniform2f(uMouse, mouse[0], mouse[1])
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    requestAnimationFrame(() => canvas.style.setProperty('opacity', String(opacity)))
    const vis = () => { if (document.hidden) { running = false; cancelAnimationFrame(raf) } else if (!running) { running = true; raf = requestAnimationFrame(frame) } }
    document.addEventListener('visibilitychange', vis)
    return () => {
      running = false
      cancelAnimationFrame(raf)
      removeEventListener('resize', resize)
      removeEventListener('pointermove', move)
      document.removeEventListener('visibilitychange', vis)
    }
  }, [opacity])
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10 h-screen w-screen opacity-0 transition-opacity duration-[1400ms]" />
}

/** Cursor a medida de la V4: punto + anillo que persigue con retraso. Opcional. */
export function Cursor() {
  const on = useDemo((s) => s.cursor)
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!on || !matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const html = document.documentElement
    html.classList.add('has-cursor')
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, raf = 0
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY
      const t = e.target as HTMLElement
      ring.current?.classList.toggle('is-active', !!t.closest('a,button,[role=button],input,select,textarea,label'))
    }
    const loop = () => {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18
      if (dot.current) dot.current.style.transform = `translate(${x - 3}px,${y - 3}px)`
      if (ring.current) { const w = ring.current.offsetWidth; ring.current.style.transform = `translate(${rx - w / 2}px,${ry - w / 2}px)` }
      raf = requestAnimationFrame(loop)
    }
    addEventListener('pointermove', move, { passive: true })
    raf = requestAnimationFrame(loop)
    return () => { html.classList.remove('has-cursor'); removeEventListener('pointermove', move); cancelAnimationFrame(raf) }
  }, [on])
  if (!on) return null
  return (
    <div aria-hidden className="hidden [@media(pointer:fine)]:block">
      <div ref={dot} className="cursor-dot" />
      <div ref={ring} className="cursor-ring" />
    </div>
  )
}
