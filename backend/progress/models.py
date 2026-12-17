from django.conf import settings
from django.db import models

from bookings.models import LessonPackage
from instructors.models import InstructorProfile


class SkillEvaluation(models.Model):
    """DVSA driving syllabus skill evaluation recorded by an ADI instructor."""

    class Category(models.TextChoices):
        CONTROL = 'Control & Positioning', 'Control & Positioning'
        JUNCTIONS = 'Junctions & Roundabouts', 'Junctions & Roundabouts'
        MANOEUVRES = 'Manoeuvres & Parking', 'Manoeuvres & Parking'
        ROADCRAFT = 'Roadcraft & Speed', 'Roadcraft & Speed'
        INDEPENDENT = 'Independent Driving', 'Independent Driving'

    pupil = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='skill_evaluations',
    )
    instructor = models.ForeignKey(
        InstructorProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='evaluations_recorded',
    )
    category = models.CharField(max_length=40, choices=Category.choices, default=Category.CONTROL)
    skill_name = models.CharField(max_length=120)
    rating = models.PositiveSmallIntegerField(default=3, help_text='1=Introduced, 5=Independent Test Standard')
    notes = models.TextField(blank=True)
    evaluated_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-evaluated_at']

    def __str__(self):
        return f'{self.pupil.username} — {self.skill_name} ({self.rating}/5)'


class MockTestRecord(models.Model):
    """40-minute mock practical driving test evaluation logged against DVSA marking rules."""

    pupil = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='mock_tests',
    )
    instructor = models.ForeignKey(
        InstructorProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='mock_tests_conducted',
    )
    test_centre = models.CharField(max_length=120, default='Morden Test Centre')
    test_date = models.DateField()
    driving_faults = models.PositiveSmallIntegerField(default=0, help_text='DVSA minor faults (pass limit <= 15)')
    serious_faults = models.PositiveSmallIntegerField(default=0)
    dangerous_faults = models.PositiveSmallIntegerField(default=0)
    passed = models.BooleanField(default=False)
    examiner_notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-test_date', '-created_at']

    def save(self, *args, **kwargs):
        self.passed = self.serious_faults == 0 and self.dangerous_faults == 0 and self.driving_faults <= 15
        super().save(*args, **kwargs)

    def __str__(self):
        outcome = 'PASS' if self.passed else 'NOT YET READY'
        return f'{self.pupil.username} @ {self.test_centre} ({outcome})'


class LessonBooking(models.Model):
    """Scheduled or completed practical driving lesson between pupil and ADI instructor."""

    class Status(models.TextChoices):
        SCHEDULED = 'scheduled', 'Scheduled'
        COMPLETED = 'completed', 'Completed'
        CANCELLED = 'cancelled', 'Cancelled'

    reference = models.CharField(max_length=20, unique=True, editable=False)
    pupil = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='lesson_bookings',
    )
    instructor = models.ForeignKey(
        InstructorProfile,
        on_delete=models.CASCADE,
        related_name='lesson_bookings',
    )
    package = models.ForeignKey(
        LessonPackage,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='lesson_bookings',
    )
    scheduled_date = models.DateField()
    start_time = models.TimeField()
    duration_hours = models.PositiveSmallIntegerField(default=2)
    pickup_postcode = models.CharField(max_length=12)
    transmission = models.CharField(
        max_length=16,
        choices=LessonPackage.Transmission.choices,
        default=LessonPackage.Transmission.MANUAL,
    )
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.SCHEDULED)
    lesson_notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['scheduled_date', 'start_time']

    def save(self, *args, **kwargs):
        import uuid
        from bookings.models import normalize_uk_postcode

        if not self.reference:
            self.reference = f'BK-{uuid.uuid4().hex[:8].upper()}'
        self.pickup_postcode = normalize_uk_postcode(self.pickup_postcode)
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.reference} — {self.pupil.username} w/ {self.instructor.user.username}'
