#!/usr/bin/env python3
"""
Script de test simple pour l'API d'historique des navires
"""

import requests
import json

# Configuration
BASE_URL = "http://127.0.0.1:8000"
API_URL = f"{BASE_URL}/api/navires/historique/"

def test_historique_api():
    """Test de l'endpoint d'historique des navires"""
    
    print("🚢 Test de l'API Historique des Navires")
    print("=" * 50)
    
    try:
        # Test sans filtres
        print("\n1. Test sans filtres:")
        response = requests.get(API_URL)
        print(f"   Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"   Type de réponse: {type(data)}")
            print(f"   Total navires: {data.get('count', 'N/A')}")
            print(f"   Résultats: {len(data.get('results', []))}")
            
            if data.get('results'):
                navire = data['results'][0]
                print(f"   Premier navire: {navire.get('nom_navire')} ({navire.get('num_escale')})")
        else:
            print(f"   Erreur: {response.text}")
            
    except Exception as e:
        print(f"   Erreur de connexion: {e}")
    
    # Test avec pagination
    print("\n2. Test avec pagination:")
    try:
        params = {'page': 1, 'page_size': 5}
        response = requests.get(API_URL, params=params)
        print(f"   Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"   Page 1, taille 5: {len(data.get('results', []))}")
            print(f"   Total: {data.get('count', 'N/A')}")
    except Exception as e:
        print(f"   Erreur: {e}")
    
    print("\n" + "=" * 50)
    print("✅ Tests terminés")

if __name__ == "__main__":
    test_historique_api()
