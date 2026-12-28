// src/pages/ContactPage/ContactPage.jsx
import { Button } from "../../components/Button/Button";
import { usePageTitle } from "../../hooks/usePageTitle";
import { ASSOCIATION_INFO, SOCIAL_LINKS } from "../../utils/constants";
import "./ContactPage.css";

const REASONS = [
  {
    title: "Organiser un atelier",
    text: "Dites-nous pour quel public, où et vers quelle date.",
    subject: "Organiser un atelier avec APIA-IT",
    action: "Proposer un atelier",
  },
  {
    title: "Rejoindre l’association",
    text: "Présentez-vous en quelques lignes et dites-nous ce qui vous attire.",
    subject: "Rejoindre APIA-IT",
    action: "Se présenter",
  },
  {
    title: "Parler d’autre chose",
    text: "Une question, un partenariat, une idée : racontez-nous.",
    subject: "Question pour APIA-IT",
    action: "Poser une question",
  },
];

export const ContactPage = () => {
  usePageTitle("Contacter APIA-IT");
  const { email, address, name } = ASSOCIATION_INFO;

  return (
    <>
      <section className="contact" data-scene="envelope">
        <div className="contact__inner">
          <h1 className="contact__title">Écrivez-nous</h1>
          <a className="contact__email" href={`mailto:${email}`}>
            {email}
          </a>

          <ul className="contact__reasons">
            {REASONS.map((reason) => (
              <li key={reason.title} className="contact__reason">
                <h2 className="contact__reason-title">{reason.title}</h2>
                <p className="contact__reason-text">{reason.text}</p>
                <Button
                  href={`mailto:${email}?subject=${encodeURIComponent(
                    reason.subject
                  )}`}
                  variant="outline"
                >
                  {reason.action}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="places">
        <div className="places__inner">
          <div>
            <h2 className="places__title">Discuter en direct</h2>
            <p className="places__text">
              Nos groupes sont ouverts à celles et ceux qui veulent suivre les
              projets ou y participer.
            </p>
            <div className="places__actions">
              <Button href={SOCIAL_LINKS.discord} variant="dark">
                Discord
              </Button>
              <Button href={SOCIAL_LINKS.whatsapp} variant="dark">
                WhatsApp
              </Button>
              <Button href={SOCIAL_LINKS.linkedin} variant="dark">
                LinkedIn
              </Button>
            </div>
          </div>
          <div>
            <h2 className="places__title">Adresse postale</h2>
            <address className="places__address">
              {name}
              <br />
              {address.street}
              <br />
              {address.zipCode} {address.city}
              <br />
              {address.country}
            </address>
          </div>
        </div>
      </section>
    </>
  );
};
