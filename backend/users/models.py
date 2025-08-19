from django.contrib.auth.models import AbstractUser
from django.db import models

# Create your models here.

class Utilisateur(AbstractUser):
    # Redéfinir la clé primaire pour utiliser id_utilisateur
    id_utilisateur = models.CharField(max_length=30, primary_key=True)
    
    # Remplacer username par id_utilisateur
    username = None  # Désactiver le champ username standard
    
    # Champs personnalisés
    nom_utilisateur = models.CharField(max_length=50)
    role = models.CharField(max_length=50)
    
    # Utiliser id_utilisateur comme USERNAME_FIELD
    USERNAME_FIELD = 'id_utilisateur'
    REQUIRED_FIELDS = ['nom_utilisateur', 'role']
    
    @property
    def username(self):
        # compatibilité avec l'ancien code qui fait request.user.username
        return self.id_utilisateur
    
    class Meta:
        db_table = 'utilisateurs'
        
    def __str__(self):
        return f"{self.id_utilisateur} ({self.nom_utilisateur})"
