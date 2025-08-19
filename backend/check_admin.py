#!/usr/bin/env python
"""
Script de vérification de l'utilisateur admin002
Usage: python check_admin.py
"""

import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

from users.models import Utilisateur

def check_admin_user():
    """Vérifie que l'utilisateur admin002 existe et est configuré correctement"""
    
    print("=== Vérification de l'utilisateur admin002 ===")
    
    try:
        # Vérifier l'existence
        user = Utilisateur.objects.get(id_utilisateur='admin002')
        print(f"✅ Utilisateur trouvé: {user.id_utilisateur}")
        print(f"   - Nom: {user.nom_utilisateur}")
        print(f"   - Rôle: {user.role}")
        print(f"   - Email: {user.email}")
        print(f"   - Actif: {user.is_active}")
        print(f"   - Staff: {user.is_staff}")
        print(f"   - Superuser: {user.is_superuser}")
        
        # Vérifier la configuration du modèle
        print(f"\n=== Configuration du modèle ===")
        print(f"USERNAME_FIELD: {Utilisateur.USERNAME_FIELD}")
        print(f"REQUIRED_FIELDS: {Utilisateur.REQUIRED_FIELDS}")
        print(f"PK type: {type(user.pk)}")
        print(f"PK value: {user.pk}")
        
        # Vérifier les champs personnalisés
        print(f"\n=== Champs personnalisés ===")
        print(f"id_utilisateur: {user.id_utilisateur}")
        print(f"nom_utilisateur: {user.nom_utilisateur}")
        print(f"role: {user.role}")
        
        return True
        
    except Utilisateur.DoesNotExist:
        print("❌ Utilisateur admin002 non trouvé!")
        print("   Créer l'utilisateur avec:")
        print("   python manage.py createsuperuser")
        return False
        
    except Exception as e:
        print(f"❌ Erreur lors de la vérification: {e}")
        return False

def list_all_users():
    """Liste tous les utilisateurs pour debug"""
    print(f"\n=== Tous les utilisateurs ===")
    try:
        users = Utilisateur.objects.all()
        for user in users:
            print(f"   - {user.id_utilisateur} ({user.nom_utilisateur}) - {user.role}")
    except Exception as e:
        print(f"❌ Erreur lors de la liste: {e}")

if __name__ == '__main__':
    success = check_admin_user()
    list_all_users()
    
    if success:
        print(f"\n✅ Configuration OK - L'utilisateur admin002 est prêt pour les tests JWT")
    else:
        print(f"\n❌ Configuration KO - Vérifier la base de données")
        sys.exit(1)
