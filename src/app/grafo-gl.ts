// Punti e fili del grafo, disegnati dalla scheda grafica. 2D e 3D sono lo stesso disegno: `m` va da 0 a 1 e i punti si spostano da un posto all'altro.
import type { Grafo } from './grafo-dati';

export interface Sguardo {
  W: number; H: number; dpr: number;
  /** Il punto che si guarda, quanti pixel fa un passo, quanto è 3D, da dove si guarda. */
  c: [number, number, number]; S: number; m: number; giro: number; alza: number;
  /** Quanto è lontano l'occhio, in pixel. */
  occhio: number;
  /** Quanto si spegne quello che non è acceso, e a che punto è il cambio di colore. */
  spento: number; tinta: number; forte: number;
}
const COMUNE = `#version 300 es
precision highp float;
layout(location=0) in vec2 p2; layout(location=1) in vec3 p3; layout(location=2) in vec3 k0; layout(location=3) in vec3 k1; layout(location=4) in float acceso; layout(location=5) in float raggio;
uniform vec3 c; uniform vec2 meta; uniform vec4 v; uniform vec2 angoli; uniform vec3 tono; uniform float dpr;
out vec3 k; out float vivo; out float nebbia;
void posto() {
  vec3 p = mix(vec3(p2, 0.), p3, v.y) - c;
  float a = angoli.x * v.y, b = angoli.y * v.y;
  p = vec3(p.x * cos(a) + p.z * sin(a), p.y, p.z * cos(a) - p.x * sin(a));
  p = vec3(p.x, p.y * cos(b) - p.z * sin(b), p.y * sin(b) + p.z * cos(b));
  float w = 1. + v.y * p.z * v.x / v.z;
  gl_Position = vec4(p.x * v.x / meta.x, -p.y * v.x / meta.y, w - .12, w);
  nebbia = v.y * smoothstep(.85, 1.75, w) * .86;
  k = mix(k0, k1, tono.y); vivo = mix(1., acceso, tono.x);
}`;
const PUNTI = [`${COMUNE}
void main() { posto(); float t = 4. + raggio * .7, r = t * (1. - exp(-raggio * v.x / max(gl_Position.w, .05) / t)); gl_PointSize = max(r * 2., (raggio < 3. ? 1.5 : 3.6) * v.w) * dpr + 1.5; }`, `#version 300 es
precision highp float; in vec3 k; in float vivo; in float nebbia; out vec4 o;
void main() { float d = length(gl_PointCoord - .5) * 2., f = fwidth(d), a = 1. - smoothstep(1. - f * 1.5, 1., d); if (a < .3) discard; o = vec4(mix(vec3(1.), k, (1. - nebbia) * mix(.13, 1., vivo)), a); }`];
const FILI = [`${COMUNE}
void main() { posto(); }`, `#version 300 es
precision highp float; in vec3 k; in float vivo; in float nebbia; uniform vec3 tono; out vec4 o;
void main() { float a = tono.z * (1. - nebbia) * mix(.12, 1. + tono.x * 2.2, vivo * vivo); o = vec4(k, min(a, .8)); }`];

/** Quanti pixel è largo un punto, dal centro al bordo: avvicinandosi cresce sempre meno, per lasciare posto ai nomi. Gli stessi conti di qui sopra. */
export const largoPunto = (raggio: number, k: number) => { const t = 4 + raggio * 0.7; return t * (1 - Math.exp((-raggio * k) / t)); };

export interface Tavola { sposta(): void; colora(k: Float32Array): void; accendi(a: Uint8Array): void; dipingi(s: Sguardo): void; basta(): void }
export function tavola(tela: HTMLCanvasElement, G: Grafo, raggi: Float32Array): Tavola | undefined {
  const gl = tela.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return undefined;
  const programma = ([v, f]: string[]) => {
    const p = gl.createProgram()!;
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p) ?? 'shader');
    return { p, u: Object.fromEntries(['c', 'meta', 'v', 'angoli', 'tono', 'dpr'].map((n) => [n, gl.getUniformLocation(p, n)])) };
  };
  const punti = programma(PUNTI), fili = programma(FILI);
  const dato = (posto: number, n: number, d: AllowSharedBufferSource, tipo: number = gl.FLOAT, norma = false) => {
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(posto); gl.vertexAttribPointer(posto, n, tipo, norma, 0, 0);
    return b;
  };
  gl.bindVertexArray(gl.createVertexArray());
  const p2 = dato(0, 2, G.p2), p3 = dato(1, 3, G.p3); dato(5, 1, raggi);
  const k = [dato(2, 3, new Float32Array(G.N * 3)), dato(3, 3, new Float32Array(G.N * 3))], acceso = dato(4, 1, new Uint8Array(G.N), gl.UNSIGNED_BYTE, true);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, G.fili, gl.STATIC_DRAW);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL); gl.clearColor(1, 1, 1, 1);
  let ora: Float32Array | undefined;
  const scrivi = (b: WebGLBuffer, d: AllowSharedBufferSource) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d); };
  return {
    sposta() { scrivi(p2, G.p2); scrivi(p3, G.p3); },
    colora(n) { scrivi(k[0], ora ?? n); scrivi(k[1], n); ora = n; },
    accendi(a) { scrivi(acceso, a); },
    dipingi(s) {
      gl.viewport(0, 0, tela.width, tela.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const usa = (x: typeof punti, forte: number) => {
        gl.useProgram(x.p);
        gl.uniform3fv(x.u.c, s.c); gl.uniform2f(x.u.meta, s.W / 2, s.H / 2); gl.uniform4f(x.u.v, s.S, s.m, s.occhio, s.W < 700 ? 0.6 : 1); gl.uniform2f(x.u.angoli, s.giro, s.alza); gl.uniform3f(x.u.tono, s.spento, s.tinta, forte); gl.uniform1f(x.u.dpr, s.dpr);
      };
      gl.disable(gl.DEPTH_TEST);
      usa(fili, s.forte); gl.drawElements(gl.LINES, G.fuori * 2, gl.UNSIGNED_INT, 0);
      usa(fili, s.forte * 0.8); gl.drawElements(gl.LINES, G.fili.length - G.fuori * 2, gl.UNSIGNED_INT, G.fuori * 8);
      gl.enable(gl.DEPTH_TEST);
      usa(punti, 1);
      for (const [a, b] of [[G.C, G.N], [G.T, G.C], [G.M, G.T], [0, G.M]]) gl.drawArrays(gl.POINTS, a, b - a);
    },
    basta() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
