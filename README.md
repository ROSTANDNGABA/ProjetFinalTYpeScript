# Event App - Gestion d'Événements

Application web complète de gestion d'événements développée en TypeScript pur, sans framework. Cette application permet de gérer des événements, des utilisateurs et des inscriptions avec une interface utilisateur moderne et réactive.

## Présentation

Cette application permet de gérer des événements avec les fonctionnalités suivantes :

### Gestion des événements
- **CRUD complet** : Création, lecture, mise à jour des événements
- **Filtrage avancé** : Par catégorie (conférence, sport, atelier, autre) et par plage de dates
- **Gestion des capacités** : Suivi des places disponibles pour chaque événement
- **Indicateurs visuels** : Badges pour les événements terminés ou complets

### Gestion des utilisateurs
- **Création sécurisée** : Validation des emails conformes
- **Système d'authentification** : Basé sur l'email et le nom
- **Gestion des inscriptions** : Empêche les inscriptions multiples

### Inscriptions aux événements
- **Validation en temps réel** : Vérification des places disponibles et des doublons
- **Interface intuitive** : Inscription en quelques clics
- **Gestion des inscriptions** : Consultation des participants pour chaque événement

## Fonctionnalités

| Fonctionnalité | Statut | Description |
|----------------|--------|-------------|
| Création d'évènements | ✅ | Formulaire complet |
| Modification d'évènements | ✅ | Modification possible avant la date |
| Affichage liste | ✅ | Cartes d'évènements avec informations essentielles et badges de statut |
| Filtre par catégorie | ✅ | Sélection parmi conférence, sport, atelier, autre |
| Filtre par date | ✅ | Filtrage par date min/max |
| Page détail | ✅ | Modal avec toutes les informations + liste des inscrits |
| Bouton Participer | ✅ | Accès direct à l'inscription depuis la carte d'évènement |
| Inscription utilisateurs | ✅ | Formulaire nom + email institutionnel avec vérification d'existence |
| Création utilisateurs | ✅ | Section dédiée pour créer des utilisateurs (unicité par email) |
| Validation doublons | ✅ | Empêche les inscriptions multiples du même email |
| Gestion capacité | ✅ | Affiche places restantes et bloque si complet |
| Validation date passée | ✅ | Empêche inscription aux évènements terminés |
| Validation email | ✅ | Vérifie format email institutionnel |


##  Arborescence

```
event-app/
│── index.html              # Page principale
│── styles/
│   └── main.css            # Styles CSS
│── src/
│   ├── models/
│   │   ├── Event.ts        # Classe Event
│   │   ├── User.ts         # Classe User
│   │   └── Registration.ts # Classe Registration
│   └── main.ts             # Logique principale
│── scripts/
│   └── start.js            # Script de lancement automatique
│── dist/                    # Fichiers JS compilés (généré)
│── package.json
│── tsconfig.json
│── .gitignore
│── README.md
```

## Installation & Lancement

### Prérequis
- Node.js (v16 ou supérieur)
- npm ou yarn
- Navigateur web moderne (Chrome, Firefox, Edge, Safari)

### Installation

1. **Cloner le dépôt**
```bash
git clone <url-du-repo>
cd event-app
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Compiler le TypeScript**
```bash
npm run build
```

4. **Lancer l'application**
```bash
npm run start
```

L'application sera disponible à l'adresse `http://localhost:8080` (ou un port similaire).

### Commandes disponibles
- `npm run build` : Compile le TypeScript en JavaScript
- `npm run start` : Compile et lance l'application
- `npm run watch` : Mode développement avec rechargement automatique

##  Mode d'utilisation

### Créer un évènement
1. Remplir le formulaire "Nouvel évènement" (titre, description, date, lieu, catégorie, capacité)
2. Cliquer sur "Ajouter"
3. L'évènement apparaît dans la liste

### Modifier un évènement
1. Cliquer sur le bouton **"Modifier"** sur une carte d'évènement (disponible uniquement si l'évènement n'est pas passé)
2. Modifier les champs souhaités dans le formulaire d'édition
3. Cliquer sur "Enregistrer"

### Créer un utilisateur
1. Remplir le formulaire "Créer un utilisateur" (nom + email conforme)
2. Cliquer sur "Créer"
3. L'utilisateur est enregistré (email unique requis)

### Filtrer les évènements
1. Utiliser les filtres dans la section "Filtrer les évènements"
2. Sélectionner une catégorie et/ou des dates
3. La liste se met à jour automatiquement
4. Cliquer sur "Réinitialiser" pour effacer les filtres

### Voir le détail d'un évènement
1. Cliquer sur le bouton "Détail" d'une carte d'évènement
2. Une modal s'ouvre avec toutes les informations
3. La liste des inscrits est affichée si disponible

### S'inscrire à un évènement
1. Cliquer sur le bouton **"Participer"** sur une carte d'évènement (ou "Détail" puis "S'inscrire")
2. Remplir le formulaire avec :
   - **Nom complet**
   - **Email conforme** (format: nom@gmail.com)
3. Cliquer sur "S'inscrire"
4. Des validations sont effectuées :
   - Utilisateur doit exister (créé préalablement)
   - Nom doit correspondre à l'utilisateur enregistré
   - Email valide
   - Évènement non terminé
   - Places disponibles
   - Pas déjà inscrit

   -si l'événement est plein un badge "complet" s'affiche sur l'événement

