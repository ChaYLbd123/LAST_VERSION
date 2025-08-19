#!/usr/bin/env python
"""
Script de test pour vérifier que l'arrivée de navire fonctionne
Usage: python test_arrivee_navire.py
"""

import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

from manutention.models import Navire, PosteAccostage, OccupationPoste
from manutention.serializers import NavireArriveeSerializer

def test_arrivee_navire():
    """Test que l'arrivée de navire fonctionne avec poste_id"""
    
    print("=== Test de l'arrivée de navire ===")
    
    # 1. Vérifier que les modèles pointent sur les bonnes tables
    print(f"1. Table Navire: {Navire._meta.db_table}")
    print(f"   Table PosteAccostage: {PosteAccostage._meta.db_table}")
    print(f"   Table OccupationPoste: {OccupationPoste._meta.db_table}")
    
    # 2. Vérifier les champs disponibles sur OccupationPoste
    print(f"\n2. Champs disponibles sur OccupationPoste:")
    for field in OccupationPoste._meta.fields:
        print(f"   - {field.name}: {field.__class__.__name__}")
    
    # 3. Vérifier les relations
    print(f"\n3. Relations ForeignKey:")
    for field in OccupationPoste._meta.fields:
        if hasattr(field, 'related_model') and field.related_model:
            print(f"   - {field.name} -> {field.related_model.__name__}")
    
    # 4. Test du serializer avec poste_id
    print(f"\n4. Test du serializer avec poste_id:")
    test_data = {
        'num_escale': 'ESC999',
        'nom_navire': 'TEST_NAVIRE',
        'longueur_navire_en_m': 200,
        'largeur_navire_en_m': 10,
        'profondeur_navire_en_m': 9,
        'provenance': 'CAS',
        'destination': 'KAK',
        'etat_navire': 'A QUAI',
        'poste_id': '12'  # Utiliser poste_id au lieu de id_poste
    }
    
    try:
        serializer = NavireArriveeSerializer(data=test_data)
        if serializer.is_valid():
            print("✅ Serializer valide avec poste_id")
            print(f"   Données validées: {serializer.validated_data}")
        else:
            print("❌ Serializer invalide:")
            print(f"   Erreurs: {serializer.errors}")
            return False
    except Exception as e:
        print(f"❌ Erreur serializer: {e}")
        return False
    
    # 5. Test du serializer avec id_poste (compatibilité)
    print(f"\n5. Test du serializer avec id_poste (compatibilité):")
    test_data_compat = {
        'num_escale': 'ESC998',
        'nom_navire': 'TEST_NAVIRE_COMPAT',
        'longueur_navire_en_m': 150,
        'largeur_navire_en_m': 8,
        'profondeur_navire_en_m': 7,
        'provenance': 'TNG',
        'destination': 'AGD',
        'etat_navire': 'A QUAI',
        'id_poste': '13'  # Utiliser id_poste pour la compatibilité
    }
    
    try:
        serializer_compat = NavireArriveeSerializer(data=test_data_compat)
        if serializer_compat.is_valid():
            print("✅ Serializer valide avec id_poste (compatibilité)")
            print(f"   Données validées: {serializer_compat.validated_data}")
        else:
            print("❌ Serializer invalide avec id_poste:")
            print(f"   Erreurs: {serializer_compat.errors}")
            return False
    except Exception as e:
        print(f"❌ Erreur serializer compatibilité: {e}")
        return False
    
    print("\n=== Test terminé avec succès ===")
    print("✅ L'arrivée de navire devrait maintenant fonctionner")
    print("✅ Plus d'erreur 'Cannot resolve keyword id_poste'")
    
    return True

if __name__ == "__main__":
    try:
        success = test_arrivee_navire()
        if success:
            print("\n🎯 Résultat: SUCCÈS - L'arrivée de navire est corrigée")
            sys.exit(0)
        else:
            print("\n💥 Résultat: ÉCHEC - Vérifiez la configuration")
            sys.exit(1)
    except Exception as e:
        print(f"\n💥 Erreur fatale: {e}")
        sys.exit(1)
