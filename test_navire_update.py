#!/usr/bin/env python3
"""
Test de l'endpoint de mise à jour des navires
"""

import requests
import json

# Configuration
API_BASE = "http://127.0.0.1:8000"
NAVIRE_TEST = "TESTLATS"

def test_navire_update():
    """Test de la mise à jour d'un navire"""
    print("🧪 Test de mise à jour du navire", NAVIRE_TEST)
    
    # 1. Vérifier que le navire existe
    print(f"\n1. Vérification de l'existence du navire {NAVIRE_TEST}")
    try:
        response = requests.get(f"{API_BASE}/api/chef-escale/occupations/actives/")
        if response.ok:
            navires = response.json()
            navire = next((n for n in navires if n.get('num_escale') == NAVIRE_TEST), None)
            if navire:
                print(f"   ✅ Navire trouvé: {navire.get('nom_navire')}")
                print(f"   📍 Poste actuel: {navire.get('id_poste')}")
            else:
                print(f"   ❌ Navire {NAVIRE_TEST} non trouvé dans les occupations actives")
                return
        else:
            print(f"   ❌ Erreur lors de la récupération des navires: {response.status_code}")
            return
    except Exception as e:
        print(f"   ❌ Erreur: {e}")
        return
    
    # 2. Test de mise à jour simple
    print(f"\n2. Test de mise à jour simple")
    try:
        update_data = {
            "nom_navire": "TEST LATS MODIFIE",
            "provenance": "Test Provenance"
        }
        
        response = requests.patch(
            f"{API_BASE}/api/chef-escale/navires/{NAVIRE_TEST}/",
            headers={'Content-Type': 'application/json'},
            json=update_data
        )
        
        print(f"   📤 Données envoyées: {json.dumps(update_data, indent=2)}")
        print(f"   📥 Réponse: {response.status_code}")
        
        if response.ok:
            result = response.json()
            print(f"   ✅ Mise à jour réussie: {result.get('message')}")
        else:
            print(f"   ❌ Échec de la mise à jour")
            try:
                error_data = response.json()
                print(f"   📋 Détails de l'erreur: {json.dumps(error_data, indent=2)}")
            except:
                print(f"   📋 Texte de l'erreur: {response.text}")
                
    except Exception as e:
        print(f"   ❌ Erreur lors du test: {e}")

if __name__ == "__main__":
    test_navire_update()
