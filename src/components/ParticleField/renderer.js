// src/components/ParticleField/renderer.js
// Rendu WebGL : chaque trait incliné passe d'une forme à la suivante.
import { SCENES } from "./shapes";

const VERTEX_SHADER = `
attribute vec3 from;
attribute vec3 to;
attribute vec4 seed;
uniform vec4 sceneFrom; // x, y, taille, mouvement
uniform vec4 sceneTo;
uniform float progress;
uniform float strength;
uniform float time;
uniform float aspect;
uniform float pixelRatio;
uniform vec2 pointer;
varying vec3 color;
varying float alpha;

vec3 place(vec3 p, vec4 scene) {
  float motion = scene.w;
  if (motion > 2.5) {
    p += 0.06 * sin(time * 0.35 + seed.xyz * 40.0);
    return vec3(p.x * aspect * 1.5, p.y * 1.5, p.z);
  }
  if (motion > 1.5) {
    float height = 0.17 * sin(p.x * 5.0 + time * 0.55 + p.z * 1.8)
      + 0.1 * sin(p.x * 9.0 - time * 0.4 + p.z * 4.0);
    return vec3(p.x * aspect * 1.35, height + p.z * 0.28 + 0.46, -p.z * 0.9);
  }
  float angle = motion > 0.5 ? time * 0.22 : 0.35 * sin(time * 0.4);
  float c = cos(angle);
  float s = sin(angle);
  p = vec3(p.x * c + p.z * s, p.y, p.z * c - p.x * s);
  if (motion > 0.5) {
    p = vec3(p.x, p.y * 0.94 - p.z * 0.34, p.z * 0.94 + p.y * 0.34);
  }
  p += 0.008 * sin(time * 1.3 + seed.xyz * 60.0);
  return vec3(p.xy * scene.z + scene.xy, p.z * scene.z);
}

void main() {
  float t = smoothstep(seed.x * 0.45, 0.55 + seed.x * 0.45, progress);
  vec3 p = mix(place(from, sceneFrom), place(to, sceneTo), t);

  // Entre deux formes, les traits se dispersent en tourbillon.
  float chaos = sin(t * 3.14159);
  p.xy += chaos * 0.3 * vec2(
    sin(seed.y * 40.0 + p.y * 3.0 + time * 0.3),
    cos(seed.z * 40.0 + p.x * 3.0)
  );

  float depth = 1.0 / (1.0 - p.z * 0.3);
  p.xy *= depth;

  vec2 away = p.xy - pointer;
  float distance = length(away);
  p.xy += away / max(distance, 0.001) * 0.16 * smoothstep(0.38, 0.0, distance);

  gl_Position = vec4(p.x / aspect, p.y, 0.0, 1.0);
  gl_PointSize = (4.0 + seed.w * seed.w * 7.0) * depth * pixelRatio;
  // Le fond et les transitions s'effacent pour laisser lire le texte.
  alpha = (0.4 + 0.6 * seed.w) * strength * (1.0 - 0.5 * chaos)
    * mix(0.22, 1.0, smoothstep(-0.75, 0.45, p.z));
  color = seed.y < 0.45 ? vec3(0.78, 0.60, 1.0)
    : seed.y < 0.7 ? vec3(0.95, 0.91, 1.0)
    : seed.y < 0.88 ? vec3(0.62, 0.40, 1.0)
    : vec3(0.95, 0.55, 0.98);
}`;

const FRAGMENT_SHADER = `
precision mediump float;
varying vec3 color;
varying float alpha;
void main() {
  vec2 p = gl_PointCoord - 0.5;
  // Même biais que les boutons et les lettres du logo
  if (abs(p.x + p.y * 0.42) > 0.15 || abs(p.y) > 0.47) discard;
  gl_FragColor = vec4(color * alpha, alpha);
}`;

const createProgram = (gl) => {
  const program = gl.createProgram();
  [
    [gl.VERTEX_SHADER, VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, FRAGMENT_SHADER],
  ].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
};

export const createRenderer = (canvas, count) => {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false });
  const program = gl && createProgram(gl);
  if (!program) return null;

  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const uniform = (name) => gl.getUniformLocation(program, name);
  const uniforms = {
    sceneFrom: uniform("sceneFrom"),
    sceneTo: uniform("sceneTo"),
    progress: uniform("progress"),
    strength: uniform("strength"),
    time: uniform("time"),
    aspect: uniform("aspect"),
    pixelRatio: uniform("pixelRatio"),
    pointer: uniform("pointer"),
  };

  const upload = (data) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return buffer;
  };
  const bind = (name, buffer, size) => {
    const location = gl.getAttribLocation(program, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
  };

  bind("seed", upload(Float32Array.from({ length: count * 4 }, Math.random)), 4);

  // Les formes sont calculées une seule fois, à leur première apparition.
  const buffers = {};
  const getBuffer = (name) => {
    buffers[name] = buffers[name] || upload(SCENES[name].build(count));
    return buffers[name];
  };

  let width = 0;
  let height = 0;
  let pixelRatio = 1;

  const getStrength = (name) => {
    const { strength = 1, narrowStrength = strength } = SCENES[name];
    if (width > 860) return strength;
    // Petit écran peu haut : la forme passe derrière le texte, on l'efface.
    return height < 740 ? narrowStrength * 0.3 : narrowStrength;
  };

  // Sur écran étroit, la forme se place en haut, au-dessus du texte.
  const getPlacement = ({ x, y = -0.06, size, motion }) => {
    const aspect = width / height;
    return aspect < 1
      ? [0, 0.45, Math.min(size * 0.5, aspect * 0.92), motion]
      : [x * aspect, y, Math.min(size, aspect * 0.46), motion];
  };

  return {
    resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * pixelRatio;
      canvas.height = height * pixelRatio;
      gl.viewport(0, 0, canvas.width, canvas.height);
    },

    draw({ from, to, progress, time, pointer }) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      bind("from", getBuffer(from), 3);
      bind("to", getBuffer(to), 3);
      gl.uniform4f(uniforms.sceneFrom, ...getPlacement(SCENES[from]));
      gl.uniform4f(uniforms.sceneTo, ...getPlacement(SCENES[to]));
      gl.uniform1f(uniforms.progress, progress);
      gl.uniform1f(
        uniforms.strength,
        getStrength(from) + (getStrength(to) - getStrength(from)) * progress
      );
      gl.uniform1f(uniforms.time, time);
      gl.uniform1f(uniforms.aspect, width / height);
      gl.uniform1f(uniforms.pixelRatio, pixelRatio);
      gl.uniform2f(uniforms.pointer, ...pointer);
      gl.drawArrays(gl.POINTS, 0, count);
    },

    destroy() {
      // Le contexte lui-même est libéré avec le canevas : le couper ici
      // casserait le double montage de StrictMode en développement.
      Object.values(buffers).forEach((buffer) => gl.deleteBuffer(buffer));
      gl.deleteProgram(program);
    },
  };
};
