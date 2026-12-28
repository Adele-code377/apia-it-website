// Dossier où le jeu est installé ("" à la racine, "/escape-game" sur le site).
const BASE_JEU = new URL(".", document.currentScript.src).pathname.replace(/\/$/, "");

// ===== ÉTAT GLOBAL DU JEU =====
const gameState = {
  iaGoodness: 60, // % de bonté de l'IA
  points: 0, // Points totaux
  currentTheme: null, // Thème actuel
  currentEnigma: null, // Énigme actuelle
  teamCountry: null, // Pays choisi
  players: {}, // Joueurs configurés
  decisiveEnigmas: {
    // Succès/échecs des énigmes décisives
    fakeNews: null,
    data: null,
    psychology: null,
    ecology: null,
  },
  gameStarted: false, // Si la mission a démarré
  startTime: null, // Timestamp du début
  elapsedTime: 0, // Temps écoulé en secondes
};

// ===== SAUVEGARDE AUTOMATIQUE =====
function saveGameState() {
  const saveData = {
    state: gameState,
    timestamp: Date.now(),
    version: "1.0",
  };
  localStorage.setItem("escape-game-apia", JSON.stringify(saveData));
  console.log("⏺️ Progression sauvegardée", gameState);
}

function loadGameState() {
  const saved = localStorage.getItem("escape-game-apia");
  if (saved) {
    try {
      const saveData = JSON.parse(saved);

      // Remplacer complètement l'état actuel par l'état sauvegardé
      Object.keys(gameState).forEach((key) => {
        if (saveData.state[key] !== undefined) {
          gameState[key] = saveData.state[key];
        }
      });

      // S'assurer que players existe (pour compatibilité)
      if (!gameState.players) {
        gameState.players = {};
      }

      updateIaBar();
      updatePoints();
      console.log("⏮️ Progression chargée", gameState.players);
      return true;
    } catch (error) {
      console.error("❌ Erreur lors du chargement:", error);
      return false;
    }
  }
  return false;
}

// ===== RÉINITIALISATION DU JEU =====
function resetGameState() {
  const oldState = { ...gameState };
  console.log("🔄 Réinitialisation de l'état. Ancien état:", oldState);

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

  // Réinitialiser aussi le dictionnaire des énigmes et l'historique
  EnigmeDejaFaite = {};
  historiqueEnigmes = [];
  retourArriere = 0;

  saveGameState();
  localStorage.removeItem("escape-game-apia");
  console.log("✅ État du jeu réinitialisé avec succès");

  return true;
}

// ===== FONCTIONS D'AFFICHAGE =====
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
    setTimeout(() => {
      pointsValue.style.transform = "scale(1)";
    }, 200);
  }
}

// ===== FONCTIONS DE MODIFICATION =====
window.changeIa = function (value) {
  const oldValue = gameState.iaGoodness;
  gameState.iaGoodness = Math.max(
    0,
    Math.min(100, gameState.iaGoodness + value),
  );

  updateIaBar();
  saveGameState();

  if (Math.abs(value) >= 5) {
    showNotification(
      `Bonté IA: ${oldValue}% → ${gameState.iaGoodness}%`,
      value > 0 ? "success" : "error",
    );
  }

  return gameState.iaGoodness;
};

window.addPoints = function (points) {
  const oldPoints = gameState.points;
  gameState.points += points;

  updatePoints();
  saveGameState();

  if (Math.abs(points) >= 5) {
    showNotification(
      `Points: ${oldPoints} → ${gameState.points}`,
      points > 0 ? "success" : "warning",
    );
  }

  return gameState.points;
};

// ===== NAVIGATION ENTRE LES ÉNIGMES =====

/**
 * Dictionnaire des énigmes visitées.
 * Structure : { "/themes/data/enigme1.html": "non faite" | "validée" | "perdue" }
 */
let EnigmeDejaFaite = {};

/**
 * Historique ordonné des énigmes visitées (pour le retour arrière).
 */
let historiqueEnigmes = [];

let retourArriere = 0;

/**
 * Retourne le lien vers la prochaine énigme non visitée,
 * ou "/index.html" si 12 énigmes ont déjà été faites.
 */
