from decimal import Decimal

from django.contrib.auth import get_user_model
from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView

from billing.models import PaymentRecord
from instructors.models import InstructorProfile
from pupils.models import Notification, create_notification
from pupils.views import IsStaffInstructorOrAdmin

from .models import LessonBooking, MockTestRecord, SkillEvaluation
from .readiness import predict_test_readiness
from .serializers import (
    LessonBookingSerializer,
    MockTestRecordSerializer,
    SkillEvaluationSerializer,
)

User = get_user_model()


def _resolve_target_pupil(request, pupil_id_param=None):
    user = request.user
    role = getattr(user, 'role', 'pupil')
    if pupil_id_param and (user.is_staff or role in ('instructor', 'staff', 'admin')):
        return User.objects.filter(pk=pupil_id_param).first() or user
    return user


class SkillEvaluationListCreateView(generics.ListCreateAPIView):
    """List DVSA skill evaluations or allow an ADI instructor/staff to record one."""

    serializer_class = SkillEvaluationSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        user = self.request.user
        role = getattr(user, 'role', 'pupil')
        qs = SkillEvaluation.objects.select_related('pupil', 'instructor__user')
        if role in ('instructor', 'staff', 'admin') or user.is_staff:
            pupil_id = self.request.query_params.get('pupil_id')
            return qs.filter(pupil_id=pupil_id) if pupil_id else qs
        return qs.filter(pupil=user)

    def perform_create(self, serializer):
        user = self.request.user
        role = getattr(user, 'role', 'pupil')
        if role not in ('instructor', 'staff', 'admin') and not user.is_staff:
            raise PermissionDenied('Only instructors or academy staff can record skill evaluations.')
        instructor_profile = InstructorProfile.objects.filter(user=user).first() or InstructorProfile.objects.first()
        evaluation = serializer.save(instructor=instructor_profile)
        create_notification(
            evaluation.pupil,
            f'Skill Evaluated: {evaluation.skill_name}',
            f'Rated {evaluation.rating}/5 in {evaluation.category}. {evaluation.notes}'.strip(),
            Notification.Category.PROGRESS,
        )


class MockTestListCreateView(generics.ListCreateAPIView):
    """List mock test records or log a new 40-minute DVSA mock test (Instructor/Staff)."""

    serializer_class = MockTestRecordSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        user = self.request.user
        role = getattr(user, 'role', 'pupil')
        qs = MockTestRecord.objects.select_related('pupil', 'instructor__user')
        if role in ('instructor', 'staff', 'admin') or user.is_staff:
            pupil_id = self.request.query_params.get('pupil_id')
            return qs.filter(pupil_id=pupil_id) if pupil_id else qs
        return qs.filter(pupil=user)

    def perform_create(self, serializer):
        user = self.request.user
        role = getattr(user, 'role', 'pupil')
        if role not in ('instructor', 'staff', 'admin') and not user.is_staff:
            raise PermissionDenied('Only instructors or academy staff can log mock test records.')
        instructor_profile = InstructorProfile.objects.filter(user=user).first() or InstructorProfile.objects.first()
        record = serializer.save(instructor=instructor_profile)
        outcome = 'PASSED' if record.passed else 'Needs Review'
        create_notification(
            record.pupil,
            f'Mock Test Result: {outcome}',
            f'{record.test_centre} ({record.test_date}): {record.driving_faults} minors, {record.serious_faults} serious faults.',
            Notification.Category.PROGRESS,
        )


class PracticalReadinessPredictionView(APIView):
    """Return AI practical test readiness prediction score, pass probability, and weak areas."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        pupil = _resolve_target_pupil(request, request.query_params.get('pupil_id'))
        data = predict_test_readiness(pupil)
        data['pupil_id'] = pupil.id
        data['pupil_name'] = pupil.get_full_name() or pupil.username
        return Response(data)


class LessonBookingListCreateView(generics.ListCreateAPIView):
    """List lesson schedules or book a new driving lesson (automatically raises invoice & notification)."""

    serializer_class = LessonBookingSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        user = self.request.user
        role = getattr(user, 'role', 'pupil')
        qs = LessonBooking.objects.select_related('pupil', 'instructor__user', 'package')
        if role in ('admin', 'staff') or user.is_staff:
            return qs
        if role == 'instructor':
            return qs.filter(instructor__user=user)
        return qs.filter(pupil=user)

    def perform_create(self, serializer):
        pupil_id = self.request.data.get('pupil')
        user = self.request.user
        role = getattr(user, 'role', 'pupil')
        target_pupil = user
        if pupil_id and (role in ('instructor', 'staff', 'admin') or user.is_staff):
            target_pupil = User.objects.filter(pk=pupil_id).first() or user

        booking = serializer.save(pupil=target_pupil)

        # Auto-create billing ledger entry & notifications
        rate = booking.instructor.hourly_rate_gbp or Decimal('36.00')
        amount = booking.package.price_gbp if booking.package else rate * Decimal(booking.duration_hours)
        PaymentRecord.objects.create(
            pupil=target_pupil,
            booking=booking,
            package=booking.package,
            description=f'Driving Lesson ({booking.duration_hours}h • {booking.transmission.title()}) — {booking.reference}',
            amount_gbp=amount,
            status=PaymentRecord.Status.PENDING,
        )
        create_notification(
            target_pupil,
            f'Lesson Confirmed ({booking.reference})',
            f'{booking.duration_hours}h {booking.transmission} lesson on {booking.scheduled_date} at {booking.start_time.strftime("%H:%M")} with {booking.instructor.user.get_full_name() or booking.instructor.user.username}.',
            Notification.Category.BOOKING,
        )
        create_notification(
            booking.instructor.user,
            f'New Lesson Assigned ({booking.reference})',
            f'{target_pupil.get_full_name() or target_pupil.username} booked {booking.scheduled_date} ({booking.pickup_postcode}).',
            Notification.Category.BOOKING,
        )


class LessonBookingDetailView(generics.RetrieveUpdateAPIView):
    """Update booking status (complete/cancel) and lesson feedback notes."""

    serializer_class = LessonBookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        role = getattr(user, 'role', 'pupil')
        qs = LessonBooking.objects.select_related('pupil', 'instructor__user', 'package')
        if role in ('admin', 'staff') or user.is_staff:
            return qs
        if role == 'instructor':
            return qs.filter(instructor__user=user)
        return qs.filter(pupil=user)

    def perform_update(self, serializer):
        booking = serializer.save()
        if booking.status == LessonBooking.Status.COMPLETED:
            create_notification(
                booking.pupil,
                f'Lesson Completed ({booking.reference})',
                f'Your instructor logged notes: {booking.lesson_notes or "Good lesson progress."}',
                Notification.Category.PROGRESS,
            )
        elif booking.status == LessonBooking.Status.CANCELLED:
            create_notification(
                booking.pupil,
                f'Lesson Cancelled ({booking.reference})',
                f'Lesson on {booking.scheduled_date} was marked cancelled.',
                Notification.Category.BOOKING,
            )
