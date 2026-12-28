// src/layouts/MainLayout.jsx
import { Outlet, useLocation } from "react-router-dom";
import { Navigation } from "../components/Navigation/Navigation";
import { Footer } from "../components/Footer/Footer";
import { ParticleField } from "../components/ParticleField/ParticleField";
import { ScrollManager } from "../components/ScrollManager/ScrollManager";
import "./MainLayout.css";

export const MainLayout = () => {
  // L’accueil boucle sur lui-même et place donc le pied de page dans sa boucle.
  const isHome = useLocation().pathname === "/";

  return (
    <div className="main-layout">
      <a href="#contenu" className="main-layout__skip">
        Aller au contenu
      </a>
      <ScrollManager />
      <ParticleField />
      <Navigation />
      <main id="contenu" className="main-layout__content" tabIndex={-1}>
        <Outlet />
      </main>
      {!isHome && <Footer />}
    </div>
  );
};
