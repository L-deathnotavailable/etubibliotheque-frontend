# EduBibliothèque — Front-end

Interface Angular de l'application EduBibliothèque. Elle permet de créer un compte, de se connecter et de gérer les étudiants de la bibliothèque depuis des écrans protégés.

## Technologies

- Angular 19 et TypeScript
- Angular Router, Reactive Forms et Angular Material
- Jest pour les tests unitaires et d'intégration
- Cypress pour les tests end-to-end (E2E)
- Istanbul/NYC pour la couverture E2E

## Prérequis

- Node.js avec npm
- Le back-end EduBibliothèque lancé sur `http://localhost:8080` pour utiliser réellement l'application

## Installation

Depuis la racine du projet :

```powershell
npm ci
```

## Lancement

1. Démarrer le back-end sur le port `8080`.
2. Lancer le front-end :

```powershell
npm start
```

3. Ouvrir `http://localhost:4200`.

En développement, `proxy.conf.json` transmet automatiquement les appels `/api` au back-end sur `http://localhost:8080`.

## Écrans disponibles

| Route | Écran | Accès |
|---|---|---|
| `/register` | Création d'un compte | Public |
| `/login` | Connexion | Public |
| `/` | Accueil | Authentifié |
| `/students` | Liste des étudiants | Authentifié |
| `/students/new` | Ajout d'un étudiant | Authentifié |
| `/students/:id` | Détail d'un étudiant | Authentifié |
| `/students/:id/edit` | Modification d'un étudiant | Authentifié |

Après une connexion réussie, le token JWT est conservé par le navigateur. Un interceptor ajoute automatiquement l'en-tête `Authorization: Bearer <token>` aux appels protégés.

Un guard empêche l'accès aux écrans des étudiants lorsqu'aucun token n'est présent et redirige alors l'utilisateur vers `/login`.

## Organisation principale

- `src/app/pages` : composants correspondant aux écrans ;
- `src/app/core/models` : modèles TypeScript alignés avec les DTO du back-end ;
- `src/app/core/service` : appels HTTP et gestion du token ;
- `src/app/core/guard` : protection des routes privées ;
- `src/app/core/interceptor` : ajout du JWT aux requêtes ;
- `cypress/e2e` : parcours E2E d'authentification et de gestion des étudiants.

## Tests Jest

Lancer tous les tests unitaires et d'intégration :

```powershell
npm test
```

Lancer Jest en mode surveillance pendant le développement :

```powershell
npm run test:watch
```

La configuration impose un minimum de 80 % pour les lignes, déclarations, fonctions et branches. Le rapport HTML est généré dans `coverage/index.html`.

## Tests Cypress E2E

Les tests E2E simulent un utilisateur dans le navigateur et mockent les appels API avec `cy.intercept()`. Ils peuvent donc être exécutés sans lancer le back-end.

Exécuter toute la chaîne E2E avec génération et contrôle de la couverture :

```powershell
npm run e2e
```

Cette commande construit une version instrumentée de l'application, démarre un serveur temporaire, lance Cypress puis vérifie le seuil de couverture. Le rapport est disponible dans `coverage-e2e/index.html`.

Pour ouvrir l'interface interactive de Cypress sur une application déjà accessible :

```powershell
npm run e2e:open
```

## Construction de production

```powershell
npm run build
```

Les fichiers générés sont placés dans `dist/etudiant-frontend`.