function getRandomNextEnigma(dictionnaire) {
  const enigmas = {
    data: 4,
    ecologie: 2,
    psychologie: 6,
    "fake-news": 3,
  };

  const themes = Object.keys(enigmas);
  const randomTheme = themes[Math.floor(Math.random() * themes.length)];
  const maxNumber = enigmas[randomTheme];
  const randomNumber = Math.floor(Math.random() * maxNumber) + 1;

  const lienEnigme = `${BASE_JEU}/themes/${randomTheme}/enigme${randomNumber}.html`;

  if (retourArriere === 0) {
    const enigmesFaites = Object.keys(dictionnaire).length;

    if (!(lienEnigme in dictionnaire)) {
      // Nouvelle énigme : on l'ajoute avec l'état "non faite"
      dictionnaire[lienEnigme] = "non faite";
      historiqueEnigmes.push(lienEnigme);
      return lienEnigme;
    } else if (enigmesFaites >= 12) {
      return `${BASE_JEU}/index.html`;
    } else {
      // Déjà visitée, on relance
      return getRandomNextEnigma(dictionnaire);
    }
  } else {
    retourArriere = 0;
    return historiqueEnigmes[historiqueEnigmes.length - 1];
  }
}

/**
 * Retourne le lien vers l'énigme précédente.
 */
function backEnigma(dictionnaire) {
  if (historiqueEnigmes.length > 1) {
    retourArriere = 1;
    return historiqueEnigmes[historiqueEnigmes.length - 2];
  } else {
    return `${BASE_JEU}/game.html`;
  }
}

/**
 * Met à jour l'état d'une énigme dans le dictionnaire.
 * @param {string} lienEnigme - Le chemin de l'énigme (ex: window.location.pathname)
 * @param {string} etat - "validée" ou "perdue"
 */
window.setEnigmaState = function (lienEnigme, etat) {
  EnigmeDejaFaite[lienEnigme] = etat;
  console.log(`📋 État énigme mis à jour : ${lienEnigme} → ${etat}`);
};

// ===== FONCTIONS POUR LES ÉNIGMES =====
window.validateEnigma = function (points, iaImpact, nextPage = null) {
  addPoints(points);
  changeIa(iaImpact);

  const message =
    points > 0
      ? `✅ Énigme réussie !\n+${points} points\nIA: ${iaImpact > 0 ? "+" : ""}${iaImpact}%`
      : `❌ Énigme échouée\n${points} points\nIA: ${iaImpact > 0 ? "+" : ""}${iaImpact}%`;

  showNotification(message, points > 0 ? "success" : "error");

  if (nextPage) {
    setTimeout(() => {
      window.location.href = nextPage;
    }, 2000);
  }

  return { points: gameState.points, ia: gameState.iaGoodness };
};

