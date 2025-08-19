#!/usr/bin/env python
"""
Script pour nettoyer les données mock des postes et insérer les vraies données
du port d'Agadir
"""

import os
import sys
import django

# Ajouter le répertoire parent au path Python
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'manutention.settings')
django.setup()

from manutention.models import PosteAccostage
from django.db import connection

def clean_and_insert_postes():
    """Nettoie les données mock et insère les vraies données des postes"""
    
    print("=== Nettoyage et insertion des vrais postes d'Agadir ===")
    
    # 1. Supprimer toutes les données mock existantes
    print("1. Suppression des données mock existantes...")
    PosteAccostage.objects.all().delete()
    print("   ✓ Données mock supprimées")
    
    # 2. Insérer les vraies données des postes d'Agadir
    print("2. Insertion des vraies données des postes...")
    
    postes_data = [
        {
            'id_poste': '12',
            'longueur_poste_en_m': 220.00,
            'largeur_poste_en_m': 40.00,
            'profondeur_poste_en_m': 12.00
        },
        {
            'id_poste': '13',
            'longueur_poste_en_m': 240.00,
            'largeur_poste_en_m': 45.00,
            'profondeur_poste_en_m': 13.00
        },
        {
            'id_poste': '14',
            'longueur_poste_en_m': 180.00,
            'largeur_poste_en_m': 35.00,
            'profondeur_poste_en_m': 10.00
        },
        {
            'id_poste': '15',
            'longueur_poste_en_m': 260.00,
            'largeur_poste_en_m': 45.00,
            'profondeur_poste_en_m': 13.00
        },
        {
            'id_poste': '16',
            'longueur_poste_en_m': 300.00,
            'largeur_poste_en_m': 50.00,
            'profondeur_poste_en_m': 14.00
        },
        {
            'id_poste': '16BIS',
            'longueur_poste_en_m': 160.00,
            'largeur_poste_en_m': 30.00,
            'profondeur_poste_en_m': 9.00
        },
        {
            'id_poste': '17',
            'longueur_poste_en_m': 200.00,
            'largeur_poste_en_m': 38.00,
            'profondeur_poste_en_m': 12.00
        },
        {
            'id_poste': 'RORO',
            'longueur_poste_en_m': 180.00,
            'largeur_poste_en_m': 32.00,
            'profondeur_poste_en_m': 11.00
        }
    ]
    
    # Insérer les données
    for poste_data in postes_data:
        poste = PosteAccostage.objects.create(**poste_data)
        print(f"   ✓ Poste {poste.id_poste} créé: {poste.longueur_poste_en_m}m x {poste.largeur_poste_en_m}m x {poste.profondeur_poste_en_m}m")
    
    # 3. Vérifier que les données ont été insérées
    print("\n3. Vérification des données insérées...")
    postes = PosteAccostage.objects.all()
    print(f"   ✓ Total des postes: {postes.count()}")
    
    for poste in postes:
        print(f"   - Poste {poste.id_poste}: {poste.longueur_poste_en_m}m x {poste.largeur_poste_en_m}m x {poste.profondeur_poste_en_m}m")
    
    print("\n=== Opération terminée avec succès ! ===")
    print("Maintenant testez l'API : http://localhost:8000/api/chef-escale/postes-capacite/")
    print("Vous devriez voir les vrais IDs: 12, 13, 14, 15, 16, 16BIS, 17, RORO")

if __name__ == "__main__":
    try:
        clean_and_insert_postes()
    except Exception as e:
        print(f"Erreur: {e}")
        import traceback
        traceback.print_exc()
