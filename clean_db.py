#!/usr/bin/env python3
"""
Script pour nettoyer la base de données des données mock PA001-PA004
et restaurer les vraies données des postes d'accostage
"""

import os
import sys
import django

# Ajouter le répertoire backend au path Python
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'manutention.settings')

try:
    django.setup()
    print("✅ Django configuré avec succès")
except Exception as e:
    print(f"❌ Erreur lors de la configuration Django: {e}")
    sys.exit(1)

from django.db import connection

def clean_mock_data():
    """Nettoie les données mock et restaure les vraies données"""
    try:
        with connection.cursor() as cursor:
            print("🧹 Suppression des données mock PA001-PA004...")
            
            # 1. Supprimer les données mock
            cursor.execute("""
                DELETE FROM POSTE_ACCOSTAGE 
                WHERE id_poste IN ('PA001', 'PA002', 'PA003', 'PA004')
            """)
            deleted_count = cursor.rowcount
            print(f"   ✅ {deleted_count} postes mock supprimés")
            
            # 2. Insérer les vraies données
            print("📝 Insertion des vraies données...")
            cursor.execute("""
                INSERT INTO POSTE_ACCOSTAGE (id_poste, longueur_poste_en_m, largeur_poste_en_m, profondeur_poste_en_m) VALUES
                ('12', 220, 40, 12),
                ('13', 240, 45, 13),
                ('14', 180, 35, 10),
                ('15', 260, 45, 13),
                ('16', 300, 50, 14),
                ('16BIS', 160, 30, 9),
                ('17', 200, 38, 12),
                ('RORO', 180, 32, 11)
                ON CONFLICT (id_poste) DO UPDATE SET
                    longueur_poste_en_m = EXCLUDED.longueur_poste_en_m,
                    largeur_poste_en_m = EXCLUDED.largeur_poste_en_m,
                    profondeur_poste_en_m = EXCLUDED.profondeur_poste_en_m
            """)
            print("   ✅ Données des postes insérées/mises à jour")
            
            # 3. Vérifier le résultat
            cursor.execute("SELECT COUNT(*) FROM POSTE_ACCOSTAGE")
            total_count = cursor.fetchone()[0]
            
            cursor.execute("SELECT id_poste FROM POSTE_ACCOSTAGE ORDER BY id_poste")
            poste_ids = [row[0] for row in cursor.fetchall()]
            
            print(f"\n📊 Résultat final:")
            print(f"   Total des postes: {total_count}")
            print(f"   IDs des postes: {', '.join(poste_ids)}")
            
            # Vérifier que nous avons les bons postes
            expected_postes = ['12', '13', '14', '15', '16', '16BIS', '17', 'RORO']
            if set(poste_ids) == set(expected_postes):
                print("✅ Base de données nettoyée avec succès !")
                return True
            else:
                print("❌ Erreur: Les postes ne correspondent pas aux attentes")
                return False
                
    except Exception as e:
        print(f"❌ Erreur lors du nettoyage: {e}")
        return False

if __name__ == "__main__":
    print("🚀 Début du nettoyage de la base de données...")
    success = clean_mock_data()
    
    if success:
        print("\n🎉 Nettoyage terminé avec succès !")
        print("   Vous pouvez maintenant rafraîchir votre frontend.")
    else:
        print("\n💥 Échec du nettoyage. Vérifiez les erreurs ci-dessus.")
        sys.exit(1)
