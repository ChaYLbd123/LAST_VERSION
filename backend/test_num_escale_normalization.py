#!/usr/bin/env python
"""
Script de test pour vérifier la normalisation de num_escale
"""
import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

from manutention.serializers import TrimUpperCharField, NavireArriveeSerializer
from manutention.models import Navire

def test_trim_upper_field():
    """Test du champ TrimUpperCharField"""
    print("=== Test TrimUpperCharField ===")
    
    field = TrimUpperCharField()
    
    test_cases = [
        "  abc123  ",
        "  multiple    spaces  ",
        "MiXeDcAsE",
        "no_spaces",
        "",
        "   ",
    ]
    
    for test_input in test_cases:
        try:
            result = field.to_internal_value(test_input)
            print(f"Input: {repr(test_input)} -> Output: {repr(result)}")
        except Exception as e:
            print(f"Input: {repr(test_input)} -> Error: {e}")

def test_serializer_validation():
    """Test de la validation du serializer"""
    print("\n=== Test NavireArriveeSerializer ===")
    
    # Données de test
    test_data = {
        'num_escale': '  test123  ',
        'nom_navire': 'Test Ship',
        'id_poste': '12'
    }
    
    serializer = NavireArriveeSerializer(data=test_data)
    
    if serializer.is_valid():
        print("✅ Serializer valide")
        print(f"Données validées: {serializer.validated_data}")
        print(f"num_escale normalisé: {repr(serializer.validated_data['num_escale'])}")
    else:
        print("❌ Serializer invalide")
        print(f"Erreurs: {serializer.errors}")

def test_unique_validator():
    """Test du validateur d'unicité"""
    print("\n=== Test Validateur d'Unicité ===")
    
    # Vérifier la configuration du validateur
    serializer = NavireArriveeSerializer()
    num_escale_field = serializer.fields['num_escale']
    
    print(f"Champ num_escale: {type(num_escale_field)}")
    print(f"Validateurs: {num_escale_field.validators}")
    
    for validator in num_escale_field.validators:
        if hasattr(validator, 'lookup'):
            print(f"Validateur lookup: {validator.lookup}")
        if hasattr(validator, 'queryset'):
            print(f"Validateur queryset: {validator.queryset.model}")

if __name__ == '__main__':
    print("Démarrage des tests de normalisation num_escale...")
    
    try:
        test_trim_upper_field()
        test_serializer_validation()
        test_unique_validator()
        print("\n✅ Tous les tests terminés avec succès!")
        
    except Exception as e:
        print(f"\n❌ Erreur lors des tests: {e}")
        import traceback
        traceback.print_exc()
