#!/usr/bin/env python3
"""
Script pour régénérer les tokens JWT avec la nouvelle configuration
USER_ID_FIELD='id_utilisateur' (corrigé)
"""

import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

from rest_framework_simplejwt.tokens import RefreshToken
from users.models import Utilisateur
from django.contrib.auth import authenticate

def regenerate_tokens():
    """Régénère des tokens JWT pour les utilisateurs existants"""
    
    print("=== Régénération des tokens JWT ===")
    print("Configuration: USER_ID_FIELD='id_utilisateur'")
    
    # Lister les utilisateurs disponibles
    utilisateurs = Utilisateur.objects.all()
    print(f"\nUtilisateurs trouvés: {utilisateurs.count()}")
    
    for user in utilisateurs:
        print(f"\n--- Utilisateur: {user.id_utilisateur} ---")
        print(f"  Nom: {user.nom_utilisateur}")
        print(f"  Rôle: {user.role}")
        
        # Créer un RefreshToken avec l'id_utilisateur comme user_id
        try:
            # Générer le token directement avec le modèle Utilisateur
            refresh = RefreshToken.for_user(user)
            access_token = str(refresh.access_token)
            refresh_token = str(refresh)
            
            print(f"  ✓ Token généré")
            print(f"  Access Token: {access_token[:50]}...")
            print(f"  Refresh Token: {refresh_token[:50]}...")
            
            # Vérifier le contenu du token
            from rest_framework_simplejwt.tokens import AccessToken
            decoded = AccessToken(access_token)
            print(f"  Claims du token:")
            print(f"    - user_id: {decoded.get('user_id')}")
            print(f"    - exp: {decoded.get('exp')}")
            print(f"    - iat: {decoded.get('iat')}")
            
        except Exception as e:
            print(f"  ❌ Erreur: {e}")
    
    print("\n=== Test de validation ===")
    
    # Test avec un utilisateur spécifique (admin002 par exemple)
    test_username = "admin002"
    try:
        test_user = Utilisateur.objects.get(id_utilisateur=test_username)
        
        refresh = RefreshToken.for_user(test_user)
        access_token = str(refresh.access_token)
        
        print(f"Token de test pour {test_username}:")
        print(f"Access Token: {access_token}")
        
        # Test de décodage
        from rest_framework_simplejwt.tokens import AccessToken
        decoded = AccessToken(access_token)
        print(f"Token décodé - user_id: {decoded.get('user_id')}")
        
        print("\n✓ Test de validation réussi!")
        print(f"Vous pouvez maintenant utiliser ce token pour tester l'API:")
        print(f"curl -H 'Authorization: Bearer {access_token}' http://127.0.0.1:8000/api/auth-check/")
        
    except Utilisateur.DoesNotExist:
        print(f"❌ Utilisateur {test_username} non trouvé")
    except Exception as e:
        print(f"❌ Erreur lors du test: {e}")

if __name__ == "__main__":
    try:
        regenerate_tokens()
    except Exception as e:
        print(f"❌ Erreur: {e}")
        sys.exit(1)
