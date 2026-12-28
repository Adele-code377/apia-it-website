// src/components/ParticleField/ParticleField.jsx
import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { createRenderer } from "./renderer";
import { SCENES } from "./shapes";
import "./ParticleField.css";

const FAR_AWAY = [99, 99];

const mixColor = (from, to, amount) =>
  `rgb(${from.map((value, i) => Math.round(value + (to[i] - value) * amount))})`;

// Trouve les deux sections `data-scene` qui entourent le milieu de l'écran.
const findPosition = (sections) => {
  const middle = window.innerHeight / 2;
  const centers = sections.map((section) => {
    const { top, height } = section.getBoundingClientRect();
    return top + height / 2;
  });
  const next = centers.findIndex((center) => center > middle);
  if (next === 0) return [0, 0, 0];
  if (next === -1) return [sections.length - 1, sections.length - 1, 0];

  const raw =
    (middle - centers[next - 1]) / (centers[next] - centers[next - 1]);
  // La forme reste stable tant que sa section est bien en vue.
  const amount = Math.min(Math.max((raw - 0.22) / 0.56, 0), 1);
  return [next - 1, next, amount];
};

// Fond animé fixe. Une section y participe avec `data-scene="nom"` et un
// fond transparent ; les autres sections le recouvrent.
export const ParticleField = () => {
  const canvasRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const canvas = canvasRef.current;
    const sections = [...document.querySelectorAll("[data-scene]")];
    canvas.hidden = sections.length === 0;
    if (sections.length === 0) return undefined;

    const isCalm = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const renderer = createRenderer(canvas, window.innerWidth < 860 ? 4000 : 9000);
    let pointer = FAR_AWAY;
    let frame = 0;

    const draw = (now) => {
      const [from, to, amount] = findPosition(sections);
      const progress = isCalm ? Math.round(amount) : amount;
      const [start, end] = [from, to].map((i) => sections[i].dataset.scene);
      canvas.style.backgroundColor = mixColor(
        SCENES[start].color,
        SCENES[end].color,
        progress
      );
      renderer?.draw({
        from: start,
        to: end,
        progress,
        time: isCalm ? 0 : now / 1000,
        pointer,
      });
      if (!isCalm) frame = requestAnimationFrame(draw);
    };

    const handleResize = () => {
      renderer?.resize();
      if (isCalm) draw(0);
    };
    const handleScroll = () => {
      if (isCalm) draw(0);
    };
    const handlePointer = (event) => {
      if (event.pointerType !== "mouse" || isCalm) return;
      const { innerWidth, innerHeight } = window;
      pointer = [
        ((event.clientX / innerWidth) * 2 - 1) * (innerWidth / innerHeight),
        1 - (event.clientY / innerHeight) * 2,
      ];
    };

    handleResize();
    if (!isCalm) frame = requestAnimationFrame(draw);
    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("pointermove", handlePointer, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pointermove", handlePointer);
      renderer?.destroy();
    };
  }, [pathname]);

  // Un nouveau canevas par page : son contexte WebGL est libéré en partant.
  return (
    <canvas
      key={pathname}
      ref={canvasRef}
      className="particle-field"
      aria-hidden="true"
    />
  );
};
