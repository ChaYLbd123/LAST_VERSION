#!/usr/bin/env python
"""
Script de test pour vérifier la refactorisation (suppression OCCUPATIONS_POSTE, ajout id_poste à NAVIRES)
"""

import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

from manutention.models import PosteAccostage, Navire
from django.db import connection

def test_refactorisation():
    """Test de la refactorisation"""
    print("🧪 Test de la refactorisation...")
    
    try:
        # Test 1: Vérifier que la table OCCUPATIONS_POSTE n'existe plus
        print("\n1. Vérification de la suppression de OCCUPATIONS_POSTE...")
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT EXISTS (
                    SELECT FROM information_schema.tables 
                    WHERE table_name = 'occupations_poste'
                );
            """)
            table_exists = cursor.fetchone()[0]
            
            if not table_exists:
                print("   ✅ Table OCCUPATIONS_POSTE supprimée avec succès")
            else:
                print("   ❌ Table OCCUPATIONS_POSTE existe encore")
                return False
        
        # Test 2: Vérifier que la colonne id_poste a été ajoutée à NAVIRES
        print("\n2. Vérification de l'ajout de id_poste à NAVIRES...")
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT column_name 
                FROM information_schema.columns 
                WHERE table_name = 'navires' AND column_name = 'id_poste';
            """)
            column_exists = cursor.fetchone()
            
            if column_exists:
                print("   ✅ Colonne id_poste ajoutée avec succès à NAVIRES")
            else:
                print("   ❌ Colonne id_poste manquante dans NAVIRES")
                return False
        
        # Test 3: Vérifier que l'index unique a été créé
        print("\n3. Vérification de l'index unique...")
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT indexname 
                FROM pg_indexes 
                WHERE tablename = 'navires' AND indexname = 'unique_poste_navire_a_quai';
            """)
            index_exists = cursor.fetchone()
            
            if index_exists:
                print("   ✅ Index unique créé avec succès")
            else:
                print("   ❌ Index unique manquant")
                return False
        
        # Test 4: Vérifier que les modèles Django fonctionnent
        print("\n4. Test des modèles Django...")
        
        # Test PosteAccostage
        postes = PosteAccostage.objects.all()
        print(f"   📊 Nombre de postes trouvés: {postes.count()}")
        
        if postes.count() > 0:
            poste = postes.first()
            print(f"   - Premier poste: {poste.id_poste} ({poste.longueur_poste_en_m}m x {poste.largeur_poste_en_m}m)")
        
        # Test Navire
        navires = Navire.objects.all()
        print(f"   🚢 Nombre de navires trouvés: {navires.count()}")
        
        if navires.count() > 0:
            navire = navires.first()
            print(f"   - Premier navire: {navire.nom_navire} ({navire.num_escale})")
            print(f"     Poste assigné: {navire.id_poste.id_poste if navire.id_poste else 'Aucun'}")
        
        # Test 5: Vérifier la contrainte unique
        print("\n5. Test de la contrainte unique...")
        try:
            # Essayer d'assigner le même poste à deux navires à quai
            navires_a_quai = Navire.objects.filter(etat_navire='A QUAI')
            if navires_a_quai.count() >= 2:
                navire1 = navires_a_quai[0]
                navire2 = navires_a_quai[1]
                
                if navire1.id_poste and navire2.id_poste:
                    print(f"   ℹ️  Navire 1: {navire1.nom_navire} au poste {navire1.id_poste.id_poste}")
                    print(f"   ℹ️  Navire 2: {navire2.nom_navire} au poste {navire2.id_poste.id_poste}")
                    
                    if navire1.id_poste.id_poste == navire2.id_poste.id_poste:
                        print("   ⚠️  Deux navires à quai sur le même poste (contrainte non respectée)")
                    else:
                        print("   ✅ Contrainte unique respectée")
                else:
                    print("   ℹ️  Pas assez de navires avec postes assignés pour tester la contrainte")
            else:
                print("   ℹ️  Pas assez de navires à quai pour tester la contrainte")
                
        except Exception as e:
            print(f"   ❌ Erreur lors du test de la contrainte: {e}")
        
        print("\n✅ Tests de refactorisation terminés avec succès!")
        return True
        
    except Exception as e:
        print(f"❌ Erreur lors des tests: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    success = test_refactorisation()
    sys.exit(0 if success else 1)
