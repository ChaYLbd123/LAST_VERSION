from django.db import models
from django.utils import timezone
from datetime import datetime


class Affectation(models.Model):
    """Modèle pour gérer les affectations d'équipes et d'engins"""
    
    TYPE_AFFECTATION_CHOICES = [
        ('manuelle', 'Manuelle'),
        ('automatique', 'Automatique'),
    ]
    
    STATUT_CHOICES = [
        ('planifiee', 'Planifiée'),
        ('en_cours', 'En cours'),
        ('terminee', 'Terminée'),
        ('annulee', 'Annulée'),
    ]
    
    # Informations de base
    id = models.AutoField(primary_key=True)
    code_affectation = models.CharField(max_length=50, unique=True, null=True, blank=True, verbose_name="Code d'affectation")
    type_affectation = models.CharField(max_length=20, choices=TYPE_AFFECTATION_CHOICES, default='manuelle')
    statut = models.CharField(max_length=20, choices=STATUT_CHOICES, default='planifiee')
    
    # Dates et horaires
    date_debut = models.DateTimeField(verbose_name="Date et heure de début")
    date_fin = models.DateTimeField(verbose_name="Date et heure de fin")
    duree_prevue = models.DurationField(null=True, blank=True, verbose_name="Durée prévue")
    
    # Équipe affectée
    equipe = models.ForeignKey('manutention.Equipe', on_delete=models.CASCADE, verbose_name="Équipe affectée")
    
    # Poste de travail
    poste = models.CharField(max_length=100, verbose_name="Poste de travail")
    
    # Navire concerné (optionnel) - sera reconnecté à la table NAVIRES plus tard
    # navire = models.ForeignKey('manutention.Navire', on_delete=models.SET_NULL, null=True, blank=True, verbose_name="Navire concerné")
    
    # Informations supplémentaires
    description = models.TextField(blank=True, verbose_name="Description de l'affectation")
    contraintes = models.TextField(blank=True, verbose_name="Contraintes particulières")
    notes = models.TextField(blank=True, verbose_name="Notes et observations")
    
    # Métadonnées
    date_creation = models.DateTimeField(default=timezone.now, verbose_name="Date de création")
    date_modification = models.DateTimeField(auto_now=True, verbose_name="Dernière modification")
    cree_par = models.ForeignKey('users.Utilisateur', on_delete=models.SET_NULL, null=True, blank=True, related_name='affectations_creees', verbose_name="Créé par")
    modifie_par = models.ForeignKey('users.Utilisateur', on_delete=models.SET_NULL, null=True, blank=True, related_name='affectations_modifiees', verbose_name="Modifié par")
    
    class Meta:
        db_table = 'affectations_nouvelles'
        verbose_name = "Affectation"
        verbose_name_plural = "Affectations"
        ordering = ['-date_creation']
    
    def __str__(self):
        return f"Affectation {self.code_affectation or 'N/A'} - {self.equipe} ({self.date_debut.strftime('%d/%m/%Y %H:%M')})"
    
    def save(self, *args, **kwargs):
        # Générer automatiquement le code d'affectation s'il n'existe pas
        if not self.code_affectation:
            self.code_affectation = self._generer_code_affectation()
        
        # Calculer la durée prévue si elle n'est pas définie
        if not self.duree_prevue and self.date_debut and self.date_fin:
            self.duree_prevue = self.date_fin - self.date_debut
        
        super().save(*args, **kwargs)
    
    def _generer_code_affectation(self):
        """Génère un code d'affectation unique"""
        date_str = datetime.now().strftime('%Y%m%d')
        count = Affectation.objects.filter(date_creation__date=datetime.now().date()).count() + 1
        return f"AFF{date_str}{count:03d}"
    
    @property
    def duree_reelle(self):
        """Calcule la durée réelle si l'affectation est terminée"""
        if self.statut == 'terminee' and self.date_fin:
            return self.date_fin - self.date_debut
        return None
    
    @property
    def est_en_retard(self):
        """Vérifie si l'affectation est en retard"""
        if self.statut == 'en_cours' and self.date_fin:
            return timezone.now() > self.date_fin
        return False


class AffectationEngin(models.Model):
    """Modèle de liaison entre affectation et engin avec informations spécifiques"""
    
    affectation = models.ForeignKey(Affectation, on_delete=models.CASCADE, verbose_name="Affectation")
    engin = models.ForeignKey('dev_tech.Engin', on_delete=models.CASCADE, verbose_name="Engin")
    
    # Informations spécifiques à cette affectation
    heure_debut_utilisation = models.DateTimeField(null=True, blank=True, verbose_name="Heure de début d'utilisation")
    heure_fin_utilisation = models.DateTimeField(null=True, blank=True, verbose_name="Heure de fin d'utilisation")
    duree_utilisation_reelle = models.DurationField(null=True, blank=True, verbose_name="Durée d'utilisation réelle")
    
    # État de l'engin
    etat_avant = models.CharField(max_length=50, blank=True, verbose_name="État de l'engin avant utilisation")
    etat_apres = models.CharField(max_length=50, blank=True, verbose_name="État de l'engin après utilisation")
    
    # Notes spécifiques
    notes = models.TextField(blank=True, verbose_name="Notes spécifiques à cet engin")
    
    class Meta:
        db_table = 'affectation_engin_nouvelles'
        verbose_name = "Affectation d'engin"
        verbose_name_plural = "Affectations d'engins"
        unique_together = ['affectation', 'engin']
    
    def __str__(self):
        return f"{self.affectation.code_affectation} - {self.engin.code_engin}"
    
    def save(self, *args, **kwargs):
        # Calculer la durée d'utilisation réelle
        if self.heure_debut_utilisation and self.heure_fin_utilisation:
            self.duree_utilisation_reelle = self.heure_fin_utilisation - self.heure_debut_utilisation
        
        super().save(*args, **kwargs)


class ContrainteAffectation(models.Model):
    """Modèle pour gérer les contraintes d'affectation"""
    
    TYPE_CONTRAINTE_CHOICES = [
        ('horaire', 'Contrainte horaire'),
        ('competence', 'Contrainte de compétence'),
        ('equipement', 'Contrainte d\'équipement'),
        ('reglementaire', 'Contrainte réglementaire'),
        ('autre', 'Autre contrainte'),
    ]
    
    id = models.AutoField(primary_key=True)
    nom = models.CharField(max_length=100, verbose_name="Nom de la contrainte")
    type_contrainte = models.CharField(max_length=20, choices=TYPE_CONTRAINTE_CHOICES, verbose_name="Type de contrainte")
    description = models.TextField(verbose_name="Description de la contrainte")
    
    # Paramètres de la contrainte
    parametres = models.JSONField(default=dict, verbose_name="Paramètres de la contrainte")
    
    # Priorité de la contrainte
    priorite = models.IntegerField(default=1, verbose_name="Priorité (1-5, 5 étant le plus important)")
    
    # État de la contrainte
    active = models.BooleanField(default=True, verbose_name="Contrainte active")
    
    # Métadonnées
    date_creation = models.DateTimeField(default=timezone.now, verbose_name="Date de création")
    date_modification = models.DateTimeField(auto_now=True, verbose_name="Dernière modification")
    
    class Meta:
        db_table = 'contraintes_affectation_nouvelles'
        verbose_name = "Contrainte d'affectation"
        verbose_name_plural = "Contraintes d'affectation"
        ordering = ['-priorite', 'nom']
    
    def __str__(self):
        return f"{self.nom} ({self.get_type_contrainte_display()})"
