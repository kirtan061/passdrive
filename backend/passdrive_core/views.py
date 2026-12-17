from django.conf import settings
from django.db import connections
from django.db.utils import OperationalError
from rest_framework import permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def health_check(request):
    """Health check verifying API availability and database connectivity."""
    db_status = 'ok'
    http_status = status.HTTP_200_OK
    try:
        with connections['default'].cursor() as cursor:
            cursor.execute('SELECT 1')
            cursor.fetchone()
    except OperationalError as exc:
        db_status = f'error: {exc}'
        http_status = status.HTTP_503_SERVICE_UNAVAILABLE

    return Response(
        {
            'status': 'ok' if http_status == status.HTTP_200_OK else 'degraded',
            'service': 'passdrive-core',
            'database': db_status,
            'engine': settings.DB_ENGINE,
        },
        status=http_status,
    )
