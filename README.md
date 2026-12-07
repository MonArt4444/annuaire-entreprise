# Annuaire Interne d'Entreprise

Application web de gestion des contacts professionnels.

---

## Comment lancer l'application ?

### Méthode simple (recommandée sur Windows)

1. **Installez Node.js** une seule fois :
   - Allez sur https://nodejs.org
   - Téléchargez la version **LTS** (bouton vert)
   - Installez-le en double-cliquant sur le fichier téléchargé
   - Suivez les étapes en cliquant sur "Next" jusqu'à la fin

2. **Double-cliquez sur `start.bat`**
   - L'installation et le lancement se font automatiquement
   - Votre navigateur s'ouvre sur l'application

### Méthode manuelle (Mac/Linux)

Ouvrez un terminal dans le dossier du projet et tapez :

```
npm install
npm run dev
```

Puis ouvrez votre navigateur à l'adresse : **http://localhost:5173**

---

## Important

- **Node.js doit être installé** avant de pouvoir lancer l'application
- **Ne fermez pas la fenêtre noire (terminal)** tant que vous utilisez l'application
- Pour arrêter l'application : fermez le terminal ou appuyez sur `Ctrl + C`

---

## Fonctionnalités

- Connexion avec compte utilisateur (email + mot de passe)
- Ajout, modification, suppression de contacts
- Recherche et filtrage par nom, service ou poste
- Plusieurs numéros de téléphone et emails par contact
- Gestion des services (départements) et des postes
- Export de contacts au format vCard (.vcf)
- Import de contacts depuis un fichier Excel (.xlsx)
- Interface responsive (adaptée au mobile)

---

## Technologies utilisées

- React + TypeScript
- Vite (serveur de développement)
- Tailwind CSS (style)
- Supabase (base de données et authentification)
