#!/usr/bin/env python
"""
Script de test pour vérifier la configuration des modèles
"""
import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'manutention.settings')
django.setup()

from manutention.models import OccupationPoste, Navire, PosteAccostage

def test_models():
    """Teste la configuration des modèles"""
    try:
        print("=== Test des modèles ===")
        
        # Test OccupationPoste
        print(f"OccupationPoste._meta.db_table: {OccupationPoste._meta.db_table}")
        print(f"OccupationPoste._meta.fields:")
        for field in OccupationPoste._meta.fields:
            if hasattr(field, 'db_column'):
                print(f"  - {field.name}: db_column='{field.db_column}'")
            else:
                print(f"  - {field.name}")
        
        # Test des relations
        navire_field = OccupationPoste._meta.get_field('navire')
        print(f"\nRelation navire:")
        print(f"  - db_column: {navire_field.db_column}")
        print(f"  - to_field: {navire_field.to_field}")
        print(f"  - related_model: {navire_field.related_model}")
        
        poste_field = OccupationPoste._meta.get_field('id_poste')
        print(f"\nRelation id_poste:")
        print(f"  - db_column: {poste_field.db_column}")
        print(f"  - to_field: {poste_field.to_field}")
        print(f"  - related_model: {poste_field.related_model}")
        
        print("\n✅ Configuration des modèles OK")
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
        import traceback
        traceback.print_exc()

if __name__ == '__main__':
    test_models()
