#!/usr/bin/env python3
"""
Script pour ajouter les colonnes manquantes à la table NAVIRES
"""

import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

from django.db import connection

def add_missing_columns():
    """Ajoute les colonnes manquantes à la table NAVIRES"""
    
    with connection.cursor() as cursor:
        # Vérifier si les colonnes existent déjà
        cursor.execute("""
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'NAVIRES' 
            AND column_name IN ('date_depart_estimee', 'date_depart_reelle')
        """)
        
        existing_columns = [row[0] for row in cursor.fetchall()]
        print(f"Colonnes existantes: {existing_columns}")
        
        # Ajouter date_depart_estimee si elle n'existe pas
        if 'date_depart_estimee' not in existing_columns:
            print("Ajout de la colonne date_depart_estimee...")
            cursor.execute("""
                ALTER TABLE "NAVIRES" 
                ADD COLUMN date_depart_estimee TIMESTAMP NULL
            """)
            print("✓ Colonne date_depart_estimee ajoutée")
        else:
            print("✓ Colonne date_depart_estimee existe déjà")
        
        # Ajouter date_depart_reelle si elle n'existe pas
        if 'date_depart_reelle' not in existing_columns:
            print("Ajout de la colonne date_depart_reelle...")
            cursor.execute("""
                ALTER TABLE "NAVIRES" 
                ADD COLUMN date_depart_reelle TIMESTAMP NULL
            """)
            print("✓ Colonne date_depart_reelle ajoutée")
        else:
            print("✓ Colonne date_depart_reelle existe déjà")
        
        # Normaliser le nom de la table (optionnel)
        print("\nVérification de la structure de la table...")
        cursor.execute("""
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns 
            WHERE table_name = 'NAVIRES'
            ORDER BY ordinal_position
        """)
        
        columns = cursor.fetchall()
        print("Structure actuelle de la table NAVIRES:")
        for col in columns:
            print(f"  - {col[0]}: {col[1]} ({'NULL' if col[2] == 'YES' else 'NOT NULL'})")
        
        print("\n✓ Script terminé avec succès!")

if __name__ == "__main__":
    try:
        add_missing_columns()
    except Exception as e:
        print(f"❌ Erreur: {e}")
        sys.exit(1)
