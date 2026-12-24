# KulaQr - Changelog

> Une solution moderne pour la digitalisation des restaurants

## Guide des émojis

- ✨ Nouvelles fonctionnalités
- 🎨 Design/UI/UX
- 🔧 Modifications techniques
- 🐛 Corrections de bugs
- 🔒 Sécurité
- ⚡️ Performance
- 📱 Mobile
- 🛠 Infrastructure
- 🚀 Déploiement
- 🎉 Version majeure
- 🍽️ Fonctionnalités restaurant
- 🏷️ Types et documentation

## Versions

### [Non publié]

#### 🍽️ Catégories par défaut
- Plus de catégories à la création d’un établissement (grillades, plats du jour, tacos, pizzas, sans alcool…)

#### 🐛 Rôles
- La fiche utilisateur de l'admin propose « Gérant (propriétaire) » au lieu de « Manager », un rôle qui retirait tout accès

#### 🚀 Déploiement
- `scripts/deployer_vercel.sh` : envoie les clés Supabase au projet Vercel `kulaqr` et déploie `main`

#### 🎨 Commandes simplifiées
- Commandes rangées par étape (Nouvelles, À préparer, En préparation), la plus ancienne d'abord, avec le temps d'attente
- Un seul bouton principal par commande, et « Annuler » pendant 8 secondes après une erreur
- Nouvelle commande avec photos et ticket, pour le caissier, le serveur et le gérant
- Personnel : la nouvelle commande s'ouvre dans un volet, sans quitter la liste
- Connexion du personnel avec grand clavier de code ; l'identifiant est retenu sur l'appareil
- Même écran pour le gérant et le personnel

#### 🎨 Produits en grille
- Grille de produits avec recherche, catégorie et filtre Disponibles / Épuisés, la même pour le gérant et l'admin

#### 🐛 Navigation
- Des pages restaient vides jusqu'au rechargement (transition de page `out-in` sans animation, retirée)

#### 🎨 Fenêtres et champs
- Une seule fenêtre (elle monte du bas), y compris pour les confirmations, à la place des boîtes du navigateur
- Un seul style de champ, en pilule avec libellé flottant ; accent orange Kula

#### 🎨 Connexion et inscription
- Même modèle pour toutes les pages : grande accroche, champs et boutons en pilule
- « Mot de passe oublié » fonctionne : demande du lien et choix du nouveau mot de passe

#### ✨ QR des tables
- Le QR est créé avec la table et suit son numéro ; il ne manque plus jamais

#### 🎨 Admin
- Le menu d'un établissement affiche ses vrais produits et catégories, modifiables (au lieu de données d'exemple)
- Fiche établissement et commandes simplifiées ; anciennes pages en double supprimées

#### 🎨 Espace gérant sans doublons
- Tableau : chiffres du jour comparés à hier, commandes à traiter, puis dernières commandes (chaque commande n'apparaît qu'une fois)
- Une seule carte de commande pour le tableau, l'écran Commandes et le personnel ; page de détail dans l'espace gérant
- Personnel, catégories, tables, activité et support QR : une seule liste par écran, même en-tête partout
- Paramètres : onglets Établissement / Mon profil

#### 🐛 Corrections de l'espace gérant
- « Panier moyen » affiche la moyenne du jour (au lieu de 0)
- Le numéro d'une commande ne change plus quand une nouvelle arrive
- La première commande de la journée déclenche aussi l'alerte
- Annuler une demande de support QR fonctionne
- Le personnel peut faire avancer une commande confirmée depuis son détail

#### ✨ Tableau de bord
- Entrée « Tableau » dans le menu gérant : accueil conservé, avec la liste détaillée des dernières commandes
- Commandes en temps réel (broadcast) pour le gérant, le personnel et le client

#### 🔒 Sécurité
- Les commandes ne sont plus lisibles ni annulables par tous avec la clé publique (exécuter `bdd/migration_securite_commandes.sql`)
- Des articles ne peuvent être ajoutés qu'à une commande en attente de moins de 10 minutes

#### 🎨 Page Partage
- Une seule carte : QR du menu, Partager, Copier, Image

#### 🐛 Corrections
- Le lien partagé ouvre le bon menu (au lieu de « Établissement introuvable »)
- Le menu ouvert sans numéro de table se consulte sans alerte « QR code invalide »

