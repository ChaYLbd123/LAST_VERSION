import json
import base64
from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from users.models import Utilisateur
from django.contrib.auth.hashers import make_password


def _decode_jwt(jwt_token):
    """
    Décoder un token JWT (sans vérifier la signature)
    """
    try:
        header, payload, signature = jwt_token.split('.')
        # Ajouter le padding nécessaire pour base64
        payload += '=' * (-len(payload) % 4)
        decoded_payload = base64.urlsafe_b64decode(payload.encode())
        return json.loads(decoded_payload)
    except Exception as e:
        raise ValueError(f"Impossible de décoder le token JWT: {e}")


class JWTClaimsTestCase(TestCase):
    """
    Tests pour vérifier que les claims JWT sont corrects
    """
    
    def setUp(self):
        """Créer un utilisateur de test"""
        self.client = APIClient()
        self.utilisateur = Utilisateur.objects.create(
            id_utilisateur='admin002',
            nom_utilisateur='Admin Test',
            mot_de_passe_hash=make_password('admin123'),
            role='admin'
        )
    
    def test_access_token_user_id_is_string(self):
        """
        Vérifier que le claim user_id dans le token d'accès est une chaîne
        correspondant à id_utilisateur
        """
        # Faire une requête de login JWT
        response = self.client.post(
            reverse('users:token_obtain_pair'),
            data={
                'id_utilisateur': 'admin002',
                'password': 'admin123'
            },
            content_type='application/json'
        )
        
        # Vérifier que la requête a réussi
        self.assertEqual(response.status_code, 200)
        
        # Extraire le token d'accès
        access_token = response.json()['access']
        
        # Décoder le payload du token
        payload = _decode_jwt(access_token)
        
        # Vérifier que user_id est présent et correct
        self.assertIn('user_id', payload)
        self.assertEqual(payload['user_id'], 'admin002')
        self.assertIsInstance(payload['user_id'], str)
        
        # Vérifier que les claims supplémentaires sont présents
        self.assertIn('role', payload)
        self.assertEqual(payload['role'], 'admin')
        self.assertIn('nom_utilisateur', payload)
        self.assertEqual(payload['nom_utilisateur'], 'Admin Test')
    
    def test_token_contains_required_claims(self):
        """
        Vérifier que le token contient tous les claims requis
        """
        response = self.client.post(
            reverse('users:token_obtain_pair'),
            data={
                'id_utilisateur': 'admin002',
                'password': 'admin123'
            },
            content_type='application/json'
        )
        
        self.assertEqual(response.status_code, 200)
        access_token = response.json()['access']
        payload = _decode_jwt(access_token)
        
        # Claims requis par JWT
        required_claims = ['user_id', 'exp', 'iat', 'jti', 'token_type']
        for claim in required_claims:
            self.assertIn(claim, payload, f"Claim '{claim}' manquant dans le token")
        
        # Claims personnalisés
        custom_claims = ['role', 'nom_utilisateur']
        for claim in custom_claims:
            self.assertIn(claim, payload, f"Claim personnalisé '{claim}' manquant")
    
    def test_invalid_credentials_rejected(self):
        """
        Vérifier que des identifiants invalides sont rejetés
        """
        response = self.client.post(
            reverse('users:token_obtain_pair'),
            data={
                'id_utilisateur': 'admin002',
                'password': 'wrongpassword'
            },
            content_type='application/json'
        )
        
        self.assertEqual(response.status_code, 400)
        self.assertIn('error', response.json())
    
    def test_nonexistent_user_rejected(self):
        """
        Vérifier qu'un utilisateur inexistant est rejeté
        """
        response = self.client.post(
            reverse('users:token_obtain_pair'),
            data={
                'id_utilisateur': 'nonexistent',
                'password': 'admin123'
            },
            content_type='application/json'
        )
        
        self.assertEqual(response.status_code, 400)
        self.assertIn('error', response.json())
