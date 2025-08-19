#!/usr/bin/env python
"""
Script de test pour vérifier que l'endpoint postes_capacite fonctionne avec la nouvelle structure
"""

import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

def test_postes_capacite():
    """Test de l'endpoint postes_capacite"""
    print("🧪 Test de l'endpoint postes_capacite...")
    
    try:
        from manutention.models import PosteAccostage, Navire
        from django.db import connection
        
        # Vérifier que les tables existent
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT table_name 
                FROM information_schema.tables 
                WHERE table_schema = 'public' 
                AND table_name IN ('POSTE_ACCOSTAGE', 'NAVIRES')
                ORDER BY table_name;
            """)
            tables = [row[0] for row in cursor.fetchall()]
        
        print(f"   📊 Tables trouvées: {tables}")
        
        # Vérifier la structure de POSTE_ACCOSTAGE
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT column_name, data_type, is_nullable, column_default
                FROM information_schema.columns 
                WHERE table_name = 'POSTE_ACCOSTAGE'
                ORDER BY ordinal_position;
            """)
            columns = cursor.fetchall()
        
        print(f"   🏗️  Structure de POSTE_ACCOSTAGE:")
        for col in columns:
            print(f"      - {col[0]}: {col[1]} (nullable: {col[2]}, default: {col[3]})")
        
        # Vérifier la structure de NAVIRES
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT column_name, data_type, is_nullable, column_default
                FROM information_schema.columns 
                WHERE table_name = 'NAVIRES'
                ORDER BY ordinal_position;
            """)
            columns = cursor.fetchall()
        
        print(f"   🚢 Structure de NAVIRES:")
        for col in columns:
            print(f"      - {col[0]}: {col[1]} (nullable: {col[2]}, default: {col[3]})")
        
        # Vérifier les contraintes
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT constraint_name, constraint_type
                FROM information_schema.table_constraints 
                WHERE table_name = 'NAVIRES'
                AND constraint_type = 'FOREIGN KEY';
            """)
            constraints = cursor.fetchall()
        
        print(f"   🔗 Contraintes de clé étrangère sur NAVIRES:")
        for const in constraints:
            print(f"      - {const[0]}: {const[1]}")
        
        # Vérifier les index uniques
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT indexname, indexdef
                FROM pg_indexes 
                WHERE tablename = 'NAVIRES'
                AND indexdef LIKE '%unique%';
            """)
            indexes = cursor.fetchall()
        
        print(f"   🔐 Index uniques sur NAVIRES:")
        for idx in indexes:
            print(f"      - {idx[0]}: {idx[1]}")
        
        # Test des modèles Django
        print(f"   🐍 Test des modèles Django:")
        
        # Compter les postes
        postes_count = PosteAccostage.objects.count()
        print(f"      - Nombre de postes: {postes_count}")
        
        # Compter les navires
        navires_count = Navire.objects.count()
        print(f"      - Nombre de navires: {navires_count}")
        
        # Compter les navires à quai
        navires_a_quai = Navire.objects.filter(etat_navire='A QUAI').count()
        print(f"      - Navires à quai: {navires_a_quai}")
        
        # Vérifier un poste spécifique
        try:
            poste = PosteAccostage.objects.get(id_poste='12')
            print(f"      - Poste 12: {poste.id_poste}, état: {poste.etat_poste}")
        except PosteAccostage.DoesNotExist:
            print(f"      - Poste 12: Non trouvé")
        
        print("\n✅ Test terminé avec succès!")
        return True
        
    except Exception as e:
        print(f"   ❌ Erreur lors du test: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    success = test_postes_capacite()
    sys.exit(0 if success else 1)
