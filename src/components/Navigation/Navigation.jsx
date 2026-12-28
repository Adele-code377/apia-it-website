// src/components/Navigation/Navigation.jsx
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Button } from "../Button/Button";
import {
  ASSOCIATION_INFO,
  GAME_URL,
  NAVIGATION_ITEMS,
} from "../../utils/constants";
import monogram from "../../assets/images/logo/monogramme-apia.png";
import "./Navigation.css";

export const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setIsOpen(false), [location]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [isOpen]);

  return (
    <header className="navigation">
      <div className="navigation__inner">
        <Link
          to="/"
          className="navigation__brand"
          aria-label={`${ASSOCIATION_INFO.name}, accueil`}
        >
          <img src={monogram} alt="" width="52" height="49" />
          <span>{ASSOCIATION_INFO.name}</span>
        </Link>

        <button
          type="button"
          className="navigation__toggle"
          aria-expanded={isOpen}
          aria-controls="menu-principal"
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? "Fermer" : "Menu"}
        </button>

        <nav
          id="menu-principal"
          className={`navigation__menu ${
            isOpen ? "navigation__menu--open" : ""
          }`}
          aria-label="Navigation principale"
        >
          {NAVIGATION_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end
              className={({ isActive }) =>
                `navigation__item ${isActive ? "navigation__item--active" : ""}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="navigation__play">
          <Button href={GAME_URL}>Jouer</Button>
        </div>
      </div>
    </header>
  );
};
