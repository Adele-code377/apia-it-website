// src/pages/HomePage/HomePage.jsx
import { Button } from "../../components/Button/Button";
import { HeroPrediction } from "../../components/HeroPrediction/HeroPrediction";
import { JoinBanner } from "../../components/JoinBanner/JoinBanner";
import { Quiz } from "../../components/Quiz/Quiz";
import { usePageTitle } from "../../hooks/usePageTitle";
import { MISSIONS } from "../../utils/constants";
import alphaImage from "../../assets/images/elements/alpha.webp";
import "./HomePage.css";

export const HomePage = () => {
  usePageTitle("APIA-IT, l’association étudiante qui rend l’IA accessible");

  return (
    <>
      <HeroPrediction />

      <section className="missions" id="missions">
        <div className="missions__inner">
          <h2 className="missions__title">
            Quatre façons de rendre l’IA accessible à tous
          </h2>
          <ul className="missions__list">
            {MISSIONS.map((mission) => (
              <li key={mission.id} className="missions__item">
                <h3 className="missions__verb">{mission.verb}</h3>
                <div>
                  <p className="missions__subject">{mission.title}</p>
                  <p className="missions__text">{mission.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="alpha">
        <img
          className="alpha__image"
          src={alphaImage}
          alt=""
          width="1280"
          height="720"
          loading="lazy"
        />
        <div className="alpha__content">
          <h2 className="alpha__title">Mission 2125</h2>
          <p className="alpha__text">
            ALPHA est une intelligence artificielle qui apprend de vos
            décisions. Convainquez-la que l’humanité mérite sa confiance dans
            notre escape game à choix multiples, où chaque réponse change la
            fin.
          </p>
          <Button to="/projets">Voir la bande-annonce</Button>
        </div>
      </section>

      <section className="reflexes">
        <div className="reflexes__inner">
          <div>
            <h2 className="reflexes__title">Vrai ou faux ?</h2>
            <p className="reflexes__text">
              Quatre idées sur l’IA à vérifier. Une minute suffit, et l’erreur
              est permise.
            </p>
          </div>
          <Quiz />
        </div>
      </section>

      <JoinBanner />
    </>
  );
};
