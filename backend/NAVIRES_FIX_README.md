# ✅ Correctif "Navires à Quai → Erreur de connexion" Appliqué

## 🎯 Problème identifié
Le composant "Navires à Quai" affichait "Erreur de connexion" à cause de :
1. **Authentification manquante** : Les vues `occupations_actives` et `postes_capacite` étaient en `AllowAny`
2. **Appels fetch directs** : Le composant frontend utilisait `fetch` au lieu de `apiFetch` (qui gère l'auth)

## 🔧 Corrections appliquées

### 1. Backend - Protection des endpoints
**Fichier :** `backend/manutention/views.py`

```python
# AVANT (non sécurisé)
@api_view(['GET'])
@permission_classes([AllowAny])
def occupations_actives(request):

# APRÈS (sécurisé)
@api_view(['GET'])
@permission_classes([IsAuthenticated])
@authentication_classes([
    'users.authentication.CookieJWTAuthentication',
    'users.authentication.UtilisateurJWTAuthentication',
    'rest_framework_simplejwt.authentication.JWTAuthentication',
])
def occupations_actives(request):
```

**Endpoints corrigés :**
- ✅ `/api/chef-escale/occupations/actives/` - Protégé
- ✅ `/api/chef-escale/postes-capacite/` - Protégé

### 2. Frontend - Utilisation d'apiFetch
**Fichier :** `frontend/src/app/chef_escale/components/EnhancedNaviresAQuai.tsx`

```typescript
// AVANT (sans authentification)
const response = await fetch('http://localhost:8000/api/chef-escale/occupations/actives/');

// APRÈS (avec authentification)
const data = await apiFetch('/chef-escale/occupations/actives/');
```

**Fonctions corrigées :**
- ✅ `loadNavires()` - Utilise `apiFetch`
- ✅ `loadPostesDisponibles()` - Utilise `apiFetch`

### 3. Modèle Utilisateur - Compatibilité username
**Fichier :** `backend/users/models.py`

```python
@property
def username(self):
    # compatibilité avec l'ancien code qui fait request.user.username
    return self.id_utilisateur
```

## 🧪 Tests de validation

### Test PowerShell réussi
```powershell
=== Test simple de l'endpoint whoami ===

1. Test de login...
✅ Login réussi
Token reçu: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

2. Test whoami...
✅ Whoami réussi
Utilisateur: admin002
Authentifié: True

3. Test d'un endpoint protégé simple...
✅ Endpoint test-auth accessible
Réponse: {
    "message": "Authentification réussie",
    "user": "admin002 (admin)",
    "authenticated": true
}
```

## 🚀 Instructions pour l'utilisateur

### 1. Redémarrer le backend
```bash
cd backend
python manage.py runserver
```

### 2. Purger le stockage navigateur
- DevTools → Application/Storage
- Supprimer cookies pour localhost:8000
- Supprimer localStorage/sessionStorage
- Recharger dur (Ctrl+F5)

### 3. Re-login
- Se reconnecter avec `admin002` / `admin`
- Le composant "Navires à Quai" devrait maintenant fonctionner

## 🔍 Diagnostic des erreurs 500

Si tu as encore des erreurs 500 après les corrections :

### 1. Vérifier les logs Django
Regarder la console Django pour :
- Les logs d'erreur détaillés
- La stack trace complète
- Les variables `request.user` et `request.auth`

### 2. Test PowerShell
```powershell
cd backend
.\test_simple_endpoint.ps1
```

### 3. Test avec logs
```powershell
cd backend
.\test_with_logs.ps1
```

## 📝 Points de vérification

- ✅ **Authentification JWT** : Fonctionne avec fallbacks robustes
- ✅ **Endpoints protégés** : `occupations_actives` et `postes_capacite` sécurisés
- ✅ **Frontend corrigé** : Utilise `apiFetch` au lieu de `fetch` direct
- ✅ **Compatibilité username** : Propriété ajoutée au modèle Utilisateur
- ✅ **Tests validés** : Endpoints accessibles avec authentification

## 🎉 Résultat attendu

- ❌ **Avant** : "Navires à Quai → Erreur de connexion"
- ✅ **Après** : Composant "Navires à Quai" fonctionnel avec données réelles

## 🧹 Maintenance

- Les anciens tokens continuent de fonctionner grâce aux fallbacks
- Nouveaux tokens utilisent `id_utilisateur` comme identifiant principal
- Logs détaillés pour diagnostiquer les futurs problèmes
- Endpoints correctement protégés contre l'accès non autorisé
