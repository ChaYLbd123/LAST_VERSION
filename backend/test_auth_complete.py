#!/usr/bin/env python
"""
Script de test complet pour vérifier l'authentification JWT
après toutes les corrections appliquées
"""

import os
import sys
import django
import requests
import json

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

from users.models import Utilisateur

def test_authentication():
    """Test complet de l'authentification JWT"""
    
    print("🧪 Test complet de l'authentification JWT")
    print("=" * 60)
    
    # 1. Vérifier qu'il y a des utilisateurs dans la base
    try:
        users = Utilisateur.objects.all()
        print(f"✅ {users.count()} utilisateurs trouvés dans la base")
        
        for user in users[:3]:  # Afficher les 3 premiers
            print(f"   - {user.id_utilisateur} ({user.nom_utilisateur}) - Rôle: {user.role}")
            
    except Exception as e:
        print(f"❌ Erreur lors de la récupération des utilisateurs: {e}")
        return False
    
    # 2. Test de connexion
    print("\n🔐 Test de connexion...")
    
    login_data = {
        "id_utilisateur": "admin002",  # Utilisez un ID existant
        "mot_de_passe": "admin"        # Utilisez le bon mot de passe
    }
    
    try:
        response = requests.post(
            "http://localhost:8000/api/users/login/",
            json=login_data,
            headers={"Content-Type": "application/json"}
        )
        
        if response.status_code == 200:
            data = response.json()
            print("✅ Connexion réussie!")
            print(f"   - Token: {data.get('token', 'N/A')[:50]}...")
            print(f"   - Rôle: {data.get('user', {}).get('role', 'N/A')}")
            print(f"   - ID: {data.get('user', {}).get('id', 'N/A')}")
            
            # 3. Test d'authentification avec le token
            print("\n🔑 Test d'authentification avec le token...")
            
            token = data.get('token')
            if token:
                headers = {
                    "Authorization": f"Bearer {token}",
                    "Content-Type": "application/json"
                }
                
                # Test de l'endpoint whoami
                print("\n   📍 Test de l'endpoint whoami...")
                try:
                    whoami_response = requests.get(
                        "http://localhost:8000/api/users/whoami/",
                        headers=headers
                    )
                    
                    if whoami_response.status_code == 200:
                        whoami_data = whoami_response.json()
                        print("   ✅ Endpoint whoami accessible!")
                        print(f"      - Authentifié: {whoami_data.get('is_authenticated')}")
                        print(f"      - ID: {whoami_data.get('id')}")
                        print(f"      - Nom: {whoami_data.get('nom')}")
                        print(f"      - Rôle: {whoami_data.get('role')}")
                    else:
                        print(f"   ❌ Endpoint whoami retourne: {whoami_response.status_code}")
                        print(f"      Réponse: {whoami_response.text[:200]}...")
                        
                except Exception as e:
                    print(f"   ❌ Erreur lors du test whoami: {e}")
                
                # Test d'un endpoint protégé
                print("\n   🚢 Test d'un endpoint protégé...")
                try:
                    test_response = requests.get(
                        "http://localhost:8000/api/chef-escale/navires/",
                        headers=headers
                    )
                    
                    if test_response.status_code == 200:
                        print("   ✅ Endpoint protégé accessible!")
                        navires_data = test_response.json()
                        print(f"      - Réponse reçue: {len(navires_data) if isinstance(navires_data, list) else 'N/A'} éléments")
                    else:
                        print(f"   ⚠️ Endpoint protégé retourne: {test_response.status_code}")
                        print(f"      Réponse: {test_response.text[:200]}...")
                        
                except Exception as e:
                    print(f"   ❌ Erreur lors du test endpoint protégé: {e}")
                    
            else:
                print("❌ Aucun token reçu")
                
        else:
            print(f"❌ Échec de connexion: {response.status_code}")
            print(f"   Réponse: {response.text}")
            
    except requests.exceptions.ConnectionError:
        print("❌ Impossible de se connecter au serveur Django")
        print("   Assurez-vous que le serveur tourne sur http://localhost:8000")
    except Exception as e:
        print(f"❌ Erreur lors du test: {e}")
    
    print("\n" + "=" * 60)
    print("🎯 Test terminé!")
    
    return True

if __name__ == "__main__":
    test_authentication()
