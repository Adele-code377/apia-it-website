// Décors de la fin « fake news » : le monde vu depuis la tête de quelqu'un,
// puis la réalité. Tout est dessiné ici, sans image extérieure.
(function () {
  const TAU = Math.PI * 2;
  const part = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
  const mel = (a, b, t) => a + (b - a) * t;
  const doux = (t) => t * t * (3 - 2 * t);

  function tirage(graine) {
    return () => (graine = (graine * 16807) % 2147483647) / 2147483647;
  }

  const toile = (l, h) => {
    const t = document.createElement("canvas");
    t.width = l;
    t.height = h;
    return t;
  };

  // ===== Le monde derrière la vitre =====
  const ML = 960;
  const MH = 600;

  const SOMMETS = `attribute vec2 p; varying vec2 uv;
    void main(){ uv = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;
  // Le ciel ondule, les formes coulent et laissent des échos de couleur
  const COULEURS = `precision mediump float;
    varying vec2 uv; uniform sampler2D img; uniform float t, k; uniform vec2 v;
    vec3 acide(float x){
      float h = fract(x)*5.;
      vec3 a = vec3(1.,.1,.55), b = vec3(1.,.52,0.), d = vec3(.82,1.,.1);
      vec3 e = vec3(0.,.8,.72), g = vec3(.36,.05,.85);
      vec3 c = mix(a,b,smoothstep(.3,.9,h));
      c = mix(c,d,smoothstep(1.3,1.9,h));
      c = mix(c,e,smoothstep(2.3,2.9,h));
      c = mix(c,g,smoothstep(3.3,3.9,h));
      return mix(c,a,smoothstep(4.3,4.9,h));
    }
    void main(){
      vec2 p = (uv-.5)*vec2(1.6,1.);
      vec2 q = p;
      for(int i=0;i<4;i++){
        float f = float(i);
        q += .17*vec2(sin(q.y*5.+t*.45+f*1.7), cos(q.x*4.6-t*.38+f*2.3));
      }
      float d = length(p-vec2(0.,.12));
      float n = sin(q.x*3.)+cos(q.y*3.4);
      float onde = n*.55 + d*1.7 - t*.07;
      vec3 c = acide(onde);
      c *= .5+.5*smoothstep(-.2,.2,sin(onde*26.));
      c = mix(vec3(.05,.01,.09), c, .35+.65*k);
      vec2 w = uv + k*.011*vec2(sin(uv.y*17.+t*1.1), cos(uv.x*14.+t*.9));
      w.y += k*.02*sin(uv.x*7.+t*.5)*(1.-uv.y);
      for(int i=5;i>0;i--){
        float f = float(i);
        vec2 e = (w-v)/(1.+f*.045*k)+v;
        float a = texture2D(img,e).a;
        c = mix(c, acide(f*.17+t*.05+d*.4)*.95, a*.75*k);
      }
      vec4 m = texture2D(img,w);
      c = mix(c, m.rgb/max(m.a,.001), m.a);
      gl_FragColor = vec4(c*(1.-.45*d*d),1.);
    }`;

  class Delire {
    constructor() {
      this.dessin = toile(ML, MH);
      this.c = this.dessin.getContext("2d");
      this.image = toile(ML, MH);
      const gl = this.image.getContext("webgl", {
        preserveDrawingBuffer: true,
      });
      if (gl) this.armer(gl);
      if (!this.gl) {
        this.image = toile(ML, MH);
        this.plat = this.image.getContext("2d");
      }
      const h = tirage(77);
      this.tours = Array.from({ length: 15 }, (_, i) => ({
        x: i * 68 - 20 + h() * 20,
        l: 44 + h() * 38,
        h: 120 + h() * 190,
        f: h() * TAU,
        yeux: h(),
      }));
      // type, x, y du bas, taille, moment d'apparition (0 à 1)
      this.demons = [
        ["ailes", 190, 170, 62, 0.05],
        ["ailes", 760, 130, 78, 0.2],
        ["ailes", 480, 95, 46, 0.35],
        ["long", 110, 610, 330, 0.15],
        ["long", 850, 610, 380, 0.3],
        ["cornu", 300, 610, 190, 0.1],
        ["cornu", 650, 610, 220, 0.4],
        ["cornu", 480, 615, 150, 0.55],
        ["long", 735, 620, 220, 0.6],
        ["cornu", 30, 620, 170, 0.65],
        ["cornu", 930, 620, 190, 0.7],
      ];
    }

    armer(gl) {
      const prog = gl.createProgram();
      for (const [type, texte] of [
        [gl.VERTEX_SHADER, SOMMETS],
        [gl.FRAGMENT_SHADER, COULEURS],
      ]) {
        const s = gl.createShader(type);
        gl.shaderSource(s, texte);
        gl.compileShader(s);
        gl.attachShader(prog, s);
      }
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 3, -1, -1, 3]),
        gl.STATIC_DRAW,
      );
      gl.enableVertexAttribArray(0);
      gl.bindAttribLocation(prog, 0, "p");
      const lieu = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(lieu);
      gl.vertexAttribPointer(lieu, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [cle, val] of [
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      ])
        gl.texParameteri(gl.TEXTURE_2D, cle, val);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      this.u = Object.fromEntries(
        ["t", "k", "v"].map((n) => [n, gl.getUniformLocation(prog, n)]),
      );
      this.gl = gl;
    }

    oeil(x, y, r, s, f, couleur = "#fff36b") {
      const { c } = this;
      const cligne = Math.sin(s * 0.7 + f * 9) > 0.975 ? 0.12 : 1;
      const dx = this.regard[0] - x;
      const dy = this.regard[1] - y;
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 160) * r * 0.42;
      c.save();
      c.translate(x, y);
      c.scale(1, cligne);
      c.fillStyle = couleur;
      c.beginPath();
      c.arc(0, 0, r, 0, TAU);
      c.fill();
      c.strokeStyle = "#e0123f";
      c.lineWidth = Math.max(0.8, r * 0.06);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU + f;
        c.beginPath();
        c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        c.lineTo(Math.cos(a + 0.2) * r * 0.62, Math.sin(a + 0.2) * r * 0.62);
        c.stroke();
      }
      c.translate((dx / d) * k, (dy / d) * k);
      c.fillStyle = "#e0123f";
      c.beginPath();
      c.arc(0, 0, r * 0.5, 0, TAU);
      c.fill();
      c.fillStyle = "#08020d";
      c.beginPath();
      c.ellipse(0, 0, r * 0.15, r * 0.42, 0, 0, TAU);
      c.fill();
      c.restore();
    }

    /** Une gueule pleine de dents, ouverte de 0 à 1. */
    gueule(x, y, l, h, n) {
      const { c } = this;
      const bord = (sens) => (t) => [
        x + (t - 0.5) * l,
        y +
          (sens * h - h * 0.5) * Math.sin(Math.PI * t) -
          Math.abs(t - 0.5) * l * 0.22,
      ];
      const haut = bord(-0.25);
      const bas = bord(1.3);
      c.fillStyle = "#b0052e";
      c.beginPath();
      for (let i = 0; i <= 24; i++) c.lineTo(...haut(i / 24));
      for (let i = 24; i >= 0; i--) c.lineTo(...bas(i / 24));
      c.fill();
      c.fillStyle = "#fffbe0";
      for (const [f, g] of [
        [haut, bas],
        [bas, haut],
      ])
        for (let i = 0; i < n; i++) {
          const a = f(i / n);
          const b = f((i + 1) / n);
          const m = g((i + 0.5) / n);
          const o = f((i + 0.5) / n);
          c.beginPath();
          c.moveTo(...a);
          c.lineTo(mel(o[0], m[0], 0.44), mel(o[1], m[1], 0.44));
          c.lineTo(...b);
          c.fill();
        }
    }

    /** Remplit le tracé courant : peau sombre, rayures et contour acides. */
    peau(fond, trait, x, y, t, s) {
      const { c } = this;
      c.fillStyle = fond;
      c.fill();
      c.strokeStyle = trait;
      c.lineWidth = Math.max(4, t * 0.04);
      c.lineJoin = "round";
      c.stroke();
      c.save();
      c.clip();
      c.strokeStyle = trait;
      c.globalAlpha = 0.55;
      c.lineWidth = t * 0.018;
      for (let i = 1; i < 13; i++) {
        c.beginPath();
        c.ellipse(
          x,
          y,
          t * 0.085 * i,
          t * 0.12 * i + Math.sin(s + i) * t * 0.012,
          0,
          0,
          TAU,
        );
        c.stroke();
      }
      c.restore();
    }

    cornu(x, y, t, s, f) {
      const { c } = this;
      const b = Math.sin(s * 0.9 + f) * t * 0.03;
      const teteY = y - t * 0.72 + b;
      for (const k of [-1, 1]) {
        c.fillStyle = "#ffb000";
        c.beginPath();
        c.moveTo(x + k * t * 0.12, teteY - t * 0.2);
        c.bezierCurveTo(
          x + k * t * 0.3,
          teteY - t * 0.34,
          x + k * t * 0.52,
          teteY - t * 0.4,
          x + k * t * 0.4,
          teteY - t * 0.68,
        );
        c.bezierCurveTo(
          x + k * t * 0.74,
          teteY - t * 0.34,
          x + k * t * 0.46,
          teteY - t * 0.06,
          x + k * t * 0.26,
          teteY - t * 0.04,
        );
        c.fill();
      }
      c.beginPath();
      c.moveTo(x - t * 0.62, y + 4);
      c.bezierCurveTo(
        x - t * 0.64,
        y - t * 0.44,
        x - t * 0.4,
        y - t * 0.4,
        x - t * 0.32,
        y - t * 0.55 + b,
      );
      c.bezierCurveTo(
        x - t * 0.42,
        teteY - t * 0.34,
        x + t * 0.42,
        teteY - t * 0.34,
        x + t * 0.32,
        y - t * 0.55 + b,
      );
      c.bezierCurveTo(
        x + t * 0.4,
        y - t * 0.4,
        x + t * 0.64,
        y - t * 0.44,
        x + t * 0.62,
        y + 4,
      );
      this.peau("#2b0440", "#ff2e9a", x, teteY, t, s);
      this.oeil(x - t * 0.15, teteY - t * 0.02, t * 0.1, s, f);
      this.oeil(x + t * 0.15, teteY - t * 0.02, t * 0.1, s, f + 1);
      this.oeil(x, teteY - t * 0.16, t * 0.075, s, f + 2);
      this.gueule(
        x,
        teteY + t * 0.19,
        t * 0.46,
        t * (0.1 + 0.03 * Math.sin(s * 1.4 + f)),
        7,
      );
    }

    long(x, y, t, s, f) {
      const { c } = this;
      const axe = (k) => x + Math.sin(k * 3.4 + s * 0.8 + f) * t * 0.07 * k;
      // de longs bras qui cherchent la fenêtre
      c.lineCap = "round";
      for (const k of [-1, 1]) {
        const mx = axe(0.7) + k * t * 0.34;
        const my = y - t * (0.78 + 0.1 * Math.sin(s * 0.9 + f + k));
        c.strokeStyle = "#00e5b0";
        for (const e of [t * 0.065, t * 0.04]) {
          c.lineWidth = e;
          c.beginPath();
          c.moveTo(axe(0.62), y - t * 0.62);
          c.quadraticCurveTo(x + k * t * 0.36, y - t * 0.4, mx, my);
          c.stroke();
          c.strokeStyle = "#04283a";
        }
        c.strokeStyle = "#00e5b0";
        c.lineWidth = t * 0.016;
        for (let i = -2; i <= 2; i++) {
          c.beginPath();
          c.moveTo(mx, my);
          c.quadraticCurveTo(
            mx + i * t * 0.05,
            my - t * 0.05,
            mx + i * t * 0.045,
            my - t * 0.15,
          );
          c.stroke();
        }
      }
      c.beginPath();
      for (let i = 0; i <= 20; i++) {
        const k = i / 20;
        c.lineTo(
          axe(k) - t * (0.05 + 0.1 * Math.sin(k * 2.6 + 0.35)),
          y - t * k,
        );
      }
      c.quadraticCurveTo(axe(1), y - t * 1.12, axe(1) + t * 0.07, y - t);
      for (let i = 20; i >= 0; i--) {
        const k = i / 20;
        c.lineTo(
          axe(k) + t * (0.05 + 0.1 * Math.sin(k * 2.6 + 0.35)),
          y - t * k,
        );
      }
      this.peau("#04283a", "#00e5b0", x, y - t * 0.5, t, s);
      for (let i = 0; i < 6; i++)
        this.oeil(
          axe(0.94 - i * 0.12) + (i % 2 ? 1 : -1) * t * 0.035,
          y - t * (0.94 - i * 0.12),
          t * (0.05 - i * 0.003),
          s,
          f + i,
          "#eaffd0",
        );
    }

    ailes(x, y, t, s, f) {
      const { c } = this;
      const bat = Math.sin(s * 2.2 + f) * 0.35;
      y += Math.sin(s * 0.8 + f) * 16;
      x += Math.sin(s * 0.33 + f * 2) * 40;
      c.beginPath();
      for (const k of [-1, 1]) {
        c.moveTo(x, y + t * 0.2);
        c.quadraticCurveTo(
          x + k * t * 0.8,
          y - t * (0.9 + bat),
          x + k * t * 1.9,
          y - t * (0.5 + bat),
        );
        for (let i = 0; i < 4; i++) {
          const a = 1.9 - i * 0.45;
          c.quadraticCurveTo(
            x + k * t * (a - 0.25),
            y - t * (0.1 + bat * 0.5),
            x + k * t * (a - 0.45),
            y + t * (0.35 - bat * 0.4),
          );
        }
      }
      this.peau("#3c0a06", "#ff7a00", x, y, t * 1.4, s);
      c.beginPath();
      c.arc(x, y, t * 0.52, 0, TAU);
      this.peau("#3c0a06", "#ff7a00", x, y, t * 0.7, s);
      this.oeil(x, y, t * 0.38, s, f, "#ffffff");
    }

    /** Le dernier, celui qui remplit la fenêtre. */
    geant(k, s) {
      const { c } = this;
      const y = 640 - doux(k) * 620;
      const x = ML / 2 + Math.sin(s * 0.5) * 8;
      for (const g of [-1, 1]) {
        c.fillStyle = "#ffb000";
        c.beginPath();
        c.moveTo(x + g * 130, y + 90);
        c.bezierCurveTo(
          x + g * 300,
          y + 30,
          x + g * 430,
          y + 40,
          x + g * 400,
          y - 120,
        );
        c.bezierCurveTo(
          x + g * 560,
          y + 60,
          x + g * 440,
          y + 190,
          x + g * 280,
          y + 210,
        );
        c.fill();
      }
      c.beginPath();
      c.moveTo(x - 480, y + 760);
      c.bezierCurveTo(x - 420, y + 420, x - 390, y + 40, x, y + 30);
      c.bezierCurveTo(x + 390, y + 40, x + 420, y + 420, x + 480, y + 760);
      this.peau("#26033a", "#ff2e9a", x, y + 260, 620, s);
      this.oeil(x - 140, y + 220, 78, s, 1);
      this.oeil(x + 140, y + 220, 78, s, 1);
      [
        [-250, 180, 24],
        [-205, 120, 20],
        [0, 120, 34],
        [205, 120, 20],
        [250, 180, 24],
      ].forEach(([dx, dy, r], i) =>
        this.oeil(x + dx, y + dy, r, s, i * 1.3, "#eaffd0"),
      );
      this.gueule(
        x,
        y + 430,
        520,
        95 + 45 * part(k, 0.6, 1) + Math.sin(s * 1.2) * 12,
        13,
      );
    }

    /**
     * @param {object} o
     * @param {number} o.s       temps en secondes
     * @param {number} o.folie   0 à 1 : couleurs et ondulations
     * @param {number} o.foule   0 à 1 : les démons sortent
     * @param {number} o.geant   0 à 1 : le dernier se lève
     * @param {number[]} o.regard ce que les yeux fixent, de 0 à 1
     */
    peindre({ s, folie, foule, geant, regard }) {
      const { c } = this;
      this.regard = [regard[0] * ML, regard[1] * MH];
      c.clearRect(0, 0, ML, MH);
      // La ville fond
      this.tours.forEach((b, i) => {
        const penche = (y) => Math.sin(y * 0.016 + s * 0.6 + b.f) * 16 * folie;
        const haut = MH - b.h;
        c.fillStyle = i % 2 ? "#12031f" : "#1d0530";
        c.beginPath();
        for (let y = MH; y >= haut; y -= 14) c.lineTo(b.x + penche(y), y);
        c.lineTo(b.x + b.l / 2 + penche(haut), haut - 18 * folie);
        for (let y = haut; y <= MH; y += 14) c.lineTo(b.x + b.l + penche(y), y);
        c.fill();
        for (let y = haut + 24; y < MH - 50; y += 34)
          for (let k = 0; k < 2; k++) {
            const x = b.x + b.l * (0.3 + k * 0.4) + penche(y);
            if (folie > 0.5 && (i + k + Math.round(y)) % 3 === 0)
              this.oeil(x, y, 7, s, i + y, "#fff36b");
            else {
              c.fillStyle = "#ffcf4a";
              c.fillRect(x - 4, y - 6, 8, 12);
            }
          }
      });
      this.demons.forEach(([type, x, y, t, quand], i) => {
        const k = doux(part(foule, quand, quand + 0.3));
        if (!k) return;
        if (type === "ailes") this.ailes(x, y - (1 - k) * 260, t, s, i * 1.9);
        else this[type](x, y + (1 - k) * t * 1.3, t, s, i * 1.9);
      });
      if (geant > 0.01) this.geant(geant, s);

      if (this.gl) {
        const { gl, u } = this;
        gl.viewport(0, 0, ML, MH);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          this.dessin,
        );
        gl.uniform1f(u.t, s);
        gl.uniform1f(u.k, folie);
        gl.uniform2f(u.v, 0.5, 0.45);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      } else {
        const g = this.plat.createLinearGradient(0, 0, ML * 0.4, MH);
        for (let i = 0; i <= 6; i++)
          g.addColorStop(
            i / 6,
            `hsl(${(i * 70 + s * 14) % 360} 90% ${18 + 32 * folie}%)`,
          );
        this.plat.fillStyle = g;
        this.plat.fillRect(0, 0, ML, MH);
        this.plat.drawImage(this.dessin, 0, 0);
      }
      return this.image;
    }
  }

  /** Dessine une image en couvrant tout le rectangle. */
  function couvrir(c, img, x, y, l, h) {
    const k = Math.max(l / img.width, h / img.height);
    const [sl, sh] = [l / k, h / k];
    c.drawImage(
      img,
      (img.width - sl) / 2,
      (img.height - sh) / 2,
      sl,
      sh,
      x,
      y,
      l,
      h,
    );
  }

  // ===== La fenêtre, vue de l'intérieur =====
  function fenetre(c, L, H, img, { ouvert, griffes, s }) {
    const bas = H * 0.72;
    const x0 = L * 0.07;
    const y0 = H * 0.05;
    const [l, h] = [L - x0 * 2, bas - y0];
    c.fillStyle = "#0a0610";
    c.fillRect(0, 0, L, H);
    couvrir(c, img, x0, y0, l, h);
    // La lumière du dehors sur le mur et le rebord
    const e = Math.max(9, Math.min(L, H) * 0.022);
    c.fillStyle = "#1b1020";
    c.fillRect(x0 - e, y0 - e, l + e * 2, e);
    c.fillRect(x0 - e, y0, e, h);
    c.fillRect(x0 + l, y0, e, h);
    c.fillRect(L / 2 - e / 2, y0, e, h);
    c.fillRect(x0, y0 + h * 0.3, l, e * 0.8);
    c.fillStyle = "#2a1830";
    c.fillRect(x0 - e * 2, bas, l + e * 4, e * 1.6);
    const lueur = c.createLinearGradient(0, bas + e * 1.6, 0, H);
    lueur.addColorStop(0, "#1c0d26");
    lueur.addColorStop(1, "#070409");
    c.fillStyle = lueur;
    c.fillRect(0, bas + e * 1.6, L, H);
    // Les rideaux
    const r = mel(L / 2 + 4, x0 * 1.25, doux(ouvert));
    for (const k of [0, 1]) {
      c.save();
      if (k) {
        c.translate(L, 0);
        c.scale(-1, 1);
      }
      const plis = 7;
      for (let i = 0; i < plis; i++) {
        const g = c.createLinearGradient(
          (i * r) / plis,
          0,
          ((i + 1) * r) / plis,
          0,
        );
        g.addColorStop(0, "#150b1c");
        g.addColorStop(0.5, "#33203c");
        g.addColorStop(1, "#150b1c");
        c.fillStyle = g;
        c.beginPath();
        c.moveTo((i * r) / plis, 0);
        c.lineTo(((i + 1) * r) / plis + 1, 0);
        c.lineTo(
          ((i + 1) * r) / plis + 1 + Math.sin(s * 0.7 + i) * 3,
          bas + e * 3,
        );
        c.lineTo((i * r) / plis + Math.sin(s * 0.7 + i - 1) * 3, bas + e * 3);
        c.fill();
      }
      c.restore();
    }
    // Des griffes passent par-dessus le rebord
    if (griffes > 0.01) {
      const t = Math.min(L * 0.11, H * 0.15);
      for (const k of [-1, 1])
        for (let i = 0; i < 4; i++) {
          const x = L / 2 + k * (L * 0.2 + i * t * 0.5);
          const y =
            bas +
            e * 1.4 +
            (1 - doux(part(griffes, i * 0.12, 0.6 + i * 0.12))) * -t * 1.4;
          const lon = t * [0.95, 1.15, 1.1, 0.85][i];
          if (y < bas - t * 0.4) continue;
          c.strokeStyle = "#ff2e9a";
          c.lineCap = "round";
          for (const ep of [t * 0.3, t * 0.23]) {
            c.lineWidth = ep;
            c.beginPath();
            c.moveTo(x + k * t * 0.1, y - lon);
            c.quadraticCurveTo(x + k * t * 0.14, y - lon * 0.5, x, y - t * 0.1);
            c.stroke();
            c.strokeStyle = "#26033a";
          }
          c.fillStyle = "#ffb000";
          c.beginPath();
          c.moveTo(x - t * 0.11, y - t * 0.1);
          c.quadraticCurveTo(x, y + t * 0.2, x - k * t * 0.06, y + t * 0.46);
          c.quadraticCurveTo(
            x + k * t * 0.12,
            y + t * 0.2,
            x + t * 0.11,
            y - t * 0.1,
          );
          c.fill();
        }
    }
  }

  // ===== Le visage devant l'écran =====
  function visage(c, L, H, img, t, s) {
    // On part de l'iris, et on recule
    const debut = Math.max(L, H) / 34;
    const fin = Math.min(H / 560, L / 430);
    const k = doux(part(t, 0.05, 0.75));
    const z = Math.exp(mel(Math.log(debut), Math.log(fin), k));
    const ox = 80;
    const oy = -18;
    const recul = (1 / debut - 1 / z) / (1 / debut - 1 / fin);
    c.fillStyle = "#03050a";
    c.fillRect(0, 0, L, H);
    c.save();
    c.translate(L / 2 + Math.sin(s * 31) * 0.8, H / 2 + Math.sin(s * 27) * 0.8);
    c.scale(z, z);
    c.translate(mel(-ox, 0, recul), mel(-oy, -20, recul));
    const lum = 0.86 + 0.14 * Math.sin(s * 2.3);

    // Capuche
    c.fillStyle = "#101a2c";
    c.beginPath();
    c.moveTo(-420, 1200);
    c.lineTo(-330, 420);
    c.bezierCurveTo(-310, 250, -230, 230, -205, 120);
    c.bezierCurveTo(-270, -260, 270, -260, 205, 120);
    c.bezierCurveTo(230, 230, 310, 250, 330, 420);
    c.lineTo(420, 1200);
    c.fill();
    c.fillStyle = "#070c16";
    c.beginPath();
    c.ellipse(0, 10, 176, 218, 0, 0, TAU);
    c.fill();
    // Peau éclairée par l'écran
    const g = c.createRadialGradient(0, 130, 20, 0, 20, 250);
    g.addColorStop(
      0,
      `rgb(${[168, 214, 226].map((n) => Math.round(n * lum))})`,
    );
    g.addColorStop(0.55, "#5f8b9f");
    g.addColorStop(1, "#1b3244");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-146, -50);
    c.bezierCurveTo(-150, -210, 150, -210, 146, -50);
    c.bezierCurveTo(150, 90, 90, 200, 0, 204);
    c.bezierCurveTo(-90, 200, -150, 90, -146, -50);
    c.fill();
    // Cheveux
    c.fillStyle = "#0b1220";
    c.beginPath();
    c.moveTo(-152, -40);
    c.bezierCurveTo(-170, -215, 170, -215, 152, -40);
    for (let i = 0; i <= 8; i++) {
      const x = 140 - i * 35;
      c.lineTo(x, -104 - (i % 2 ? 42 : 0) + Math.abs(x) * 0.18);
    }
    c.fill();
    // Orbites et cernes
    for (const q of [-1, 1]) {
      const o = c.createRadialGradient(q * 80, -8, 20, q * 80, -8, 78);
      o.addColorStop(0, "rgba(38,24,58,.95)");
      o.addColorStop(1, "rgba(38,24,58,0)");
      c.fillStyle = o;
      c.fillRect(q * 80 - 80, -88, 160, 160);
      // sourcils relevés
      c.strokeStyle = "#0b1220";
      c.lineCap = "round";
      c.lineWidth = 11;
      c.beginPath();
      c.moveTo(q * 34, -94);
      c.quadraticCurveTo(q * 84, -122, q * 130, -82);
      c.stroke();
      c.lineWidth = 3;
      c.strokeStyle = "rgba(30,22,52,.75)";
      for (let i = 0; i < 2; i++) {
        c.beginPath();
        c.moveTo(q * 40, 44 + i * 12);
        c.quadraticCurveTo(q * 80, 62 + i * 14, q * 122, 38 + i * 12);
        c.stroke();
      }
      // L'œil grand ouvert
      c.save();
      c.beginPath();
      c.ellipse(q * 80, oy, 52, 44, 0, 0, TAU);
      c.fillStyle = "#eef6f2";
      c.fill();
      c.clip();
      c.strokeStyle = "#cf2338";
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU + 0.1;
        const r1 = 30 + ((i * 7) % 9);
        c.lineWidth = i % 3 ? 0.9 : 1.7;
        c.beginPath();
        c.moveTo(q * 80 + Math.cos(a) * 54, oy + Math.sin(a) * 52);
        c.quadraticCurveTo(
          q * 80 + Math.cos(a + 0.16) * 43,
          oy + Math.sin(a + 0.16) * 43,
          q * 80 + Math.cos(a - 0.05) * r1,
          oy + Math.sin(a - 0.05) * r1,
        );
        c.stroke();
      }
      // Le monde délirant n'existe que là, dans le reflet
      c.beginPath();
      c.arc(q * 80, oy, 24, 0, TAU);
      c.clip();
      couvrir(c, img, q * 80 - 24, oy - 24, 48, 48);
      c.strokeStyle = "#04131c";
      c.lineWidth = 3;
      c.stroke();
      c.globalAlpha = part(recul, 0.3, 0.9);
      c.fillStyle = "#02060a";
      c.beginPath();
      c.arc(q * 80, oy, 8, 0, TAU);
      c.fill();
      c.restore();
      // paupières tirées : trait fin en bas, pli appuyé en haut
      c.strokeStyle = "#2a4354";
      c.lineWidth = 2.5;
      c.beginPath();
      c.ellipse(q * 80, oy, 53, 45, 0, 0, TAU);
      c.stroke();
      c.strokeStyle = "#101c2b";
      c.lineWidth = 6;
      c.beginPath();
      c.ellipse(q * 80, oy, 54, 46, 0, Math.PI * 1.08, Math.PI * 1.92);
      c.stroke();
      c.lineWidth = 2.5;
      c.beginPath();
      c.ellipse(q * 80, oy - 4, 60, 56, 0, Math.PI * 1.15, Math.PI * 1.85);
      c.stroke();
    }
    // Nez et bouche
    c.strokeStyle = "rgba(20,38,56,.8)";
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(-12, 20);
    c.quadraticCurveTo(-30, 74, -10, 82);
    c.quadraticCurveTo(6, 88, 20, 80);
    c.stroke();
    c.fillStyle = "#120a16";
    c.beginPath();
    c.ellipse(0, 134, 31, 17 + Math.sin(s * 1.7) * 2.5, 0, 0, TAU);
    c.fill();
    c.strokeStyle = "#3d5669";
    c.lineWidth = 5;
    c.stroke();
    c.restore();
  }

  // ===== La pièce =====
  // Repère : sol à y = 0, hauteurs négatives.
  const CORPS = {
    assis: {
      hanche: [-112, -128],
      cou: [-88, -282],
      tete: [-66, -328],
      coude: [-48, -214],
      main: [22, -198],
      genou: [0, -136],
      pied: [-8, -6],
    },
    vacille: {
      hanche: [-112, -126],
      cou: [-122, -280],
      tete: [-122, -330],
      coude: [-70, -206],
      main: [-34, -150],
      genou: [0, -138],
      pied: [-4, -6],
    },
    bascule: {
      hanche: [-160, -112],
      cou: [-262, -212],
      tete: [-312, -232],
      coude: [-206, -240],
      main: [-150, -286],
      genou: [-44, -150],
      pied: [10, -70],
    },
    sol: {
      hanche: [-236, -28],
      cou: [-384, -27],
      tete: [-436, -27],
      coude: [-352, -8],
      main: [-284, -8],
      genou: [-146, -34],
      pied: [-52, -10],
    },
  };
  const entre = (a, b, t) =>
    Object.fromEntries(
      Object.keys(a).map((n) => [
        n,
        [mel(a[n][0], b[n][0], t), mel(a[n][1], b[n][1], t)],
      ]),
    );

  const BOUTEILLES = (() => {
    const h = tirage(4242);
    const liste = [];
    const verres = [
      "#2f6b46",
      "#7a4a1c",
      "#3f6f86",
      "#8a5a26",
      "#24543c",
      "#9a8f6a",
    ];
    const poser = (x, y, t, chute) =>
      liste.push({
        x,
        y,
        t,
        type: Math.floor(h() * 3),
        angle: chute ? (h() < 0.5 ? -1 : 1) * 1.57 : 0,
        verre: verres[Math.floor(h() * verres.length)],
        reste: h() * 0.45,
      });
    // sur le bureau
    for (let i = 0; i < 9; i++)
      poser(36 + i * 19 + h() * 6, -193 + (i % 2) * 5, 0.72 + h() * 0.2);
    // au fond de la pièce
    for (let i = 0; i < 54; i++) {
      const x = -900 + i * 33 + h() * 22;
      if (x > -200 && x < 20) continue;
      poser(x, -34 + h() * 18, 0.78 + h() * 0.3, h() < 0.16);
    }
    // devant, en laissant voir le corps
    for (let i = 0; i < 88; i++) {
      const x = -920 + i * 21 + h() * 20;
      const cache = x > -500 && x < 10;
      const y = cache ? 74 + h() * 46 : 18 + h() * 100;
      if (cache && h() < 0.35) continue;
      poser(x, y, 0.95 + y * 0.004, cache ? h() < 0.72 : h() < 0.22);
    }
    return liste.sort((a, b) => a.y - b.y);
  })();

  function bouteille(c, b, lueur, angle = b.angle) {
    const [l, corps, col] = [
      [13, 62, 104],
      [12, 48, 80],
      [18, 54, 82],
    ][b.type];
    c.save();
    c.translate(b.x, b.y);
    c.scale(b.t, b.t);
    if (angle) {
      c.translate(0, -l * Math.min(1, Math.abs(angle)));
      c.rotate(angle);
      c.translate(0, corps * 0.5 * Math.min(1, Math.abs(angle)));
    }
    const forme = () => {
      c.beginPath();
      c.moveTo(-l, 0);
      c.lineTo(-l, -corps);
      c.quadraticCurveTo(-l, -corps - 14, -5, -corps - 20);
      c.lineTo(-5, -col);
      c.lineTo(5, -col);
      c.lineTo(5, -corps - 20);
      c.quadraticCurveTo(l, -corps - 14, l, -corps);
      c.lineTo(l, 0);
      c.closePath();
    };
    forme();
    c.fillStyle = "#0a111b";
    c.fill();
    c.globalAlpha = 0.72;
    c.fillStyle = b.verre;
    c.fill();
    c.globalAlpha = 1;
    c.fillStyle = "rgba(5,9,16,.5)";
    c.fillRect(-l, -corps * b.reste, l * 2, corps * b.reste);
    c.fillStyle = "rgba(214,208,184,.55)";
    c.fillRect(-l, -corps * 0.78, l * 2, corps * 0.4);
    // l'arête tournée vers l'écran accroche la lumière
    c.strokeStyle = `rgba(160,226,240,${lueur})`;
    c.lineWidth = 2.2;
    c.beginPath();
    const q = b.x < 230 ? 1 : -1;
    c.moveTo(q * (l - 2), -3);
    c.lineTo(q * (l - 2), -corps);
    c.stroke();
    c.restore();
  }

  function personne(c, p, chute, s) {
    const souffle =
      chute >= 1 ? Math.sin(s * 1.5) * 2.2 : Math.sin(s * 2.6) * 1.2;
    const trait = (pts, ep, couleur) => {
      c.strokeStyle = couleur;
      c.lineWidth = ep;
      c.lineCap = c.lineJoin = "round";
      c.beginPath();
      pts.forEach((q) => c.lineTo(...q));
      c.stroke();
    };
    const buste = [
      p.hanche,
      [
        mel(p.hanche[0], p.cou[0], 0.55),
        mel(p.hanche[1], p.cou[1], 0.55) - souffle,
      ],
      p.cou,
    ];
    trait([p.hanche, p.genou, p.pied], 36, "#131b2b");
    trait([p.pied, [p.pied[0] + 24, p.pied[1] + 2]], 19, "#0c111c");
    trait(buste, 66, "#22365a");
    trait([p.cou, p.coude, p.main], 25, "#2b4470");
    trait([p.main, [p.main[0] + 8, p.main[1]]], 17, "#a9cad4");
    // tête : capuche, visage, œil ouvert puis fermé
    const a =
      Math.atan2(p.tete[1] - p.cou[1], p.tete[0] - p.cou[0]) +
      Math.PI / 2 -
      0.45;
    c.save();
    c.translate(...p.tete);
    c.rotate(a);
    c.fillStyle = "#1b2c4b";
    c.beginPath();
    c.ellipse(-5, 2, 43, 47, 0, 0, TAU);
    c.fill();
    c.fillStyle = "#a9cad4";
    c.beginPath();
    c.moveTo(4, -32);
    c.quadraticCurveTo(33, -28, 33, -6);
    c.lineTo(43, 6);
    c.lineTo(33, 10);
    c.quadraticCurveTo(34, 34, 12, 35);
    c.quadraticCurveTo(-8, 10, 4, -32);
    c.fill();
    c.fillStyle = "#0b1220";
    c.beginPath();
    c.moveTo(-4, -2);
    c.quadraticCurveTo(-6, -40, 32, -25);
    c.lineTo(14, -14);
    c.fill();
    if (chute < 0.5) {
      c.fillStyle = "#ffffff";
      c.beginPath();
      c.ellipse(24, -6, 7, 9, 0, 0, TAU);
      c.fill();
      c.fillStyle = "#0b1220";
      c.beginPath();
      c.arc(27, -6, 2.6, 0, TAU);
      c.fill();
    } else
      trait(
        [
          [18, -4],
          [30, -3],
        ],
        2.6,
        "#22344a",
      );
    trait(
      [
        [24, 21],
        [31, 20],
      ],
      chute < 0.5 ? 5 : 2.6,
      "#22344a",
    );
    c.restore();
  }

  /**
   * @param {number} t secondes depuis l'arrivée dans la pièce.
   *   0 à 2 : vacille, 2 à 3.1 : tombe, ensuite plus rien ne bouge.
   */
  function piece(c, L, H, img, t, s, messages) {
    const etroit = L < 700;
    const recul = doux(part(t, etroit ? 0.8 : 1.2, etroit ? 4 : 6));
    const z = L / mel(etroit ? 470 : 900, etroit ? 880 : 1720, recul);
    const fx = mel(-10, etroit ? -130 : -60, recul);
    const sol = H * mel(0.86, etroit ? 0.79 : 0.8, recul);
    const choc = t > 3.05 && t < 3.5 ? Math.sin(t * 60) * (3.5 - t) * 14 : 0;
    const lueur = 0.62 + 0.1 * Math.sin(s * 1.9);

    c.fillStyle = "#0b1120";
    c.fillRect(0, 0, L, H);
    c.save();
    c.translate(L / 2, sol + choc);
    c.scale(z, z);
    c.translate(-fx, 0);
    const [g, d] = [fx - L / z, fx + L / z];

    // Dehors, une nuit ordinaire
    c.fillStyle = "#1e2f4c";
    c.fillRect(-520, -430, 190, 230);
    c.fillStyle = "#e9eedb";
    c.beginPath();
    c.arc(-385, -375, 17, 0, TAU);
    c.fill();
    c.fillStyle = "#131f35";
    [
      [-520, 66, 50],
      [-470, 96, 44],
      [-426, 54, 52],
      [-374, 82, 44],
    ].forEach(([x, h, l]) => c.fillRect(x, -200 - h, l, h));
    c.fillStyle = "#e8c67c";
    c.fillRect(-452, -272, 7, 10);
    c.fillRect(-358, -256, 7, 10);
    c.strokeStyle = "#1a2438";
    c.lineWidth = 11;
    c.strokeRect(-520, -430, 190, 230);
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(-425, -430);
    c.lineTo(-425, -200);
    c.stroke();

    // Sol
    c.fillStyle = "#0d1526";
    c.fillRect(g, -50, d - g, H / z + 400);
    c.fillStyle = "#16213a";
    c.fillRect(g, -54, d - g, 5);

    // Lumière de l'écran
    const halo = c.createRadialGradient(205, -310, 10, 205, -310, 640);
    halo.addColorStop(0, `rgba(130,215,235,${lueur * 0.62})`);
    halo.addColorStop(0.4, `rgba(96,140,200,${lueur * 0.24})`);
    halo.addColorStop(1, "rgba(60,80,150,0)");
    c.fillStyle = halo;
    c.fillRect(g, -1400, d - g, 1900);

    const auFond = BOUTEILLES.filter((b) => b.y < 0 && b.y > -100);
    auFond.forEach((b) => bouteille(c, b, lueur * 0.45));

    // Bureau
    c.fillStyle = "#1c2740";
    c.fillRect(14, -188, 330, 15);
    c.fillStyle = "#141d31";
    c.fillRect(30, -173, 14, 173);
    c.fillRect(314, -173, 14, 173);
    // Écran de trois quarts : les démons sont là, dans une vidéo
    c.fillStyle = "#0a0f19";
    c.fillRect(252, -230, 14, 42);
    c.fillRect(226, -194, 66, 7);
    c.beginPath();
    c.moveTo(204, -408);
    c.lineTo(292, -432);
    c.lineTo(292, -214);
    c.lineTo(204, -226);
    c.fill();
    c.save();
    c.transform(1, -0.24, 0, 1, 0, 0);
    c.beginPath();
    c.rect(210, -350, 72, 168);
    c.clip();
    couvrir(c, img, 210, -350, 72, 168);
    c.fillStyle = "rgba(190,240,255,.16)";
    c.fillRect(210, -350, 72, 168);
    c.fillStyle = "#ffffff";
    c.fillRect(216, -192, 60, 3);
    c.fillStyle = "#e0123f";
    c.fillRect(216, -192, 38, 3);
    c.restore();
    BOUTEILLES.filter((b) => b.y <= -100).forEach((b) =>
      bouteille(c, b, lueur),
    );

    // Chaise et personne
    const tombe = Math.pow(part(t, 2, 3.05), 1.9);
    let p;
    if (t < 2) p = entre(CORPS.assis, CORPS.vacille, doux(part(t, 0.5, 1.9)));
    else if (tombe < 0.5) p = entre(CORPS.vacille, CORPS.bascule, tombe * 2);
    else p = entre(CORPS.bascule, CORPS.sol, tombe * 2 - 1);
    c.save();
    c.translate(-152, 0);
    c.rotate(-tombe * 0.16);
    c.strokeStyle = "#263450";
    c.lineCap = "round";
    c.lineWidth = 11;
    c.beginPath();
    c.moveTo(-14, -250);
    c.lineTo(0, -96);
    c.lineTo(88, -96);
    c.moveTo(44, -96);
    c.lineTo(44, -18);
    c.moveTo(4, -2);
    c.lineTo(44, -20);
    c.lineTo(84, -2);
    c.stroke();
    c.restore();
    personne(c, p, tombe, s);

    BOUTEILLES.filter((b) => b.y >= 0).forEach((b, i) => {
      // quelques bouteilles sont renversées par la chute
      const touche = !b.angle && b.x > -560 && b.x < -430 && i % 2 === 0;
      const angle = touche
        ? -1.57 * Math.pow(part(t, 3.05, 3.6), 1.6)
        : b.angle;
      bouteille(c, b, lueur * 0.55, angle);
    });

    // Le téléphone, au sol, qui s'allume
    if (messages > 0) {
      const clair = c.createRadialGradient(-215, 44, 2, -215, 44, 120);
      clair.addColorStop(0, `rgba(255,226,160,${0.75 * messages})`);
      clair.addColorStop(1, "rgba(255,226,160,0)");
      c.fillStyle = clair;
      c.fillRect(-335, -76, 240, 240);
    }
    c.fillStyle = "#05080e";
    c.beginPath();
    c.moveTo(-240, 50);
    c.lineTo(-198, 50);
    c.lineTo(-188, 36);
    c.lineTo(-228, 36);
    c.fill();
    if (messages > 0) {
      c.globalAlpha = messages;
      c.fillStyle = "#ffe9b8";
      c.beginPath();
      c.moveTo(-235, 48);
      c.lineTo(-200, 48);
      c.lineTo(-192, 38);
      c.lineTo(-227, 38);
      c.fill();
      c.globalAlpha = 1;
    }
    c.restore();
  }

  window.SceneDelire = { Delire, fenetre, visage, piece, part };
})();
