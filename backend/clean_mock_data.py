#!/usr/bin/env python
"""
Script de nettoyage des données mock PA001-PA004
Restaure les vraies données des postes d'accostage
"""

import os
import sys
import django
from datetime import datetime

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'manutention.settings')
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
django.setup()

from django.db import connection

def clean_mock_data():
    """Nettoie les données mock et restaure les vraies données"""
    
    print("🧹 Nettoyage des données mock PA001-PA004...")
    
    try:
        with connection.cursor() as cursor:
            # 1. Supprimer les données mock PA001-PA004
            print("1. Suppression des postes mock...")
            cursor.execute("""
                DELETE FROM POSTE_ACCOSTAGE 
                WHERE id_poste IN ('PA001', 'PA002', 'PA003', 'PA004')
            """)
            deleted_count = cursor.rowcount
            print(f"   ✅ {deleted_count} postes mock supprimés")
            
            # 2. Supprimer les occupations associées
            print("2. Suppression des occupations mock...")
            cursor.execute("""
                DELETE FROM OCCUPATIONS_POSTE 
                WHERE id_poste IN ('PA001', 'PA002', 'PA003', 'PA004')
            """)
            deleted_occupations = cursor.rowcount
            print(f"   ✅ {deleted_occupations} occupations mock supprimées")
            
            # 3. Insérer les vraies données des postes
            print("3. Restauration des vraies données...")
            vraies_postes = [
                ('12', 220, 40, 12),
                ('13', 240, 45, 13),
                ('14', 180, 35, 10),
                ('15', 260, 45, 13),
                ('16', 300, 50, 14),
                ('16BIS', 160, 30, 9),
                ('17', 200, 38, 12),
                ('RORO', 180, 32, 11)
            ]
            
            for poste in vraies_postes:
                cursor.execute("""
                    INSERT INTO POSTE_ACCOSTAGE (id_poste, longueur_poste_en_m, largeur_poste_en_m, profondeur_poste_en_m)
                    VALUES (%s, %s, %s, %s)
                    ON CONFLICT (id_poste) DO UPDATE SET
                        longueur_poste_en_m = EXCLUDED.longueur_poste_en_m,
                        largeur_poste_en_m = EXCLUDED.largeur_poste_en_m,
                        profondeur_poste_en_m = EXCLUDED.profondeur_poste_en_m
                """, poste)
                print(f"   ✅ Poste {poste[0]} restauré")
            
            # 4. Vérifier le résultat
            cursor.execute("SELECT COUNT(*) FROM POSTE_ACCOSTAGE")
            total_postes = cursor.fetchone()[0]
            print(f"\n📊 Total des postes après nettoyage : {total_postes}")
            
            cursor.execute("SELECT id_poste FROM POSTE_ACCOSTAGE ORDER BY id_poste")
            postes_existants = [row[0] for row in cursor.fetchall()]
            print(f"📋 Postes existants : {', '.join(postes_existants)}")
            
            print("\n🎉 Nettoyage terminé avec succès !")
            print("Maintenant testez l'API : http://localhost:8000/api/chef-escale/postes-capacite/")
            
    except Exception as e:
        print(f"❌ Erreur lors du nettoyage : {e}")
        return False
    
    return True

if __name__ == "__main__":
    print("🚀 Démarrage du nettoyage des données mock...")
    success = clean_mock_data()
    
    if success:
        print("\n✅ Nettoyage réussi ! Votre API devrait maintenant retourner les vraies données.")
    else:
        print("\n❌ Échec du nettoyage. Vérifiez les erreurs ci-dessus.")
        sys.exit(1)
