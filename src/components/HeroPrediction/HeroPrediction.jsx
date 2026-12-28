// src/components/HeroPrediction/HeroPrediction.jsx
import { useId } from "react";
import { Button } from "../Button/Button";
import { MISSIONS } from "../../utils/constants";
import "./HeroPrediction.css";

// Le titre se complète comme le ferait une IA : plusieurs mots possibles,
// chacun avec sa probabilité. Chaque mot correspond à une mission.
// `isCopy` : la copie du bas de page reste cliquable, mais hors du clavier.
export const HeroPrediction = ({ selected, onSelect, isCopy = false }) => {
  const demoTitleId = useId();
  const tabIndex = isCopy ? -1 : undefined;

  return (
    <section className="hero">
      <div className="hero__inner">
        <h1 className="hero__title">
          L’IA, ça se <span className="hero__word">{selected.word}.</span>
        </h1>

        <div className="hero__intro">
          <p className="hero__lead" aria-live={isCopy ? undefined : "polite"}>
            {selected.short}
          </p>
          <div className="hero__actions">
            <Button to="/#missions" tabIndex={tabIndex}>Découvrir nos missions</Button>
            <Button to="/contact" variant="outline" tabIndex={tabIndex}>
              Nous rejoindre
            </Button>
          </div>
        </div>

        <div className="hero__demo">
          <p className="hero__demo-title" id={demoTitleId}>
            Choisissez le mot suivant, comme le ferait une IA
          </p>
          <div
            className="hero__options"
            role="group"
            aria-labelledby={demoTitleId}
          >
            {MISSIONS.map((mission) => (
              <button
                key={mission.id}
                type="button"
                className="hero__option"
                aria-pressed={mission.id === selected.id}
                onClick={() => onSelect(mission)}
                tabIndex={tabIndex}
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