#### 🎨 Style plat et gras
- Toutes les pages : sans ombres ni dégradés, boutons et champs en pilule, cartes très arrondies, textes plus gras

#### 🎨 Écrans simplifiés
- Personnel : un seul écran « Commandes » selon le rôle, avec un seul bouton d'action par commande
- Photos des produits dans le menu du gérant et les commandes du personnel
- Menu : liste des produits avec interrupteur Disponible / Épuisé, sans cartes de statistiques
- QR & tables : un seul écran, avec « Imprimer tous les QR »
- Nouveau compte actif dès l'inscription, essai de 7 jours (exécuter `bdd/migration_essai_immediat.sql`)

#### ✨ Nouvelles fonctionnalités
- Rôle **Caissier** pour le personnel, avec accès aux commandes (exécuter `bdd/migration_cashier.sql`)
- `bdd/seed_exploitation.mjs` : carte, tables, personnel et commandes d'exemple pour un établissement

#### 🎨 Design/UI/UX
- Espace gérant ramené à 4 entrées : Commandes, Menu, QR & tables, Plus (barre en bas sur mobile)
- Onglets Produits / Catégories dans le menu
- Inscription sur un seul écran ; l'adresse se renseigne dans les paramètres
- Écran serveur : vue « À traiter » par défaut

#### 🐛 Corrections
- Le téléphone saisi à l'inscription est enregistré sur le profil

### [0.6.1] - 15 Mai 2025 🍽️

#### ✨ Nouvelles fonctionnalités
- **Interface Staff améliorée**
  - Simplification de l'affichage pour un seul établissement par membre du staff
  - Ajout de notifications sonores pour les nouvelles commandes
  - Animation visuelle pour mettre en évidence les commandes récentes
  - Indicateur en temps réel du statut de connexion au serveur

#### 🐛 Corrections
- Résolution du problème de chargement indéfini sur la page staff
- Meilleure gestion des erreurs lors du chargement des données
- Correction de l'affichage des établissements pour le personnel

#### ⚡️ Performance
- Optimisation du chargement initial pour l'interface staff
- Amélioration des requêtes Supabase pour la gestion des commandes
- Réduction du temps de réponse pour les mises à jour en temps réel

### [0.6.0] - 12 Mai 2025 📊

#### ✨ Nouvelles fonctionnalités
- **Dashboard amélioré style Twitter**
  - Barre de navigation latérale style Twitter pour le tableau de bord manager
  - Vues de base de données complètes pour l'analyse :
    - Aperçu des ventes avec agrégation quotidienne/hebdomadaire/mensuelle
    - Suivi des produits populaires avec métriques de performance
    - Analyse des performances par catégorie
    - Suivi de l'activité du personnel
    - Analyse des performances basée sur l'heure
    - Suivi de la fidélisation client
  - Actualisation des données du tableau de bord en temps réel
  - Barres de progression pour la comparaison visuelle des données
  - Indicateurs d'état avec code couleur

#### 🎨 Interface utilisateur
- Refonte complète de l'UI avec le langage de design Twitter 2020
- Tableau de bord manager redessiné avec une meilleure visualisation des données
- Approche mobile-first améliorée sur toutes les interfaces
- Palette de couleurs et typographie améliorées pour une meilleure lisibilité
- Mise en page optimisée pour différentes tailles d'écran
- Présentation des données simplifiée avec un design basé sur des cartes

#### 🐛 Corrections
- Positionnement du menu utilisateur déroulant sur appareils mobiles
- Indicateurs de couleur pour l'état des commandes
- Détection de l'état actif de la navigation
- Problèmes de responsive sur la gestion des commandes
- Optimisations de performance pour les mises à jour en temps réel
- Performance des requêtes de base de données pour les vues du tableau de bord

### [0.5.0] - 23 Avril 2025 🍽️

#### ✨ Nouvelles fonctionnalités
- **Menu client connecté à Supabase**
  - Intégration complète avec la base de données
  - Affichage des catégories et produits en temps réel
  - Gestion du panier améliorée
  - Création de commandes dans la base de données
  - États de chargement et gestion des erreurs

- **Tableau de bord amélioré**
  - Statistiques pertinentes pour les restaurateurs
  - Visualisation des performances par catégorie
  - Distribution horaire des commandes
  - Affichage des produits les plus vendus
  - Actualisation manuelle des données

