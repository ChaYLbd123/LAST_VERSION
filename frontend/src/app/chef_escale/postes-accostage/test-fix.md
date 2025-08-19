# Corrections apportées pour résoudre l'erreur TypeError

## Problème identifié
L'erreur `TypeError: Cannot read properties of undefined (reading 'toFixed')` se produisait quand on essayait d'appeler `.toFixed()` sur des valeurs `undefined` ou `null` retournées par l'API.

## Solutions implémentées

### 1. Fonction utilitaire sécurisée (`utils/number.ts`)
```typescript
export function fmtNum(value: unknown, digits = 2): string {
  const num = Number(value);
  return Number.isFinite(num) ? num.toFixed(digits) : "—";
}
```

### 2. Types TypeScript sécurisés (`types/postes.ts`)
- Toutes les propriétés numériques sont optionnelles et peuvent être `undefined`
- Interface `PosteAccostage` avec champs calculés optionnels
- Interface `Navire` compatible avec les composants existants

### 3. Utilisation sécurisée dans les composants
- Remplacement de tous les `.toFixed()` par `fmtNum()`
- Vérification des valeurs avant utilisation
- Fallback vers des valeurs par défaut

### 4. Composants mis à jour
- `PostesTable.tsx` : Utilise `fmtNum` pour l'affichage
- `PostesAccostagePage.tsx` : Types sécurisés et formatage sécurisé
- Modal d'ajout : Affichage sécurisé des dimensions des postes

## Avantages
✅ **Plus d'erreurs runtime** : `fmtNum` gère tous les cas edge
✅ **Code plus robuste** : Vérifications de type TypeScript
✅ **Meilleure UX** : Affichage "—" au lieu de crash
✅ **Maintenance facilitée** : Types centralisés et cohérents

## Utilisation
```typescript
import { fmtNum } from '../../../utils/number';

// Au lieu de : value.toFixed(2)
// Utiliser : fmtNum(value, 2)

// Exemple dans le select des postes
Poste {poste.id_poste} - {fmtNum(poste.longueur_restante ?? poste.longueur_poste_en_m)}m
```
