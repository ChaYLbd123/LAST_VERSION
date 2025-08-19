# Correction de l'API et Gestion d'Erreur

## 🔧 Problèmes Identifiés et Corrigés

### 1. Erreur `TypeError: response.json is not a function`

**Cause :** La fonction `apiFetch` retournait déjà du JSON parsé, mais les composants frontend appelaient encore `.json()` sur la réponse.

**Solution appliquée :** 
- ✅ Suppression de tous les appels `response.json()` dans les composants
- ✅ Mise à jour de la gestion d'erreur pour utiliser directement la réponse

### 2. URLs Incorrectes (Erreur 404)

**Cause :** Les URLs du frontend ne correspondaient pas aux routes du backend :
- ❌ Frontend : `/chef-escale/navires/arrivee`
- ✅ Backend : `/api/chef-escale/navires/arrivee/`

**Solution appliquée :**
- ✅ Correction de la base URL dans `api.ts` : `http://127.0.0.1:8000/api`
- ✅ Ajout automatique du préfixe `/api/` à toutes les URLs
- ✅ Ajout de logs pour tracer les URLs complètes

### 3. Gestion d'Erreur Améliorée

**Avant :** Messages d'erreur génériques masquant les vraies erreurs du backend
**Après :** Exposition complète des erreurs HTTP avec statut et corps de réponse

```typescript
// Nouvelle gestion d'erreur robuste
try {
  const response = await apiFetch('/chef-escale/navires/arrivee/', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  console.log('✅ Succès:', response);
} catch (err: any) {
  const status = err?.status;
  const body = err?.body;
  const msg = (body && (body.error || body.detail || body.message)) || 
              err?.message || 'Erreur lors de la création';
  
  console.error('❌ HTTP', status, '→', body);
  setError(msg);
}
```

## 📁 Fichiers Modifiés

### Frontend
- `frontend/src/services/api.ts` - Correction de la base URL et ajout de logs
- `frontend/src/app/chef_escale/postes-accostage/page.tsx` - Suppression des `.json()` et amélioration de la gestion d'erreur

### Backend
- `backend/manutention/views.py` - Vue API pour PosteAccostage
- `backend/manutention/serializers.py` - Sérialiseur avec validation
- `backend/manutention/urls.py` - Routes API
- `backend/manutention/models.py` - Modèle PosteAccostage

### Tests
- `test_postes_accostage.ps1` - Test de l'API PosteAccostage
- `test_navire_arrivee.ps1` - Test de l'API de création de navire

## 🧪 Tests et Vérification

### Test Rapide en PowerShell
```powershell
# Test de l'endpoint arrivee
curl.exe -X POST http://127.0.0.1:8000/api/chef-escale/navires/arrivee/ ^
  -H "Authorization: Bearer <TOKEN>" ^
  -H "Content-Type: application/json" ^
  -d "{\"num_escale\":\"ESC010\",\"nom_navire\":\"TEST\",\"id_poste\":\"12\"}"
```

### Vérifications à Faire
1. ✅ Backend démarré sur `http://127.0.0.1:8000`
2. ✅ Token JWT valide dans le header `Authorization: Bearer <TOKEN>`
3. ✅ URL complète : `/api/chef-escale/navires/arrivee/` (avec slash final)
4. ✅ Content-Type : `application/json`

## 🚀 Utilisation

### 1. Démarrer le Backend
```bash
cd backend
python manage.py runserver
```

### 2. Démarrer le Frontend
```bash
cd frontend
npm run dev
```

### 3. Tester l'API
- Utiliser le script PowerShell : `.\test_navire_arrivee.ps1`
- Ou utiliser curl/Postman avec l'URL complète
- Vérifier les logs dans la console du navigateur

## 🔍 Debugging

### Logs Frontend
La nouvelle `apiFetch` affiche maintenant :
```
→ POST http://127.0.0.1:8000/api/chef-escale/navires/arrivee/ {num_escale: "ESC010", ...}
```

### Erreurs Exposées
- **401** : Token manquant ou expiré
- **404** : URL incorrecte (vérifier le préfixe `/api/`)
- **400** : Données invalides (vérifier le JSON)
- **409** : Conflit (ex: num_escale déjà existant)

## 📝 Notes Importantes

1. **Toujours utiliser le préfixe `/api/`** dans les URLs frontend
2. **Ajouter le slash final** aux endpoints
3. **Vérifier le Content-Type** : `application/json`
4. **Inclure le token** dans le header Authorization
5. **Utiliser les logs** pour tracer les URLs et les erreurs

L'API est maintenant prête à être utilisée et testée ! 🎯