- **Système de commandes simplifié**
  - Structure de base de données optimisée
  - Modèle de données pour les commandes et articles
  - Fonction de génération d'exemples de commandes
  - Vue pour les statistiques du tableau de bord
  - Indexation pour des performances optimales

#### 🎨 Interface utilisateur
- **Expérience utilisateur améliorée**
  - Notifications toast uniformisées
  - États de chargement visuels
  - Messages d'erreur contextuels
  - Animations et transitions fluides
  - Meilleure gestion des états vides

#### 🗃 Base de données
- **Optimisation du modèle**
  - Tables orders et order_items
  - Indexation pour les requêtes fréquentes
  - Sécurité avec Row Level Security
  - Vue dashboard_stats pour les analyses
  - Fonction de génération de données de test

#### 🔧 Corrections
- Correction des problèmes de soumission des formulaires
- Amélioration de la gestion des erreurs
- Uniformisation du système de notifications
- Correction des problèmes d'affichage sur mobile
- Optimisation des requêtes Supabase

### [0.4.0] - 22 Avril 2025 🔒

#### ✨ Nouvelles fonctionnalités
- **Authentification améliorée**
  - Refonte complète du système d'authentification
  - Support OAuth avec Google
  - Gestion des erreurs contextuelles
  - Validation en temps réel
  - Page de callback OAuth
  - Redirection intelligente post-inscription

- **Types d'établissements**
  - Nouvelle table establishment_types
  - Sélecteur de type avec icônes
  - 8 types prédéfinis (Restaurant, Fast-food, Café, etc.)
  - Interface de sélection moderne avec Headless UI
  - Personnalisation par type (features JSON)

#### 🎨 Interface utilisateur
- **Formulaires améliorés**
  - Labels flottants animés
  - Validation en temps réel
  - Messages d'erreur contextuels
  - Boutons de soumission dynamiques
  - Animations de chargement

#### 🗃 Base de données
- **Nouvelle structure**
  - Table users optimisée
  - Gestion des types d'établissements
  - Triggers de maintenance
  - Policies de sécurité
  - Indexes de performance

#### 🔒 Sécurité
- **Renforcement des accès**
  - Row Level Security (RLS)
  - Policies par table
  - Validation des données
  - Protection contre les injections
  - Gestion sécurisée des sessions

#### 🔧 Corrections
- Correction des redirections post-inscription
- Amélioration de la gestion des erreurs
- Optimisation des requêtes Supabase
- Correction des styles des formulaires
- Meilleure gestion des états de chargement

### [0.3.0] - 21 Avril 2025 🚧

#### ✨ Nouvelles fonctionnalités
- **Administration complète**
  - Dashboard inspiré de Twitter
  - Gestion des restaurants et utilisateurs
  - Interface intuitive et moderne
  - Statistiques en temps réel
  - Système de paramètres complet

- **Gestion des utilisateurs**
  - Interface de gestion CRUD
  - Filtres et recherche avancée
  - Attribution des rôles
  - Statuts personnalisables
  - Modal d'édition intuitif

- **Gestion des restaurants**
  - Vue détaillée des restaurants
  - Statistiques par établissement
  - Actions rapides contextuelles
  - Formulaire de création guidé
  - Gestion des propriétaires

- **Paramètres système**
  - Configuration email SMTP
  - Paramètres généraux
  - Informations système
  - Actions rapides
  - Sauvegarde et réinitialisation

#### 🎨 Interface utilisateur
- **Expérience utilisateur améliorée**
  - Transitions et animations optimisées
  - Retours visuels instantanés
  - Navigation intuitive
  - Interface adaptative

#### 🔒 Sécurité
- **Protection renforcée**
  - Validation client/serveur
  - Protection anti-spam
  - Gestion sécurisée des tokens
  - Authentification à deux facteurs

- **Modaux améliorés (Produits et Catégories)**
  - Refactorisation pour utiliser @headlessui/vue
  - Meilleure gestion des transitions et animations
  - Ajout d'un effet de flou sur l'arrière-plan
  - Coins plus arrondis et ombres améliorées
  - Sélection d'icônes plus intuitive avec retour visuel
  - Ajout du champ d'ordre d'affichage
  - Plus d'icônes disponibles pour les catégories
  - Support de la fermeture avec la touche Escape
  - Amélioration de l'accessibilité et de l'UX

