from django.urls import path
from . import views
from .views import TestView, SimpleLoginView
from .serializers import UtilisateurTokenObtainPairView
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path('login/', views.login_view, name='login'),
    path('signup/', views.signup_view, name='signup'),
    path('test/', TestView.as_view(), name='test'),
    path('simple-login/', SimpleLoginView.as_view(), name='simple-login'),
    path('whoami/', views.whoami, name='whoami'),  # Endpoint de debug
    
    # URLs JWT standard avec sérialiseur personnalisé
    path('jwt/token/', UtilisateurTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('jwt/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
] 