// src/components/JoinBanner/JoinBanner.jsx
import { Button } from "../Button/Button";
import { SOCIAL_LINKS } from "../../utils/constants";
import "./JoinBanner.css";

export const JoinBanner = () => (
  <section className="join">
    <div className="join__inner">
      <h2 className="join__title">Envie de participer ?</h2>
      <div>
        <p className="join__text">
          Rejoignez la conversation pour suivre nos projets, proposer une idée
          ou donner un coup de main.
        </p>
        <div className="join__actions">
          <Button href={SOCIAL_LINKS.discord} variant="dark">
            Rejoindre le Discord
          </Button>
          <Button href={SOCIAL_LINKS.whatsapp} variant="dark">
            Rejoindre le groupe WhatsApp
          </Button>
        </div>
      </div>
    </div>
  </section>
);
