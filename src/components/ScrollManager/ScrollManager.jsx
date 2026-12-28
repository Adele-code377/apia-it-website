// src/components/ScrollManager/ScrollManager.jsx
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Au changement de page, remonte en haut ou va jusqu’à l’ancre demandée.
export const ScrollManager = () => {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) {
      target.scrollIntoView();
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [pathname, hash, key]);

  return null;
};
