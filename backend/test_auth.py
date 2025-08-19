#!/usr/bin/env python
"""
Script de test pour vérifier l'authentification JWT
Usage: python test_auth.py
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
    """Test de l'authentification JWT"""
    
    print("🧪 Test de l'authentification JWT")
    print("=" * 50)
    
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
                
                # Test d'un endpoint protégé
                test_response = requests.get(
                    "http://localhost:8000/api/chef-escale/navires/",
                    headers=headers
                )
                
                if test_response.status_code == 200:
                    print("✅ Authentification réussie! L'endpoint protégé est accessible.")
                else:
                    print(f"⚠️ Endpoint protégé retourne: {test_response.status_code}")
                    print(f"   Réponse: {test_response.text[:200]}...")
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
    
    print("\n" + "=" * 50)
    print("🎯 Test terminé!")

if __name__ == "__main__":
    test_authentication()
