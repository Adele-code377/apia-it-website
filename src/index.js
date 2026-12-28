// src/index.js
import React from "react";
import ReactDOM from "react-dom/client";

// Polices hébergées avec le site (aucun appel à Google Fonts)
import "@fontsource-variable/saira/wdth.css";
import "@fontsource-variable/atkinson-hyperlegible-next/wght.css";

// Styles globaux, avant ceux des composants
import "./styles/variables.css";
import "./styles/global.css";

import App from "./App";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
