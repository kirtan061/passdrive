from django.conf import settings
from django.db import models


class InstructorProfile(models.Model):
    """DVSA Approved Driving Instructor (ADI) profile."""

    class Grade(models.TextChoices):
        GRADE_A = 'A', 'DVSA Grade A'
        GRADE_B = 'B', 'DVSA Grade B'

    class Transmission(models.TextChoices):
        MANUAL = 'manual', 'Manual Only'
        AUTOMATIC = 'automatic', 'Automatic Only'
        BOTH = 'both', 'Manual & Automatic'

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='instructor_profile',
    )
    dvsa_grade = models.CharField(max_length=4, choices=Grade.choices, default=Grade.GRADE_A)
    adi_badge_number = models.CharField(max_length=24, unique=True)
    transmission = models.CharField(max_length=16, choices=Transmission.choices, default=Transmission.BOTH)
    hourly_rate_gbp = models.DecimalField(max_digits=6, decimal_places=2, default='36.00')
    covered_postcodes = models.CharField(max_length=160, default='SW1A, CR0, E14, KT1')
    vehicle_model = models.CharField(max_length=80, default='Volkswagen Golf (Dual Control)')
    rating = models.DecimalField(max_digits=3, decimal_places=2, default='4.92')
    bio = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-rating', 'user__first_name']

    def __str__(self):
        name = self.user.get_full_name() or self.user.username
        return f'{name} (Grade {self.dvsa_grade} • {self.adi_badge_number})'
