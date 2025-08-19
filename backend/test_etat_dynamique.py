#!/usr/bin/env python
"""
Script de test pour vérifier que l'état des postes est calculé dynamiquement
"""

import os
import sys
import django
import requests
import json

# Configuration Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

def test_etat_dynamique():
    """Test que l'état des postes est calculé dynamiquement"""
    print("🧪 Test de l'état dynamique des postes...")
    
    try:
        from manutention.models import PosteAccostage, Navire
        
        # Vérifier l'état initial des postes
        print("\n1. État initial des postes:")
        postes = PosteAccostage.objects.all()
        for poste in postes:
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
            
            print(f"   - Poste {poste.id_poste}: {etat_calcule} (L: {used_L}m, l: {used_l}m)")
        
        # Tester l'endpoint postes_capacite
        print("\n2. Test de l'endpoint postes_capacite:")
        url = "http://127.0.0.1:8000/api/chef-escale/postes/capacite/"
        
        try:
            response = requests.get(url)
            if response.status_code == 200:
                data = response.json()
                print(f"   ✅ Endpoint accessible, {len(data)} postes retournés")
                
                # Vérifier que l'état est calculé dynamiquement
                for poste_data in data[:3]:  # Afficher les 3 premiers
                    print(f"   - Poste {poste_data['id_poste']}:")
                    print(f"     État: {poste_data['etat_poste']}")
                    print(f"     Capacité restante L: {poste_data['capacite_restante_longueur_m']}m")
                    print(f"     Capacité restante l: {poste_data['capacite_restante_largeur_m']}m")
                    
                    # Vérifier la cohérence
                    if poste_data['capacite_restante_longueur_m'] < poste_data['longueur_poste_en_m'] or \
                       poste_data['capacite_restante_largeur_m'] < poste_data['largeur_poste_en_m']:
                        if poste_data['etat_poste'] != 'utilisé':
                            print(f"     ⚠️  Incohérence: capacité diminuée mais état = {poste_data['etat_poste']}")
                        else:
                            print(f"     ✅ Cohérent: capacité diminuée et état = utilisé")
                    else:
                        if poste_data['etat_poste'] != 'non utilisé':
                            print(f"     ⚠️  Incohérence: capacité complète mais état = {poste_data['etat_poste']}")
                        else:
                            print(f"     ✅ Cohérent: capacité complète et état = non utilisé")
            else:
                print(f"   ❌ Erreur HTTP: {response.status_code}")
                print(f"   Réponse: {response.text}")
                
        except requests.exceptions.ConnectionError:
            print("   ❌ Impossible de se connecter au serveur")
            print("   Assurez-vous que le serveur Django est démarré")
        
        # Test de simulation d'ajout d'un navire
        print("\n3. Simulation d'ajout d'un navire:")
        try:
            # Vérifier un poste spécifique avant
            poste_test = PosteAccostage.objects.get(id_poste='12')
            navires_avant = Navire.objects.filter(id_poste=poste_test, etat_navire='A QUAI').count()
            print(f"   - Poste 12 avant: {navires_avant} navires à quai")
            
            # Simuler l'ajout d'un navire (sans le sauvegarder)
            print(f"   - Simulation: ajout d'un navire de 200m x 30m au poste 12")
            
            # Vérifier l'état calculé
            navires_simules = list(Navire.objects.filter(id_poste=poste_test, etat_navire='A QUAI'))
            navires_simules.append(type('MockNavire', (), {
                'longueur_navire_en_m': 200,
                'largeur_navire_en_m': 30
            })())
            
            used_L_simule = sum(navire.longueur_navire_en_m or 0 for navire in navires_simules)
            used_l_simule = sum(navire.largeur_navire_en_m or 0 for navire in navires_simules)
            
            if used_L_simule > 0 or used_l_simule > 0:
                etat_simule = "utilisé"
            else:
                etat_simule = "non utilisé"
            
            print(f"   - État simulé: {etat_simule} (L: {used_L_simule}m, l: {used_l_simule}m)")
            
        except PosteAccostage.DoesNotExist:
            print("   - Poste 12 non trouvé")
        
        print("\n✅ Test terminé!")
        return True
        
    except Exception as e:
        print(f"   ❌ Erreur lors du test: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    success = test_etat_dynamique()
    sys.exit(0 if success else 1)
