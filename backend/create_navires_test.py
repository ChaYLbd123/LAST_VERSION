#!/usr/bin/env python
import os
import sys
import django
from datetime import datetime, timedelta

# Ajouter le répertoire du projet au path Python
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Configurer Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'manutention.settings')
django.setup()

from manutention.models import PosteAccostage, Navire, OccupationPoste
from django.db import connection
from decimal import Decimal

def create_navires_test():
    print("=== CRÉATION DE NAVIRES DE TEST ET OCCUPATIONS ===\n")
    
    try:
        # 1. Vérifier que les postes existent
        print("1. Vérification des postes d'accostage...")
        postes = PosteAccostage.objects.all()
        if postes.count() == 0:
            print("   ❌ Aucun poste trouvé. Créez d'abord les postes avec create_test_data.py")
            return
        print(f"   ✅ {postes.count()} postes trouvés")
        
        # 2. Créer des navires de test
        print("\n2. Création des navires de test...")
        navires_data = [
            {
                'num_escale': 'ESC001',
                'nom_navire': 'MSC OSCAR',
                'longueur': 120.00,
                'largeur': 25.00,
                'profondeur': 8.00,
                'provenance': 'Rotterdam',
                'destination': 'Casablanca',
                'etat_navire': 'A QUAI'
            },
            {
                'num_escale': 'ESC002',
                'nom_navire': 'CMA CGM MARCO POLO',
                'longueur': 150.00,
                'largeur': 30.00,
                'profondeur': 10.00,
                'provenance': 'Shanghai',
                'destination': 'Barcelone',
                'etat_navire': 'A QUAI'
            },
            {
                'num_escale': 'ESC003',
                'nom_navire': 'MAERSK SEALAND',
                'longueur': 180.00,
                'largeur': 32.00,
                'profondeur': 12.00,
                'provenance': 'Hambourg',
                'destination': 'Tanger',
                'etat_navire': 'A QUAI'
            }
        ]
        
        with connection.cursor() as cursor:
            for navire in navires_data:
                cursor.execute("""
                    INSERT INTO NAVIRES (
                        num_escale, nom_navire, longueur_navire_en_m, largeur_navire_en_m, profondeur_navire_en_m,
                        provenance, destination, etat_navire, date_arrivee_estimee, date_arrivee_reelle
                    )
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                    ON CONFLICT (num_escale) DO UPDATE SET
                        nom_navire = EXCLUDED.nom_navire,
                        longueur_navire_en_m = EXCLUDED.longueur_navire_en_m,
                        largeur_navire_en_m = EXCLUDED.largeur_navire_en_m,
                        profondeur_navire_en_m = EXCLUDED.profondeur_navire_en_m,
                        provenance = EXCLUDED.provenance,
                        destination = EXCLUDED.destination,
                        etat_navire = EXCLUDED.etat_navire,
                        date_arrivee_estimee = EXCLUDED.date_arrivee_estimee,
                        date_arrivee_reelle = EXCLUDED.date_arrivee_reelle
                """, [
                    navire['num_escale'], navire['nom_navire'], navire['longueur'], navire['largeur'], navire['profondeur'],
                    navire['provenance'], navire['destination'], navire['etat_navire'],
                    datetime.now() - timedelta(days=1),  # Arrivée estimée hier
                    datetime.now() - timedelta(hours=6)  # Arrivée réelle il y a 6h
                ])
                print(f"   ✅ Navire {navire['nom_navire']} ({navire['num_escale']}) créé/mis à jour")
        
        # 3. Créer des occupations actives (navires à quai)
        print("\n3. Création des occupations actives...")
        with connection.cursor() as cursor:
            # Navire ESC001 au poste PA001
            cursor.execute("""
                INSERT INTO OCCUPATIONS_POSTE (id_poste, num_escale, date_debut, date_fin)
                VALUES (%s, %s, %s, %s)
                ON CONFLICT (id_poste, num_escale, date_debut) DO NOTHING
            """, ['PA001', 'ESC001', datetime.now() - timedelta(hours=6), None])
            print("   ✅ Occupation ESC001 au poste PA001 créée")
            
            # Navire ESC002 au poste PA002
            cursor.execute("""
                INSERT INTO OCCUPATIONS_POSTE (id_poste, num_escale, date_debut, date_fin)
                VALUES (%s, %s, %s, %s)
                ON CONFLICT (id_poste, num_escale, date_debut) DO NOTHING
            """, ['PA002', 'ESC002', datetime.now() - timedelta(hours=4), None])
            print("   ✅ Occupation ESC002 au poste PA002 créée")
            
            # Navire ESC003 au poste PA003
            cursor.execute("""
                INSERT INTO OCCUPATIONS_POSTE (id_poste, num_escale, date_debut, date_fin)
                VALUES (%s, %s, %s, %s)
                ON CONFLICT (id_poste, num_escale, date_debut) DO NOTHING
            """, ['PA003', 'ESC003', datetime.now() - timedelta(hours=2), None])
            print("   ✅ Occupation ESC003 au poste PA003 créée")
        
        print("\n✅ Navires et occupations créés avec succès!")
        print("\nMaintenant testez l'endpoint /api/chef-escale/occupations/actives/ pour voir les navires à quai!")
        
    except Exception as e:
        print(f"❌ Erreur lors de la création des navires: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    create_navires_test()
