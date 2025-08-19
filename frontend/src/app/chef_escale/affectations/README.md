# Section Affectations - Chef d'Escale

## Vue d'ensemble

Cette section permet aux chefs d'escale de gérer les affectations d'équipes et d'engins de manière manuelle ou automatique.

## Structure des pages

### 1. Page principale (`/chef_escale/affectations`)
- **Fichier**: `page.tsx`
- **Styles**: `affectations.module.css`
- **Fonctionnalités**:
  - Deux boutons principaux centrés et responsifs
  - Dashboard placeholder avec 3 cartes d'indicateurs
  - Navigation vers les sous-pages

### 2. Affectation manuelle (`/chef_escale/affectations/manuelle`)
- **Fichier**: `manuelle/page.tsx`
- **Styles**: `manuelle/manuelle.module.css`
- **Fonctionnalités**:
  - Page placeholder pour l'affectation manuelle
  - Bouton de retour vers la page principale
  - Liste des fonctionnalités à venir

### 3. Affectation automatique (`/chef_escale/affectations/automatique`)
- **Fichier**: `automatique/page.tsx`
- **Styles**: `automatique/automatique.module.css`
- **Fonctionnalités**:
  - Page placeholder pour l'affectation automatique
  - Bouton de retour vers la page principale
  - Liste des fonctionnalités à venir

## Styles et design

### Cohérence avec la section RH
- **Couleurs**: Utilisation de la même palette (`#005baa`, `#1a365d`, `#6c757d`)
- **Typographie**: Même police (`Segoe UI`, `Arial`, sans-serif)
- **Layout**: Même structure de container et espacements
- **Cartes**: Même style de cartes avec ombres et arrondis
- **Responsive**: Même breakpoints et comportements

### Composants réutilisés
- **Boutons**: Styles primaire et secondaire cohérents
- **Cartes**: Même structure et animations
- **Layout**: Même système de grille et espacements

## Navigation

### Depuis la sidebar principale
- L'élément "Affectations" dans la sidebar navigue vers `/chef_escale/affectations`
- Utilise le système de navigation interne avec `setActiveSection`

### Navigation entre les pages
- **Page principale** → **Manuelle**: Bouton "Choisir une affectation manuelle"
- **Page principale** → **Automatique**: Bouton "Choisir une affectation automatique"
- **Retour**: Bouton "Retour aux affectations" sur les sous-pages

## Responsive design

### Breakpoints
- **Desktop** (>1200px): Boutons côte à côte, grille 3 colonnes
- **Tablet** (768px-1200px): Boutons adaptés, grille 2 colonnes
- **Mobile** (<768px): Boutons en pile, grille 1 colonne

### Adaptations mobiles
- Boutons passent à 100% width sur mobile
- Cartes s'adaptent en layout vertical
- Espacements réduits proportionnellement

## Accessibilité

### Boutons
- `aria-label` explicites pour chaque bouton
- `role="button"` défini
- États hover et focus visibles
- Navigation clavier supportée

### Structure sémantique
- Hiérarchie de titres correcte (h1 → h2 → h3)
- Descriptions textuelles pour les icônes
- Contraste des couleurs respecté

## État actuel

### ✅ Implémenté
- Structure complète des pages
- Navigation entre les pages
- Styles cohérents avec la section RH
- Design responsive
- Accessibilité de base

### 🔄 À implémenter
- Fonctionnalités réelles d'affectation manuelle
- Algorithme d'affectation automatique
- Intégration avec la base de données
- Dashboard avec données réelles

## Dépendances

### Packages utilisés
- `react-icons/fa` pour les icônes
- `next/navigation` pour la navigation
- `next/link` pour les liens de retour

### Styles
- CSS Modules pour l'isolation des styles
- Variables CSS cohérentes avec la section RH
- Animations CSS pour les interactions

## Maintenance

### Ajout de nouvelles fonctionnalités
1. Créer la page dans le bon répertoire
2. Ajouter les styles correspondants
3. Maintenir la cohérence avec les styles existants
4. Tester la responsivité sur tous les breakpoints

### Modifications de style
- Toujours vérifier la cohérence avec la section RH
- Maintenir les mêmes variables de couleur et espacement
- Tester sur mobile et desktop
