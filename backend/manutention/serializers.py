from rest_framework import serializers
from django.contrib.auth.models import User
from django.db import connection
from django.conf import settings
from django.utils import timezone
from .models import (
    Conducteur, Absences, Shifts, AbsenceNonDeclaree, ChefEscale,
    Engins, Affectations, EnginsAffectees, QualificationsConducteurs,
    CumulHeures, Equipe, Conducteurs, Dockers, AbsencesNonDeclarees,
    Maintenance, Incidents, Utilisateurs, Superviseurs,
    HistoriqueAffectations, Notifications, Rapports, Parametres, Logs,
    InfoEquipe, NavirePrevisionnel, PosteAccostage, Navire
)
import os
from rest_framework.validators import UniqueValidator

class TrimUpperCharField(serializers.CharField):
    def to_internal_value(self, data):
        s = super().to_internal_value(data)
        # strip + réduire espaces multiples + uppercase
        return " ".join(s.split()).upper()

class ConducteurSerializer(serializers.ModelSerializer):
    class Meta:
        model = Conducteur
        fields = '__all__'

# Sérialiseur d'affectation déplacé dans l'app 'affectations'

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'id_utilisateur', 'email', 'first_name', 'last_name']

class EnginsSerializer(serializers.ModelSerializer):
    class Meta:
        model = Engins
        fields = '__all__'

class EnginDetailSerializer(serializers.ModelSerializer):
    heures_cumulees = serializers.SerializerMethodField()
    nombre_affectations = serializers.SerializerMethodField()
    dernier_shift = serializers.SerializerMethodField()
    equipe_affectee = serializers.SerializerMethodField()
    conducteurs_qualifies = serializers.SerializerMethodField()

    class Meta:
        model = Engins
        fields = '__all__'

    def get_heures_cumulees(self, obj):
        cumul = CumulHeures.objects.filter(code_engin=obj.code_engin).first()
        return cumul.heure_par_engin if cumul else 0

    def get_nombre_affectations(self, obj):
        return Affectations.objects.filter(code_engin=obj.code_engin).count()

    def get_dernier_shift(self, obj):
        affectation = Affectations.objects.filter(code_engin=obj.code_engin).order_by('-date_affectation').first()
        if affectation and affectation.id_shift:
            return f"Shift {affectation.id_shift.id_shift}"
        return None

    def get_equipe_affectee(self, obj):
        affectation = Affectations.objects.filter(code_engin=obj.code_engin).order_by('-date_affectation').first()
        if affectation and affectation.id_equipe:
            return f"Équipe {affectation.id_equipe.id_equipe}"
        return None

    def get_conducteurs_qualifies(self, obj):
        qualifications = QualificationsConducteurs.objects.filter(code_engin=obj.code_engin)
        return [
            {
                'matricule': q.matricule,
                'niveau': q.niveau,
                'date_obtention': q.date_obtention
            }
            for q in qualifications
        ]

class EnginUpdateEtatSerializer(serializers.ModelSerializer):
    commentaire = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = Engins
        fields = ['etat_engin', 'commentaire']

class AffectationsSerializer(serializers.ModelSerializer):
    class Meta:
        model = Affectations
        fields = '__all__'

class EnginsAffecteesSerializer(serializers.ModelSerializer):
    class Meta:
        model = EnginsAffectees
        fields = '__all__'

class QualificationsConducteursSerializer(serializers.ModelSerializer):
    class Meta:
        model = QualificationsConducteurs
        fields = '__all__'

class CumulHeuresSerializer(serializers.ModelSerializer):
    class Meta:
        model = CumulHeures
        fields = '__all__'

# Sérialiseurs pour la gestion des postes d'accostage
class PosteAccostageSerializer(serializers.ModelSerializer):
    class Meta:
        model = PosteAccostage
        fields = ['id_poste', 'longueur_poste_en_m', 'largeur_poste_en_m', 'profondeur_poste_en_m']
    
    def validate_id_poste(self, value):
        """Validation personnalisée pour l'ID du poste"""
        if not value or not value.strip():
            raise serializers.ValidationError("L'ID du poste est obligatoire")
        return value.strip().upper()
    
    def validate(self, data):
        """Validation globale des dimensions"""
        longueur = data.get('longueur_poste_en_m')
        largeur = data.get('largeur_poste_en_m')
        profondeur = data.get('profondeur_poste_en_m')
        
        if longueur is not None and longueur <= 0:
            raise serializers.ValidationError("La longueur doit être positive")
        if largeur is not None and largeur <= 0:
            raise serializers.ValidationError("La largeur doit être positive")
        if profondeur is not None and profondeur <= 0:
            raise serializers.ValidationError("La profondeur doit être positive")
        
        return data


