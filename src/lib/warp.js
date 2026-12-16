/*
  Міні-рушій «живих фото» на WebGL.
  Фото м’яко деформується в шейдері (як Liquify): кожен деформатор має центр,
  еліптичний радіус із плавним згасанням, опорну точку, поворот, масштаб і зсув.
  Підтримує два кадри (A і B) з маскою змішування — так голови пса й кота
  «повертаються» між двома фото, а решта сцени лишається нерухомою.

  Деформатор: [cx, cy, rx, ry,  px, py, angle(rad), sy,  tx, ty, inner, sx]
  Координати — у пікселях вихідного фото (srcW × srcH), незалежно від роздільності текстури.
*/

export const MAX_DEF = 10;

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const loop = (set) => `
  for (int i = 0; i < ${MAX_DEF}; i++) {
    if (i >= uN${set}) break;
    vec4 a = uA${set}[i]; vec4 b = uB${set}[i]; vec4 c = uC${set}[i];
    float r = length((q - a.xy) / a.zw);
    float w = 1.0 - smoothstep(c.z, 1.0, r);
    if (w <= 0.0) continue;
    vec2 v = q - b.xy;
    v = vec2(v.x * c.w, v.y * b.w);
    float s = sin(b.z); float k = cos(b.z);
    v = vec2(k * v.x - s * v.y, s * v.x + k * v.y);
    d${set} += w * (b.xy + v + c.xy - q);
  }`;

const FRAG = (two) => `
precision highp float;
uniform sampler2D uTexA;
uniform vec2 uSize;
uniform int uNA;
uniform vec4 uAA[${MAX_DEF}]; uniform vec4 uBA[${MAX_DEF}]; uniform vec4 uCA[${MAX_DEF}];
${two ? `
uniform sampler2D uTexB;
uniform sampler2D uMask;
uniform vec2 uMix;
uniform int uNB;
uniform vec4 uAB[${MAX_DEF}]; uniform vec4 uBB[${MAX_DEF}]; uniform vec4 uCB[${MAX_DEF}];` : ''}
varying vec2 vUv;
void main() {
  vec2 q = vUv * uSize;
  vec2 dA = vec2(0.0);
  ${loop('A')}
  vec4 col = texture2D(uTexA, (q - dA) / uSize);
  ${two ? `
  vec4 m = texture2D(uMask, vUv);
  float kk = max(m.r * uMix.x, m.g * uMix.y);
  if (kk > 0.001) {
    vec2 dB = vec2(0.0);
    ${loop('B')}
    vec4 colB = texture2D(uTexB, (q - dB) / uSize);
    col = col * (1.0 - kk) + colB * kk;
  }` : ''}
  gl_FragColor = col;
}`;

export function createWarp(canvas, { srcW, srcH, two = false }) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return null;
  const sh = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG(two)));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (e) {
    console.warn('warp: WebGL недоступний, показуємо статичне фото', e);
    return null;
  }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(prog, n);
  gl.uniform2f(U('uSize'), srcW, srcH);

  const sets = {};
  for (const s of two ? ['A', 'B'] : ['A']) {
    sets[s] = {
      n: U(`uN${s}`), a: U(`uA${s}`), b: U(`uB${s}`), c: U(`uC${s}`),
      A: new Float32Array(MAX_DEF * 4), B: new Float32Array(MAX_DEF * 4), C: new Float32Array(MAX_DEF * 4),
    };
  }
  const uMix = two ? U('uMix') : null;

  const units = { uTexA: 0, uTexB: 1, uMask: 2 };
  const textures = {};
  const setTexture = (name, img) => {
    const unit = units[name];
    const tex = textures[name] || gl.createTexture();
    textures[name] = tex;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, name !== 'uMask');
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(U(name), unit);
  };

  const upload = (s, defs) => {
    const S = sets[s];
    const n = Math.min(defs.length, MAX_DEF);
    for (let i = 0; i < n; i++) {
      const p = defs[i];
      S.A.set([p[0], p[1], p[2], p[3]], i * 4);
      S.B.set([p[4], p[5], p[6], p[7]], i * 4);
      S.C.set([p[8], p[9], p[10], p[11]], i * 4);
    }
    gl.uniform1i(S.n, n);
    gl.uniform4fv(S.a, S.A);
    gl.uniform4fv(S.b, S.B);
    gl.uniform4fv(S.c, S.C);
  };

  return {
    gl,
    setTexture,
    resize(w, h) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(defsA, defsB = [], mix = [0, 0]) {
      upload('A', defsA);
      if (two) {
        upload('B', defsB);
        gl.uniform2f(uMix, mix[0], mix[1]);
      }
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    destroy() {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}

export const loadImage = (src) =>
  new Promise((res, rej) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });

// Пружина: природна інерція без різких стрибків
export const spring = (s, target, k, d) => {
  s.v = (s.v + (target - s.x) * k) * d;
  s.x += s.v;
  return s.x;
};
export const S = (x = 0) => ({ x, v: 0 });
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const rand = (a, b) => a + Math.random() * (b - a);
export const DEG = Math.PI / 180;
