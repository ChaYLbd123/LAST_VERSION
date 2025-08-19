#!/usr/bin/env python
import os
import django
import requests
import json

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

print("=== Test complet de l'authentification JWT ===")

# Configuration
BASE_URL = "http://localhost:8000"
TOKEN_ENDPOINT = "/api/users/jwt/token/"
TEST_ENDPOINT = "/api/chef-escale/navires/arrivee/"

# Données de test
test_data = {
    "num_escale": "E12345",
    "nom_navire": "Test Ship",
    "id_poste": "12",
    "longueur_navire_en_m": 200,
    "largeur_navire_en_m": 30,
    "etat_navire": "A QUAI"
}

print(f"1. Obtention du token JWT...")
print(f"URL: {BASE_URL}{TOKEN_ENDPOINT}")

try:
    # Obtenir le token JWT
    token_response = requests.post(
        f"{BASE_URL}{TOKEN_ENDPOINT}",
        json={"id_utilisateur": "admin002", "mot_de_passe": "admin"},
        headers={"Content-Type": "application/json"}
    )
    
    if token_response.status_code == 200:
        token_data = token_response.json()
        access_token = token_data.get('access')
        print(f"✅ Token obtenu: {access_token[:50]}...")
        
        # Test de l'endpoint avec le token
        print(f"\n2. Test de l'endpoint avec authentification...")
        print(f"URL: {BASE_URL}{TEST_ENDPOINT}")
        
        headers = {
            "Authorization": f"Bearer {access_token}",
            "Content-Type": "application/json"
        }
        
        response = requests.post(
            f"{BASE_URL}{TEST_ENDPOINT}",
            json=test_data,
            headers=headers
        )
        
        print(f"Status: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 200:
            print("✅ Endpoint fonctionne correctement avec JWT !")
        elif response.status_code == 400:
            print("⚠️ Endpoint accessible mais erreur de validation des données")
        else:
            print(f"❌ Endpoint accessible mais erreur: {response.status_code}")
            
    else:
        print(f"❌ Erreur lors de l'obtention du token: {token_response.status_code}")
        print(f"Response: {token_response.text}")
        
except Exception as e:
    print(f"❌ Erreur: {e}")
    import traceback
    traceback.print_exc()
