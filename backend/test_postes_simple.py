#!/usr/bin/env python
"""
Script de test simple pour vérifier les modèles des postes d'accostage
"""

import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'manutention.settings')
django.setup()

from manutention.models import PosteAccostage, Navire, OccupationPoste

def test_models():
    """Test simple des modèles"""
    print("🧪 Test des modèles des postes d'accostage...")
    
    try:
        # Test 1: Vérifier que les modèles sont accessibles
        print("✅ Modèles accessibles")
        
        # Test 2: Lister les postes existants
        postes = PosteAccostage.objects.all()
        print(f"📊 Nombre de postes trouvés: {postes.count()}")
        
        if postes.count() > 0:
            for poste in postes[:3]:  # Afficher les 3 premiers
                print(f"   - Poste {poste.id_poste}: {poste.longueur_poste_en_m}m × {poste.largeur_poste_en_m}m")
        else:
            print("   ⚠️  Aucun poste trouvé dans la base")
        
        # Test 3: Lister les navires existants
        navires = Navire.objects.all()
        print(f"🚢 Nombre de navires trouvés: {navires.count()}")
        
        if navires.count() > 0:
            for navire in navires[:3]:  # Afficher les 3 premiers
                print(f"   - {navire.nom_navire} ({navire.num_escale})")
        else:
            print("   ⚠️  Aucun navire trouvé dans la base")
        
        # Test 4: Lister les occupations actives
        occupations = OccupationPoste.objects.filter(date_fin__isnull=True)
        print(f"📍 Nombre d'occupations actives: {occupations.count()}")
        
        print("\n✅ Tests terminés avec succès!")
        
    except Exception as e:
        print(f"❌ Erreur lors des tests: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_models()
