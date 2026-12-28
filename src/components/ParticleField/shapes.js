// src/components/ParticleField/shapes.js
// Chaque forme renvoie `count` points (x, y, z), dans un cube allant de -1 à 1.

const TAU = Math.PI * 2;
const random = (min, max) => min + Math.random() * (max - min);

const fromPoints = (count, getPoint) => {
  const points = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) points.set(getPoint(i), i * 3);
  return points;
};

// Dessine un pictogramme puis tire des points au hasard dans ses traits.
const fromDrawing = (count, draw) => {
  const size = 300;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  context.translate(size / 2, size / 2);
  context.scale(size / 2, size / 2);
  context.lineCap = "round";
  context.lineJoin = "round";
  context.lineWidth = 0.05;
  draw(context);

  const { data } = context.getImageData(0, 0, size, size);
  const filled = [];
  for (let i = 0; i < size * size; i += 1) {
    if (data[i * 4 + 3] > 128) filled.push(i);
  }
  return fromPoints(count, () => {
    const pixel = filled[Math.floor(Math.random() * filled.length)];
    return [
      (((pixel % size) + Math.random()) / size) * 2 - 1,
      1 - ((Math.floor(pixel / size) + Math.random()) / size) * 2,
      random(-0.07, 0.07),
    ];
  });
};

const circle = (context, x, y, radius) => {
  context.beginPath();
  context.arc(x, y, radius, 0, TAU);
};

const wave = (count) =>
  fromPoints(count, () => [random(-1, 1), 0, random(-1, 1)]);

const scatter = (count) =>
  fromPoints(count, () => [random(-1, 1), random(-1, 1), random(-1, 1)]);

// Un réseau de neurones : des couches reliées entre elles.
const network = (count) =>
  fromDrawing(count, (context) => {
    const layers = [3, 5, 5, 2].map((size, column, all) =>
      Array.from({ length: size }, (_, row) => [
        -0.85 + (1.7 * column) / (all.length - 1),
        (row - (size - 1) / 2) * 0.4,
      ])
    );
    context.lineWidth = 0.012;
    layers.slice(1).forEach((layer, index) =>
      layer.forEach((end) =>
        layers[index].forEach((start) => {
          context.beginPath();
          context.moveTo(...start);
          context.lineTo(...end);
          context.stroke();
        })
      )
    );
    layers.flat().forEach(([x, y]) => {
      circle(context, x, y, 0.1);
      context.fill();
    });
  });

const eye = (count) =>
  fromDrawing(count, (context) => {
    context.beginPath();
    context.moveTo(-0.95, 0);
    context.quadraticCurveTo(0, -1.05, 0.95, 0);
    context.quadraticCurveTo(0, 1.05, -0.95, 0);
    context.stroke();
    circle(context, 0, 0, 0.38);
    context.stroke();
    context.lineWidth = 0.02;
    for (let i = 0; i < 32; i += 1) {
      const angle = (i / 32) * TAU;
      context.beginPath();
      context.moveTo(Math.cos(angle) * 0.22, Math.sin(angle) * 0.22);
      context.lineTo(Math.cos(angle) * 0.38, Math.sin(angle) * 0.38);
      context.stroke();
    }
    circle(context, 0, 0, 0.15);
    context.fill();
  });

// La « boîte noire » qu'on ouvre : un cube, son couvercle et ce qui en sort.
const box = (count) => {
  const edge = 0.55;
  return fromPoints(count, () => {
    const part = Math.random();
    if (part < 0.2) {
      const height = Math.random() ** 1.6;
      const angle = random(0, TAU);
      const radius = Math.random() * (0.12 + height * 0.45);
      return [
        Math.cos(angle) * radius,
        -0.2 + height * 1.15,
        Math.sin(angle) * radius,
      ];
    }
    const side = Math.floor(random(0, 4));
    const along = random(-edge, edge);
    const across = side % 2 ? edge : -edge;
    const [x, z] = side < 2 ? [along, across] : [across, along];
    if (part < 0.38) return [x, -0.9, z];
    if (part < 0.58) return [x, 0.1, z];
    // Le couvercle, basculé vers l'arrière
    if (part < 0.72) return [x, 0.1 + (z + edge) * 0.75, -edge - (z + edge) * 0.5];
    if (part < 0.86) {
      return [
        Math.sign(random(-1, 1)) * edge,
        random(-0.9, 0.1),
        Math.sign(random(-1, 1)) * edge,
      ];
    }
    return [x, random(-0.9, 0.1), z];
  });
};

