// Décor de la fin « positive » : trois personnes assises sur un toit,
// devant la ville, de la nuit au jour.
(function () {
  // Ciel selon l'heure : haut, milieu, horizon
  const CIELS = [
    [
      [7, 9, 26],
      [13, 16, 42],
      [24, 26, 62],
    ],
    [
      [13, 16, 48],
      [34, 30, 82],
      [84, 52, 106],
    ],
    [
      [24, 28, 78],
      [84, 54, 118],
      [196, 92, 108],
    ],
    [
      [52, 60, 128],
      [158, 92, 138],
      [247, 150, 108],
    ],
    [
      [132, 178, 222],
      [250, 206, 182],
      [255, 226, 150],
    ],
  ];
  const IMMEUBLES = [
    [
      [19, 21, 52],
      [150, 116, 156],
    ],
    [
      [13, 15, 40],
      [102, 76, 124],
    ],
    [
      [8, 10, 28],
      [62, 45, 88],
    ],
  ];

  const mel = (a, b, t) => a + (b - a) * t;
  const mel3 = (a, b, t) => a.map((n, i) => mel(n, b[i], t));
  const rgb = (v) => `rgb(${v.map(Math.round).join(",")})`;
  const part = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));

  class SceneToit {
    constructor() {
      this.graine = 11;
    }

    hasard() {
      this.graine = (this.graine * 16807) % 2147483647;
      return this.graine / 2147483647;
    }

    /** À appeler au départ et à chaque changement de taille. */
    preparer(L, H) {
      this.graine = 11;
      this.L = L;
      this.H = H;
      const h = () => this.hasard();
      this.immeubles = [0, 1, 2].map((plan) => {
        const rang = [];
        let x = -20;
        while (x < L + 20) {
          const w = (34 + h() * 46) * (0.75 + plan * 0.3);
          // une vallée au centre, là où le soleil se lève
          const creux = Math.min(1, Math.abs(x + w / 2 - L / 2) / (L * 0.42));
          const haut =
            H *
            (0.07 + plan * 0.015 + (0.05 + h() * 0.15) * (0.25 + creux * 0.75));
          rang.push({ x, w, h: haut, y: H * (0.74 + plan * 0.035) - haut });
          x += w + (h() < 0.2 ? 8 : 0);
        }
        return rang;
      });
      this.fenetres = [];
      this.immeubles.forEach((rang, plan) => {
        if (!plan) return;
        rang.forEach((b) => {
          const pas = 11 + plan * 2;
          for (let y = b.y + 9; y < b.y + b.h - 4; y += pas * 1.25)
            for (let x = b.x + 7; x < b.x + b.w - 8; x += pas)
              if (h() < 0.62)
                this.fenetres.push({
                  x,
                  y,
                  plan,
                  s: 4 + plan,
                  ordre: h(),
                  chaud: h(),
                });
        });
      });
      this.etoiles = Array.from({ length: 130 }, () => ({
        x: h() * L,
        y: h() * H * 0.62,
        r: 0.5 + h() * 1.1,
        f: h() * 6,
      }));
      this.oiseaux = Array.from({ length: 13 }, (_, i) => ({
        dx: (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 30 + h() * 10,
        dy: Math.ceil(i / 2) * 13 + h() * 8,
        f: h() * 6,
      }));
      // Jardins et éoliennes, pour la fin positive
      this.jardins = [];
      this.eoliennes = [];
      this.immeubles.forEach((rang, plan) =>
        rang.forEach((b) => {
          if (plan === 0) {
            if (h() < 0.34)
              this.eoliennes.push({
                x: b.x + b.w / 2,
                y: b.y,
                t: H * (0.07 + h() * 0.03),
                f: h() * 6,
                o: h(),
              });
          } else if (h() < 0.6) {
            for (let x = b.x + 7; x < b.x + b.w - 5; x += 10 + h() * 7)
              this.jardins.push({
                x,
                y: b.y,
                plan,
                r: 6 + h() * 7,
                o: h(),
                ton: h(),
              });
          }
        }),
      );
    }

    /** Une personne assise au bord du toit, vue de dos. */
    personne(c, x, y, u, style, tete, ombre, lisere) {
      const forme = () => {
        c.beginPath();
        c.moveTo(x - u * 0.46, y + u * 0.06);
        c.bezierCurveTo(
          x - u * 0.5,
          y - u * 0.3,
          x - u * 0.43,
          y - u * 0.78,
          x - u * 0.13,
          y - u * 0.86,
        );
        c.lineTo(x + u * 0.13, y - u * 0.86);
        c.bezierCurveTo(
          x + u * 0.43,
          y - u * 0.78,
          x + u * 0.5,
          y - u * 0.3,
          x + u * 0.46,
          y + u * 0.06,
        );
        c.closePath();
        c.fill();
        c.fillRect(x - u * 0.09, y - u, u * 0.18, u * 0.2);
        c.save();
        c.translate(x + tete * u * 0.05, y - u * 1.15);
        c.rotate(tete * 0.13);
        c.beginPath();
        c.ellipse(0, 0, u * 0.2, u * 0.245, 0, 0, 7);
        c.fill();
        c.beginPath();
        if (style === 0) {
          // cheveux longs
          c.moveTo(-u * 0.23, -u * 0.05);
          c.bezierCurveTo(
            -u * 0.24,
            -u * 0.36,
            u * 0.24,
            -u * 0.36,
            u * 0.23,
            -u * 0.05,
          );
          c.lineTo(u * 0.27, u * 0.46);
          c.quadraticCurveTo(0, u * 0.56, -u * 0.27, u * 0.46);
        } else if (style === 1) {
          // cheveux courts en bataille
          c.moveTo(-u * 0.23, u * 0.02);
          for (let i = 0; i <= 8; i++) {
            const a = Math.PI + (i / 8) * Math.PI;
            const r = u * (i % 2 ? 0.31 : 0.25);
            c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          c.lineTo(u * 0.23, u * 0.02);
        } else {
          // chignon
          c.arc(0, -u * 0.31, u * 0.13, 0, 7);
        }
        c.fill();
        c.restore();
      };
      c.save();
      c.shadowColor = lisere;
      c.shadowBlur = u * 0.22;
      c.fillStyle = ombre;
      forme();
      c.restore();
      c.fillStyle = ombre;
      forme();
    }

    /**
     * @param {object} o
     * @param {number} o.v      heure, de 0 (nuit) à 4 (jour)
     * @param {number} o.s      temps en secondes, pour les mouvements
     * @param {number} [o.vert] 0 à 1 : jardins et éoliennes
     * @param {number} [o.toit] hauteur du toit, en part de l'image
     */
    dessiner(c, { v, s, vert = 0, toit: part_toit = 0.885 }) {
      const { L, H } = this;
      const i = Math.min(CIELS.length - 2, Math.floor(v));
      const [haut, milieu, bas] = CIELS[i].map((n, k) =>
        mel3(n, CIELS[i + 1][k], v - i),
      );
      const horizon = H * 0.72;
      const ciel = c.createLinearGradient(0, 0, 0, horizon);
      ciel.addColorStop(0, rgb(haut));
      ciel.addColorStop(0.55, rgb(milieu));
      ciel.addColorStop(1, rgb(bas));
      c.fillStyle = ciel;
      c.fillRect(0, 0, L, H);

      const nuit = 1 - part(v, 0.6, 2.8);
      if (nuit > 0) {
        c.fillStyle = "white";
        this.etoiles.forEach((e) => {
          c.globalAlpha = nuit * (0.55 + 0.4 * Math.sin(s * 1.3 + e.f));
          c.beginPath();
          c.arc(e.x, e.y, e.r, 0, 7);
          c.fill();
        });
        c.globalAlpha = 1;
      }

      // Le soleil
      const sx = L / 2;
      const sy = horizon + H * 0.05 - part(v, 2.6, 4) * H * 0.16;
      const force = part(v, 1.2, 4);
      const halo = c.createRadialGradient(
        sx,
        sy,
        0,
        sx,
        sy,
        Math.max(L, H) * 0.6,
      );
      const or = "255,205,140";
      halo.addColorStop(0, `rgba(255,236,190,${0.95 * force})`);
      halo.addColorStop(0.25, `rgba(${or},${0.45 * force})`);
      halo.addColorStop(1, `rgba(${or},0)`);
      c.fillStyle = halo;
      c.fillRect(0, 0, L, H);
      c.fillStyle = `rgba(255,250,232,${part(v, 2.4, 3)})`;
      c.beginPath();
      c.arc(sx, sy, Math.min(L, H) * 0.075, 0, 7);
      c.fill();

      const teintes = IMMEUBLES.map(([a, b]) => mel3(a, b, part(v, 0.8, 4)));
      const allumees = 0.03 + part(v, 2.02, 3) * 0.9;
      const plein = 1 - part(v, 3.3, 4) * 0.35;
      this.immeubles.forEach((rang, plan) => {
        if (!plan && vert)
          this.eoliennes.forEach((e) => {
            const t = part(vert, e.o * 0.5, e.o * 0.5 + 0.5) * e.t;
            if (t < 1) return;
            c.strokeStyle = c.fillStyle = "#fff6ee";
            c.lineCap = "round";
            c.lineWidth = 2.4;
            c.beginPath();
            c.moveTo(e.x, e.y + 2);
            c.lineTo(e.x, e.y - t);
            c.stroke();
            c.lineWidth = 2;
            for (let k = 0; k < 3; k++) {
              const a = s * 0.9 + e.f + k * 2.094;
              c.beginPath();
              c.moveTo(e.x, e.y - t);
              c.lineTo(
                e.x + Math.cos(a) * t * 0.55,
                e.y - t + Math.sin(a) * t * 0.55,
              );
              c.stroke();
            }
          });
        if (vert && plan)
          this.jardins.forEach((j) => {
            if (j.plan !== plan) return;
            const r = part(vert, j.o * 0.6, j.o * 0.6 + 0.4) * j.r;
            if (!r) return;
            c.fillStyle = ["#2f7d5b", "#4f9d5d", "#86b94f"][
              Math.floor(j.ton * 3)
            ];
            c.beginPath();
            c.arc(j.x, j.y - r * 0.55, r, 0, 7);
            c.fill();
          });
        c.fillStyle = rgb(teintes[plan]);
        rang.forEach((b) => c.fillRect(b.x, b.y, b.w + 1, H - b.y));
        // Les fenêtres se rallument une à une
        this.fenetres.forEach((f) => {
          if (f.plan !== plan) return;
          const on = part(allumees, f.ordre, f.ordre + 0.03);
          if (!on) return;
          c.fillStyle = f.chaud > 0.3 ? "#ffd27a" : "#fff0c4";
          c.globalAlpha = on * plein;
          c.fillRect(f.x, f.y, f.s, f.s * 1.35);
        });
        c.globalAlpha = 1;
      });

      // Les oiseaux du matin
      const vol = part(v, 3.2, 4);
      if (vol > 0) {
        c.strokeStyle = `rgba(66,42,82,${vol})`;
        c.lineWidth = 1.8;
        c.lineCap = "round";
        const trajet = ((s * 16) % (L + 500)) - 250;
        this.oiseaux.forEach((o) => {
          const x = trajet + o.dx;
          const y = H * 0.5 + o.dy + Math.sin(s * 0.5) * 10;
          const aile = 3 + Math.sin(s * 6 + o.f) * 4;
          c.beginPath();
          c.moveTo(x - 9, y - aile);
          c.quadraticCurveTo(x - 3, y - 2, x, y);
          c.quadraticCurveTo(x + 3, y - 2, x + 9, y - aile);
          c.stroke();
        });
      }

      // Le toit et l'équipe
      const toit = H * part_toit;
      const ombre = rgb(mel3([9, 9, 24], [40, 22, 52], part(v, 1, 4)));
      const lisere = `rgba(255,214,150,${force})`;
      const u = Math.min(H * 0.125, L * 0.2);
      const souffle = Math.sin(s * 1.1) * 1.2;
      const pres = mel(1.32, 1.02, part(v, 1, 4)); // ils se rapprochent
      const tourne = part(v, 3.3, 4); // et finissent par se regarder
      const places = [
        [L / 2 - u * pres, toit + souffle, u, 0, tourne * 1.2],
        [L / 2, toit - souffle * 0.6, u * 1.07, 1, -tourne * 0.6],
        [L / 2 + u * pres, toit + souffle * 0.8, u * 0.96, 2, -tourne * 1.2],
      ];
      places.forEach(([x, y, t, style, tete]) => {
        this.personne(c, x, y, t, style, tete, ombre, lisere);
      });
      c.fillStyle = ombre;
      c.fillRect(0, toit, L, H - toit);
    }
  }

  window.SceneToit = SceneToit;
})();
