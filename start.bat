@echo off
chcp 65001 >nul
title Annuaire Interne - Démarrage

echo ============================================
echo    ANNUAIRE INTERNE - Démarrage automatique
echo ============================================
echo.

echo Vérification de Node.js...
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo.
    echo [ERREUR] Node.js n'est pas installé sur votre ordinateur.
    echo.
    echo Vous devez d'abord installer Node.js :
    echo   1. Allez sur https://nodejs.org
    echo   2. Téléchargez la version LTS (recommandée)
    echo   3. Installez-le en cliquant sur le fichier téléchargé
    echo   4. Relancez ce fichier (start.bat)
    echo.
    pause
    exit
)

echo Node.js est installé. OK.
echo.

echo Étape 1/2 : Installation des dépendances (peut prendre quelques minutes)...
call npm install
if %errorlevel% neq 0 (
    echo.
    echo [ERREUR] L'installation a échoué. Vérifiez votre connexion internet.
    pause
    exit
)

echo.
echo Étape 2/2 : Lancement de l'application...
echo.
echo ============================================
echo  L'application va s'ouvrir dans votre navigateur
echo  à l'adresse : http://localhost:5173
echo.
echo  IMPORTANT : Ne fermez pas cette fenêtre tant
echo  que vous utilisez l'application.
echo ============================================
echo.

call npm run dev
pause
