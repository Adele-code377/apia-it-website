// src/pages/HomePage/HomePage.jsx
import { useRef, useState } from "react";
import { Button } from "../../components/Button/Button";
import { Footer } from "../../components/Footer/Footer";
import { HeroPrediction } from "../../components/HeroPrediction/HeroPrediction";
import { JoinBanner } from "../../components/JoinBanner/JoinBanner";
import { Quiz } from "../../components/Quiz/Quiz";
import { useLoopScroll } from "../../hooks/useLoopScroll";
import { usePageTitle } from "../../hooks/usePageTitle";
import { GAME_URL, MISSIONS } from "../../utils/constants";
import "./HomePage.css";

export const HomePage = () => {
  usePageTitle("APIA-IT, l’association étudiante qui rend l’IA accessible");
  const [selectedMission, setSelectedMission] = useState(MISSIONS[0]);
  const heroRef = useRef(null);
  const heroCopyRef = useRef(null);
  useLoopScroll(heroRef, heroCopyRef);

  return (
    <div className="home">
      <div ref={heroRef} className="home__hero" data-scene="wave">
        <HeroPrediction
          selected={selectedMission}
          onSelect={setSelectedMission}
        />
      </div>

      <section className="missions" id="missions">
        <div className="missions__intro" data-scene="scatter">
          <h2 className="missions__title">
            Quatre façons de rendre l’IA accessible à tous
          </h2>
        </div>
        {MISSIONS.map((mission) => (
          <article
            key={mission.id}
            className="missions__item"
            data-scene={mission.scene}
          >
            <h3 className="missions__verb">{mission.verb}</h3>
            <p className="missions__subject">{mission.title}</p>
            <p className="missions__text">{mission.description}</p>
          </article>
        ))}
      </section>

      <section className="alpha" data-scene="sphere">
        <h2 className="alpha__title">Mission 2125</h2>
        <p className="alpha__text">
          ALPHA est une intelligence artificielle qui apprend de vos décisions.
          Convainquez-la que l’humanité mérite sa confiance dans notre escape
          game à choix multiples, où chaque réponse change la fin.
        </p>
        <div className="alpha__actions">
          <Button href={GAME_URL}>Jouer à Mission 2125</Button>
          <Button to="/projets" variant="outline">
            Voir la bande-annonce
          </Button>
        </div>
      </section>

      <section className="reflexes" data-scene="question">
        <div className="reflexes__inner">
          <h2 className="reflexes__title">Vrai ou faux ?</h2>
          <Quiz />
        </div>
      </section>

      <div data-scene="rings">
        <JoinBanner isScene />
      </div>

      <div data-scene="wave">
        <Footer />
      </div>

      {/* Copie du début, pour boucler sans coupure */}
      <div
        ref={heroCopyRef}
        className="home__hero home__hero--copy"
        data-scene="wave"
        aria-hidden="true"
      >
        <HeroPrediction
          selected={selectedMission}
          onSelect={setSelectedMission}
          isCopy
        />
      </div>
    </div>
  );
};
