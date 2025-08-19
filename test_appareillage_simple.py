#!/usr/bin/env python3
"""
Test simple de l'appareillage après correction
"""

import requests
import json

def test_appareillage():
    """Test simple de l'appareillage"""
    print("🧪 Test de l'appareillage après correction")
    print("=" * 50)
    
    # Test de l'endpoint d'appareillage
    try:
        response = requests.post(
            "http://localhost:8000/api/chef-escale/navires/TEST1/appareillage/",
            headers={'Content-Type': 'application/json'}
        )
        
        print(f"📡 Status: {response.status_code}")
        print(f"📄 Réponse: {response.text}")
        
        if response.status_code == 200:
            print("✅ Appareillage réussi!")
        else:
            print(f"❌ Échec: {response.status_code}")
            
    except Exception as e:
        print(f"❌ Erreur: {e}")

if __name__ == "__main__":
    test_appareillage()
