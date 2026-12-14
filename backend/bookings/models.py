from django.db import models


class LessonPackage(models.Model):
    """Publicly bookable driving lesson package displayed on the PassDrive homepage."""

    class Transmission(models.TextChoices):
        MANUAL = 'manual', 'Manual'
        AUTOMATIC = 'automatic', 'Automatic'

    slug = models.SlugField(unique=True, max_length=80)
    name = models.CharField(max_length=120)
    transmission = models.CharField(
        max_length=16,
        choices=Transmission.choices,
        default=Transmission.MANUAL,
    )
    hours = models.PositiveSmallIntegerField()
    price_gbp = models.DecimalField(max_digits=8, decimal_places=2)
    hourly_rate_gbp = models.DecimalField(max_digits=6, decimal_places=2)
    badge = models.CharField(max_length=40, blank=True)
    summary = models.TextField()
    highlights = models.JSONField(default=list, blank=True)
    is_featured = models.BooleanField(default=True)
    is_active = models.BooleanField(default=True)
    display_order = models.PositiveSmallIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['display_order', 'hours']

    def __str__(self):
        return f'{self.name} ({self.transmission}, {self.hours}h)'
