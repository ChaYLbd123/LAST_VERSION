# Correctif JWT - Instructions de Test

## Problème résolu
Le message "User not found" venait de l'authentification JWT : le token était valide mais l'ID dans le claim `user_id` ne correspondait à aucun utilisateur dans la base.

## Correctif implémenté
1. **Authentication robuste** : Fallbacks multiples dans `users/authentication.py`
2. **Logging détaillé** : Pour diagnostiquer les problèmes
3. **Gestion des anciens tokens** : Compatibilité avec d'anciens formats

## Étapes de test

### 1. Redémarrer le backend
```bash
cd backend
python manage.py runserver
```

### 2. Purger le stockage navigateur
- Ouvrir DevTools → Application/Storage
- Supprimer tous les cookies pour localhost:8000 et 127.0.0.1:8000
- Supprimer localStorage/sessionStorage
- Recharger dur (Ctrl+F5)

### 3. Test PowerShell
```powershell
cd backend
.\test_auth_powershell.ps1
```

### 4. Vérification attendue
- ✅ Login réussi
- ✅ Token reçu
- ✅ Whoami fonctionne
- ✅ Token contient `"user_id": "admin002"`

## Fallbacks implémentés
1. **Principal** : `id_utilisateur` (configuré dans settings)
2. **Fallback 1** : `nom_utilisateur` (anciens tokens)
3. **Fallback 2** : `pk` (clé primaire)

## Configuration vérifiée
- `USER_ID_FIELD = 'id_utilisateur'` ✅
- `USER_ID_CLAIM = 'user_id'` ✅
- `AUTH_USER_MODEL = 'users.Utilisateur'` ✅

## Logs de debug
Les logs dans la console Django montreront :
- Quelle méthode de lookup a fonctionné
- Les tentatives de fallback
- Les erreurs de configuration

## Si ça ne marche toujours pas
1. Vérifier que l'utilisateur `admin002` existe dans la base
2. Vérifier les logs Django pour les erreurs
3. Décoder le token manuellement pour voir le contenu
4. Vérifier que le backend est bien redémarré
