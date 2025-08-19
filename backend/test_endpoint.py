#!/usr/bin/env python
"""
Script pour tester l'endpoint /api/chef-escale/navires/arrivee/
"""
import os
import sys
import django
import requests
import json

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

from rest_framework_simplejwt.tokens import RefreshToken
from users.models import Utilisateur

def test_endpoint():
    """Teste l'endpoint avec authentification JWT"""
    
    print("🧪 Test de l'endpoint /api/chef-escale/navires/arrivee/")
    print("-" * 60)
    
    try:
        # Récupérer un utilisateur existant
        user = Utilisateur.objects.first()
        if not user:
            print("❌ Aucun utilisateur trouvé")
            return False
        
        print(f"👤 Utilisateur de test: {user.id_utilisateur}")
        
        # Créer un token JWT
        refresh = RefreshToken.for_user(user)
        access_token = str(refresh.access_token)
        
        print(f"✅ Token JWT créé: {access_token[:50]}...")
        
        # URL de l'endpoint
        url = "http://localhost:8000/api/chef-escale/navires/arrivee/"
        
        # Headers avec authentification
        headers = {
            'Authorization': f'Bearer {access_token}',
            'Content-Type': 'application/json',
        }
        
        # Données de test
        test_data = {
            "num_escale": "TEST001",
            "nom_navire": "NAVIRE TEST",
            "longueur_navire_en_m": 200.0,
            "largeur_navire_en_m": 30.0,
            "provenance": "TEST PORT",
            "destination": "TEST DEST",
            "date_arrivee_estimee": "2025-08-17T16:00:00Z"
        }
        
        print(f"🌐 Test de l'endpoint: {url}")
        print(f"📤 Données envoyées: {json.dumps(test_data, indent=2)}")
        
        # Test de la requête
        try:
            response = requests.post(url, json=test_data, headers=headers, timeout=10)
            
            print(f"📥 Réponse reçue:")
            print(f"   Status Code: {response.status_code}")
            print(f"   Headers: {dict(response.headers)}")
            
            if response.status_code == 200:
                print("✅ Endpoint fonctionne correctement!")
                print(f"   Réponse: {response.text}")
                return True
            elif response.status_code == 201:
                print("✅ Endpoint fonctionne (création réussie)!")
                print(f"   Réponse: {response.text}")
                return True
            else:
                print(f"⚠️ Endpoint répond mais avec un code inattendu: {response.status_code}")
                print(f"   Réponse: {response.text}")
                return False
                
        except requests.exceptions.ConnectionError:
            print("❌ Impossible de se connecter au serveur Django")
            print("   Assurez-vous que le serveur est démarré sur localhost:8000")
            return False
        except requests.exceptions.Timeout:
            print("❌ Timeout de la requête")
            return False
        except Exception as e:
            print(f"❌ Erreur lors de la requête: {e}")
            return False
        
    except Exception as e:
        print(f"❌ Erreur lors du test: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    success = test_endpoint()
    sys.exit(0 if success else 1)