class NavireSerializer(serializers.ModelSerializer):
    id_poste = serializers.CharField(source='id_poste.id_poste', read_only=True)
    poste_details = PosteAccostageSerializer(source='id_poste', read_only=True)
    
    class Meta:
        model = Navire
        fields = [
            "num_escale", "nom_navire", "longueur_navire_en_m", "largeur_navire_en_m",
            "profondeur_navire_en_m", "provenance", "destination",
            "date_arrivee_estimee", "date_arrivee_reelle",
            "date_depart_estimee", "date_depart_reelle", "date_appareillage",
            "etat_navire", "id_poste", "poste_details"
        ]
        read_only_fields = ["num_escale"]

    def validate_etat_navire(self, value):
        """Validation des états de navire autorisés"""
        if value and value not in ['APPAREILLAGE', 'A QUAI', 'EN RADE', 'PRÉVU']:
            raise serializers.ValidationError(
                "L'état du navire doit être l'un des suivants : APPAREILLAGE, A QUAI, EN RADE, PRÉVU"
            )
        return value

    def validate(self, data):
        """Validation globale du navire"""
        # Vérifier qu'un navire à quai a un poste assigné
        if data.get('etat_navire') == 'A QUAI' and not data.get('id_poste'):
            raise serializers.ValidationError(
                "Un navire à quai doit avoir un poste d'accostage assigné"
            )
        return data


# Serializers supprimés : OccupationPosteSerializer et OccupationActiveSerializer
# Ces serializers ne sont plus nécessaires car on utilise directement Navire.id_poste


class NavireArriveeSerializer(serializers.ModelSerializer):
    num_escale = TrimUpperCharField(
        max_length=50,
        validators=[
            UniqueValidator(
                queryset=Navire.objects.all(),
                lookup='exact',  # PAS 'iexact' -> unicité case-sensitive
                message="navire with this num escale already exists.",
            )
        ],
        trim_whitespace=True,
    )
    # Accepter les deux clés pour la compatibilité (mais ne pas les inclure dans les fields du modèle)
    poste_id = serializers.CharField(write_only=True, required=False)
    id_poste = serializers.CharField(write_only=True, required=False)
    
    class Meta:
        model = Navire
        fields = [
            'num_escale', 'nom_navire', 'longueur_navire_en_m', 'largeur_navire_en_m',
            'profondeur_navire_en_m', 'provenance', 'destination', 'date_arrivee_estimee',
            'date_depart_estimee', 'etat_navire', 'poste_id', 'id_poste'
        ]

    def validate(self, data):
        # Validation des dimensions
        longueur = data.get('longueur_navire_en_m')
        largeur = data.get('largeur_navire_en_m')
        
        if longueur is not None and (longueur <= 0):
            raise serializers.ValidationError("La longueur du navire doit être positive")
        
        if largeur is not None and (largeur <= 0):
            raise serializers.ValidationError("La largeur du navire doit être positive")
        
        # Normaliser la clé du poste (mais ne pas l'ajouter aux données du modèle)
        poste_id = data.get('poste_id') or data.get('id_poste')
        if not poste_id:
            raise serializers.ValidationError("poste_id est requis")
        
        # Stocker le poste_id dans le contexte pour que la vue puisse l'utiliser
        self.context['poste_id'] = poste_id
        
        return data
    
    def create(self, validated_data):
        # Filtrer les champs qui ne sont pas des champs du modèle Navire
        model_fields = ['num_escale', 'nom_navire', 'longueur_navire_en_m', 'largeur_navire_en_m',
                       'profondeur_navire_en_m', 'provenance', 'destination', 'date_arrivee_estimee',
                       'date_depart_estimee', 'etat_navire']
        
        # Ne garder que les champs du modèle
        navire_data = {k: v for k, v in validated_data.items() if k in model_fields}
        
        return super().create(navire_data)
    
    def update(self, instance, validated_data):
        # Filtrer les champs qui ne sont pas des champs du modèle Navire
        model_fields = ['num_escale', 'nom_navire', 'longueur_navire_en_m', 'largeur_navire_en_m',
                       'profondeur_navire_en_m', 'provenance', 'destination', 'date_arrivee_estimee',
                       'date_depart_estimee', 'etat_navire']
        
        # Ne garder que les champs du modèle
        navire_data = {k: v for k, v in validated_data.items() if k in model_fields}
        
        return super().update(instance, navire_data)


