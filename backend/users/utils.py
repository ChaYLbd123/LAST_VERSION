# backend/users/utils.py
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status
import traceback
from django.conf import settings

def dev_exception_handler(exc, context):
    # Base handler DRF
    resp = exception_handler(exc, context)

    if resp is not None:
        # Erreurs DRF (ValidationError, PermissionDenied, etc.)
        data = {
            "error": str(exc),
            "detail": resp.data,
            "view": context.get("view").__class__.__name__ if context.get("view") else None,
        }
        if settings.DEBUG:
            data["trace"] = traceback.format_exc()
        return Response(data, status=resp.status_code)

    # Exceptions non gérées (500)
    data = {
        "error": str(exc.__class__.__name__),
        "detail": str(exc),
        "view": context.get("view").__class__.__name__ if context.get("view") else None,
    }
    if settings.DEBUG:
        data["trace"] = traceback.format_exc()
    return Response(data, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
