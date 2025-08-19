# 🔐 Test de l'Authentification JWT

## ✅ Configuration actuelle

Votre configuration JWT est maintenant correcte :

```python
SIMPLE_JWT = {
    'USER_ID_FIELD': 'id_utilisateur',   # ✅ Aligné avec votre modèle
    'USER_ID_CLAIM': 'user_id',
    # ... autres paramètres
}
```

## 🔄 Étapes de test

### 1. **Redémarrez le serveur Django**
```bash
# Arrêtez le serveur (Ctrl+C)
# Puis relancez
python manage.py runserver
```

### 2. **Testez l'authentification**
```bash
# Depuis le dossier backend
python test_auth.py
```

### 3. **Test manuel avec curl**

#### Connexion
```bash
curl -X POST http://127.0.0.1:8000/api/users/login/ \
  -H "Content-Type: application/json" \
  -d '{"id_utilisateur":"admin002","mot_de_passe":"admin"}'
```

**Réponse attendue :**
```json
{
  "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "user": {
    "id": "admin002",
    "nom": "admin",
    "role": "admin"
  }
}
```

#### Test avec le token
```bash
# Remplacez <ACCESS_TOKEN> par le token reçu
curl -X POST http://127.0.0.1:8000/api/chef-escale/navires/arrivee/ \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"nom_navire":"Test","imo":"1234567"}'
```

## 🧪 Test Frontend

### 1. **Nettoyez les anciens tokens**
- Déconnectez-vous de votre application
- Supprimez les cookies `access` dans votre navigateur

### 2. **Reconnectez-vous**
- Connectez-vous à nouveau pour obtenir un nouveau token JWT
- Le nouveau token contiendra `user_id: "admin002"` au lieu de `user_id: "admin"`

### 3. **Testez la création de navire**
- Essayez de créer un nouveau navire
- L'erreur "User not found" devrait être résolue

## 🔍 Vérification

### Structure du token attendue
```json
{
  "user_id": "admin002",        // ✅ id_utilisateur (pas username)
  "exp": 1755451105,            // ✅ expiration
  "iat": 1755447505             // ✅ émis à
}
```

**Note :** Le token ne contient plus `role` et `nom_utilisateur` car ils sont maintenant dans la réponse `user` du login.

### Flux d'authentification
1. **Login** → Token JWT avec `user_id: "admin002"`
2. **Requête API** → Django cherche `Utilisateur.objects.get(id_utilisateur="admin002")`
3. **Utilisateur trouvé** → Authentification réussie ✅

## 🚨 Dépannage

### Si l'erreur persiste
1. Vérifiez que le serveur a bien redémarré
2. Vérifiez que vous êtes bien reconnecté (nouveau token)
3. Vérifiez les logs Django pour plus de détails

### Test avec l'endpoint whoami
```bash
# Test de l'authentification
curl -X GET http://127.0.0.1:8000/api/users/whoami/ \
  -H "Authorization: Bearer <VOTRE_TOKEN>"
```

**Réponse attendue si authentifié :**
```json
{
  "auth": "TokenUser",
  "is_authenticated": true,
  "id": "admin002",
  "nom": "admin",
  "role": "admin"
}
```

### Test PowerShell (Windows)
```powershell
# 1) Login
$login = Invoke-RestMethod -Method POST `
  -Uri "http://127.0.0.1:8000/api/users/login/" `
  -ContentType "application/json" `
  -Body '{"id_utilisateur":"admin002","mot_de_passe":"admin"}'
$token = $login.token

# 2) Test whoami
Invoke-RestMethod -Method GET `
  -Uri "http://127.0.0.1:8000/api/users/whoami/" `
  -Headers @{ Authorization = "Bearer $token" }
```

### Logs utiles
```python
# Dans settings.py, vous avez déjà
LOGGING = {
    'users': {'level': 'DEBUG'},      # Logs d'authentification
    'rest_framework': {'level': 'INFO'}, # Logs des API
}
```

## 🎯 Résultat attendu

Après ces corrections :
- ✅ L'authentification JWT fonctionne
- ✅ La création de navires fonctionne
- ✅ Plus d'erreur "User not found"
- ✅ Cohérence entre modèle, JWT et authentification