class NavireUpdateSerializer(serializers.ModelSerializer):
    id_poste = serializers.CharField(required=False, write_only=True)
    
    class Meta:
        model = Navire
        fields = [
            'nom_navire', 'longueur_navire_en_m', 'largeur_navire_en_m',
            'profondeur_navire_en_m', 'provenance', 'destination', 'date_arrivee_estimee',
            'date_arrivee_reelle', 'date_depart_estimee', 'date_depart_reelle',
            'etat_navire', 'id_poste'
        ]

    def validate(self, data):
        # Validation des dimensions
        longueur = data.get('longueur_navire_en_m')
        largeur = data.get('largeur_navire_en_m')
        
        if longueur is not None and (longueur <= 0):
            raise serializers.ValidationError("La longueur du navire doit être positive")
        
        if largeur is not None and (largeur <= 0):
            raise serializers.ValidationError("La largeur du navire doit être positive")
        
        return data

class ShiftsSerializer(serializers.ModelSerializer):
    class Meta:
        model = Shifts
        fields = '__all__'

class EquipeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Equipe
        fields = ['id_equipe', 'id_chef_escale']

class ConducteursSerializer(serializers.ModelSerializer):
    class Meta:
        model = Conducteurs
        fields = '__all__'

class DockersSerializer(serializers.ModelSerializer):
    class Meta:
        model = Dockers
        fields = '__all__'

class AbsencesSerializer(serializers.ModelSerializer):
    justification_file = serializers.FileField(write_only=True, required=False)
    justification = serializers.CharField(required=False, allow_blank=True)
    date_debut_formatted = serializers.SerializerMethodField()
    date_fin_formatted = serializers.SerializerMethodField()
    uploaded_at_formatted = serializers.SerializerMethodField()
    matricule_info = serializers.SerializerMethodField()
    
    class Meta:
        model = Absences
        fields = '__all__'
    
    def get_date_debut_formatted(self, obj):
        if obj.date_debut_abs:
            return obj.date_debut_abs.strftime('%d/%m/%Y %H:%M')
        return None

    def get_date_fin_formatted(self, obj):
        if obj.date_fin_abs:
            return obj.date_fin_abs.strftime('%d/%m/%Y %H:%M')
        return None

    def get_uploaded_at_formatted(self, obj):
        if obj.uploaded_at:
            return obj.uploaded_at.strftime('%d/%m/%Y %H:%M')
        return None

    def get_matricule_info(self, obj):
        try:
            with connection.cursor() as cursor:
                cursor.execute('''
                    SELECT matricule, nom, prenom, fonction 
                    FROM info_equipe 
                    WHERE matricule = %s
                ''', [obj.matricule.matricule if hasattr(obj.matricule, 'matricule') else obj.matricule])
                row = cursor.fetchone()
                if row:
                    return {
                        'matricule': row[0],
                        'nom': row[1] or 'Non renseigné',
                        'prenom': row[2] or 'Non renseigné',
                        'fonction': row[3] or 'Non renseigné'
                    }
        except Exception:
            pass
        return None
    
    def validate_matricule(self, value):
        """Valider que le matricule existe dans info_equipe"""
        from .models import InfoEquipe
        try:
            # Vérifier si le matricule existe dans InfoEquipe
            if not InfoEquipe.objects.filter(matricule=value).exists():
                print(f"Matricule '{value}' non trouvé dans InfoEquipe")
                # Pour l'instant, on accepte le matricule même s'il n'existe pas
                # TODO: Implémenter une validation plus stricte si nécessaire
                return value
            return value
        except Exception as e:
            print(f"Erreur de validation du matricule '{value}': {str(e)}")
            # En cas d'erreur, on accepte quand même le matricule
            return value
    
    def create(self, validated_data):
        """Créer une absence avec gestion des fichiers"""
        justification_file = validated_data.pop('justification_file', None)
        
        # Si un fichier est fourni, utiliser la logique de renommage
        if justification_file:
            # Importer la fonction de renommage depuis les vues
            from .views import rename_justification_file
            
            matricule = validated_data.get('matricule')
            date_debut_abs = validated_data.get('date_debut_abs')
            
            if matricule and date_debut_abs:
                # Renommer et sauvegarder le fichier
                path = rename_justification_file(justification_file, matricule, date_debut_abs)
                validated_data['justification'] = path
            else:
                # Fallback si les données ne sont pas disponibles
                import os
                from django.utils import timezone
                filename = f"justifications/{timezone.now().strftime('%Y%m%d_%H%M%S')}_{justification_file.name}"
                validated_data['justification'] = filename
        
        # Définir uploaded_at si pas déjà défini
        if 'uploaded_at' not in validated_data:
            from django.utils import timezone
            validated_data['uploaded_at'] = timezone.now()
        
        return super().create(validated_data)
    
    def to_representation(self, instance):
        """Personnaliser la représentation des données"""
        data = super().to_representation(instance)
        
        # Ajouter l'URL complète du fichier de justification
        if instance.justification:
            try:
                # Pour un FileField, utiliser .url pour obtenir l'URL
                data['justification_url'] = instance.justification.url
            except:
                # Fallback si .url n'est pas disponible
                from django.conf import settings
                data['justification_url'] = f"{settings.MEDIA_URL}{instance.justification}"
        
        return data

