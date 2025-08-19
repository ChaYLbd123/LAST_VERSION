#!/usr/bin/env python3
"""
Script pour mettre à jour le mot de passe d'un utilisateur existant
"""

import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

from users.models import Utilisateur

def update_user_password():
    """Mettre à jour le mot de passe d'un utilisateur existant"""
    
    print("🔐 Mise à jour du mot de passe d'un utilisateur existant...")
    
    try:
        # Utiliser un utilisateur existant
        user_id = "chef001"
        
        try:
            user = Utilisateur.objects.get(id_utilisateur=user_id)
            print(f"👤 Utilisateur trouvé: {user.id_utilisateur} ({user.nom_utilisateur})")
            
            # Mettre à jour le mot de passe
            new_password = "chef001"
            user.set_password(new_password)
            user.save()
            
            print(f"✅ Mot de passe mis à jour pour {user_id}")
            print(f"🔐 Nouveau mot de passe: {new_password}")
            
            # Vérifier que le mot de passe fonctionne
            if user.check_password(new_password):
                print("✅ Vérification du mot de passe réussie")
            else:
                print("❌ Erreur lors de la vérification du mot de passe")
                
        except Utilisateur.DoesNotExist:
            print(f"❌ Utilisateur {user_id} non trouvé")
            return
        
        print(f"\n🔐 Identifiants de test:")
        print(f"   ID: {user_id}")
        print(f"   Mot de passe: {new_password}")
        print(f"   URL de test: http://localhost:8000/api/chef-escale/login/")
        
    except Exception as e:
        print(f"❌ Erreur lors de la mise à jour: {e}")

if __name__ == "__main__":
    update_user_password()
