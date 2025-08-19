#!/usr/bin/env python
import os
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

print("=== Test de l'utilisateur admin ===")

# Test du modèle Utilisateur
try:
    from users.models import Utilisateur
    print("Recherche dans le modèle Utilisateur...")
    
    try:
        admin_user = Utilisateur.objects.get(id_utilisateur="admin")
        print(f"✓ Utilisateur 'admin' trouvé: {admin_user.id_utilisateur} - {admin_user.nom_utilisateur} - {admin_user.role}")
    except Utilisateur.DoesNotExist:
        print("✗ Utilisateur 'admin' non trouvé dans le modèle Utilisateur")
        
        # Lister tous les utilisateurs
        all_users = Utilisateur.objects.all()
        print(f"Utilisateurs disponibles: {[u.id_utilisateur for u in all_users]}")
        
except Exception as e:
    print(f"✗ Erreur avec le modèle Utilisateur: {e}")

# Test du modèle Django User standard
try:
    from django.contrib.auth.models import User
    print("\nRecherche dans le modèle Django User...")
    
    try:
        admin_user = User.objects.get(id_utilisateur="admin002")
        print(f"✓ User Django 'admin002' trouvé: {admin_user.id_utilisateur} - {admin_user.email}")
    except User.DoesNotExist:
        print("✗ User Django 'admin002' non trouvé")
        
        # Lister tous les users Django
        all_users = User.objects.all()
        print(f"Users Django disponibles: {[u.id_utilisateur for u in all_users]}")
        
except Exception as e:
    print(f"✗ Erreur avec le modèle Django User: {e}")
