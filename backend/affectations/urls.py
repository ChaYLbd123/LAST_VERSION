from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AffectationViewSet, ContrainteAffectationViewSet

router = DefaultRouter()
router.register(r'affectations', AffectationViewSet)
router.register(r'contraintes', ContrainteAffectationViewSet)

urlpatterns = router.urls
