// Dossier où le jeu est installé ("" à la racine, "/escape-game" sur le site).
const BASE_JEU = new URL(".", document.currentScript.src).pathname.replace(
  /\/$/,
  "",
);

// ===== ÉTAT GLOBAL DU JEU =====
const gameState = {
  iaGoodness: 60,
  points: 0,
  currentTheme: null,
  currentEnigma: null,
  teamCountry: null,
  players: {},
  decisiveEnigmas: {
    fakeNews: null,
    data: null,
    psychology: null,
    ecology: null,
  },
  gameStarted: false,
  startTime: null,
  elapsedTime: 0,
  closes: {}, // énigmes terminées, déjà comptées : { chemin: true }
  indices: {}, // indices déjà payés : { chemin: ["1", "2"] }
};

// ===== CATALOGUE COMPLET DES ÉNIGMES =====
const ENIGMES_CATALOGUE = {
  data: 4,
  ecologie: 5,
  psychologie: 7,
  "fake-news": 5,
};

// Chemins des énigmes décisives (énigme 1 de chaque thème)
const ENIGMES_DECISIVES = {
  ecologie: `${BASE_JEU}/themes/ecologie/enigme1.html`,
  "fake-news": `${BASE_JEU}/themes/fake-news/enigme1.html`,
  psychologie: `${BASE_JEU}/themes/psychologie/enigme1.html`,
  data: `${BASE_JEU}/themes/data/enigme1.html`,
};

const TOTAL_ENIGMES = Object.values(ENIGMES_CATALOGUE).reduce(
  (sum, n) => sum + n,
  0,
);

// ===== DICTIONNAIRE ET HISTORIQUE DES ÉNIGMES =====
// { "/themes/data/enigme1.html": "non faite" | "validée" | "perdue" }
// Toujours les mêmes objets, modifiés sur place : les pages les lisent
// aussi par window.EnigmeDejaFaite et window.historiqueEnigmes.
const EnigmeDejaFaite = {};
const historiqueEnigmes = [];

function remplacerProgression(enigmes, historique) {
  Object.keys(EnigmeDejaFaite).forEach((k) => delete EnigmeDejaFaite[k]);
  Object.assign(EnigmeDejaFaite, enigmes);
  historiqueEnigmes.splice(0, historiqueEnigmes.length, ...historique);
}

// ===== SAUVEGARDE / CHARGEMENT =====
function saveGameState() {
  const saveData = {
    state: gameState,
    enigmes: EnigmeDejaFaite,
    historique: historiqueEnigmes,
    timestamp: Date.now(),
    version: "2.0",
  };
  localStorage.setItem("escape-game-apia", JSON.stringify(saveData));
}

function loadGameState() {
  const saved = localStorage.getItem("escape-game-apia");
  if (!saved) return false;

  try {
    const saveData = JSON.parse(saved);

    Object.keys(gameState).forEach((key) => {
      if (saveData.state[key] !== undefined) {
        gameState[key] = saveData.state[key];
      }
    });

    if (!gameState.players) gameState.players = {};
    remplacerProgression(saveData.enigmes || {}, saveData.historique || []);
    // Parties commencées avant l'ajout de "closes"
    Object.entries(EnigmeDejaFaite).forEach(([lien, etat]) => {
      if (etat === "validée") gameState.closes[lien] = true;
    });

    updateIaBar();
    updatePoints();
    return true;
  } catch (error) {
    console.error("❌ Erreur chargement:", error);
    return false;
  }
}

function resetGameState() {
  gameState.iaGoodness = 60;
  gameState.points = 0;
  gameState.currentTheme = null;
  gameState.currentEnigma = null;
  gameState.teamCountry = null;
  gameState.players = {};
  gameState.decisiveEnigmas = {
    fakeNews: null,
    data: null,
    psychology: null,
    ecology: null,
  };
  gameState.gameStarted = false;
  gameState.startTime = null;
  gameState.elapsedTime = 0;
  gameState.closes = {};
  gameState.indices = {};

  remplacerProgression({}, []);

  localStorage.removeItem("escape-game-apia");
}

