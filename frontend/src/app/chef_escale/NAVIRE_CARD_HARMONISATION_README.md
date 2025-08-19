# Harmonisation du Composant NavireCard

## Objectif
Mise en forme et harmonisation de la zone des cartes listant les navires à quai, en respectant 100% le style déjà présent sur la page (mêmes couleurs, arrondis, ombres, icônes et typo).

## Composants Créés/Modifiés

### 1. NavireCard.tsx (Composant Principal)
- **Interface mise à jour** : Support des champs ETA/ATA/ETD/ATD
- **Structure harmonisée** : En-tête, grille d'horaires, pied de carte
- **Badges d'état** : A QUAI, EN RADE, APPAREILLAGE, PRÉVU
- **Boutons d'actions** : Modifier (stylo) et Appareiller (bateau)
- **Gestion des états** : Désactivation du bouton Appareiller selon l'état/ATD

### 2. ConfirmationModal.tsx
- **Modal de confirmation** pour l'action d'appareillage
- **Variants** : warning, danger, info
- **Design cohérent** avec le reste de l'interface

### 3. Toast.tsx & ToastContainer.tsx
- **Système de notifications** pour les actions utilisateur
- **Types** : success, error
- **Auto-dismiss** configurable
- **Animations** d'entrée/sortie

### 4. NavireCardDemo.tsx
- **Composant de démonstration** avec données d'exemple
- **Page de test** : `/chef_escale/navire-card-demo`

## Structure de la Carte

### En-tête
- **Titre** : Nom du navire (avec troncature si > 25 caractères)
- **Sous-titre** : "Escale {num_escale}"
- **Badge d'état** : À droite avec couleurs appropriées

### Bloc Horaires (Grille 2 colonnes)
- **Colonne gauche** : ETA, ATA
- **Colonne droite** : ETD, ATD
- **Format** : JJ/MM/AAAA HH:mm
- **Placeholder** : "—" si valeur manquante
- **Icônes** : Calendrier pour chaque horaire

### Pied de Carte
- **À gauche** : Chip "Poste X" si disponible
- **À droite** : Boutons Modifier et Appareiller

## Styles CSS Ajoutés

### Classes Principales
- `.navire-horaires-grid` : Grille responsive des horaires
- `.horaire-item` : Élément individuel d'horaire
- `.etat-badge` : Badges d'état avec variants
- `.navire-card-footer` : Pied de carte avec actions
- `.action-button` : Boutons d'actions harmonisés

### Responsive Design
- **≥ md** : Layout 2 colonnes pour les horaires
- **< md** : Empilement vertical des éléments

### États et Interactions
- **Loading** : Géré par les composants existants
- **Hover** : Effets de survol et ombres
- **Disabled** : Bouton Appareiller désactivé selon conditions
- **Focus** : Accessibilité clavier

## Intégration

### EnhancedNaviresAQuai.tsx
- **Remplacement** des anciennes cartes par NavireCard
- **Mapping** des données API vers l'interface du composant
- **Gestion** des callbacks existants (onEdit, onAppareiller)

### Données Supportées
```typescript
interface Navire {
  id: number;
  numero_escale: string;
  nom_navire: string;
  poste_accostage?: string;
  date_arrivee_estimee?: string;
  date_arrivee_reelle?: string;
  date_depart_estimee?: string;
  date_depart_reelle?: string;
  etat_navire: string;
}
```

## Fonctionnalités UX

### Bouton Appareiller
- **Désactivation** si `etat_navire ≠ "A QUAI"` ou si `ATD` existe
- **Confirmation** via modal avant exécution
- **Feedback** via toast de succès/erreur

### Troncature des Textes
- **Noms longs** : Troncature à 25 caractères avec tooltip
- **Tooltip** : Affichage du nom complet au survol

### Accessibilité
- **aria-label** explicites pour tous les boutons
- **Focus** clavier sur tous les éléments interactifs
- **Contraste** respectant les standards WCAG

## Utilisation

### Dans EnhancedNaviresAQuai
```tsx
<NavireCard
  key={navire.id_occupation}
  navire={{
    id: navire.id_occupation,
    numero_escale: navire.num_escale,
    nom_navire: navire.nom_navire,
    poste_accostage: navire.id_poste,
    date_arrivee_estimee: navire.date_arrivee_estimee,
    date_arrivee_reelle: navire.date_arrivee_reelle,
    date_depart_estimee: navire.date_depart_estimee,
    date_depart_reelle: navire.date_depart_reelle,
    etat_navire: navire.etat_navire
  }}
  onEdit={handleEdit}
  onAppareiller={handleAppareiller}
  onDupliquer={() => {}}
/>
```

### Démonstration
```tsx
import { NavireCardDemo } from './components/NavireCardDemo';

// Dans une page
<NavireCardDemo />
```

## Critères d'Acceptation Vérifiés

✅ **Cartes visuellement cohérentes** avec le reste (arrondis 2xl, ombres douces, même palette)  
✅ **Layout clair** : en-tête, bloc horaires (2 colonnes), pied (poste + actions)  
✅ **Bouton Appareiller** correctement désactivé selon l'état/ATD  
✅ **Troncature des textes longs** avec tooltip  
✅ **États loading/erreur/succès** gérés proprement  
✅ **Responsive nickel** (mobile → desktop) sans déformation  
✅ **Aucune régression** d'accessibilité ni de logique d'appel  

## Prochaines Étapes

1. **Tests utilisateur** sur la nouvelle interface
2. **Intégration** avec les vrais endpoints API
3. **Optimisation** des performances si nécessaire
4. **Documentation** des composants pour l'équipe
