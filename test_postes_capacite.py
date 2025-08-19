#!/usr/bin/env python3
"""
Script de test pour vérifier le calcul des capacités des postes
"""

import requests
import json

# Configuration
BASE_URL = "http://127.0.0.1:8000"
ENDPOINT = "/api/chef-escale/postes-capacite/"

def test_postes_capacite():
    """Test de l'endpoint postes_capacite"""
    try:
        print(f"🔍 Test de l'endpoint: {BASE_URL}{ENDPOINT}")
        
        # Appel GET sans authentification (pour tester la logique de base)
        response = requests.get(f"{BASE_URL}{ENDPOINT}")
        
        print(f"📊 Status Code: {response.status_code}")
        print(f"📊 Headers: {dict(response.headers)}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Données reçues: {len(data)} postes")
            
            # Afficher les détails de chaque poste
            for poste in data:
                print(f"\n🏗️  Poste {poste['id_poste']}:")
                print(f"   - Dimensions: {poste['longueur_poste_en_m']}m x {poste['largeur_poste_en_m']}m x {poste['profondeur_poste_en_m']}m")
                print(f"   - État: {poste['etat_poste']}")
                print(f"   - Capacité restante L: {poste['capacite_restante_longueur_m']}m ({poste['capacite_restante_pct_longueur']}%)")
                print(f"   - Capacité restante l: {poste['capacite_restante_largeur_m']}m ({poste['capacite_restante_pct_largeur']}%)")
                
        else:
            print(f"❌ Erreur: {response.status_code}")
            print(f"📄 Contenu: {response.text}")
            
    except requests.exceptions.ConnectionError:
        print("❌ Impossible de se connecter au serveur. Assurez-vous qu'il est démarré.")
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")

def test_navires_a_quai():
    """Test de l'endpoint des navires à quai"""
    try:
        endpoint = "/api/chef-escale/occupations/actives/"
        print(f"\n🔍 Test de l'endpoint: {BASE_URL}{endpoint}")
        
        response = requests.get(f"{BASE_URL}{endpoint}")
        
        print(f"📊 Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Navires à quai: {len(data)} navires")
            
            for navire in data:
                print(f"   - {navire['nom_navire']} (Escale {navire['num_escale']}) - Poste: {navire.get('id_poste', 'Non assigné')}")
                
        else:
            print(f"❌ Erreur: {response.status_code}")
            print(f"📄 Contenu: {response.text}")
            
    except Exception as e:
        print(f"❌ Erreur: {e}")

if __name__ == "__main__":
    print("🚀 Test des endpoints de gestion des postes")
    print("=" * 50)
    
    test_postes_capacite()
    test_navires_a_quai()
    
    print("\n" + "=" * 50)
    print("✅ Test terminé")
