#!/usr/bin/env python
"""
Script de test pour vérifier l'authentification avec admin002
"""
import os
import sys
import django
import requests
import json

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

from users.models import Utilisateur

def test_admin002_exists():
    """Vérifier que admin002 existe dans le modèle Utilisateur"""
    try:
        admin002 = Utilisateur.objects.get(id_utilisateur='admin002')
        print(f"✅ admin002 trouvé: {admin002.id_utilisateur} - Rôle: {admin002.role}")
        return True
    except Utilisateur.DoesNotExist:
        print("❌ admin002 n'existe pas dans le modèle Utilisateur")
        return False

def test_get_token():
    """Tester l'obtention d'un token avec admin002"""
    url = "http://localhost:8000/api/users/jwt/token/"
    data = {
        "id_utilisateur": "admin002",
        "password": "admin"  # ou "admin123" selon ce que vous utilisez
    }
    
    try:
        response = requests.post(url, json=data)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            token_data = response.json()
            print("✅ Token obtenu avec succès!")
            print(f"Access token: {token_data.get('access', 'N/A')[:50]}...")
            print(f"Role: {token_data.get('role', 'N/A')}")
            return token_data.get('access')
        else:
            print(f"❌ Erreur lors de l'obtention du token: {response.text}")
            return None
    except Exception as e:
        print(f"❌ Erreur de connexion: {e}")
        return None

def test_protected_endpoint(token):
    """Tester l'accès à l'endpoint protégé"""
    if not token:
        print("❌ Pas de token disponible")
        return
    
    url = "http://localhost:8000/api/chef-escale/navires/arrivee/"
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    data = {
        "num_escale": "TEST001",
        "nom_navire": "Navire Test",
        "date_arrivee": "2025-01-15"
    }
    
    try:
        response = requests.post(url, json=data, headers=headers)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            print("✅ Endpoint protégé accessible!")
        elif response.status_code == 400:
            print("⚠️ Endpoint accessible mais erreur métier (normal si num_escale existe déjà)")
            print(f"Réponse: {response.text}")
        else:
            print(f"❌ Erreur d'accès: {response.text}")
    except Exception as e:
        print(f"❌ Erreur de connexion: {e}")

if __name__ == "__main__":
    print("=== Test d'authentification avec admin002 ===\n")
    
    # Test 1: Vérifier que admin002 existe
    if not test_admin002_exists():
        sys.exit(1)
    
    print("\n" + "="*50 + "\n")
    
    # Test 2: Obtenir un token
    token = test_get_token()
    
    print("\n" + "="*50 + "\n")
    
    # Test 3: Tester l'endpoint protégé
    if token:
        test_protected_endpoint(token)
    
    print("\n=== Fin des tests ===")
