// src/hooks/useLoopScroll.js
import { useEffect } from "react";

// Défilement infini : `end` est une copie de `start` placée en bas de page.
// Quand la copie occupe exactement la place de l'original, on revient en haut
// sans que rien ne change à l'écran.
export const useLoopScroll = (startRef, endRef) => {
  useEffect(() => {
    const handleScroll = () => {
      if (!startRef.current || !endRef.current) return;
      const loopLength =
        endRef.current.getBoundingClientRect().top -
        startRef.current.getBoundingClientRect().top;
      if (loopLength > 0 && window.scrollY >= loopLength - 1) {
        window.scrollTo({
          top: Math.max(window.scrollY - loopLength, 0),
          behavior: "instant",
        });
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [startRef, endRef]);
};
