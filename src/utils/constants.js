// src/utils/constants.js
// Tous les textes et liens partagés du site se modifient ici.

export const ASSOCIATION_INFO = {
  name: "APIA-IT",
  fullName: "Association pour l’Information et l’Intelligence Artificielle",
  email: "apia.it.fr@gmail.com",
  address: {
    street: "8 rue Pierre de Coubertin",
    city: "Pontoise",
    zipCode: "95300",
    country: "France",
  },
};

export const SOCIAL_LINKS = {
  linkedin: "https://linkedin.com/company/apia-it",
  whatsapp: "https://chat.whatsapp.com/H2IK334mkJT3m3o85Vyi0q",
  discord: "https://discord.gg/aPjEeJrC2",
};

// Le jeu est un site à part, dans public/escape-game : il s’ouvre par un lien
// normal, pas par une route React.
export const GAME_URL = `${process.env.PUBLIC_URL}/escape-game/index.html`;

export const NAVIGATION_ITEMS = [
  { label: "Accueil", path: "/" },
  { label: "L’association", path: "/association" },
  { label: "Projets", path: "/projets" },
  { label: "Contact", path: "/contact" },
];

// Les quatre missions. `word` complète le titre de l’accueil (« L’IA, ça se… »),
// `score` est le pourcentage illustratif affiché dans la démonstration et
// `scene` la forme du fond animé (voir components/ParticleField/shapes.js).
export const MISSIONS = [
  {
    id: "comprendre",
    scene: "network",
    word: "comprend",
    score: 41,
    verb: "Comprendre",
    title: "Les enjeux du numérique, pour toutes les générations",
    short:
      "Nous aidons toutes les générations à prendre en main les outils numériques et à en saisir les enjeux.",
    description:
      "Nous accompagnons petits et grands dans la découverte des outils numériques. Les notions techniques deviennent claires, et chacun repart avec de quoi utiliser Internet de façon plus sûre et plus responsable.",
  },
  {
    id: "verifier",
    scene: "eye",
    word: "vérifie",
    score: 27,
    verb: "Vérifier",
    title: "Les infox, avant de les partager",
    short:
      "Nous entraînons le public à repérer les infox, à remonter aux sources et à prendre du recul.",
    description:
      "Texte, image ou vidéo : un contenu convaincant n’est pas toujours vrai. Nos activités entraînent à chercher la source, à croiser les informations et à prendre du recul avant d’y croire.",
  },
  {
    id: "demystifier",
    scene: "box",
    word: "démystifie",
    score: 19,
    verb: "Démystifier",
    title: "L’IA et sa place dans notre quotidien",
    short:
      "Nous expliquons comment l’IA fonctionne, où elle se cache et les questions éthiques qu’elle pose.",
    description:
      "Comment fonctionne une intelligence artificielle ? Que change-t-elle au travail et à la maison ? Nous partons d’exemples concrets, sans oublier les questions éthiques et sociales qu’ils soulèvent.",
  },
  {
    id: "jouer",
    scene: "gamepad",
    word: "joue",
    score: 13,
    verb: "Jouer",
    title: "Des ateliers, des jeux et des escape games",
    short:
      "Nous créons des ateliers, des jeux et des escape games pour apprendre en s’amusant.",
    description:
      "On retient mieux ce qu’on a vécu. Nous créons des ateliers interactifs, des jeux éducatifs et des escape games où l’on explore la technologie en équipe, en se trompant et en recommençant.",
  },
];

export const QUIZ_QUESTIONS = [
  {
    statement: "Une IA peut inventer une réponse fausse avec beaucoup d’assurance.",
    answer: true,
    explanation:
      "Une IA qui écrit produit une suite de mots probable, pas une vérité vérifiée. Une réponse bien tournée peut donc être entièrement fausse.",
  },
  {
    statement: "Un détecteur reconnaît à coup sûr un texte écrit par une IA.",
    answer: false,
    explanation:
      "Ces outils se trompent dans les deux sens : ils laissent passer des textes générés et accusent parfois des textes humains. Leur résultat n’est pas une preuve.",
  },
  {
    statement: "Il est possible d’imiter la voix d’une personne avec une IA.",
    answer: true,
    explanation:
      "Un court enregistrement peut suffire. En cas d’appel inattendu et pressant, raccrochez et rappelez la personne sur son numéro habituel.",
  },
  {
    statement: "Une IA est neutre, puisque c’est une machine.",
    answer: false,
    explanation:
      "Elle apprend à partir de données choisies et produites par des humains. Elle peut donc reproduire leurs oublis et leurs préjugés.",
  },
];
