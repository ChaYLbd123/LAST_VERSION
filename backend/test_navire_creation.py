#!/usr/bin/env python3
"""
Script de test pour vérifier la création de navires
"""

import os
import sys
import django
import requests
import json

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

def test_navire_creation():
    """Test de création d'un navire via l'API"""
    
    # URL de l'endpoint
    url = "http://localhost:8000/api/chef-escale/navires/arrivee/"
    
    # Données de test
    navire_data = {
        "num_escale": "TEST-001",
        "nom_navire": "Navire Test",
        "longueur_navire_en_m": 300.0,
        "largeur_navire_en_m": 45.0,
        "profondeur_navire_en_m": 12.0,
        "provenance": "Rotterdam",
        "destination": "Tanger",
        "date_arrivee_estimee": "2024-12-20T10:00:00Z",
        "date_depart_estimee": "2024-12-22T18:00:00Z",
        "etat_navire": "A QUAI",
        "id_poste": "12"
    }
    
    print("🧪 Test de création de navire")
    print(f"URL: {url}")
    print(f"Données: {json.dumps(navire_data, indent=2)}")
    
    try:
        # Test sans authentification d'abord
        response = requests.post(url, json=navire_data)
        print(f"Status: {response.status_code}")
        print(f"Réponse: {response.text}")
        
        if response.status_code == 401:
            print("⚠️  Authentification requise - c'est normal")
        elif response.status_code == 201:
            print("✅ Navire créé avec succès !")
        else:
            print(f"❌ Erreur: {response.status_code}")
            
    except requests.exceptions.ConnectionError:
        print("❌ Impossible de se connecter au serveur")
        print("Assurez-vous que le serveur Django est démarré sur le port 8000")
    except Exception as e:
        print(f"❌ Erreur: {e}")

if __name__ == "__main__":
    test_navire_creation()