// ===== FONCTIONS DE GESTION DU TEMPS =====
function startGameTimer() {
  if (!gameState.startTime) {
    gameState.startTime = Date.now();
  }

  const timerInterval = setInterval(() => {
    if (!gameState.gameStarted) {
      clearInterval(timerInterval);
      return;
    }

    const elapsed = Math.floor((Date.now() - gameState.startTime) / 1000);
    gameState.elapsedTime = elapsed;

    const timerDisplay = document.getElementById("game-timer");
    if (timerDisplay) {
      const hours = Math.floor(elapsed / 3600);
      const minutes = Math.floor((elapsed % 3600) / 60);
      const seconds = elapsed % 60;

      timerDisplay.textContent = `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
    }

    if (elapsed % 30 === 0) {
      saveGameState();
    }
  }, 1000);
}

function startGameMission() {
  gameState.gameStarted = true;
  gameState.startTime = Date.now();
  startGameTimer();
  saveGameState();

  console.log("🚀 Mission démarrée à", new Date().toLocaleTimeString());
}

// ===== FONCTION POUR VÉRIFIER LES IDENTIFIANTS DANS LES ÉNIGMES =====
window.checkCredentials = function (role) {
  if (!window.gameState) {
    console.error("❌ gameState non défini");
    return { success: false, error: "Erreur système" };
  }

  if (!window.gameState.players) {
    console.error("❌ players non défini");
    return { success: false, error: "Aucun rôle configuré" };
  }

  const playerData = window.gameState.players[role];
  if (!playerData) {
    console.error(`❌ Rôle ${role} non configuré`);
    return { success: false, error: `Le rôle ${role} n'est pas configuré` };
  }

  if (!playerData.name || !playerData.password) {
    console.error(`❌ Rôle ${role} mal configuré:`, playerData);
    return { success: false, error: "Configuration incomplète" };
  }

  return {
    success: true,
    name: playerData.name,
    password: playerData.password,
    playerData: playerData,
  };
};

// ===== FONCTIONS UTILITAIRES =====
function showNotification(message, type = "info") {
  const existing = document.querySelector(".game-notification");
  if (existing) existing.remove();

  const notification = document.createElement("div");
  notification.className = `game-notification notification-${type}`;
  notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${
              type === "success"
                ? "check-circle"
                : type === "error"
                  ? "exclamation-circle"
                  : type === "warning"
                    ? "exclamation-triangle"
                    : "info-circle"
            }"></i>
            <span>${message}</span>
        </div>
    `;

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

function checkGameCompletion() {
  if (!gameState.players) return false;

  const configuredRoles = Object.values(gameState.players).filter(
    (p) => p && p.name && p.password,
  ).length;

  return gameState.teamCountry && configuredRoles === 3;
}

// ===== GESTION DE LA RÉINITIALISATION =====
function checkForGameReset() {
  if (
    window.location.pathname.includes("index.html") ||
    window.location.pathname.endsWith("/") ||
    window.location.pathname === ""
  ) {
    const saved = localStorage.getItem("escape-game-apia");
    if (saved) {
      try {
        const saveData = JSON.parse(saved);
        const timeSinceLastPlay = Date.now() - saveData.timestamp;
        const tenMinutes = 10 * 60 * 1000;

        if (timeSinceLastPlay > tenMinutes) {
          resetGameState();
          console.log(
            "🔄 Partie réinitialisée automatiquement (inactivité > 10min)",
          );
        }
      } catch (error) {
        console.error("Erreur lors de la vérification:", error);
      }
    }
  }
}

// ===== CONTROLES VIDEO TEASER =====
function initVideoControls() {
  const video = document.getElementById("teaser-video");
  const playPauseBtn = document.getElementById("play-pause");
  const muteUnmuteBtn = document.getElementById("mute-unmute");
  const fullscreenBtn = document.getElementById("fullscreen");

  if (!video) return;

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
      if (!document.fullscreenElement) {
        video.requestFullscreen().catch((err) => {
          console.log(`Erreur fullscreen: ${err.message}`);
        });
      } else {
        document.exitFullscreen();
      }
    });
  }

  video.addEventListener("play", () => {
    if (playPauseBtn) playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
  });

  video.addEventListener("pause", () => {
    if (playPauseBtn) playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
  });

  video.addEventListener("waiting", () => {
    video.style.opacity = "0.7";
  });

  video.addEventListener("canplay", () => {
    video.style.opacity = "1";
  });
}

// ===== INITIALISATION =====
document.addEventListener("DOMContentLoaded", function () {
  console.log("🎮 Initialisation du jeu...");

  checkForGameReset();
  loadGameState();

  const iaFill = document.getElementById("ia-fill");
  const pointsValue = document.getElementById("points-value");
  const btnBack = document.getElementById("btn-back");
  const btnHome = document.getElementById("btn-home");
  const btnSkip = document.getElementById("btn-skip");
  const startBtn = document.getElementById("start-game");
  const themeCards = document.querySelectorAll(".card");
  const resetBtn = document.getElementById("reset-game");

  if (iaFill) updateIaBar();
  if (pointsValue) updatePoints();

  // ===== BOUTON DE RÉINITIALISATION =====
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      if (
        confirm(
          "⚠️ ÊTES-VOUS SÛR DE VOULOIR RÉINITIALISER ?\n\n" +
            "• Tous les points seront perdus\n" +
            "• Tous les rôles configurés seront effacés\n" +
            "• La progression des énigmes sera réinitialisée\n" +
            "• La bonté de l'IA reviendra à 60%",
        )
      ) {
        resetGameState();
        showNotification("✅ Partie réinitialisée avec succès !", "success");
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
    });
  }

  // ===== NAVIGATION GÉNÉRALE =====
  if (btnBack) {
    btnBack.addEventListener("click", () => {
      if (confirm("Retourner à la page précédente ?")) {
        window.location.href = backEnigma(EnigmeDejaFaite);
      }
    });
  }

  if (btnHome) {
    btnHome.addEventListener("click", () => {
      if (confirm("Retourner à l'accueil ? La progression sera sauvegardée.")) {
        saveGameState();
        window.location.href = "index.html";
      }
    });
  }

  // ===== BOUTON SAUTER - LOGIQUE SELON L'ÉTAT DE L'ÉNIGME =====
  if (btnSkip) {
    btnSkip.addEventListener("click", () => {
      const enigmeActuelle = window.location.pathname;
      const etat = EnigmeDejaFaite[enigmeActuelle] || "non faite";

      if (etat === "validée" || etat === "perdue") {
        // Énigme déjà réalisée (réussie ou ratée) → pas de pénalité
        if (confirm("Passer à l'énigme suivante ?")) {
          window.location.href = getRandomNextEnigma(EnigmeDejaFaite);
        }
      } else {
        // Énigme non faite → pénalité de 10 points
        if (confirm("Sauter cette énigme ? Vous perdrez 10 points.")) {
          addPoints(-10);
          // Marquer l'énigme comme "perdue" puisqu'on la saute sans la faire
          EnigmeDejaFaite[enigmeActuelle] = "perdue";
          saveGameState();
          window.location.href = getRandomNextEnigma(EnigmeDejaFaite);
        }
      }
    });
  }

  // ===== DÉMARRER LE JEU (page index.html) =====
  if (startBtn) {
    startBtn.addEventListener("click", () => {
      if (Object.keys(gameState.players).length > 0) {
        if (
          confirm(
            "Une partie est déjà en cours. Voulez-vous :\n\n" +
              "1. Continuer la partie existante\n" +
              "2. Recommencer une nouvelle partie",
          )
        ) {
          const choice = prompt(
            "Entrez 1 pour continuer, 2 pour recommencer :",
          );
          if (choice === "2") {
            resetGameState();
          }
        }
      }

      saveGameState();
      window.location.href = "game.html";
    });
  }

  // ===== CARTES DES THÈMES (page index.html) =====
  if (themeCards.length > 0) {
    themeCards.forEach((card) => {
      card.addEventListener("click", function () {
        const theme = this.dataset.theme;
        const themeNames = {
          "fake-news": "Fake News & Désinformation",
          data: "Data & Pouvoir",
          psychologie: "Psychologie & Manipulation",
          ecologie: "Écologie & Effondrement",
        };

        alert(
          `Thème : ${themeNames[theme] || theme}\n\nCette fonctionnalité sera disponible pendant le jeu.`,
        );
      });
    });
  }

  // ===== TIMER AUTOMATIQUE (si jeu en cours) =====
  if (gameState.gameStarted && gameState.startTime) {
    startGameTimer();
  }

  // ===== SAUVEGARDE AUTOMATIQUE TOUTES LES 30 SECONDES =====
  setInterval(saveGameState, 30000);

  // ===== INITIALISATION DES CONTRÔLES VIDÉO =====
  initVideoControls();

  console.log("État du jeu actuel:", gameState);
});

// ===== BARRE DE PROGRESSION DES ÉNIGMES =====

/**
 * Chemins des énigmes décisives (énigme 1 de chaque thème).
 * Utilisés pour déterminer la fin spécifique.
 */
const ENIGMES_DECISIVES = {
  ecologie: `${BASE_JEU}/themes/ecologie/enigme1.html`,
  "fake-news": `${BASE_JEU}/themes/fake-news/enigme1.html`,
  psychologie: `${BASE_JEU}/themes/psychologie/enigme1.html`,
  data: `${BASE_JEU}/themes/data/enigme1.html`,
};

/**
 * Détermine la page de fin en fonction de :
 * - la bonté de l'IA (gameState.iaGoodness)
 * - l'état des énigmes décisives (EnigmeDejaFaite)
 */
function determinerFin() {
  const ia = gameState.iaGoodness;

  // Identifier les énigmes décisives ratées
  const decisivesRatees = Object.entries(ENIGMES_DECISIVES)
    .filter(([theme, lien]) => EnigmeDejaFaite[lien] === "perdue")
    .map(([theme]) => theme);

  console.log(
    `🏁 Fin : IA=${ia}% | Décisives ratées : [${decisivesRatees.join(", ")}]`,
  );

  // IA >= 70% : fin positive de base
  // SAUF si une ou plusieurs décisives sont ratées → fin intermédiaire
  if (ia >= 70) {
    if (decisivesRatees.length > 0) {
      return `${BASE_JEU}/themes/Les_fins/fin_inter_de_base.html`;
    }
    return `${BASE_JEU}/themes/Les_fins/fin_positive_de_base.html`;
  }

  // IA < 40% : fin négative
  // Priorité des fins spécifiques : écologie > fake-news > psychologie > data
  if (ia < 40) {
    const priorite = ["ecologie", "fake-news", "psychologie", "data"];
    for (const theme of priorite) {
      if (decisivesRatees.includes(theme)) {
        const fins = {
          ecologie: `${BASE_JEU}/themes/Les_fins/fin_negative_ecologie.html`,
          "fake-news": `${BASE_JEU}/themes/Les_fins/fin_negative_fake_news.html`,
          psychologie: `${BASE_JEU}/themes/Les_fins/fin_negative_psycho.html`,
          data: `${BASE_JEU}/themes/Les_fins/fin_negative_data.html`,
        };
        return fins[theme];
      }
    }
    return `${BASE_JEU}/themes/Les_fins/fin_negative_de_base.html`;
  }

  // IA entre 40% et 70% : fin intermédiaire
  // Avec éventuellement des fins spécifiques négatives si décisives ratées
  if (decisivesRatees.length > 0) {
    const priorite = ["ecologie", "fake-news", "psychologie", "data"];
    for (const theme of priorite) {
      if (decisivesRatees.includes(theme)) {
        const fins = {
          ecologie: `${BASE_JEU}/themes/Les_fins/fin_negative_ecologie.html`,
          "fake-news": `${BASE_JEU}/themes/Les_fins/fin_negative_fake_news.html`,
          psychologie: `${BASE_JEU}/themes/Les_fins/fin_negative_psycho.html`,
          data: `${BASE_JEU}/themes/Les_fins/fin_negative_data.html`,
        };
        return fins[theme];
      }
    }
  }
  return `${BASE_JEU}/themes/Les_fins/fin_inter_de_base.html`;
}

/**
 * Calcule le nombre d'énigmes "faites" (validées ou perdues) dans le dictionnaire.
 * Met à jour la barre de progression et le texte associé.
 * Redirige vers la fin appropriée si toutes les énigmes sont complétées.
 * @param {number} total - Nombre total d'énigmes (par défaut 15)
 */
window.updateProgressBar = function (total = 15) {
  const faites = Object.values(EnigmeDejaFaite).filter(
    (etat) => etat === "validée" || etat === "perdue",
  ).length;

  const pourcentage = Math.min(Math.round((faites / total) * 100), 100);

  // Mettre à jour la barre
  const progressFill = document.querySelector(".progress-fill");
  if (progressFill) {
    progressFill.style.width = `${pourcentage}%`;
  }

  // Mettre à jour le texte
  const progressText = document.querySelector(
    ".progress-text span:first-child",
  );
  if (progressText) {
    progressText.textContent = `Énigme ${faites} sur ${total}`;
  }

  console.log(
    `📊 Progression : ${faites}/${total} énigmes faites (${pourcentage}%)`,
  );

  // Toutes les énigmes sont faites → rediriger vers la fin
  if (faites >= total) {
    const pageFin = determinerFin();
    console.log(
      `🏁 Toutes les énigmes terminées ! Redirection vers : ${pageFin}`,
    );
    showNotification(
      "🏁 Mission terminée ! Calcul du résultat final...",
      "success",
    );
    setTimeout(() => {
      window.location.href = pageFin;
    }, 2500);
  }
};

// ===== EXPORT POUR LES AUTRES FICHIERS JS =====
window.gameState = gameState;
window.saveGameState = saveGameState;
window.loadGameState = loadGameState;
window.startGameMission = startGameMission;
window.checkGameCompletion = checkGameCompletion;
window.resetGameState = resetGameState;
window.checkCredentials = checkCredentials;
window.EnigmeDejaFaite = EnigmeDejaFaite;
window.historiqueEnigmes = historiqueEnigmes;
