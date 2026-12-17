from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Notification, PupilProfile
from .serializers import NotificationSerializer, PupilProfileSerializer


class IsStaffInstructorOrAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and (user.is_staff or getattr(user, 'role', None) in ('instructor', 'staff', 'admin'))
        )


class PupilMeView(generics.RetrieveUpdateAPIView):
    """Retrieve or update the authenticated pupil's profile."""

    serializer_class = PupilProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        profile, _ = PupilProfile.objects.get_or_create(user=self.request.user)
        return profile


class PupilListView(generics.ListAPIView):
    """List pupil profiles for instructors, staff, and academy admins."""

    serializer_class = PupilProfileSerializer
    permission_classes = [IsStaffInstructorOrAdmin]
    pagination_class = None

    def get_queryset(self):
        return PupilProfile.objects.select_related('user').order_by('user__first_name', 'user__username')


class NotificationListView(generics.ListAPIView):
    """List authenticated user notifications ordered newest-first."""

    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)


class NotificationMarkReadView(APIView):
    """Mark a single notification as read."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        notif = Notification.objects.filter(pk=pk, user=request.user).first()
        if not notif:
            return Response({'detail': 'Notification not found.'}, status=status.HTTP_404_NOT_FOUND)
        notif.is_read = True
        notif.save(update_fields=['is_read'])
        return Response(NotificationSerializer(notif).data)
