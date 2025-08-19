#!/usr/bin/env python3
"""
Test simple du statut du serveur
"""

import requests

def test_server():
    """Test basique du serveur"""
    print("🧪 Test du statut du serveur")
    print("=" * 40)
    
    try:
        # Test de base du serveur
        response = requests.get("http://localhost:8000/")
        print(f"📡 Serveur principal: {response.status_code}")
        
        # Test de l'endpoint des postes (sans auth)
        response = requests.get("http://localhost:8000/api/chef-escale/postes/")
        print(f"📋 Postes d'accostage: {response.status_code}")
        
        if response.status_code == 200:
            print("   ✅ Serveur fonctionne correctement!")
        else:
            print(f"   ⚠️  Endpoint protégé (normal): {response.status_code}")
            
    except requests.exceptions.ConnectionError:
        print("   ❌ Impossible de se connecter au serveur")
        print("   💡 Assurez-vous que le serveur Django est démarré")
    except Exception as e:
        print(f"   ❌ Erreur: {e}")

if __name__ == "__main__":
    test_server()
