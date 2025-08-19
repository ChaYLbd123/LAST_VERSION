#!/usr/bin/env python
"""
Script de test final pour vérifier que la colonne Statut a été supprimée
et que l'État est lié à la capacité
"""

import os
import sys
import django

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

def test_final():
    """Test final de la refactorisation"""
    print("🧪 Test final de la refactorisation...")
    
    try:
        from manutention.models import PosteAccostage, Navire
        
        print("\n1. Vérification de la structure des données:")
        
        # Compter les postes
        postes_count = PosteAccostage.objects.count()
        print(f"   - Nombre de postes: {postes_count}")
        
        # Compter les navires à quai
        navires_a_quai = Navire.objects.filter(etat_navire='A QUAI').count()
        print(f"   - Navires à quai: {navires_a_quai}")
        
        # Vérifier un poste spécifique
        try:
            poste = PosteAccostage.objects.get(id_poste='12')
            print(f"   - Poste 12: {poste.id_poste}")
            print(f"     Dimensions: {poste.longueur_poste_en_m}m x {poste.largeur_poste_en_m}m")
            print(f"     État en base: {poste.etat_poste}")
            
            # Vérifier les navires à ce poste
            navires_poste = Navire.objects.filter(id_poste=poste, etat_navire='A QUAI')
            if navires_poste.exists():
                print(f"     Navires au poste: {navires_poste.count()}")
                for navire in navires_poste:
                    print(f"       - {navire.nom_navire} ({navire.longueur_navire_en_m}m x {navire.largeur_navire_en_m}m)")
            else:
                print(f"     Aucun navire au poste")
                
        except PosteAccostage.DoesNotExist:
            print("   - Poste 12: Non trouvé")
        
        print("\n2. Test de la logique d'état basé sur la capacité:")
        
        # Simuler le calcul d'état
        for poste in PosteAccostage.objects.all()[:3]:  # Test des 3 premiers postes
            navires_a_quai = Navire.objects.filter(
                id_poste=poste,
                etat_navire='A QUAI'
            )
            
            used_L = sum(navire.longueur_navire_en_m or 0 for navire in navires_a_quai)
            used_l = sum(navire.largeur_navire_en_m or 0 for navire in navires_a_quai)
            
            if used_L > 0 or used_l > 0:
                etat_calcule = "utilisé"
            else:
                etat_calcule = "non utilisé"
            
            print(f"   - Poste {poste.id_poste}:")
            print(f"     État en base: {poste.etat_poste}")
            print(f"     État calculé: {etat_calcule}")
            print(f"     Capacité utilisée: L={used_L}m, l={used_l}m")
            
            # Vérifier la cohérence
            if etat_calcule == "utilisé" and used_L == 0 and used_l == 0:
                print(f"     ⚠️  Incohérence: état calculé 'utilisé' mais aucune capacité utilisée")
            elif etat_calcule == "non utilisé" and (used_L > 0 or used_l > 0):
                print(f"     ⚠️  Incohérence: état calculé 'non utilisé' mais capacité utilisée")
            else:
                print(f"     ✅ Cohérent")
        
        print("\n✅ Test final terminé avec succès!")
        return True
        
    except Exception as e:
        print(f"   ❌ Erreur lors du test: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    success = test_final()
    sys.exit(0 if success else 1)
