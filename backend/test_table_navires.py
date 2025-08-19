#!/usr/bin/env python
"""
Script de test pour vérifier que le modèle Navire pointe sur la bonne table
Usage: python test_table_navires.py
"""

import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'manutention.settings')
django.setup()

from manutention.models import Navire

def test_table_navires():
    """Test que le modèle Navire pointe sur la bonne table"""
    
    print("=== Test de la table Navire ===")
    
    # 1. Vérifier la table ciblée
    print(f"1. Table ciblée: {Navire._meta.db_table}")
    
    if Navire._meta.db_table == 'navires':
        print("✅ Table ciblée correcte: 'navires'")
    else:
        print(f"❌ Table ciblée incorrecte: '{Navire._meta.db_table}' (devrait être 'navires')")
        return False
    
    # 2. Vérifier que managed = False
    print(f"2. Managed: {Navire._meta.managed}")
    
    if not Navire._meta.managed:
        print("✅ Managed = False (correct pour une table existante)")
    else:
        print("❌ Managed = True (incorrect, devrait être False)")
        return False
    
    # 3. Lister les navires existants
    print("\n3. Navires existants dans la table:")
    try:
        navires = list(Navire.objects.all())
        print(f"   Nombre de navires: {len(navires)}")
        
        for navire in navires[:5]:  # Afficher les 5 premiers
            print(f"   - {navire.num_escale}: {navire.nom_navire}")
        
        if len(navires) > 5:
            print(f"   ... et {len(navires) - 5} autres")
            
    except Exception as e:
        print(f"❌ Erreur lors de la lecture: {e}")
        return False
    
    # 4. Test de création d'un navire de test
    print("\n4. Test de création d'un navire de test:")
    try:
        # Supprimer d'abord le navire de test s'il existe
        Navire.objects.filter(num_escale="ESC999").delete()
        
        # Créer un navire de test
        navire_test = Navire.objects.create(
            num_escale="ESC999",
            nom_navire="TEST_NAVIRE",
            longueur_navire_en_m=200,
            largeur_navire_en_m=10,
            profondeur_navire_en_m=9,
            provenance="CAS",
            destination="KAK",
            etat_navire="A QUAI"
        )
        
        print(f"✅ Navire de test créé: {navire_test}")
        
        # Vérifier qu'il est bien en base
        navire_verif = Navire.objects.get(num_escale="ESC999")
        print(f"✅ Navire vérifié en base: {navire_verif}")
        
        # Nettoyer
        navire_test.delete()
        print("✅ Navire de test supprimé")
        
    except Exception as e:
        print(f"❌ Erreur lors du test de création: {e}")
        return False
    
    print("\n=== Test terminé avec succès ===")
    print("✅ Le modèle Navire pointe bien sur la table 'navires'")
    print("✅ Plus d'erreur 'consignataire NOT NULL' attendue")
    
    return True

if __name__ == "__main__":
    try:
        success = test_table_navires()
        if success:
            print("\n🎯 Résultat: SUCCÈS - Le modèle est correctement configuré")
            sys.exit(0)
        else:
            print("\n💥 Résultat: ÉCHEC - Vérifiez la configuration")
            sys.exit(1)
    except Exception as e:
        print(f"\n💥 Erreur fatale: {e}")
        sys.exit(1)