- **Authentification Supabase complète**
  - Connexion avec email/mot de passe
  - Inscription avec création d'établissement
  - Authentification Google
  - Gestion des erreurs avec notifications
  - Redirection intelligente
  - Persistance de session

#### 🏷️ Types
- Amélioration des types TypeScript
  - Amélioration de l'interface Category
  - Ajout des métadonnées UI pour les icônes
  - Meilleure cohérence entre les interfaces

### [0.2.0] - 21 Avril 2025 🚧

#### ✨ Nouvelles fonctionnalités
- **Authentification repensée**
  - Design minimaliste inspiré de Twitter/Apple
  - Labels flottants avec animations fluides
  - Validation en temps réel des formulaires
  - Support de l'authentification sociale
  - Messages d'erreur contextuels

- **Interface de gestion des commandes**
  - Interface pour le personnel avec design inspiré de Leboncoin
  - Notifications de commande en temps réel et mises à jour de statut

#### 🎨 Interface utilisateur
- **Expérience utilisateur améliorée**
  - Transitions et animations optimisées
  - Retours visuels instantanés
  - Navigation intuitive
  - Interface adaptative
  - Amélioration du schéma de couleurs et de la typographie
  - Optimisation de la mise en page pour différentes tailles d'écran

#### 🔒 Sécurité
- **Protection renforcée**
  - Validation client/serveur
  - Protection anti-spam
  - Gestion sécurisée des tokens
  - Authentification à deux facteurs

### [0.1.0] - 20 Avril 2025 🎉

#### ✨ Nouvelles fonctionnalités
- **Page d'accueil**
  - Design inspiré 
  - Animations fluides
  - Mise en page responsive
  - Sections Features et Stats

- **Gestion des QR codes**
  - Personnalisation avancée
  - Export multi-formats
  - Templates personnalisables

#### 🔧 Améliorations techniques
- Migration vers Nuxt 3.8.0
- Intégration Headless UI
- Optimisation des performances
- Support TypeScript amélioré

#### 📱 Mobile
- Navigation responsive
- Interface adaptative
- Optimisation des animations
- Support tactile amélioré

#### 🐛 Corrections
- Résolution des conflits Supabase
- Amélioration des retours utilisateur
- Optimisation des transitions
- Support cross-browser

### [0.0.9] - 19 Avril 2025 🔐

#### 🔒 Sécurité & Authentification
- Système d'authentification Supabase
- Gestion des sessions
- Support OAuth (Google)
- Notifications temps réel

#### ⚡️ Performance
- Optimisation du chargement
- Mise en cache améliorée
- Réduction du bundle size

#### 🛠 Infrastructure
- Middleware d'authentification
- État global avec Pinia
- Types TypeScript complets

### [0.0.1] - 20 Janvier 2024 🚀

#### 🎉 Premier déploiement
- Configuration Nuxt.js
- Intégration Supabase
- Structure de base
- Architecture initiale

## Prochaine version (non publiée)

### ✨ Fonctionnalités à venir
- **Refonte de la section témoignages**
  - Design inspiré 
  - Images plus grandes et impactantes des restaurants
  - Nouveau layout en colonnes complètes
  - Animations et transitions améliorées
  - Meilleure mise en valeur des retours clients

- **Refonte de l'interface QR Code** 🎨
  - Design minimaliste inspiré 
  - Interface simplifiée et plus intuitive
  - Statistiques de scan en temps réel
  - Options de partage optimisées pour les réseaux sociaux
  - Visualisation claire et immédiate du QR code
  - Expérience utilisateur plus fluide et épurée

### 🎨 Améliorations prévues
- **Design et expérience utilisateur**
  - Typographie plus lisible et hiérarchie visuelle optimisée
  - Effets de hover plus sophistiqués
  - Meilleure cohérence visuelle avec le reste du site

### 🏷️ Améliorations techniques
- **Types TypeScript**
  - Interface Category pour la gestion des catégories
  - Interface Product pour les produits
  - Types pour les états de commande
  - Types pour les messages de statut
  - Correction des erreurs TypeScript
  - Ajout des interfaces manquantes dans types/index.ts
  - Correction des types implicites any dans les callbacks
  - Typage correct des données Supabase