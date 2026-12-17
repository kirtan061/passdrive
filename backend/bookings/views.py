from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    AssessmentEnquiry,
    CoverageZone,
    LessonPackage,
    UK_POSTCODE_REGEX,
    normalize_uk_postcode,
)
from .serializers import (
    AssessmentEnquiryAdminSerializer,
    AssessmentEnquiryCreateSerializer,
    LessonPackageSerializer,
)


class IsStaffOrAdmin(permissions.BasePermission):
    """Allow access only to authenticated PassDrive staff or admin users."""

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and (user.is_staff or getattr(user, 'role', None) in ('staff', 'admin'))
        )


class IsStaffAdiOrAdmin(permissions.BasePermission):
    """Allow access to authenticated PassDrive instructors (ADIs), staff, or admins."""

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and (user.is_staff or getattr(user, 'role', None) in ('instructor', 'staff', 'admin'))
        )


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


class PublicPostcodeCheckView(APIView):
    """Open public endpoint verifying UK postcode coverage and ADI availability."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        raw_postcode = request.query_params.get('postcode', '')
        normalized = normalize_uk_postcode(raw_postcode)

        if not normalized or not UK_POSTCODE_REGEX.match(normalized):
            return Response(
                {
                    'valid': False,
                    'detail': 'Please enter a valid UK postcode (e.g. SW1A 1AA, CR0 2AB, or E14).',
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        zone = CoverageZone.match_postcode(normalized)
        if zone:
            return Response(
                {
                    'valid': True,
                    'covered': True,
                    'postcode': normalized,
                    'zone_type': 'core',
                    'area': zone.area_name,
                    'centres': zone.test_centres,
                    'instructors': zone.active_instructors,
                    'manual_available': zone.manual_available,
                    'automatic_available': zone.automatic_available,
                    'next_available_days': zone.next_available_days,
                }
            )

        return Response(
            {
                'valid': True,
                'covered': True,
                'postcode': normalized,
                'zone_type': 'regional',
                'area': 'UK Regional Network',
                'centres': 'Your nearest DVSA Practical Test Centre',
                'instructors': 6,
                'manual_available': True,
                'automatic_available': True,
                'next_available_days': 5,
            }
        )


class PublicAssessmentEnquiryCreateView(generics.CreateAPIView):
    """Open public endpoint for submitting an assessment or package booking enquiry."""

    permission_classes = [permissions.AllowAny]
    serializer_class = AssessmentEnquiryCreateSerializer


class StaffAssessmentEnquiryListView(generics.ListAPIView):
    """Authenticated endpoint for instructors, staff, and admin teams to review pupil enquiries."""

    permission_classes = [IsStaffAdiOrAdmin]
    serializer_class = AssessmentEnquiryAdminSerializer
    pagination_class = None

    def get_queryset(self):
        queryset = AssessmentEnquiry.objects.select_related('package').all()
        enquiry_status = self.request.query_params.get('status')
        if enquiry_status in dict(AssessmentEnquiry.Status.choices):
            queryset = queryset.filter(status=enquiry_status)
        return queryset


class AdminPackageListCreateView(generics.ListCreateAPIView):
    """Admin endpoint to list all packages or create a new lesson package."""

    permission_classes = [IsStaffOrAdmin]
    serializer_class = LessonPackageSerializer
    queryset = LessonPackage.objects.all()
    pagination_class = None


class AdminPackageDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Admin endpoint to update or remove a lesson package."""

    permission_classes = [IsStaffOrAdmin]
    serializer_class = LessonPackageSerializer
    queryset = LessonPackage.objects.all()


class StaffEnquiryStatusUpdateView(APIView):
    """Instructor/Staff/Admin endpoint to update public enquiry follow-up status."""

    permission_classes = [IsStaffAdiOrAdmin]

    def patch(self, request, pk):
        enquiry = AssessmentEnquiry.objects.filter(pk=pk).first()
        if not enquiry:
            return Response({'detail': 'Enquiry not found.'}, status=status.HTTP_404_NOT_FOUND)
        next_status = request.data.get('status')
        if next_status not in dict(AssessmentEnquiry.Status.choices):
            return Response({'detail': 'Invalid enquiry status.'}, status=status.HTTP_400_BAD_REQUEST)
        enquiry.status = next_status
        enquiry.save(update_fields=['status'])
        return Response(AssessmentEnquiryAdminSerializer(enquiry).data)

