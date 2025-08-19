#!/usr/bin/env python3
"""
Script pour vérifier la structure de la base de données
"""

import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

from django.db import connection

def check_db_structure():
    """Vérifier la structure de la base de données"""
    
    print("🗄️  Structure de la base de données:")
    print("=" * 50)
    
    try:
        with connection.cursor() as cursor:
            # Vérifier la table utilisateurs
            cursor.execute("""
                SELECT column_name, data_type, is_nullable, column_default
                FROM information_schema.columns 
                WHERE table_name = 'utilisateurs'
                ORDER BY ordinal_position;
            """)
            
            columns = cursor.fetchall()
            print("📋 Table 'utilisateurs':")
            for col in columns:
                col_name, data_type, is_nullable, col_default = col
                nullable = "NULL" if is_nullable == "YES" else "NOT NULL"
                default = f" (défaut: {col_default})" if col_default else ""
                print(f"   {col_name}: {data_type} {nullable}{default}")
            
            print("\n🔍 Contraintes de la table:")
            cursor.execute("""
                SELECT constraint_name, constraint_type
                FROM information_schema.table_constraints 
                WHERE table_name = 'utilisateurs';
            """)
            
            constraints = cursor.fetchall()
            for constraint in constraints:
                print(f"   {constraint[0]}: {constraint[1]}")
                
    except Exception as e:
        print(f"❌ Erreur lors de la vérification: {e}")

if __name__ == "__main__":
    check_db_structure()
