#!/usr/bin/env python3
"""
Script pour créer un utilisateur de test avec un mot de passe connu
"""

import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

from users.models import Utilisateur
from django.contrib.auth.hashers import make_password

def create_test_user():
    """Créer un utilisateur de test avec un mot de passe connu"""
    
    print("👤 Création d'un utilisateur de test...")
    
    try:
        # Vérifier si l'utilisateur existe déjà
        test_user_id = "test_chef"
        try:
            existing_user = Utilisateur.objects.get(id_utilisateur=test_user_id)
            print(f"⚠️  L'utilisateur {test_user_id} existe déjà")
            print(f"   ID: {existing_user.id_utilisateur}")
            print(f"   Nom: {existing_user.nom_utilisateur}")
            print(f"   Rôle: {existing_user.role}")
            print(f"   Mot de passe défini: {existing_user.has_usable_password()}")
            
            # Mettre à jour le mot de passe
            existing_user.set_password("test123")
            existing_user.save()
            print(f"✅ Mot de passe mis à jour pour {test_user_id}")
            
        except Utilisateur.DoesNotExist:
            # Créer un nouvel utilisateur
            test_user = Utilisateur.objects.create(
                id_utilisateur=test_user_id,
                nom_utilisateur="Test Chef Escale",
                password=make_password("test123"),
                role="chef_escale",
                is_active=True
            )
            print(f"✅ Utilisateur de test créé:")
            print(f"   ID: {test_user.id_utilisateur}")
            print(f"   Nom: {test_user.nom_utilisateur}")
            print(f"   Rôle: {test_user.role}")
            print(f"   Mot de passe: test123")
        
        print("\n🔐 Identifiants de test:")
        print(f"   ID: {test_user_id}")
        print(f"   Mot de passe: test123")
        print(f"   URL de test: http://localhost:8000/api/chef-escale/login/")
        
    except Exception as e:
        print(f"❌ Erreur lors de la création: {e}")

if __name__ == "__main__":
    create_test_user()
