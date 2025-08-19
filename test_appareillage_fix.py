#!/usr/bin/env python3
"""
Test de l'endpoint d'appareillage après correction
"""

import requests
import json

# Configuration
API_BASE = "http://localhost:8000"
NAVIRE_TEST = "TEST1"  # Utiliser un numéro d'escale qui existe

def test_appareillage():
    """Test de l'endpoint d'appareillage"""
    print("🧪 Test de l'endpoint d'appareillage (après correction)")
    print("=" * 60)
    
    # 1. Vérifier l'état actuel du navire
    print(f"\n1. Vérification de l'état actuel du navire {NAVIRE_TEST}")
    try:
        response = requests.get(f"{API_BASE}/api/chef-escale/navires/{NAVIRE_TEST}/")
        if response.status_code == 200:
            navire = response.json()
            print(f"   ✅ Navire trouvé: {navire['nom_navire']}")
            print(f"   📍 Poste actuel: {navire.get('id_poste', 'Aucun')}")
            print(f"   🚢 État: {navire.get('etat_navire', 'Non défini')}")
        else:
            print(f"   ❌ Erreur {response.status_code}: {response.text}")
            return
    except Exception as e:
        print(f"   ❌ Erreur de connexion: {e}")
        return
    
    # 2. Test de l'appareillage
    print(f"\n2. Test de l'appareillage du navire {NAVIRE_TEST}")
    try:
        response = requests.post(
            f"{API_BASE}/api/chef-escale/navires/{NAVIRE_TEST}/appareillage/",
            headers={'Content-Type': 'application/json'}
        )
        
        print(f"   📡 Status: {response.status_code}")
        print(f"   📄 Réponse: {response.text}")
        
        if response.status_code == 200:
            result = response.json()
            print(f"   ✅ Appareillage réussi!")
            print(f"   📝 Message: {result.get('message', 'N/A')}")
            if 'poste_liberé' in result:
                print(f"   🆓 Poste libéré: {result['poste_liberé']}")
        else:
            print(f"   ❌ Échec de l'appareillage")
            
    except Exception as e:
        print(f"   ❌ Erreur lors de l'appareillage: {e}")
    
    # 3. Vérifier l'état après appareillage
    print(f"\n3. Vérification de l'état après appareillage")
    try:
        response = requests.get(f"{API_BASE}/api/chef-escale/navires/{NAVIRE_TEST}/")
        if response.status_code == 200:
            navire = response.json()
            print(f"   🚢 Nouvel état: {navire.get('etat_navire', 'Non défini')}")
            print(f"   📍 Nouveau poste: {navire.get('id_poste', 'Aucun')}")
            print(f"   ⏰ Date appareillage: {navire.get('date_appareillage', 'Non définie')}")
        else:
            print(f"   ❌ Erreur lors de la vérification: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Erreur de connexion: {e}")

if __name__ == "__main__":
    test_appareillage()
