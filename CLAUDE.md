# Site APIA-IT

Site vitrine en français d'APIA-IT, association étudiante de sensibilisation au numérique et à l'IA.

## Technique

- React 19, React Router 7, Create React App (`react-scripts` 5), JavaScript et CSS simple. Pas de Next.js, de TypeScript ni de Tailwind.
- `npm install`, puis `npm start` (port 3000) ou `npm run build`. `npm ci` échoue (lockfile désynchronisé) et `src/App.test.js` est encore le test par défaut, en échec.
- Trois routes dans `src/App.js` : `/`, `/projets`, `/contact`.
- Une page ou un composant = un dossier avec son `.jsx` et son `.css`. Classes en BEM (`navigation__item--active`).
- Couleurs, espacements et tailles : variables de `src/styles/variables.css`. Textes et liens partagés : `src/utils/constants.js`.

## Utiliser les skills de `.claude/skills`

- Les règles pour Next.js, le rendu serveur ou les Server Components ne s'appliquent pas ici. Remplacer `next/dynamic` par `React.lazy` et `next/image` par `<img>` avec dimensions.
- Les textes restent en français, avec la typographie française. Ignorer les règles anglaises de `web-design-guidelines` sur le Title Case, les guillemets “ ” et le `&`.
- Garder l'univers cyberpunk violet, bleu et rose, sauf demande de refonte. `frontend-design` sert à l'affiner, pas à le remplacer.
- Tout changement visuel se vérifie avec une capture sur ordinateur et sur mobile (390 px).
- `webapp-testing` utilise Playwright en Python. S'il n'est pas installé, faire la même chose avec Playwright pour Node.
