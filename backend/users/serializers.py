from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth import authenticate
from .models import Utilisateur
from django.contrib.auth.hashers import check_password
from rest_framework import serializers

class UtilisateurTokenObtainPairSerializer(TokenObtainPairSerializer):
    """
    Sérialiseur JWT personnalisé pour le modèle Utilisateur
    """
    username_field = 'id_utilisateur'
    
    def validate(self, attrs):
        """
        Valider les identifiants et créer le token
        """
        id_utilisateur = attrs.get('id_utilisateur')
        password = attrs.get('password')
        
        if id_utilisateur and password:
            try:
                utilisateur = Utilisateur.objects.get(id_utilisateur=id_utilisateur)
                if check_password(password, utilisateur.mot_de_passe_hash):
                    # Créer le token avec les bonnes informations
                    refresh = self.get_token(utilisateur)
                    
                    # Ajouter des claims supplémentaires SANS écraser user_id
                    refresh['role'] = utilisateur.role
                    refresh['nom_utilisateur'] = utilisateur.nom_utilisateur
                    
                    return {
                        'access': str(refresh.access_token),
                        'refresh': str(refresh),
                        'role': utilisateur.role,
                        'id_utilisateur': utilisateur.id_utilisateur
                    }
                else:
                    raise serializers.ValidationError('Identifiants incorrects')
            except Utilisateur.DoesNotExist:
                raise serializers.ValidationError('Utilisateur non trouvé')
        else:
            raise serializers.ValidationError('Identifiants manquants')
        
        return super().validate(attrs)
    
    @classmethod
    def get_token(cls, user):
        """
        Créer le token JWT - NE PAS écraser user_id
        """
        token = super().get_token(user)
        # user_id est automatiquement défini par SimpleJWT
        # On peut ajouter d'autres claims SANS toucher à user_id
        return token

class UtilisateurTokenObtainPairView(TokenObtainPairView):
    """
    Vue JWT personnalisée pour le modèle Utilisateur
    """
    serializer_class = UtilisateurTokenObtainPairSerializer
