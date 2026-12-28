// src/components/Button/Button.jsx
import { Link } from "react-router-dom";
import "./Button.css";

// `to` pour une page du site, `href` pour un lien externe ou un e-mail.
export const Button = ({ to, href, variant = "primary", tabIndex, children }) => {
  const className = `button button--${variant}`;

  if (to) {
    return (
      <Link to={to} className={className} tabIndex={tabIndex}>
        {children}
      </Link>
    );
  }

  const isExternal = href.startsWith("http");
  return (
    <a
      href={href}
      className={className}
      tabIndex={tabIndex}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
    >
      {children}
    </a>
  );
};
