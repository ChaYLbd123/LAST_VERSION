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

def create_test_data():
    print("=== CRÉATION DE DONNÉES DE TEST ===\n")
    
    try:
        # 1. Créer des postes d'accostage
        print("1. Création des postes d'accostage...")
        postes_data = [
            {'id_poste': 'PA001', 'longueur': 300.00, 'largeur': 50.00, 'profondeur': 15.00},
            {'id_poste': 'PA002', 'longueur': 250.00, 'largeur': 40.00, 'profondeur': 12.00},
            {'id_poste': 'PA003', 'longueur': 200.00, 'largeur': 35.00, 'profondeur': 10.00},
            {'id_poste': 'PA004', 'longueur': 280.00, 'largeur': 45.00, 'profondeur': 14.00},
        ]
        
        with connection.cursor() as cursor:
            for poste in postes_data:
                cursor.execute("""
                    INSERT INTO POSTE_ACCOSTAGE (id_poste, longueur_poste_en_m, largeur_poste_en_m, profondeur_poste_en_m)
                    VALUES (%s, %s, %s, %s)
                    ON CONFLICT (id_poste) DO UPDATE SET
                        longueur_poste_en_m = EXCLUDED.longueur_poste_en_m,
                        largeur_poste_en_m = EXCLUDED.largeur_poste_en_m,
                        profondeur_poste_en_m = EXCLUDED.profondeur_poste_en_m
                """, [poste['id_poste'], poste['longueur'], poste['largeur'], poste['profondeur']])
                print(f"   ✅ Poste {poste['id_poste']} créé/mis à jour")
        
        # 2. Créer quelques navires
        print("\n2. Création des navires...")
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
                'etat_navire': 'EN ATTENTE'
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
                    datetime.now() - timedelta(hours=6) if navire['etat_navire'] == 'A QUAI' else None  # Arrivée réelle il y a 6h si à quai
                ])
                print(f"   ✅ Navire {navire['nom_navire']} ({navire['num_escale']}) créé/mis à jour")
        
        # 3. Créer des occupations (seulement pour les navires à quai)
        print("\n3. Création des occupations...")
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
        
        print("\n✅ Données de test créées avec succès!")
        print("\nMaintenant testez l'endpoint /api/chef-escale/postes-capacite/ pour voir les vraies données!")
        
    except Exception as e:
        print(f"❌ Erreur lors de la création des données: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    create_test_data()
