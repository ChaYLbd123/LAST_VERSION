from django.shortcuts import render
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q, Count, Sum
from django.utils import timezone
from datetime import timedelta
from .models import Affectation, AffectationEngin, ContrainteAffectation
from .serializers import (
    AffectationSerializer, AffectationCreateSerializer, 
    ContrainteAffectationSerializer, AffectationStatistiquesSerializer
)


# Create your views here.

class AffectationViewSet(viewsets.ModelViewSet):
    """ViewSet pour la gestion des affectations"""
    queryset = Affectation.objects.all()
    serializer_class = AffectationSerializer
    
    def get_serializer_class(self):
        """Retourne le bon sérialiseur selon l'action"""
        if self.action == 'create':
            return AffectationCreateSerializer
        return AffectationSerializer
    
    def get_queryset(self):
        """Filtrer les affectations selon les paramètres"""
        queryset = Affectation.objects.select_related(
            'equipe', 'navire', 'cree_par', 'modifie_par'
        ).prefetch_related('affectationengin_set__engin')
        
        # Filtres
        statut = self.request.query_params.get('statut', None)
        type_affectation = self.request.query_params.get('type_affectation', None)
        equipe = self.request.query_params.get('equipe', None)
        date_debut = self.request.query_params.get('date_debut', None)
        date_fin = self.request.query_params.get('date_fin', None)
        
        if statut:
            queryset = queryset.filter(statut=statut)
        if type_affectation:
            queryset = queryset.filter(type_affectation=type_affectation)
        if equipe:
            queryset = queryset.filter(equipe=equipe)
        if date_debut:
            queryset = queryset.filter(date_debut__gte=date_debut)
        if date_fin:
            queryset = queryset.filter(date_fin__lte=date_fin)
        
        return queryset
    
    @action(detail=False, methods=['get'])
    def statistiques(self, request):
        """Récupérer les statistiques des affectations"""
        # Calculs de base
        total = Affectation.objects.count()
        planifiees = Affectation.objects.filter(statut='planifiee').count()
        en_cours = Affectation.objects.filter(statut='en_cours').count()
        terminees = Affectation.objects.filter(statut='terminee').count()
        annulees = Affectation.objects.filter(statut='annulee').count()
        
        # Calcul des heures cumulées
        affectations_terminees = Affectation.objects.filter(statut='terminee')
        heures_cumulees = 0
        for affectation in affectations_terminees:
            if affectation.duree_reelle:
                heures_cumulees += affectation.duree_reelle.total_seconds() / 3600
        
        # Calcul du taux de couverture (affectations en cours / total planifiées)
        taux_couverture = 0
        if planifiees > 0:
            taux_couverture = (en_cours / planifiees) * 100
        
        # Alertes (affectations en retard)
        alertes = Affectation.objects.filter(
            statut='en_cours',
            date_fin__lt=timezone.now()
        ).count()
        
        data = {
            'total_affectations': total,
            'affectations_planifiees': planifiees,
            'affectations_en_cours': en_cours,
            'affectations_terminees': terminees,
            'affectations_annulees': annulees,
            'taux_couverture': round(taux_couverture, 2),
            'heures_cumulees': round(heures_cumulees, 2),
            'alertes_actives': alertes
        }
        
        serializer = AffectationStatistiquesSerializer(data)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def affectations_jour(self, request):
        """Récupérer les affectations du jour"""
        aujourd_hui = timezone.now().date()
        affectations = Affectation.objects.filter(
            date_debut__date=aujourd_hui
        ).select_related('equipe', 'navire')
        
        serializer = self.get_serializer(affectations, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def affectations_semaine(self, request):
        """Récupérer les affectations de la semaine"""
        aujourd_hui = timezone.now().date()
        debut_semaine = aujourd_hui - timedelta(days=aujourd_hui.weekday())
        fin_semaine = debut_semaine + timedelta(days=6)
        
        affectations = Affectation.objects.filter(
            date_debut__date__gte=debut_semaine,
            date_debut__date__lte=fin_semaine
        ).select_related('equipe', 'navire')
        
        serializer = self.get_serializer(affectations, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def demarrer(self, request, pk=None):
        """Démarrer une affectation"""
        affectation = self.get_object()
        
        if affectation.statut != 'planifiee':
            return Response(
                {'error': 'Seules les affectations planifiées peuvent être démarrées'},
                status=400
            )
        
        affectation.statut = 'en_cours'
        affectation.save()
        
        serializer = self.get_serializer(affectation)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def terminer(self, request, pk=None):
        """Terminer une affectation"""
        affectation = self.get_object()
        
        if affectation.statut != 'en_cours':
            return Response(
                {'error': 'Seules les affectations en cours peuvent être terminées'},
                status=400
            )
        
        affectation.statut = 'terminee'
        affectation.save()
        
        serializer = self.get_serializer(affectation)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def annuler(self, request, pk=None):
        """Annuler une affectation"""
        affectation = self.get_object()
        
        if affectation.statut in ['terminee', 'annulee']:
            return Response(
                {'error': 'Cette affectation ne peut plus être annulée'},
                status=400
            )
        
        affectation.statut = 'annulee'
        affectation.save()
        
        serializer = self.get_serializer(affectation)
        return Response(serializer.data)


class ContrainteAffectationViewSet(viewsets.ModelViewSet):
    """ViewSet pour la gestion des contraintes d'affectation"""
    queryset = ContrainteAffectation.objects.all()
    serializer_class = ContrainteAffectationSerializer
    
    def get_queryset(self):
        """Filtrer les contraintes actives par défaut"""
        queryset = ContrainteAffectation.objects.all()
        
        # Par défaut, ne montrer que les contraintes actives
        if not self.request.query_params.get('include_inactive'):
            queryset = queryset.filter(active=True)
        
        return queryset.order_by('-priorite', 'nom')
    
    @action(detail=False, methods=['get'])
    def actives(self, request):
        """Récupérer uniquement les contraintes actives"""
        contraintes = ContrainteAffectation.objects.filter(active=True).order_by('-priorite', 'nom')
        serializer = self.get_serializer(contraintes, many=True)
        return Response(serializer.data)
