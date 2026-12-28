// src/pages/AboutPage/AboutPage.jsx
import { Link } from "react-router-dom";
import { JoinBanner } from "../../components/JoinBanner/JoinBanner";
import { usePageTitle } from "../../hooks/usePageTitle";
import { ASSOCIATION_INFO } from "../../utils/constants";
import { TEAM_MEMBERS } from "../../utils/team";
import cityImage from "../../assets/images/Fonds/ville-apia.webp";
import "./AboutPage.css";

const PRINCIPLES = [
  {
    title: "Parler à tout le monde",
    text: "Pas de jargon ni de prérequis. Une notion est bien expliquée quand chacun peut la raconter à son tour.",
  },
  {
    title: "Apprendre en faisant",
    text: "Nous préférons une énigme à résoudre ensemble à une longue présentation. Le jeu donne le droit d’essayer et de se tromper.",
  },
  {
    title: "Garder l’esprit critique",
    text: "Nous ne vendons ni la peur ni le rêve. Nous montrons ce que l’IA sait faire, ses limites et les questions qu’elle pose.",
  },
];

export const AboutPage = () => {
  usePageTitle("L’association et son équipe | APIA-IT");

  return (
    <>
      <section className="about">
        <div className="about__inner">
          <div>
            <h1 className="about__title">
              Des étudiants qui ouvrent l’IA à tous
            </h1>
            <p className="about__lead">
              {ASSOCIATION_INFO.name}, {ASSOCIATION_INFO.fullName}, est une
              association étudiante installée à {ASSOCIATION_INFO.address.city}.
            </p>
            <p className="about__text">
              L’intelligence artificielle s’invite dans nos recherches, nos
              photos, nos études et notre travail, souvent sans explication.
              Nous voulons que chacun puisse la comprendre, s’en servir et la
              remettre en question.
            </p>
          </div>
          <img
            className="about__image"
            src={cityImage}
            alt="Illustration d’APIA-IT : un ordinateur entouré de circuits, au cœur d’une ville futuriste."
            width="1024"
            height="1024"
          />
        </div>
      </section>

      <section className="principles">
        <div className="principles__inner">
          <h2 className="principles__title">Ce qui guide nos actions</h2>
          <dl className="principles__list">
            {PRINCIPLES.map((principle) => (
              <div key={principle.title}>
                <dt className="principles__name">{principle.title}</dt>
                <dd>{principle.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="team" id="equipe">
        <div className="team__inner">
          <h2 className="team__title">L’équipe</h2>
          <ul className="team__list">
            {TEAM_MEMBERS.map((member) => (
              <li key={member.name} className="team__member">
                <img
                  className="team__avatar"
                  src={member.image}
                  alt=""
                  width="360"
                  height="365"
                  loading="lazy"
                />
                <h3 className="team__name">{member.name}</h3>
                <p className="team__role">{member.role}</p>
                {member.linkedin && (
                  <a
                    className="team__link"
                    href={member.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`LinkedIn de ${member.name}`}
                  >
                    LinkedIn
                  </a>
                )}
              </li>
            ))}
            <li className="team__member">
              <Link to="/contact" className="team__you">
                Et vous ?
              </Link>
              <h3 className="team__name">Votre place est ici</h3>
              <p className="team__role">Écrivez-nous pour rejoindre l’équipe</p>
            </li>
          </ul>
        </div>
      </section>

      <JoinBanner />
    </>
  );
};
