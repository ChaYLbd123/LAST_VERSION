#!/usr/bin/env python3
"""
Script de test pour vérifier la création de navires
"""

import requests
import json
from datetime import datetime, timedelta

# Configuration
BASE_URL = "http://127.0.0.1:8000"
ENDPOINT = "/api/chef-escale/navires/arrivee/"

def test_navire_creation():
    """Test de la création d'un navire"""
    try:
        print(f"🔍 Test de création de navire: {BASE_URL}{ENDPOINT}")
        
        # Données de test pour un navire
        navire_data = {
            "num_escale": "TEST001",
            "nom_navire": "Navire Test",
            "longueur_navire_en_m": 200.0,
            "largeur_navire_en_m": 35.0,
            "profondeur_navire_en_m": 12.0,
            "provenance": "Port Test",
            "destination": "Port Destination",
            "etat_navire": "A QUAI",
            "date_arrivee_estimee": datetime.now().isoformat(),
            "date_depart_estimee": (datetime.now() + timedelta(days=2)).isoformat(),
            "id_poste": "12"  # Poste existant
        }
        
        print(f"📤 Données à envoyer: {json.dumps(navire_data, indent=2)}")
        
        # Appel POST pour créer le navire
        response = requests.post(
            f"{BASE_URL}{ENDPOINT}",
            json=navire_data,
            headers={"Content-Type": "application/json"}
        )
        
        print(f"📊 Status Code: {response.status_code}")
        print(f"📊 Headers: {dict(response.headers)}")
        
        if response.status_code in [200, 201]:
            data = response.json()
            print(f"✅ Navire créé avec succès!")
            print(f"📄 Réponse: {json.dumps(data, indent=2)}")
        else:
            print(f"❌ Erreur: {response.status_code}")
            print(f"📄 Contenu: {response.text}")
            
    except requests.exceptions.ConnectionError:
        print("❌ Impossible de se connecter au serveur. Assurez-vous qu'il est démarré.")
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")

def test_postes_capacite():
    """Test de l'endpoint des capacités des postes"""
    try:
        endpoint = "/api/chef-escale/postes-capacite/"
        print(f"\n🔍 Test des capacités des postes: {BASE_URL}{endpoint}")
        
        response = requests.get(f"{BASE_URL}{endpoint}")
        
        print(f"📊 Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Capacités reçues: {len(data)} postes")
            
            # Afficher les capacités du poste 12
            poste_12 = next((p for p in data if p['id_poste'] == '12'), None)
            if poste_12:
                print(f"\n🏗️  Poste 12:")
                print(f"   - État: {poste_12['etat_poste']}")
                print(f"   - Capacité restante L: {poste_12['capacite_restante_longueur_m']}m ({poste_12['capacite_restante_pct_longueur']}%)")
                print(f"   - Capacité restante l: {poste_12['capacite_restante_largeur_m']}m ({poste_12['capacite_restante_pct_largeur']}%)")
            else:
                print("❌ Poste 12 non trouvé")
                
        else:
            print(f"❌ Erreur: {response.status_code}")
            print(f"📄 Contenu: {response.text}")
            
    except Exception as e:
        print(f"❌ Erreur: {e}")

if __name__ == "__main__":
    print("🚀 Test de création de navire")
    print("=" * 50)
    
    # Test 1: Vérifier les capacités avant
    test_postes_capacite()
    
    # Test 2: Créer un navire
    test_navire_creation()
    
    # Test 3: Vérifier les capacités après
    print("\n" + "=" * 30)
    print("🔄 Vérification des capacités après création...")
    test_postes_capacite()
    
    print("\n" + "=" * 50)
    print("✅ Test terminé")
