// src/pages/NotFoundPage/NotFoundPage.jsx
import { Button } from "../../components/Button/Button";
import { usePageTitle } from "../../hooks/usePageTitle";
import "./NotFoundPage.css";

export const NotFoundPage = () => {
  usePageTitle("Page introuvable | APIA-IT");

  return (
    <section className="not-found" data-scene="scatter">
      <h1 className="not-found__title">Cette page n’existe pas</h1>
      <p className="not-found__text">
        L’adresse a peut-être changé. Repartez de l’accueil pour retrouver votre
        chemin.
      </p>
      <Button to="/">Revenir à l’accueil</Button>
    </section>
  );
};
