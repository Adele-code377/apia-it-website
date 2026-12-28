// src/components/HeroPrediction/HeroPrediction.jsx
import { useState } from "react";
import { Button } from "../Button/Button";
import { MISSIONS } from "../../utils/constants";
import "./HeroPrediction.css";

// Le titre se complète comme le ferait une IA : plusieurs mots possibles,
// chacun avec sa probabilité. Chaque mot correspond à une mission.
export const HeroPrediction = () => {
  const [selected, setSelected] = useState(MISSIONS[0]);

  return (
    <section className="hero">
      <div className="hero__inner">
        <h1 className="hero__title">
          L’IA, ça se <span className="hero__word">{selected.word}.</span>
        </h1>

        <div className="hero__intro">
          <p className="hero__lead" aria-live="polite">
            {selected.short}
          </p>
          <div className="hero__actions">
            <Button to="/#missions">Découvrir nos missions</Button>
            <Button to="/contact" variant="outline">
              Nous rejoindre
            </Button>
          </div>
        </div>

        <div className="hero__demo">
          <p className="hero__demo-title" id="hero-demo-title">
            Choisissez le mot suivant, comme le ferait une IA
          </p>
          <div
            className="hero__options"
            role="group"
            aria-labelledby="hero-demo-title"
          >
            {MISSIONS.map((mission) => (
              <button
                key={mission.id}
                type="button"
                className="hero__option"
                aria-pressed={mission.id === selected.id}
                onClick={() => setSelected(mission)}
                style={{ "--score": mission.score }}
              >
                <span className="hero__option-word">{mission.word}</span>
                <span className="hero__option-score">{mission.score} %</span>
              </button>
            ))}
          </div>
          <p className="hero__note">
            Pour écrire, une IA calcule la probabilité de chaque mot possible,
            puis en choisit un. Ici, les pourcentages sont donnés à titre
            d’exemple.
          </p>
        </div>
      </div>
    </section>
  );
};
