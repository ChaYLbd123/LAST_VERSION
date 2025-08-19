#!/usr/bin/env python
import os
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

# Test de la configuration
from django.conf import settings

print("=== Configuration SIMPLE_JWT ===")
print(f"USER_ID_FIELD: {settings.SIMPLE_JWT.get('USER_ID_FIELD')}")
print(f"USER_ID_CLAIM: {settings.SIMPLE_JWT.get('USER_ID_CLAIM')}")

print("\n=== Test des modèles ===")
try:
    from django.contrib.auth.models import User
    print("✓ Django User model accessible")
except Exception as e:
    print(f"✗ Django User model error: {e}")

try:
    from users.models import Utilisateur
    print("✓ Utilisateur model accessible")
except Exception as e:
    print(f"✗ Utilisateur model error: {e}")

print("\n=== Test de l'authentification ===")
try:
    from users.authentication import UtilisateurJWTAuthentication
    print("✓ UtilisateurJWTAuthentication accessible")
except Exception as e:
    print(f"✗ UtilisateurJWTAuthentication error: {e}")
