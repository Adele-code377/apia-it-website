// src/layouts/MainLayout.jsx
import { Outlet } from "react-router-dom";
import { Navigation } from "../components/Navigation/Navigation";
import { Footer } from "../components/Footer/Footer";
import { ScrollManager } from "../components/ScrollManager/ScrollManager";
import "./MainLayout.css";

export const MainLayout = () => {
  return (
    <div className="main-layout">
      <a href="#contenu" className="main-layout__skip">
        Aller au contenu
      </a>
      <ScrollManager />
      <Navigation />
      <main id="contenu" className="main-layout__content" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};
