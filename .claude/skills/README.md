# Skills du site APIA-IT

Ces skills sont des guides que Claude charge tout seul quand la tâche s'y prête.
On peut aussi en appeler un par son nom dans Claude Code, par exemple `/web-quality-audit`.

| Besoin | Skills |
| --- | --- |
| Esthétique | `frontend-design`, `design-critique`, `web-design-guidelines`, `emil-design-eng` |
| Architecture | `vercel-composition-patterns`, `design-system` |
| Code | `vercel-react-best-practices`, `best-practices`, `webapp-testing` |
| Qualité du rendu | `web-quality-audit`, `accessibility`, `performance`, `core-web-vitals`, `seo`, `break-ui` |

## Origine et licences

Copies relues le 28 décembre 2026.

| Skills | Source | Commit | Licence |
| --- | --- | --- | --- |
| `frontend-design`, `webapp-testing` | [anthropics/skills](https://github.com/anthropics/skills) | `719bc4d` | Apache 2.0 |
| `design-critique`, `design-system` | [anthropics/knowledge-work-plugins](https://github.com/anthropics/knowledge-work-plugins) | `cda82fc` | Apache 2.0 |
| `vercel-react-best-practices`, `vercel-composition-patterns`, `web-design-guidelines` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | `18e8440` | MIT |
| `emil-design-eng`, `break-ui` | [emilkowalski/skills](https://github.com/emilkowalski/skills) | `3ee2f06` | MIT |
| `accessibility`, `best-practices`, `core-web-vitals`, `performance`, `seo`, `web-quality-audit` | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | `afa8da9` | MIT |

Modifications par rapport aux originaux :

- `design-critique` et `design-system` : renvoi vers un fichier `CONNECTORS.md` absent ici, retiré.
- Skills Vercel : `README.md` et `metadata.json` de maintenance non copiés.
- Fichier de licence ajouté à côté des skills quand la source le garde à sa racine.
