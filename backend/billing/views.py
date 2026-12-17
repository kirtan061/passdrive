from django.contrib.auth import get_user_model
from django.db.models import Sum
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from bookings.models import AssessmentEnquiry, CoverageZone, LessonPackage
from bookings.views import IsStaffOrAdmin
from instructors.models import InstructorProfile
from progress.models import LessonBooking, MockTestRecord
from pupils.models import Notification, create_notification

from .models import PaymentRecord
from .serializers import PaymentRecordSerializer

User = get_user_model()


class PaymentListCreateView(generics.ListCreateAPIView):
    """List invoices/payments for current pupil or full academy ledger for admin/staff."""

    serializer_class = PaymentRecordSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        user = self.request.user
        role = getattr(user, 'role', 'pupil')
        qs = PaymentRecord.objects.select_related('pupil', 'booking', 'package')
        if role in ('admin', 'staff') or user.is_staff:
            return qs
        return qs.filter(pupil=user)

    def perform_create(self, serializer):
        payment = serializer.save(pupil=self.request.user)
        if payment.status == PaymentRecord.Status.PAID and not payment.paid_at:
            payment.paid_at = timezone.now()
            payment.save(update_fields=['paid_at'])


class PaymentMarkPaidView(APIView):
    """Settle a pending invoice and send a payment confirmation notification."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        user = request.user
        role = getattr(user, 'role', 'pupil')
        qs = PaymentRecord.objects.all()
        if role not in ('admin', 'staff') and not user.is_staff:
            qs = qs.filter(pupil=user)

        payment = qs.filter(pk=pk).first()
        if not payment:
            return Response({'detail': 'Invoice not found.'}, status=status.HTTP_404_NOT_FOUND)

        method = request.data.get('method', payment.method)
        if method in dict(PaymentRecord.Method.choices):
            payment.method = method
        payment.status = PaymentRecord.Status.PAID
        payment.paid_at = timezone.now()
        payment.save()

        create_notification(
            payment.pupil,
            f'Payment Received ({payment.invoice_number})',
            f'£{payment.amount_gbp} paid via {payment.get_method_display()} for {payment.description}.',
            Notification.Category.BILLING,
        )
        return Response(PaymentRecordSerializer(payment).data)


class AdminOverviewView(APIView):
    """High-level academy KPI metrics for PassDrive Web Admin Console."""

    permission_classes = [IsStaffOrAdmin]

    def get(self, request):
        total_pupils = User.objects.filter(role=User.Role.PUPIL).count()
        active_instructors = InstructorProfile.objects.filter(is_active=True).count()
        total_bookings = LessonBooking.objects.count()
        completed_lessons = LessonBooking.objects.filter(status=LessonBooking.Status.COMPLETED).count()
        new_enquiries = AssessmentEnquiry.objects.filter(status=AssessmentEnquiry.Status.NEW).count()
        coverage_zones = CoverageZone.objects.filter(is_active=True).count()
        active_packages = LessonPackage.objects.filter(is_active=True).count()

        paid_revenue = (
            PaymentRecord.objects.filter(status=PaymentRecord.Status.PAID).aggregate(total=Sum('amount_gbp'))['total']
            or 0
        )
        pending_revenue = (
            PaymentRecord.objects.filter(status=PaymentRecord.Status.PENDING).aggregate(total=Sum('amount_gbp'))['total']
            or 0
        )

        mock_total = MockTestRecord.objects.count()
        mock_passed = MockTestRecord.objects.filter(passed=True).count()
        mock_pass_rate = round((mock_passed / mock_total) * 100) if mock_total else 92

        return Response(
            {
                'total_pupils': total_pupils,
                'active_instructors': active_instructors,
                'total_bookings': total_bookings,
                'completed_lessons': completed_lessons,
                'new_enquiries': new_enquiries,
                'coverage_zones': coverage_zones,
                'active_packages': active_packages,
                'paid_revenue_gbp': str(paid_revenue),
                'pending_revenue_gbp': str(pending_revenue),
                'mock_pass_rate': mock_pass_rate,
            }
        )
