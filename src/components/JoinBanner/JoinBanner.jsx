// src/components/JoinBanner/JoinBanner.jsx
import { Button } from "../Button/Button";
import { SOCIAL_LINKS } from "../../utils/constants";
import "./JoinBanner.css";

// `isScene` : version transparente, posée sur le fond animé.
export const JoinBanner = ({ isScene = false }) => (
  <section className={`join ${isScene ? "join--scene" : ""}`}>
    <div className="join__inner">
      <h2 className="join__title">Envie de participer ?</h2>
      <div>
        <p className="join__text">
          Rejoignez la conversation pour suivre nos projets, proposer une idée
          ou donner un coup de main.
        </p>
        <div className="join__actions">
          <Button href={SOCIAL_LINKS.discord} variant={isScene ? "primary" : "dark"}>
            Rejoindre le Discord
          </Button>
          <Button href={SOCIAL_LINKS.whatsapp} variant={isScene ? "primary" : "dark"}>
            Rejoindre le groupe WhatsApp
          </Button>
        </div>
      </div>
    </div>
  </section>
);
