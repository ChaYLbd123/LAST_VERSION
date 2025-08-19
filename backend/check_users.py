#!/usr/bin/env python3
"""
Script pour vérifier les utilisateurs existants dans la base
"""

import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

from users.models import Utilisateur

def check_users():
    """Vérifier les utilisateurs existants"""
    
    print("👥 Utilisateurs dans la base de données:")
    print("=" * 50)
    
    try:
        users = Utilisateur.objects.all()
        
        if not users.exists():
            print("❌ Aucun utilisateur trouvé")
            return
        
        for user in users:
            print(f"ID: {user.id_utilisateur}")
            print(f"Nom: {user.nom_utilisateur}")
            print(f"Rôle: {user.role}")
            print(f"Email: {user.email}")
            print(f"Actif: {user.is_active}")
            print("-" * 30)
            
    except Exception as e:
        print(f"❌ Erreur lors de la vérification: {e}")

if __name__ == "__main__":
    check_users()
