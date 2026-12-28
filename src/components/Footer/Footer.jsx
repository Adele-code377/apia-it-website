// src/components/Footer/Footer.jsx
import { Link } from "react-router-dom";
import {
  ASSOCIATION_INFO,
  NAVIGATION_ITEMS,
  SOCIAL_LINKS,
} from "../../utils/constants";
import "./Footer.css";

const NETWORKS = [
  { label: "LinkedIn", url: SOCIAL_LINKS.linkedin },
  { label: "Discord", url: SOCIAL_LINKS.discord },
  { label: "WhatsApp", url: SOCIAL_LINKS.whatsapp },
];

export const Footer = () => {
  const { name, email, address } = ASSOCIATION_INFO;

  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__about">
          <p className="footer__name">{name}</p>
          <p>
            Association étudiante de sensibilisation au numérique et à
            l’intelligence artificielle.
          </p>
        </div>

        <nav aria-label="Pied de page">
          <h2 className="footer__title">Le site</h2>
          <ul className="footer__list">
            {NAVIGATION_ITEMS.map((item) => (
              <li key={item.path}>
                <Link to={item.path}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="footer__title">Nous suivre</h2>
          <ul className="footer__list">
            {NETWORKS.map((network) => (
              <li key={network.label}>
                <a href={network.url} target="_blank" rel="noopener noreferrer">
                  {network.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="footer__title">Nous écrire</h2>
          <address className="footer__address">
            <a href={`mailto:${email}`}>{email}</a>
            <br />
            {address.street}
            <br />
            {address.zipCode} {address.city}
          </address>
        </div>
      </div>
      <p className="footer__copyright">
        © {new Date().getFullYear()} {name}
      </p>
    </footer>
  );
};