const gamepad = (count) =>
  fromDrawing(count, (context) => {
    context.beginPath();
    context.moveTo(-0.5, -0.45);
    context.lineTo(0.5, -0.45);
    context.bezierCurveTo(0.85, -0.45, 0.95, 0.1, 0.95, 0.4);
    context.bezierCurveTo(0.95, 0.75, 0.62, 0.72, 0.45, 0.3);
    context.lineTo(-0.45, 0.3);
    context.bezierCurveTo(-0.62, 0.72, -0.95, 0.75, -0.95, 0.4);
    context.bezierCurveTo(-0.95, 0.1, -0.85, -0.45, -0.5, -0.45);
    context.stroke();
    context.fillRect(-0.63, -0.13, 0.36, 0.11);
    context.fillRect(-0.505, -0.255, 0.11, 0.36);
    [
      [0.45, -0.24],
      [0.45, 0.08],
      [0.29, -0.08],
      [0.61, -0.08],
    ].forEach(([x, y]) => {
      circle(context, x, y, 0.075);
      context.fill();
    });
  });

// ALPHA : une sphère parcourue de reliefs.
const sphere = (count) =>
  fromPoints(count, (i) => {
    const y = 1 - (2 * (i + 0.5)) / count;
    const ring = Math.sqrt(1 - y * y);
    const angle = i * 2.399963;
    const x = Math.cos(angle) * ring;
    const z = Math.sin(angle) * ring;
    const relief =
      0.84 +
      0.1 * Math.sin(x * 6 + y * 4) * Math.cos(z * 5 - y * 3) +
      (i % 6 === 0 ? -0.35 * Math.random() : 0);
    return [x * relief, y * relief, z * relief];
  });

const question = (count) =>
  fromDrawing(count, (context) => {
    context.lineWidth = 0.24;
    context.beginPath();
    context.arc(0, -0.42, 0.38, Math.PI * 0.95, Math.PI * 2.2);
    context.quadraticCurveTo(0, 0.02, 0, 0.34);
    context.stroke();
    circle(context, 0, 0.74, 0.15);
    context.fill();
  });

// Des anneaux entrelacés, pour le collectif.
const rings = (count) =>
  fromPoints(count, (i) => {
    const angle = random(0, TAU);
    const tube = random(0, TAU);
    const radius = 0.88 + Math.cos(tube) * 0.07;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    const z = Math.sin(tube) * 0.07;
    // Chaque anneau est couché, puis pivoté d'un tiers de tour.
    const lean = 1.15;
    const turn = ((i % 3) * TAU) / 3;
    const depth = y * Math.sin(lean) + z * Math.cos(lean);
    const flat = y * Math.cos(lean) - z * Math.sin(lean);
    return [
      x * Math.cos(turn) - flat * Math.sin(turn),
      x * Math.sin(turn) + flat * Math.cos(turn),
      depth,
    ];
  });

const envelope = (count) =>
  fromDrawing(count, (context) => {
    context.strokeRect(-0.9, -0.58, 1.8, 1.16);
    context.beginPath();
    context.moveTo(-0.9, -0.58);
    context.lineTo(0, 0.14);
    context.lineTo(0.9, -0.58);
    context.moveTo(-0.9, 0.58);
    context.lineTo(-0.26, -0.06);
    context.moveTo(0.9, 0.58);
    context.lineTo(0.26, -0.06);
    context.stroke();
  });

// `motion` : 0 = léger balancement, 1 = rotation, 2 = houle plein écran,
// 3 = dérive plein écran. `x` et `y` : place de la forme sur ordinateur (-1 à 1).
// `strength` et `narrowStrength` (écran étroit) : opacité quand du texte passe dessus.
export const SCENES = {
  wave: { build: wave, motion: 2, x: 0, size: 1, strength: 0.55, narrowStrength: 0.35, color: [74, 22, 196] },
  scatter: { build: scatter, motion: 3, x: 0, size: 1, strength: 0.7, color: [42, 17, 89] },
  network: { build: network, motion: 0, x: 0.54, size: 0.76, color: [88, 24, 201] },
  eye: { build: eye, motion: 0, x: -0.46, size: 0.86, color: [66, 12, 122] },
  box: { build: box, motion: 1, x: 0.54, size: 0.7, color: [22, 7, 51] },
  gamepad: { build: gamepad, motion: 0, x: -0.46, size: 0.84, color: [104, 28, 178] },
  sphere: { build: sphere, motion: 1, x: 0.46, size: 0.86, color: [22, 7, 51] },
  question: { build: question, motion: 0, x: -0.52, size: 0.72, color: [49, 15, 122] },
  rings: { build: rings, motion: 1, x: 0.5, size: 0.86, color: [112, 34, 204] },
  envelope: { build: envelope, motion: 0, x: 0.56, y: 0.4, size: 0.46, narrowStrength: 0, color: [74, 22, 196] },
};
