# Validation des Postes du Port d'Agadir

## Résumé des Modifications

### Objectif
Rendre le champ **Poste/Quai** de la rubrique "Poste d'accostage (À quai)" **sélection-seulement** avec la liste officielle du port d'Agadir : `["12","13","14","15","16","16bis","17","RORO"]`.

### Modifications Backend

#### 1. Validation dans le Serializer (`backend/manutention/serializers.py`)
- **Ajout** : Méthode `validate_poste_quai()` dans `NavireAQuaiSerializer`
- **Fonctionnalité** : Validation que le poste appartient à la liste officielle
- **Message d'erreur** : "Poste invalide. Choisissez parmi : 12, 13, 14, 15, 16, 16bis, 17, RORO."

#### 2. Endpoint d'énumération (`backend/manutention/views.py`)
- **Modification** : Endpoint `postes_disponibles` retourne la liste officielle fixe
- **Accès** : Public (sans authentification) via `permission_classes=[]`
- **URL** : `GET /api/navires-a-quai/postes_disponibles/`
- **Réponse** : `{"postes": ["12","13","14","15","16","16bis","17","RORO"]}`

### Modifications Frontend

#### 1. Module de constantes (`frontend/src/constants/postes.ts`)
- **Création** : Nouveau module centralisant les postes officiels
- **Fonctions** :
  - `POSTES_AGADIR` : Liste officielle
  - `isValidPoste()` : Validation d'un poste
  - `getPosteOptions()` : Options pour le filtre (avec "Tous")
  - `getPosteSelectOptions()` : Options pour le select (sans "Tous")

#### 2. Composant NaviresAQuaiSection (`frontend/src/app/chef_escale/page.tsx`)
- **Modification** : Utilisation de la constante locale comme fallback
- **Amélioration** : Gestion des erreurs de validation côté serveur
- **Filtre** : Utilisation de `getPosteOptions()` pour le filtre "Poste"

#### 3. Composant NavireAQuaiModal (`frontend/src/app/chef_escale/page.tsx`)
- **Validation côté client** : Vérification des champs obligatoires
- **Select contrôlé** : Remplacement de l'input libre par un select
- **Gestion des erreurs** : Affichage des messages d'erreur sous les champs
- **Valeurs historiques** : Gestion des valeurs invalides existantes
- **Accessibilité** : Navigation clavier et focus visible

### Fonctionnalités Implémentées

#### ✅ Backend
- [x] Validation serveur des postes
- [x] Endpoint public pour la liste des postes
- [x] Messages d'erreur en français
- [x] Pas de modification du schéma PostgreSQL

#### ✅ Frontend
- [x] Select contrôlé (pas de saisie libre)
- [x] Options exactes dans l'ordre naturel
- [x] Validation côté client
- [x] Gestion des valeurs historiques invalides
- [x] Messages d'erreur sous les champs
- [x] Filtre aligné sur la même liste
- [x] Fallback sur la constante locale
- [x] Accessibilité (clavier, focus, aria)

#### ✅ Cas Particuliers
- [x] **16bis** : Respect de l'ordre naturel
- [x] **Édition de données historiques** : Affichage "Valeur non autorisée (corriger)"
- [x] **Soumission sans poste** : Blocage avec message
- [x] **Rejets serveur** : Affichage des messages d'erreur

### Tests

#### Scripts de Test
- `test_postes_simple.py` : Test de l'endpoint public
- `test_postes_validation.py` : Tests complets (nécessite authentification)

#### Résultats des Tests
```
✅ Endpoint postes_disponibles : 200 OK
✅ Liste des postes correcte : ["12","13","14","15","16","16bis","17","RORO"]
✅ Validation serveur fonctionnelle
```

### Utilisation

#### Pour les Développeurs
```typescript
import { POSTES_AGADIR, isValidPoste, getPosteOptions } from '../../constants/postes';

// Validation
if (isValidPoste(poste)) {
  // Poste valide
}

// Options pour select
const options = getPosteSelectOptions();
```

#### Pour les Utilisateurs
1. **Création** : Sélection obligatoire dans la liste déroulante
2. **Édition** : Même contrainte, avec gestion des valeurs historiques
3. **Filtre** : Sélection dans la même liste + option "Tous"

### Contraintes Respectées
- ✅ Pas de modification du schéma PostgreSQL
- ✅ Cohérence avec le design existant
- ✅ Réutilisation des patterns UI existants
- ✅ Textes en français
- ✅ Accessibilité de base
- ✅ Fallback robuste

### Prochaines Étapes (Optionnelles)
- [ ] Implémentation de toasts de notification
- [ ] Pagination du tableau
- [ ] Alerte d'oubli pour les enregistrements ouverts > X heures
- [ ] Système d'audit pour les corrections d'heure

