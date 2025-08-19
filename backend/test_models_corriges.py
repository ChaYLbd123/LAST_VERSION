#!/usr/bin/env python
"""
Script de test pour vérifier que les nouveaux modèles fonctionnent
Usage: python test_models_corriges.py
"""

import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

from manutention.models import Occupation, Navire, PosteAccostage
from django.utils import timezone
from django.db.models import Sum

def test_models_corriges():
    """Test que les nouveaux modèles fonctionnent correctement"""
    
    print("=== Test des modèles corrigés ===")
    
    # 1. Vérifier que les modèles pointent sur les bonnes tables
    print(f"1. Tables ciblées:")
    print(f"   - Occupation: {Occupation._meta.db_table}")
    print(f"   - Navire: {Navire._meta.db_table}")
    print(f"   - PosteAccostage: {PosteAccostage._meta.db_table}")
    
    # 2. Vérifier les champs et colonnes de Occupation
    print(f"\n2. Champs de Occupation:")
    for field in Occupation._meta.fields:
        db_column = getattr(field, 'db_column', None)
        print(f"   - {field.name} -> colonne: {db_column}")
    
    # 3. Vérifier les données existantes
    print(f"\n3. Vérification des données existantes:")
    print(f"   Poste 12 existe ? {PosteAccostage.objects.filter(id_poste='12').exists()}")
    print(f"   Navire 1001 existe ? {Navire.objects.filter(num_escale='1001').exists()}")
    
    # 4. Créer un navire de test si nécessaire
    if not Navire.objects.filter(num_escale='1001').exists():
        print(f"\n4. Création d'un navire de test:")
        navire_test, created = Navire.objects.update_or_create(
            num_escale='1001',
            defaults=dict(
                nom_navire='TEST-1001',
                longueur_navire_en_m=120,
                largeur_navire_en_m=30,
                profondeur_navire_en_m=10,
                provenance='CAS',
                destination='ALG',
                date_arrivee_estimee=timezone.now(),
                date_depart_estimee=timezone.now(),
                etat_navire='A QUAI',
            )
        )
        print(f"   ✅ Navire créé: {navire_test}")
    else:
        print(f"\n4. Navire 1001 existe déjà")
    
    # 5. Créer une occupation de test
    print(f"\n5. Création d'une occupation de test:")
    try:
        occupation_test = Occupation.objects.create(
            poste_id='12',          # écrit dans la colonne id_poste
            navire_id='1001',       # écrit dans la colonne num_escale
            date_debut=timezone.now(),
        )
        print(f"   ✅ Occupation créée: {occupation_test}")
        print(f"   - ID: {occupation_test.id_occupation}")
        print(f"   - Poste: {occupation_test.poste.id_poste}")
        print(f"   - Navire: {occupation_test.navire.num_escale}")
        
        # Nettoyer
        occupation_test.delete()
        print(f"   ✅ Occupation de test supprimée")
        
    except Exception as e:
        print(f"   ❌ Erreur création occupation: {e}")
        return False
    
    # 6. Test de l'agrégat (même code que dans la vue)
    print(f"\n6. Test de l'agrégat (calcul de capacité):")
    try:
        resultat_agregat = (
            Occupation.objects
            .filter(poste_id='12', date_fin__isnull=True)
            .aggregate(total=Sum('navire__longueur_navire_en_m'))
        )
        print(f"   ✅ Agregat réussi: {resultat_agregat}")
        
        # Test avec poste_id (attribut Django) -> colonne id_poste
        poste_12 = PosteAccostage.objects.get(id_poste='12')
        resultat_agregat_via_poste = (
            Occupation.objects
            .filter(poste_id=poste_12.id_poste, date_fin__isnull=True)
            .aggregate(total=Sum('navire__longueur_navire_en_m'))
        )
        print(f"   ✅ Agregat via poste.id_poste: {resultat_agregat_via_poste}")
        
    except Exception as e:
        print(f"   ❌ Erreur agregat: {e}")
        return False
    
    print(f"\n=== Test terminé avec succès ===")
    print(f"✅ Les modèles utilisent maintenant les VRAIES colonnes de la base")
    print(f"✅ Plus d'erreur 'Cannot resolve keyword id_poste'")
    
    return True

if __name__ == "__main__":
    try:
        success = test_models_corriges()
        if success:
            print(f"\n🎯 Résultat: SUCCÈS - Les modèles sont corrigés")
            sys.exit(0)
        else:
            print(f"\n💥 Résultat: ÉCHEC - Vérifiez la configuration")
            sys.exit(1)
    except Exception as e:
        print(f"\n💥 Erreur fatale: {e}")
        sys.exit(1)