## Tests manuels recommandés

- ✅ Créer un événement → doit réussir
- ✅ Modifier un événement existant → doit réussir
- ✅ Créer plusieurs évènements avec différentes dates et capacités
- ✅ Créer des utilisateurs avec des emails différents
- ✅ Tenter de créer un utilisateur avec un email existant → doit être bloqué
- ✅ Tenter une inscription avec un utilisateur inexistant → doit être bloqué
- ✅ Tenter une inscription avec un nom ne correspondant pas à l'email → doit être bloqué
- ✅ Tenter une inscription multiple avec le même email → doit être bloqué
- ✅ Remplir la capacité d'un évènement puis vérifier le blocage
- ✅ Essayer de s'inscrire à un évènement passé → doit être bloqué
- ✅ Vérifier que les badges "Terminé" et "Complet" sont visibles sans cliquer
- ✅ Filtrer par catégorie et vérifier les résultats
- ✅ Filtrer par date min/max et vérifier les résultats
- ✅ Vérifier que `dist/main.js` est généré après compilation
- ✅ Tester `npm run start` pour le lancement automatique

## Captures d'écran

Voici quelques captures d'écran de l'application :

- **Page d'accueil** : Liste des événements 
![alt text](<Capture d'écran 2025-12-30 140248.png>)

- **Page détail d’un événement** : 
![alt text](<Capture d'écran 2025-12-30 140339.png>)

- **Formulaire d’inscription** : Champs nom et email conforme.
![alt text](<Capture d'écran 2025-12-30 140421.png>)
- **(Bonus) vue mobile / responsive** :
![alt text](<Capture d'écran 2025-12-30 140615.png>)

## Architecture technique

### Stack technique
- **Langage** : TypeScript (ES2020)
- **Compilation** : TypeScript Compiler (tsc)
- **Stockage** : Tableaux JavaScript en mémoire (POO)
- **UI** : HTML5 + CSS3 pur (sans framework)
- **Icônes** : Font Awesome 6.0.0
- **Thèmes** : Support du mode clair/sombre (localStorage)
- **Validation** : Logique métier dans les classes et fonctions utilitaires
- **Navigateurs** : Compatible avec tous les navigateurs modernes


```

### Classes principales

- **Event** : Représente un évènement avec ses propriétés et méthode `isPassed()`
- **User** : Représente un utilisateur avec validation d'email institutionnel et méthode statique `isValidEmail()`
- **Registration** : Lien entre un utilisateur et un évènement avec timestamp

### Scripts disponibles

```json
{
  "build": "tsc",           // Compile TypeScript vers JavaScript
  "start": "npm run build && node scripts/start.js",  // Lance l'application
  "watch": "tsc --watch"    // Compilation automatique en mode dev
}
```

### Règles de validation

- **Email institutionnel** : Doit être au format `nom@gmail.com` 
- **Capacité** : Nombre entier positif minimum 1
- **Date** : Doit être dans le futur pour la création
- **Inscription** : Utilisateur doit exister préalablement, nom doit correspondre à l'email
- **Places** : Vérification des places disponibles avant inscription
## Notes

- Le stockage est en mémoire : les données sont perdues au rechargement de la page
- Pour persister les données, on pourrait utiliser `localStorage` (non implémenté dans cette version)
- L'application fonctionne entièrement côté client (pas de backend)


### Ce qui fonctionne bien
- L'interface utilisateur est intuitive et réactive, offrant une excellente expérience utilisateur
- Le système de filtrage des événements par catégorie et date est performant et facile à utiliser
- La validation des formulaires (inscription, création d'événement) est complète et fournit un bon retour utilisateur
- L'application gère efficacement les contraintes métier (capacité maximale, dates passées,doublons d'inscription.)

### Ce qui a été difficile à réaliser
- La gestion des états partagés entre les différents composants de l'application sans framework
- La validation en temps réel des formulaires avec des règles métier complexes
- La gestion des cas particuliers comme les conflits de mise à jour concurrente
- L'optimisation des performances pour une expérience fluide malgré l'absence de virtualisation de liste

### Améliorations potentielles
- Implémentation d'un système de pagination pour gérer un grand nombre d'événements
- Ajout de tests automatisés pour garantir la stabilité de l'application
- Mise en place d'un système de cache local pour améliorer les performances
- Ajout de fonctionnalités de recherche avancée (recherche plein texte, filtres combinés)
- Développement d'une version mobile plus adaptée aux petits écrans

---

- **v1.1.0** (Décembre 2025)
  - ✅ Ajout de vérifications strictes pour l'inscription : seuls les utilisateurs préalablement créés peuvent s'inscrire
  - ✅ Design cohérent appliqué au formulaire de filtrage (même style que les autres formulaires)
  - ✅ Suppression de l'authentification propriétaire pour permettre une gestion libre des événements

## 👥 Auteurs

- **Nom** : NGABA SIKOMBE ROSTAND ALBERT
- **Matricule** : 2425L048
- **Email** : rostand.ngaba@saintingenieur.org

## 📄 Licence

 License2 - Projet pédagogique de fin de semestre 

---

**Date de réalisation** : Décembre 2025

