// src/pages/ProjectsPage/ProjectsPage.jsx
import { Button } from "../../components/Button/Button";
import { usePageTitle } from "../../hooks/usePageTitle";
import { ASSOCIATION_INFO, GAME_URL, SOCIAL_LINKS } from "../../utils/constants";
import teaser from "../../assets/images/video/mission-2125.mp4";
import alphaImage from "../../assets/images/elements/alpha.webp";
import "./ProjectsPage.css";

// Les quatre thèmes du jeu (public/escape-game)
const THEMES = [
  {
    name: "Fake news",
    text: "Démêler le vrai du faux quand l’IA fabrique et diffuse de fausses informations.",
  },
  {
    name: "Données",
    text: "Protéger des données devenues une arme stratégique.",
  },
  {
    name: "Manipulation",
    text: "Comprendre comment l’IA influence nos comportements et nos choix.",
  },
  {
    name: "Écologie",
    text: "Mesurer l’impact invisible de l’IA sur l’environnement.",
  },
];

const sessionLink = `mailto:${ASSOCIATION_INFO.email}?subject=${encodeURIComponent(
  "Mission 2125 : demande d’information"
)}`;

export const ProjectsPage = () => {
  usePageTitle("Mission 2125, notre escape game sur l’IA | APIA-IT");

  return (
    <>
      <section className="project">
        <div className="project__inner">
          <h1 className="project__title">Mission 2125</h1>
          <p className="project__lead">
            Un escape game futuriste où vos décisions apprennent à une
            intelligence artificielle ce que vaut l’humanité.
          </p>
          <div className="project__play">
            <Button href={GAME_URL}>Jouer à Mission 2125</Button>
            <p>De 2 à 8 joueurs, 60 à 90 minutes</p>
          </div>

          <video
            className="project__video"
            controls
            preload="none"
            poster={alphaImage}
            width="1280"
            height="720"
            aria-label="Bande-annonce de Mission 2125, sous-titrée en français"
          >
            <source src={teaser} type="video/mp4" />
          </video>

          <details className="project__transcript">
            <summary>Lire le texte de la bande-annonce</summary>
            <p>
              Nous sommes en 2025, mais un scientifique de 2225 vient de nous
              envoyer un message urgent. Selon lui, notre avenir peut être
              sauvé, à condition de prendre les bonnes décisions. Votre mission
              commence ici.
            </p>
            <p>
              Vous faites partie d’un centre d’analyse chargé de tester une
              nouvelle intelligence artificielle : ALPHA. ALPHA est neutre, mais
              elle apprend en temps réel à partir des décisions humaines. Vous
              devrez résoudre plusieurs types de tests : logique, déduction,
              coopération, recherche.
            </p>
            <p>
              Chaque choix aura des conséquences réelles sur notre futur. Si vos
              réponses sont justes, ALPHA vous fera confiance. Mais si elles
              sont erronées, trompeuses ou dangereuses, ALPHA pourrait conclure
              que l’humanité représente une menace.
            </p>
            <p>
              Ceci n’est pas un simple test. C’est un jeu à choix multiples, et
              chaque décision vous mènera vers une fin différente. Coopérez,
              restez vigilants et surtout, choisissez avec sagesse.
            </p>
          </details>
        </div>
      </section>

      <section className="story">
        <div className="story__inner">
          <h2 className="story__title">Un message venu du futur</h2>
          <div className="story__text">
            <p>
              Un scientifique venu de demain nous adresse un avertissement :
              notre avenir peut encore être sauvé, à condition de faire les bons
              choix. Vous rejoignez le centre d’analyse chargé de tester ALPHA,
              une IA neutre qui apprend en temps réel des décisions humaines.
            </p>
            <p>
              Répondez juste, et elle vous fera confiance. Trompez-la, et elle
              pourrait voir l’humanité comme une menace. Chaque choix mène à une
              fin différente, et ressemble à ceux que nous faisons déjà dans le
              monde réel.
            </p>
          </div>
        </div>
      </section>

      <section className="themes">
        <div className="themes__inner">
          <h2 className="themes__title">Quatre thèmes pour convaincre ALPHA</h2>
          <p className="themes__intro">
            Logique, déduction, coopération et recherche : il faudra tout
            mobiliser pour avancer.
          </p>
          <dl className="themes__list">
            {THEMES.map((theme) => (
              <div key={theme.name} className="themes__item">
                <dt className="themes__name">{theme.name}</dt>
                <dd>{theme.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="next">
        <div className="next__inner">
          <h2 className="next__title">La mission vous intéresse ?</h2>
          <div>
            <p className="next__text">
              Écrivez-nous pour en savoir plus sur le jeu. D’autres projets sont
              en préparation : nous les annoncerons sur LinkedIn.
            </p>
            <div className="next__actions">
              <Button href={sessionLink} variant="dark">
                Écrire à l’équipe
              </Button>
              <Button href={SOCIAL_LINKS.linkedin} variant="dark">
                Suivre APIA-IT sur LinkedIn
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
