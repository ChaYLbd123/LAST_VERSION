#!/usr/bin/env python3
"""
Script pour récupérer un token d'authentification
"""

import os
import sys
import django
import requests
import json

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

def get_auth_token():
    """Récupérer un token d'authentification"""
    
    # URL de login JWT
    login_url = "http://localhost:8000/api/chef-escale/login/"
    
    # Identifiants de test (utilisez ceux de votre base)
    login_data = {
        "id_utilisateur": "chef001",
        "password": "chef001"  # Utiliser 'password' au lieu de 'mot_de_passe'
    }
    
    print("🔐 Tentative de connexion...")
    print(f"URL: {login_url}")
    print(f"Identifiants: {login_data}")
    
    try:
        response = requests.post(login_url, json=login_data)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            access_token = data.get('access')
            refresh_token = data.get('refresh')
            
            if access_token:
                print("✅ Connexion réussie !")
                print(f"Access Token: {access_token[:50]}...")
                print(f"Refresh Token: {refresh_token[:50] if refresh_token else 'Non fourni'}...")
                
                # Tester la création de navire avec le token
                test_navire_creation_with_token(access_token)
            else:
                print("❌ Pas de token dans la réponse")
                print(f"Réponse complète: {data}")
        else:
            print(f"❌ Erreur de connexion: {response.status_code}")
            print(f"Réponse: {response.text}")
            
    except requests.exceptions.ConnectionError:
        print("❌ Impossible de se connecter au serveur")
        print("Assurez-vous que le serveur Django est démarré sur le port 8000")
    except Exception as e:
        print(f"❌ Erreur: {e}")

def test_navire_creation_with_token(token):
    """Tester la création de navire avec le token"""
    
    url = "http://localhost:8000/api/chef-escale/navires/arrivee/"
    
    headers = {
        'Authorization': f'Bearer {token}',
        'Content-Type': 'application/json'
    }
    
    navire_data = {
        "num_escale": "TEST-002",
        "nom_navire": "Navire Test Auth",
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
    
    print("\n🧪 Test de création de navire avec authentification")
    print(f"URL: {url}")
    print(f"Headers: {headers}")
    
    try:
        response = requests.post(url, json=navire_data, headers=headers)
        print(f"Status: {response.status_code}")
        print(f"Réponse: {response.text}")
        
        if response.status_code == 201:
            print("✅ Navire créé avec succès !")
        elif response.status_code == 401:
            print("❌ Token invalide ou expiré")
        else:
            print(f"❌ Erreur: {response.status_code}")
            
    except Exception as e:
        print(f"❌ Erreur: {e}")

if __name__ == "__main__":
    get_auth_token()
