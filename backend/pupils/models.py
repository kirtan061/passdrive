from django.conf import settings
from django.db import models


class PupilProfile(models.Model):
    """Extended learner profile for registered PassDrive pupils."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='pupil_profile',
    )
    transmission_preference = models.CharField(max_length=16, default='manual')
    provisional_licence_no = models.CharField(max_length=32, blank=True)
    preferred_test_centre = models.CharField(max_length=120, default='Morden Test Centre')
    target_test_date = models.DateField(null=True, blank=True)
    theory_passed = models.BooleanField(default=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Pupil: {self.user.get_full_name() or self.user.username}'


class Notification(models.Model):
    """In-app notifications for lesson bookings, progress evaluations, billing, and readiness."""

    class Category(models.TextChoices):
        BOOKING = 'booking', 'Booking'
        PROGRESS = 'progress', 'Progress'
        BILLING = 'billing', 'Billing'
        SYSTEM = 'system', 'System'

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notifications',
    )
    title = models.CharField(max_length=140)
    message = models.TextField()
    category = models.CharField(max_length=20, choices=Category.choices, default=Category.SYSTEM)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.user.username} — {self.title}'


def create_notification(user, title: str, message: str, category: str = Notification.Category.SYSTEM):
    """Create an in-app notification safely for any PassDrive user."""
    if not user:
        return None
    return Notification.objects.create(user=user, title=title, message=message, category=category)
