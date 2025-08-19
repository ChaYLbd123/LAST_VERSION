#!/usr/bin/env python3
"""
Script pour vérifier les mots de passe des utilisateurs
"""

import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

from users.models import Utilisateur

def check_user_passwords():
    """Vérifier les mots de passe des utilisateurs"""
    
    print("🔐 Vérification des mots de passe des utilisateurs:")
    print("=" * 60)
    
    try:
        users = Utilisateur.objects.all()
        
        if not users.exists():
            print("❌ Aucun utilisateur trouvé")
            return
        
        for user in users:
            print(f"ID: {user.id_utilisateur}")
            print(f"Nom: {user.nom_utilisateur}")
            print(f"Rôle: {user.role}")
            print(f"Mot de passe défini: {user.has_usable_password()}")
            print(f"Actif: {user.is_active}")
            
            # Essayer de vérifier le mot de passe
            if user.has_usable_password():
                # Test avec l'ID comme mot de passe
                if user.check_password(user.id_utilisateur):
                    print(f"✅ Mot de passe: {user.id_utilisateur}")
                else:
                    print(f"❌ Mot de passe incorrect pour {user.id_utilisateur}")
            else:
                print("⚠️  Aucun mot de passe défini")
            
            print("-" * 40)
            
    except Exception as e:
        print(f"❌ Erreur lors de la vérification: {e}")

if __name__ == "__main__":
    check_user_passwords()
