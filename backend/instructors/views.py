from rest_framework import generics, permissions, status
from rest_framework.response import Response

from bookings.views import IsStaffOrAdmin

from .models import InstructorProfile
from .serializers import InstructorCreateSerializer, InstructorProfileSerializer


class InstructorListCreateView(generics.ListCreateAPIView):
    """List active DVSA Grade A/B instructors or onboard a new instructor (Admin)."""

    pagination_class = None

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsStaffOrAdmin()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        qs = InstructorProfile.objects.select_related('user').all()
        if not (self.request.user.is_authenticated and getattr(self.request.user, 'role', '') == 'admin'):
            qs = qs.filter(is_active=True)
        return qs

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return InstructorCreateSerializer
        return InstructorProfileSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        instructor = serializer.save()
        return Response(
            InstructorProfileSerializer(instructor).data,
            status=status.HTTP_201_CREATED,
        )


class InstructorDetailView(generics.RetrieveUpdateAPIView):
    """Update instructor status, grade, or covered postcodes (Admin/Staff)."""

    queryset = InstructorProfile.objects.select_related('user').all()
    serializer_class = InstructorProfileSerializer
    permission_classes = [IsStaffOrAdmin]
