# Project memory

## Product intent & audience

- Application web React/Vite destinée à être exécutée localement via un serveur de développement.
- Utilisateur non-technique ou débutant : a tenté d'ouvrir `index.html` par double-clic, souhaite un lancement simplifié sans manipuler de terminal ni taper de commandes.
- L'utilisateur veut pouvoir télécharger le projet et modifier lui-même certaines choses pour l'exécuter.

## Brand personality & voice

- Rien d'inféré pour l'instant.

## Visual design & UX direction

- Rien d'inféré pour l'instant.

## Decisions, constraints & rationale

- Projet Vite + React : ne s'ouvre pas via double-clic sur `index.html`; nécessite `npm install` puis `npm run dev` (serveur local, généralement `http://localhost:5173`).
- Node.js requis (version LTS recommandée) pour faire tourner le serveur de dev.
- Le terminal doit rester ouvert pendant l'utilisation de l'application.
- Ajout d'un fichier `start.bat` pour lancement automatique par double-clic (gère `npm install` + `npm run dev`, ouvre le navigateur) — vise à éliminer la friction pour un utilisateur non-technique sur Windows.
- Ajout d'un `README.md` en français expliquant la procédure (installation Node.js LTS, redémarrage, double-clic sur `start.bat`).
- Contrainte : `start.bat` est spécifique à Windows.

## Open questions & assumptions

- On assume que le projet téléchargé contient un `package.json` et des sources intactes.
- La nature/fonctionnalité précise de l'application reste inconnue.
- Langue principale de l'utilisateur : français.
- On assume que l'utilisateur est sur Windows (le `.bat` ne fonctionnera pas sur macOS/Linux).