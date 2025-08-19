# backend/users/authentication.py
import logging
from django.contrib.auth import get_user_model
from django.core.exceptions import FieldError
from django.contrib.auth.backends import BaseBackend
from rest_framework import exceptions
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.settings import api_settings

log = logging.getLogger("users")
User = get_user_model()

class UtilisateurBackend(BaseBackend):
    """Backend d'authentification personnalisé pour le modèle Utilisateur"""
    
    def authenticate(self, request, id_utilisateur=None, password=None, **kwargs):
        if id_utilisateur is None or password is None:
            return None
        
        try:
            user = User.objects.get(id_utilisateur=id_utilisateur)
            if user.check_password(password):
                return user
        except User.DoesNotExist:
            return None
        
        return None
    
    def get_user(self, user_id):
        try:
            return User.objects.get(pk=user_id)
        except User.DoesNotExist:
            return None

def _load_user_from_claims(validated_token):
    uid_claim = api_settings.USER_ID_CLAIM       # 'user_id'
    uid_field = api_settings.USER_ID_FIELD       # 'id_utilisateur' (via settings)
    user_id = validated_token.get(uid_claim)

    if not user_id:
        raise exceptions.AuthenticationFailed('Token missing user id', code='token_no_user_id')

    # 1) lookup principal: id_utilisateur
    try:
        u = User.objects.get(**{uid_field: user_id})
        log.debug("User found via %s=%r", uid_field, user_id)
        return u
    except User.DoesNotExist:
        log.debug("User not found via %s=%r", uid_field, user_id)
        pass
    except FieldError:
        # Si mauvaise conf côté settings
        log.error("USER_ID_FIELD invalide: %s", uid_field)

    # 2) fallback: nom_utilisateur (si ancien token stockait un 'username')
    if hasattr(User, 'nom_utilisateur'):
        try:
            u = User.objects.get(nom_utilisateur=user_id)
            log.info("User found via fallback nom_utilisateur=%r", user_id)
            return u
        except (User.DoesNotExist, FieldError, ValueError):
            log.debug("User not found via fallback nom_utilisateur=%r", user_id)
            pass

    # 3) fallback: PK
    try:
        u = User.objects.get(pk=user_id)
        log.info("User found via fallback pk=%r", user_id)
        return u
    except (User.DoesNotExist, FieldError, ValueError):
        log.debug("User not found via fallback pk=%r", user_id)
        pass

    log.warning("User not found for token claim %s=%r (tried %s / nom_utilisateur / pk)",
                uid_claim, user_id, uid_field)
    raise exceptions.AuthenticationFailed('User not found', code='user_not_found')

class CookieJWTAuthentication(JWTAuthentication):
    def authenticate(self, request):
        # 1) Authorization: Bearer ...
        header = self.get_header(request)
        if header is not None:
            raw_token = self.get_raw_token(header)
            if raw_token is None:
                return None
            validated_token = self.get_validated_token(raw_token)
            return _load_user_from_claims(validated_token), validated_token

        # 2) Cookie 'access'
        raw_token = request.COOKIES.get('access')
        if not raw_token:
            return None
        validated_token = self.get_validated_token(raw_token)
        return _load_user_from_claims(validated_token), validated_token

class UtilisateurJWTAuthentication(CookieJWTAuthentication):
    pass 