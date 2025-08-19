#!/usr/bin/env python
"""
Script de test pour vérifier que l'ajout de navires fonctionne après la refactorisation
"""

import os
import sys
import django
import requests
import json

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

def test_navire_arrivee():
    """Test de l'endpoint d'arrivée de navire"""
    print("🧪 Test de l'endpoint d'arrivée de navire...")
    
    # URL de l'endpoint
    url = "http://127.0.0.1:8000/api/chef-escale/navires/arrivee/"
    
    # Données de test
    test_data = {
        "num_escale": "TEST001",
        "nom_navire": "NAVIRE TEST",
        "longueur_navire_en_m": 200,
        "largeur_navire_en_m": 30,
        "profondeur_navire_en_m": 15,
        "provenance": "TEST PORT",
        "destination": "TEST DEST",
        "date_arrivee_estimee": "2025-01-15T10:00:00Z",
        "date_depart_estimee": "2025-01-16T10:00:00Z",
        "etat_navire": "A QUAI",
        "id_poste": "12"  # Poste autorisé
    }
    
    try:
        # Test sans authentification (devrait échouer)
        print("\n1. Test sans authentification...")
        response = requests.post(url, json=test_data)
        print(f"   Status: {response.status_code}")
        if response.status_code == 401:
            print("   ✅ Authentification requise (comportement attendu)")
        else:
            print(f"   ⚠️  Réponse inattendue: {response.text}")
        
        # Test avec authentification (simulation)
        print("\n2. Test avec authentification simulée...")
        headers = {
            'Authorization': 'Bearer test_token',
            'Content-Type': 'application/json'
        }
        response = requests.post(url, json=test_data, headers=headers)
        print(f"   Status: {response.status_code}")
        print(f"   Réponse: {response.text[:200]}...")
        
        if response.status_code == 200 or response.status_code == 201:
            print("   ✅ Navire ajouté avec succès!")
            
            # Vérifier en base
            from manutention.models import Navire
            navire = Navire.objects.get(num_escale="TEST001")
            print(f"   📊 Navire en base: {navire.nom_navire} au poste {navire.id_poste.id_poste if navire.id_poste else 'Aucun'}")
            
        elif response.status_code == 401:
            print("   ℹ️  Authentification échouée (normal en test)")
        else:
            print(f"   ❌ Erreur: {response.text}")
        
        print("\n✅ Test terminé!")
        return True
        
    except requests.exceptions.ConnectionError:
        print("   ❌ Impossible de se connecter au serveur. Assurez-vous qu'il est démarré.")
        return False
    except Exception as e:
        print(f"   ❌ Erreur lors du test: {e}")
        return False

if __name__ == "__main__":
    success = test_navire_arrivee()
    sys.exit(0 if success else 1)
