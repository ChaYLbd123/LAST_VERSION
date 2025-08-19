from rest_framework import serializers
from .models import Affectation, AffectationEngin, ContrainteAffectation


class AffectationEnginSerializer(serializers.ModelSerializer):
    """Sérialiseur pour la liaison affectation-engin"""
    engin_code = serializers.CharField(source='engin.code_engin', read_only=True)
    engin_famille = serializers.CharField(source='engin.famille_engin', read_only=True)
    
    class Meta:
        model = AffectationEngin
        fields = [
            'id', 'engin', 'engin_code', 'engin_famille',
            'heure_debut_utilisation', 'heure_fin_utilisation', 
            'duree_utilisation_reelle', 'etat_avant', 'etat_apres', 'notes'
        ]


class AffectationSerializer(serializers.ModelSerializer):
    """Sérialiseur pour les affectations"""
    equipe_nom = serializers.CharField(source='equipe.id_equipe', read_only=True)
    navire_nom = serializers.CharField(source='navire.nom_navire', read_only=True)
    cree_par_nom = serializers.CharField(source='cree_par.nom_utilisateur', read_only=True)
    modifie_par_nom = serializers.CharField(source='modifie_par.nom_utilisateur', read_only=True)
    
    # Relations
    engins_details = AffectationEnginSerializer(source='affectationengin_set', many=True, read_only=True)
    
    # Propriétés calculées
    duree_reelle = serializers.SerializerMethodField()
    est_en_retard = serializers.SerializerMethodField()
    
    class Meta:
        model = Affectation
        fields = [
            'id', 'code_affectation', 'type_affectation', 'statut',
            'date_debut', 'date_fin', 'duree_prevue', 'duree_reelle',
            'equipe', 'equipe_nom', 'engins_details',
            'poste', 'navire', 'navire_nom', 'description', 'contraintes', 'notes',
            'date_creation', 'date_modification', 'cree_par', 'cree_par_nom',
            'modifie_par', 'modifie_par_nom', 'est_en_retard'
        ]
        read_only_fields = ['code_affectation', 'date_creation', 'date_modification']
    
    def get_duree_reelle(self, obj):
        """Retourne la durée réelle si l'affectation est terminée"""
        return obj.duree_reelle
    
    def get_est_en_retard(self, obj):
        """Retourne si l'affectation est en retard"""
        return obj.est_en_retard
    
    def create(self, validated_data):
        """Créer une affectation avec l'utilisateur connecté"""
        request = self.context.get('request')
        if request and hasattr(request, 'user'):
            validated_data['cree_par'] = request.user
        return super().create(validated_data)
    
    def update(self, instance, validated_data):
        """Mettre à jour une affectation avec l'utilisateur qui modifie"""
        request = self.context.get('request')
        if request and hasattr(request, 'user'):
            validated_data['modifie_par'] = request.user
        return super().update(instance, validated_data)


class AffectationCreateSerializer(serializers.ModelSerializer):
    """Sérialiseur pour la création d'affectations"""
    
    class Meta:
        model = Affectation
        fields = [
            'type_affectation', 'date_debut', 'date_fin', 'equipe',
            'poste', 'navire', 'description', 'contraintes', 'notes'
        ]
    
    def validate(self, data):
        """Validation des données d'affectation"""
        # Vérifier que la date de fin est après la date de début
        if data.get('date_debut') and data.get('date_fin'):
            if data['date_debut'] >= data['date_fin']:
                raise serializers.ValidationError(
                    "La date de fin doit être postérieure à la date de début"
                )
        
        # Vérifier que l'équipe n'a pas d'autres affectations sur la même période
        if data.get('equipe') and data.get('date_debut') and data.get('date_fin'):
            conflits = Affectation.objects.filter(
                equipe=data['equipe'],
                statut__in=['planifiee', 'en_cours'],
                date_debut__lt=data['date_fin'],
                date_fin__gt=data['date_debut']
            )
            if conflits.exists():
                raise serializers.ValidationError(
                    "L'équipe a déjà une affectation sur cette période"
                )
        
        return data


class ContrainteAffectationSerializer(serializers.ModelSerializer):
    """Sérialiseur pour les contraintes d'affectation"""
    
    class Meta:
        model = ContrainteAffectation
        fields = [
            'id', 'nom', 'type_contrainte', 'description', 'parametres',
            'priorite', 'active', 'date_creation', 'date_modification'
        ]
        read_only_fields = ['date_creation', 'date_modification']


class AffectationStatistiquesSerializer(serializers.Serializer):
    """Sérialiseur pour les statistiques d'affectations"""
    total_affectations = serializers.IntegerField()
    affectations_planifiees = serializers.IntegerField()
    affectations_en_cours = serializers.IntegerField()
    affectations_terminees = serializers.IntegerField()
    affectations_annulees = serializers.IntegerField()
    taux_couverture = serializers.FloatField()
    heures_cumulees = serializers.FloatField()
    alertes_actives = serializers.IntegerField()