class AbsenceNonDeclareeSerializer(serializers.ModelSerializer):
    class Meta:
        model = AbsenceNonDeclaree
        fields = '__all__'

class AbsencesNonDeclareesSerializer(serializers.ModelSerializer):
    justification_file = serializers.FileField(write_only=True, required=False)
    
    class Meta:
        model = AbsencesNonDeclarees
        fields = '__all__'
    
    def create(self, validated_data):
        """Créer une absence non déclarée avec gestion des fichiers"""
        justification_file = validated_data.pop('justification_file', None)
        
        # Si un fichier est fourni, utiliser la logique de renommage
        if justification_file:
            # Importer la fonction de renommage depuis les vues
            from .views import rename_justification_file
            
            matricule = validated_data.get('matricule')
            date_debut_abs = validated_data.get('date_debut_abs')
            
            if matricule and date_debut_abs:
                # Renommer et sauvegarder le fichier
                path = rename_justification_file(justification_file, matricule, date_debut_abs)
                validated_data['justification'] = path
            else:
                # Fallback si les données ne sont pas disponibles
                import os
                from django.utils import timezone
                filename = f"justifications/{timezone.now().strftime('%Y%m%d_%H%M%S')}_{justification_file.name}"
                validated_data['justification'] = filename
        
        return super().create(validated_data)
    
    def to_representation(self, instance):
        """Personnaliser la représentation des données"""
        data = super().to_representation(instance)
        
        # Ajouter l'URL complète du fichier de justification
        if instance.justification:
            try:
                # Pour un FileField, utiliser .url pour obtenir l'URL
                data['justification_url'] = instance.justification.url
            except:
                # Fallback si .url n'est pas disponible
                from django.conf import settings
                data['justification_url'] = f"{settings.MEDIA_URL}{instance.justification}"
        
        return data

class MaintenanceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Maintenance
        fields = '__all__'

class IncidentsSerializer(serializers.ModelSerializer):
    class Meta:
        model = Incidents
        fields = '__all__'

class UtilisateursSerializer(serializers.ModelSerializer):
    class Meta:
        model = Utilisateurs
        fields = '__all__'

class ChefEscaleSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = ChefEscale
        fields = '__all__'

class SuperviseursSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = Superviseurs
        fields = '__all__'

class HistoriqueAffectationsSerializer(serializers.ModelSerializer):
    class Meta:
        model = HistoriqueAffectations
        fields = '__all__'

class NotificationsSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notifications
        fields = '__all__'

class RapportsSerializer(serializers.ModelSerializer):
    class Meta:
        model = Rapports
        fields = '__all__'

class ParametresSerializer(serializers.ModelSerializer):
    class Meta:
        model = Parametres
        fields = '__all__'

class LogsSerializer(serializers.ModelSerializer):
    class Meta:
        model = Logs
        fields = '__all__'

# Serializer pour les informations d'équipe combinées
class InfoEquipeSerializer(serializers.ModelSerializer):
    class Meta:
        model = InfoEquipe
        fields = '__all__'

# Serializer pour les équipes avec plus de détails
class EquipeDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = Equipe
        fields = ['id_equipe', 'id_chef_escale'] 

class NavirePrevisionnelSerializer(serializers.ModelSerializer):
    class Meta:
        model = NavirePrevisionnel
        fields = '__all__' 

# Sérialiseurs d'affectation déplacés dans l'app 'affectations' 

class NavireHistoriqueSerializer(serializers.ModelSerializer):
    """Serializer en lecture seule pour l'historique des navires"""
    id_poste = serializers.CharField(source='id_poste.id_poste', read_only=True)
    
    class Meta:
        model = Navire
        fields = [
            "num_escale", "nom_navire",
            "provenance", "destination",
            "date_arrivee_estimee", "date_arrivee_reelle",
            "date_depart_estimee", "date_depart_reelle",
            "date_appareillage", "etat_navire", "id_poste",
            "longueur_navire_en_m", "largeur_navire_en_m", "profondeur_navire_en_m",
        ]
        read_only_fields = fields 