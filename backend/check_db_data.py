#!/usr/bin/env python
import os
import sys
import django

# Ajouter le répertoire du projet au path Python
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Configurer Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'manutention.settings')
django.setup()

from manutention.models import PosteAccostage, Navire, OccupationPoste
from django.db import connection

def check_database_content():
    print("=== VÉRIFICATION DU CONTENU DE LA BASE DE DONNÉES ===\n")
    
    # Vérifier les postes d'accostage
    print("1. POSTES D'ACCOSTAGE:")
    try:
        postes = PosteAccostage.objects.all()
        print(f"   Nombre de postes trouvés: {postes.count()}")
        if postes.count() > 0:
            for poste in postes:
                print(f"   - Poste {poste.id_poste}: {poste.longueur_poste_en_m}m x {poste.largeur_poste_en_m}m x {poste.profondeur_poste_en_m}m")
        else:
            print("   ❌ Aucun poste trouvé dans la base de données!")
    except Exception as e:
        print(f"   ❌ Erreur lors de la récupération des postes: {e}")
    
    print("\n2. NAVIRES:")
    try:
        navires = Navire.objects.all()
        print(f"   Nombre de navires trouvés: {navires.count()}")
        if navires.count() > 0:
            for navire in navires[:5]:  # Afficher les 5 premiers
                print(f"   - {navire.nom_navire} ({navire.num_escale}): {navire.longueur_navire_en_m}m x {navire.largeur_navire_en_m}m")
        else:
            print("   ❌ Aucun navire trouvé dans la base de données!")
    except Exception as e:
        print(f"   ❌ Erreur lors de la récupération des navires: {e}")
    
    print("\n3. OCCUPATIONS:")
    try:
        occupations = OccupationPoste.objects.all()
        print(f"   Nombre d'occupations trouvées: {occupations.count()}")
        if occupations.count() > 0:
            for occ in occupations[:5]:  # Afficher les 5 premières
                print(f"   - Occupation {occ.id_occupation}: Navire {occ.navire.num_escale} au poste {occ.poste.id_poste}")
        else:
            print("   ❌ Aucune occupation trouvée dans la base de données!")
    except Exception as e:
        print(f"   ❌ Erreur lors de la récupération des occupations: {e}")
    
    print("\n4. VÉRIFICATION DIRECTE DES TABLES:")
    try:
        with connection.cursor() as cursor:
            # Vérifier POSTE_ACCOSTAGE
            cursor.execute("SELECT COUNT(*) FROM POSTE_ACCOSTAGE")
            count_postes = cursor.fetchone()[0]
            print(f"   Table POSTE_ACCOSTAGE: {count_postes} enregistrements")
            
            if count_postes > 0:
                cursor.execute("SELECT id_poste, longueur_poste_en_m, largeur_poste_en_m FROM POSTE_ACCOSTAGE LIMIT 3")
                postes_raw = cursor.fetchall()
                for poste in postes_raw:
                    print(f"     - {poste[0]}: {poste[1]}m x {poste[2]}m")
            
            # Vérifier NAVIRES
            cursor.execute("SELECT COUNT(*) FROM NAVIRES")
            count_navires = cursor.fetchone()[0]
            print(f"   Table NAVIRES: {count_navires} enregistrements")
            
            # Vérifier OCCUPATIONS_POSTE
            cursor.execute("SELECT COUNT(*) FROM OCCUPATIONS_POSTE")
            count_occupations = cursor.fetchone()[0]
            print(f"   Table OCCUPATIONS_POSTE: {count_occupations} enregistrements")
            
    except Exception as e:
        print(f"   ❌ Erreur lors de la vérification directe: {e}")

if __name__ == "__main__":
    check_database_content()