// ===== AFFICHAGE =====
function updateIaBar() {
  const iaFill = document.getElementById("ia-fill");
  const iaPercent = document.getElementById("ia-percent");

  if (iaFill) {
    iaFill.style.width = `${gameState.iaGoodness}%`;
    if (gameState.iaGoodness < 40) {
      iaFill.style.background = "linear-gradient(90deg, #ff0000, #ff4500)";
    } else if (gameState.iaGoodness < 60) {
      iaFill.style.background = "linear-gradient(90deg, #ff8a00, #ffd700)";
    } else {
      iaFill.style.background = "linear-gradient(90deg, #00ff88, #03dac6)";
    }
  }

  if (iaPercent) {
    iaPercent.textContent = `${gameState.iaGoodness}%`;
    iaPercent.style.color =
      gameState.iaGoodness < 40
        ? "#ff4444"
        : gameState.iaGoodness < 60
          ? "#ff9800"
          : "#00c853";
  }
}

function updatePoints() {
  const pointsValue = document.getElementById("points-value");
  if (pointsValue) {
    pointsValue.textContent = gameState.points;
    pointsValue.style.transform = "scale(1.1)";
    setTimeout(() => (pointsValue.style.transform = "scale(1)"), 200);
  }
}

function showNotification(message, type = "info") {
  const existing = document.querySelector(".game-notification");
  if (existing) existing.remove();

  const icons = {
    success: "check-circle",
    error: "exclamation-circle",
    warning: "exclamation-triangle",
    info: "info-circle",
  };

  const notification = document.createElement("div");
  notification.className = `game-notification notification-${type}`;
  notification.innerHTML = `
    <div class="notification-content">
      <i class="fas fa-${icons[type] || "info-circle"}"></i>
      <span>${message}</span>
    </div>`;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.opacity = "1";
    notification.style.transform = "translateY(0)";
  }, 10);
  setTimeout(() => {
    notification.style.opacity = "0";
    notification.style.transform = "translateY(-20px)";
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// ===== MODIFICATION DE L'ÉTAT =====
window.changeIa = function (value) {
  const old = gameState.iaGoodness;
  gameState.iaGoodness = Math.max(
    0,
    Math.min(100, gameState.iaGoodness + value),
  );
  updateIaBar();
  saveGameState();
  if (Math.abs(value) >= 5) {
    showNotification(
      `Bonté IA: ${old}% → ${gameState.iaGoodness}%`,
      value > 0 ? "success" : "error",
    );
  }
  return gameState.iaGoodness;
};

window.addPoints = function (points) {
  const old = gameState.points;
  gameState.points += points;
  updatePoints();
  saveGameState();
  if (Math.abs(points) >= 5) {
    showNotification(
      `Points: ${old} → ${gameState.points}`,
      points > 0 ? "success" : "warning",
    );
  }
  return gameState.points;
};

/**
 * Met à jour l'état d'une énigme et sauvegarde + rafraîchit la barre.
 * @param {string} lienEnigme
 * @param {"validée"|"perdue"} etat
 */
window.setEnigmaState = function (lienEnigme, etat) {
  if (departEnCours || gameState.closes[lienEnigme]) return;
  EnigmeDejaFaite[lienEnigme] = etat;
  saveGameState();
  window.updateProgressBar();
};

// ===== NAVIGATION ENTRE ÉNIGMES =====

/** Retourne la liste de tous les chemins d'énigmes. */
function getAllEnigmaPaths() {
  const all = [];
  for (const [theme, count] of Object.entries(ENIGMES_CATALOGUE)) {
    for (let i = 1; i <= count; i++) {
      all.push(`${BASE_JEU}/themes/${theme}/enigme${i}.html`);
    }
  }
  return all;
}

/**
 * Choisit aléatoirement une énigme parmi celles non encore réalisées.
 * Retourne la page de fin si toutes sont terminées.
 */
function getRandomNextEnigma() {
  const all = getAllEnigmaPaths();
  const nonFaites = all.filter(
    (path) => !EnigmeDejaFaite[path] || EnigmeDejaFaite[path] === "non faite",
  );

  if (nonFaites.length === 0) return determinerFin();

  const chosen = nonFaites[Math.floor(Math.random() * nonFaites.length)];

  // L'historique est tenu par initEnigma, quand la page s'ouvre vraiment
  return chosen;
}

/** Retourne l'énigme précédente dans l'historique. */
function backEnigma() {
  const ici = historiqueEnigmes.indexOf(enigmeCourante);
  if (ici > 0) return historiqueEnigmes[ici - 1];
  return `${BASE_JEU}/game.html`;
}

/** Nombre d'énigmes validées ou perdues. */
function compterEnigmesFaites() {
  return getAllEnigmaPaths().filter(
    (path) =>
      EnigmeDejaFaite[path] === "validée" || EnigmeDejaFaite[path] === "perdue",
  ).length;
}

// ===== BARRE DE PROGRESSION =====
window.updateProgressBar = function () {
  const faites = compterEnigmesFaites();

  const pourcentage = Math.min(Math.round((faites / TOTAL_ENIGMES) * 100), 100);

  const progressFill = document.querySelector(".progress-fill");
  if (progressFill) progressFill.style.width = `${pourcentage}%`;

  const progressText = document.querySelector(
    ".progress-text span:first-child",
  );
  if (progressText) {
    progressText.textContent = `Énigme ${faites} sur ${TOTAL_ENIGMES}`;
  }
};

// ===== LOGIQUE DE FIN =====
function determinerFin() {
  const ia = gameState.iaGoodness;

  const decisivesRatees = Object.entries(ENIGMES_DECISIVES)
    .filter(([, lien]) => EnigmeDejaFaite[lien] === "perdue")
    .map(([theme]) => theme);

  const FINS_NEGATIVES = {
    ecologie: `${BASE_JEU}/themes/Les_fins/fin_negative_ecologie.html`,
    "fake-news": `${BASE_JEU}/themes/Les_fins/fin_negative_fake_news.html`,
    psychologie: `${BASE_JEU}/themes/Les_fins/fin_negative_psycho.html`,
    data: `${BASE_JEU}/themes/Les_fins/fin_negative_data.html`,
  };
  const PRIORITE = ["ecologie", "fake-news", "psychologie", "data"];

  if (ia >= 70) {
    if (decisivesRatees.length > 0)
      return `${BASE_JEU}/themes/Les_fins/fin_inter_de_base.html`;
    return `${BASE_JEU}/themes/Les_fins/fin_positive_de_base.html`;
  }

  if (ia < 40) {
    for (const theme of PRIORITE) {
      if (decisivesRatees.includes(theme)) return FINS_NEGATIVES[theme];
    }
    return `${BASE_JEU}/themes/Les_fins/fin_negative_de_base.html`;
  }

  // IA entre 40 et 70%
  for (const theme of PRIORITE) {
    if (decisivesRatees.includes(theme)) return FINS_NEGATIVES[theme];
  }
  return `${BASE_JEU}/themes/Les_fins/fin_inter_de_base.html`;
}

// ===== VALIDATION D'ÉNIGME =====
// Vrai entre la réussite et le changement de page : un second clic ne doit
// ni recompter les points ni changer le résultat.
let departEnCours = false;
window.addEventListener("pageshow", (e) => {
  if (e.persisted) departEnCours = false;
});

/**
 * Compte le résultat de l'énigme courante, tout de suite et une seule fois.
 * @param {number} points
 * @param {number} iaImpact
 * @param {string|null} [nextPage] - Page suivante : l'énigme est terminée.
 *   Sans page, l'équipe reste sur l'énigme et peut réessayer.
 * @param {number} [delai] - Temps pour lire le résultat avant de partir, en ms
 */
window.validateEnigma = function (
  points,
  iaImpact,
  nextPage = null,
  delai = 2000,
) {
  const bilan = () => ({ points: gameState.points, ia: gameState.iaGoodness });
  if (departEnCours) return bilan();
  if (nextPage) departEnCours = true;

  if (gameState.closes[enigmeCourante]) {
    showNotification("Énigme déjà comptée : le score ne change pas.", "info");
  } else {
    const iaAvant = gameState.iaGoodness;
    addPoints(points);
    changeIa(iaImpact);
    const reussie = EnigmeDejaFaite[enigmeCourante] === "validée";
    if (reussie || nextPage) cloreEnigme();

    const signe = (n) => (n > 0 ? `+${n}` : `${n}`);
    const ecart = gameState.iaGoodness - iaAvant;
    showNotification(
      `${reussie ? "✅ Énigme réussie" : "❌ Énigme échouée"} | ${signe(points)} pts` +
        (ecart ? ` | IA: ${signe(ecart)}%` : ""),
      !reussie ? "error" : points > 0 ? "success" : "warning",
    );
  }

  if (nextPage) {
    // La fin dépend de la bonté de l'IA : on la choisit après l'avoir modifiée
    const destination =
      compterEnigmesFaites() >= TOTAL_ENIGMES ? determinerFin() : nextPage;
    setTimeout(() => (window.location.href = destination), delai);
  }

  return bilan();
};

/** L'énigme courante est terminée : y revenir ne changera plus le score. */
window.cloreEnigme = function () {
  if (!enigmeCourante) return;
  gameState.closes[enigmeCourante] = true;
  saveGameState();
};

/**
 * Fait payer un indice, une seule fois par énigme.
 * @returns {boolean} faux si l'équipe renonce
 */
window.payerIndice = function (numero, cout) {
  const payes = (gameState.indices[enigmeCourante] ??= []);
  if (gameState.closes[enigmeCourante] || payes.includes(numero)) return true;
  if (!confirm(`Utiliser l'indice ${numero} ? Cela coûtera ${cout} points.`))
    return false;
  payes.push(numero);
  addPoints(-cout);
  return true;
};

// ===== RÉSULTAT DE L'ÉNIGME COURANTE =====
let enigmeCourante = null; // définie par initEnigma

/** À appeler dès que le résultat est connu, avant getRandomNextEnigma. */
window.marquerEnigme = function (etat) {
  if (enigmeCourante) window.setEnigmaState(enigmeCourante, etat);
};

// ===== INITIALISATION COMMUNE DES ÉNIGMES =====
/**
 * À appeler au DOMContentLoaded de chaque énigme.
 * Centralise : chargement de l'état, enregistrement de l'énigme,
 * barre de progression, et listeners navigation (back / home / skip).
 *
 * @param {string} [cheminEnigme] - Optionnel, défaut: window.location.pathname
 * @returns {string} Le chemin de l'énigme courante
 */
window.initEnigma = function (cheminEnigme) {
  let path = cheminEnigme || decodeURI(window.location.pathname);
  // Certains hébergeurs retirent ".html" de l'adresse
  if (!path.endsWith(".html")) path += ".html";
  enigmeCourante = path;

  loadGameState();

  // Enregistrer l'énigme si absente du dictionnaire
  if (!(path in EnigmeDejaFaite)) {
    EnigmeDejaFaite[path] = "non faite";
  }
  if (!historiqueEnigmes.includes(path)) historiqueEnigmes.push(path);
  saveGameState();

  window.updateProgressBar();

  // --- Bouton Accueil ---
  const btnHome = document.getElementById("btn-home");
  if (btnHome) {
    const fresh = btnHome.cloneNode(true);
    btnHome.parentNode.replaceChild(fresh, btnHome);
    fresh.addEventListener("click", () => {
      if (confirm("Retourner à l'accueil ? La progression sera sauvegardée.")) {
        saveGameState();
        window.location.href = `${BASE_JEU}/index.html`;
      }
    });
  }

  // --- Bouton Retour ---
  const btnBack = document.getElementById("btn-back");
  if (btnBack) {
    const fresh = btnBack.cloneNode(true);
    btnBack.parentNode.replaceChild(fresh, btnBack);
    fresh.addEventListener("click", () => {
      if (confirm("Retourner à l'énigme précédente ?")) {
        window.location.href = backEnigma();
      }
    });
  }

  // --- Bouton Sauter ---
  const btnSkip = document.getElementById("btn-skip");
  if (btnSkip) {
    const fresh = btnSkip.cloneNode(true);
    btnSkip.parentNode.replaceChild(fresh, btnSkip);
    fresh.addEventListener("click", () => {
      if (departEnCours) return;
      const etat = EnigmeDejaFaite[path] || "non faite";

      if (etat === "validée" || etat === "perdue") {
        // Déjà réalisée → sans pénalité
        if (confirm("Passer à l'énigme suivante ?")) {
          window.location.href = getRandomNextEnigma();
        }
      } else {
        // Pas encore faite → pénalité
        if (confirm("Sauter cette énigme ? Vous perdrez 10 points.")) {
          window.addPoints(-10);
          window.setEnigmaState(path, "perdue");
          window.location.href = getRandomNextEnigma();
        }
      }
    });
  }

  return path;
};

// ===== UTILITAIRES =====
window.checkCredentials = function (role) {
  if (!gameState.players)
    return { success: false, error: "Aucun rôle configuré" };
  const playerData = gameState.players[role];
  if (!playerData)
    return { success: false, error: `Rôle ${role} non configuré` };
  if (!playerData.name || !playerData.password)
    return { success: false, error: "Configuration incomplète" };
  return {
    success: true,
    name: playerData.name,
    password: playerData.password,
    playerData,
  };
};

function checkGameCompletion() {
  if (!gameState.players) return false;
  const configured = Object.values(gameState.players).filter(
    (p) => p?.name && p?.password,
  ).length;
  return gameState.teamCountry && configured === 3;
}

// ===== TIMER =====
function startGameTimer() {
  if (!gameState.startTime) gameState.startTime = Date.now();

  const interval = setInterval(() => {
    if (!gameState.gameStarted) {
      clearInterval(interval);
      return;
    }
    const elapsed = Math.floor((Date.now() - gameState.startTime) / 1000);
    gameState.elapsedTime = elapsed;

    const display = document.getElementById("game-timer");
    if (display) {
      const h = Math.floor(elapsed / 3600)
        .toString()
        .padStart(2, "0");
      const m = Math.floor((elapsed % 3600) / 60)
        .toString()
        .padStart(2, "0");
      const s = (elapsed % 60).toString().padStart(2, "0");
      display.textContent = `${h}:${m}:${s}`;
    }
    if (elapsed % 30 === 0) saveGameState();
  }, 1000);
}

function startGameMission() {
  // Revenir à la configuration en cours de partie ne remet pas le chrono à zéro
  if (!gameState.gameStarted || !gameState.startTime)
    gameState.startTime = Date.now();
  gameState.gameStarted = true;
  startGameTimer();
  saveGameState();
}

// ===== CONTRÔLES VIDÉO =====
function initVideoControls() {
  const video = document.getElementById("teaser-video");
  if (!video) return;

  const playPauseBtn = document.getElementById("play-pause");
  const muteUnmuteBtn = document.getElementById("mute-unmute");
  const fullscreenBtn = document.getElementById("fullscreen");

  if (playPauseBtn) {
    playPauseBtn.addEventListener("click", () => {
      if (video.paused) {
        video.play();
        playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
      } else {
        video.pause();
        playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
      }
    });
  }
  if (muteUnmuteBtn) {
    muteUnmuteBtn.addEventListener("click", () => {
      video.muted = !video.muted;
      muteUnmuteBtn.innerHTML = video.muted
        ? '<i class="fas fa-volume-mute"></i>'
        : '<i class="fas fa-volume-up"></i>';
    });
  }
  if (fullscreenBtn) {
    fullscreenBtn.addEventListener("click", () => {
      if (!document.fullscreenElement)
        video.requestFullscreen().catch(console.error);
      else document.exitFullscreen();
    });
  }

  video.addEventListener("play", () => {
    if (playPauseBtn) playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
  });
  video.addEventListener("pause", () => {
    if (playPauseBtn) playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
  });
}

// ===== RESET AUTO SI INACTIVITÉ (> 10 min sur la page d'accueil) =====
function checkForGameReset() {
  const isHome =
    window.location.pathname.includes("index.html") ||
    window.location.pathname.endsWith("/") ||
    window.location.pathname === "";

  if (!isHome) return;

  const saved = localStorage.getItem("escape-game-apia");
  if (!saved) return;

  try {
    const saveData = JSON.parse(saved);
    if (Date.now() - saveData.timestamp > 10 * 60 * 1000) {
      resetGameState();
    }
  } catch (e) {
    console.error("Erreur vérification reset:", e);
  }
}

// ===== INITIALISATION GLOBALE (pages non-énigme) =====
document.addEventListener("DOMContentLoaded", function () {
  checkForGameReset();
  loadGameState();

  const iaFill = document.getElementById("ia-fill");
  const pointsValue = document.getElementById("points-value");
  if (iaFill) updateIaBar();
  if (pointsValue) updatePoints();

  // Bouton reset (accueil)
  const resetBtn = document.getElementById("reset-game");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      if (
        confirm(
          "⚠️ Réinitialiser la partie ?\n\n• Points perdus\n• Rôles effacés\n• Progression réinitialisée\n• Bonté IA → 60%",
        )
      ) {
        resetGameState();
        showNotification("✅ Partie réinitialisée !", "success");
        setTimeout(() => window.location.reload(), 1000);
      }
    });
  }

  // Bouton démarrer (accueil)
  const startBtn = document.getElementById("start-game");
  if (startBtn) {
    startBtn.addEventListener("click", () => {
      // Partie précédente terminée : on repart de zéro
      if (compterEnigmesFaites() >= TOTAL_ENIGMES) resetGameState();
      saveGameState();
      window.location.href = "game.html";
    });
  }

  // Cartes de thèmes
  document.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("click", function () {
      const theme = this.dataset.theme;
      const names = {
        "fake-news": "Fake News & Désinformation",
        data: "Data & Pouvoir",
        psychologie: "Psychologie & Manipulation",
        ecologie: "Écologie & Effondrement",
      };
      alert(`Thème : ${names[theme] || theme}\n\nDisponible pendant le jeu.`);
    });
  });

  if (gameState.gameStarted && gameState.startTime) startGameTimer();

  setInterval(saveGameState, 30000);
  initVideoControls();
});

// ===== EXPORTS GLOBAUX =====
window.gameState = gameState;
window.saveGameState = saveGameState;
window.loadGameState = loadGameState;
window.resetGameState = resetGameState;
window.startGameMission = startGameMission;
window.checkGameCompletion = checkGameCompletion;
window.checkCredentials = checkCredentials;
window.EnigmeDejaFaite = EnigmeDejaFaite;
window.historiqueEnigmes = historiqueEnigmes;
window.getRandomNextEnigma = getRandomNextEnigma;
window.backEnigma = backEnigma;
window.determinerFin = determinerFin;
