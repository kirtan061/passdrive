from rest_framework import generics, permissions

from .models import LessonPackage
from .serializers import LessonPackageSerializer


class PublicPackageListView(generics.ListAPIView):
    """Open public endpoint returning featured PassDrive lesson packages."""

    permission_classes = [permissions.AllowAny]
    serializer_class = LessonPackageSerializer
    pagination_class = None

    def get_queryset(self):
        queryset = LessonPackage.objects.filter(is_active=True, is_featured=True)
        transmission = self.request.query_params.get('transmission')
        if transmission in ('manual', 'automatic'):
            queryset = queryset.filter(transmission=transmission)
        return queryset
