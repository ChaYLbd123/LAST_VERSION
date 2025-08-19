# Flux "Appareiller" - Implémentation Complète

## Vue d'ensemble

Un flux robuste d'appareillage des navires a été implémenté avec gestion complète des erreurs, confirmation utilisateur et mise à jour automatique des données.

## Backend Django

### 1. Modèle Navire
- **Champ ajouté** : `date_appareillage` (DateTimeField, nullable)
- **Migration** : `0007_add_date_appareillage.py`

### 2. Endpoint API
- **URL** : `POST /api/chef-escale/navires/{num_escale}/appareillage/`
- **Vue** : `NavireAppareillageAPIView`
- **Permissions** : `IsAuthenticated`

### 3. Règles métier implémentées
- ✅ Vérification que le navire existe
- ✅ Vérification que le navire n'est pas déjà appareillé
- ✅ Vérification que le navire est "À QUAI"
- ✅ Mise à jour de `date_appareillage` = `now()`
- ✅ Changement d'état vers "APPAREILLAGE"
- ✅ Libération automatique du poste d'accostage
- ✅ Gestion des erreurs standardisées (400, 401, 404, 409, 500)

### 4. Réponse API
```json
{
  "message": "Navire appareillé avec succès",
  "navire": {
    "num_escale": "ESC001",
    "nom_navire": "MSC Oscar",
    "date_appareillage": "2025-01-20T10:30:00Z",
    "etat_navire": "APPAREILLAGE"
  },
  "poste_liberé": "12"
}
```

## Frontend Next.js

### 1. Service API
- **Fonction** : `appareillerNavire(numEscale: string, data: any)`
- **Endpoint** : `/api/chef-escale/navires/{num_escale}/appareillage/`
- **Méthode** : POST

### 2. Composants impliqués
- **NaviresAquai** : Liste des navires à quai
- **NavireCardCompact** : Carte individuelle avec bouton "Appareiller"
- **ConfirmationModal** : Modal de confirmation avant appareillage

### 3. Flux utilisateur
1. **Clic sur "Appareiller"** → Ouverture du modal de confirmation
2. **Confirmation** → Appel API avec état de chargement
3. **Succès** → Toast de succès + rafraîchissement des données
4. **Erreur** → Toast d'erreur avec message spécifique

### 4. Gestion des erreurs
- **409** : "Impossible d'appareiller : des opérations sont encore en cours"
- **400** : "Le navire ne peut pas être appareillé"
- **401** : "Session expirée, veuillez vous reconnecter"
- **Autres** : Message d'erreur générique

### 5. États de chargement
- Bouton désactivé pendant l'appareillage
- Texte "Appareillage..." affiché
- Spinner visuel sur la carte du navire

## Règles métier respectées

### ✅ Contraintes d'appareillage
- Seuls les navires "À QUAI" peuvent être appareillés
- Impossible d'appareiller un navire déjà appareillé
- Vérification des affectations en cours (TODO: à implémenter selon vos règles)

### ✅ Libération des ressources
- Le poste d'accostage est automatiquement libéré
- L'occupation est marquée comme terminée (`date_fin = now()`)

### ✅ Cohérence des données
- Rafraîchissement automatique après appareillage
- Mise à jour des statistiques en temps réel
- Suppression du navire de la liste "à quai"

## Sécurité et robustesse

### 🔐 Authentification
- JWT Bearer token requis
- Gestion automatique des tokens expirés
- Redirection vers login si nécessaire

### 🛡️ Validation
- Vérification des préconditions côté serveur
- Gestion des erreurs de validation
- Messages d'erreur explicites

### 🔄 Gestion des erreurs
- Rollback automatique en cas d'échec
- Logs détaillés pour le débogage
- Messages utilisateur appropriés

## Utilisation

### 1. Démarrer le backend
```bash
cd backend
python manage.py migrate  # Appliquer la migration
python manage.py runserver
```

### 2. Démarrer le frontend
```bash
cd frontend
npm run dev
```

### 3. Tester l'appareillage
1. Se connecter en tant que chef d'escale
2. Aller sur "Postes d'Accostage"
3. Cliquer sur "Appareiller" sur un navire à quai
4. Confirmer dans le modal
5. Vérifier que le navire disparaît de la liste

## Extensions futures

### 🔮 Fonctionnalités à ajouter
- Vérification des affectations en cours (409 Conflict)
- Historique des appareillages
- Notifications en temps réel
- Validation des documents de départ
- Intégration avec les systèmes portuaires

### 📊 Métriques et monitoring
- Temps moyen d'appareillage
- Taux de réussite des appareillages
- Alertes sur les appareillages tardifs
- Logs d'audit complets

## Support et maintenance

### 🐛 Dépannage
- Vérifier les logs Django pour les erreurs backend
- Vérifier la console navigateur pour les erreurs frontend
- S'assurer que la migration a été appliquée

### 🔧 Maintenance
- Surveiller les performances de l'API
- Vérifier la cohérence des données
- Mettre à jour les dépendances régulièrement
