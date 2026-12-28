# Site d'APIA-IT

Site vitrine d'APIA-IT, association étudiante de sensibilisation au numérique et à l'intelligence artificielle. React 19, React Router 7 et Create React App.

## Lancer le site

```bash
npm install
npm start        # développement, http://localhost:3000
npm test         # tests
npm run build    # version de production dans build/
```

L'hébergeur doit renvoyer `index.html` pour toutes les adresses, sinon `/association`, `/projets` et `/contact` ne s'ouvrent pas directement.

## Où modifier quoi

| Contenu | Fichier |
| --- | --- |
| E-mail, adresse, réseaux, menu, missions, quiz | `src/utils/constants.js` |
| Membres de l'équipe | `src/utils/team.js` |
| Textes propres à une page | `src/pages/<Page>/<Page>.jsx` |
| Couleurs, polices, espacements | `src/styles/variables.css` |
