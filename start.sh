#!/bin/bash
# Démarrage automatique - Annuaire Interne (Mac/Linux)

echo "============================================"
echo "   ANNUAIRE INTERNE - Démarrage automatique"
echo "============================================"
echo ""

# Vérifier si node est installé
if ! command -v node &> /dev/null; then
    echo "[ERREUR] Node.js n'est pas installé."
    echo ""
    echo "Vous devez d'abord installer Node.js :"
    echo "  1. Allez sur https://nodejs.org"
    echo "  2. Téléchargez la version LTS"
    echo "  3. Installez-le"
    echo "  4. Relancez ce fichier (./start.sh)"
    exit 1
fi

echo "Node.js est installé. OK."
echo ""

echo "Étape 1/2 : Installation des dépendances..."
npm install

echo ""
echo "Étape 2/2 : Lancement de l'application..."
echo ""
echo "============================================"
echo " L'application va s'ouvrir dans votre navigateur"
echo " à l'adresse : http://localhost:5173"
echo ""
echo " IMPORTANT : Ne fermez pas ce terminal tant"
echo " que vous utilisez l'application."
echo "============================================"
echo ""

npm run dev
