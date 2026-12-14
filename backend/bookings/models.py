import re
import uuid

from django.db import models

UK_POSTCODE_REGEX = re.compile(
    r'^([A-Z]{1,2}\d[A-Z\d]?)\s?(\d[A-Z]{2})?$',
    re.IGNORECASE,
)


def normalize_uk_postcode(value: str) -> str:
    """Normalize a UK postcode into uppercase canonical spacing (e.g. 'SW1A 1AA' or 'E14')."""
    compact = re.sub(r'\s+', '', (value or '').strip().upper())
    if not compact:
        return ''
    match = re.match(r'^([A-Z]{1,2}\d[A-Z\d]?)(\d[A-Z]{2})$', compact)
    if match:
        return f'{match.group(1)} {match.group(2)}'
    return compact


def extract_postcode_area(normalized_postcode: str) -> tuple[str, str]:
    """Return (outward_code, area_letters) for a normalized UK postcode."""
    outward = normalized_postcode.split(' ')[0] if normalized_postcode else ''
    letter_match = re.match(r'^([A-Z]{1,2})', outward)
    area_letters = letter_match.group(1) if letter_match else ''
    return outward, area_letters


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


class CoverageZone(models.Model):
    """UK postcode prefix coverage zone with active ADI instructor capacity."""

    prefix = models.CharField(max_length=8, unique=True)
    area_name = models.CharField(max_length=120)
    test_centres = models.CharField(max_length=255)
    active_instructors = models.PositiveSmallIntegerField(default=1)
    manual_available = models.BooleanField(default=True)
    automatic_available = models.BooleanField(default=True)
    next_available_days = models.PositiveSmallIntegerField(default=3)
    is_active = models.BooleanField(default=True)
    display_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ['display_order', 'prefix']

    def __str__(self):
        return f'{self.prefix} — {self.area_name} ({self.active_instructors} ADIs)'

    @classmethod
    def match_postcode(cls, normalized_postcode: str):
        """Find the best active coverage zone by outward code first, then area letters."""
        outward, area_letters = extract_postcode_area(normalized_postcode)
        if not outward:
            return None
        active_zones = cls.objects.filter(is_active=True)
        outward_match = active_zones.filter(prefix__iexact=outward).first()
        if outward_match:
            return outward_match
        if area_letters:
            return active_zones.filter(prefix__iexact=area_letters).first()
        return None


class AssessmentEnquiry(models.Model):
    """Public assessment or lesson package booking enquiry submitted by prospective pupils."""

    class PreferredSlot(models.TextChoices):
        WEEKDAY_MORNING = 'weekday_morning', 'Weekday Mornings'
        WEEKDAY_EVENING = 'weekday_evening', 'Weekday Evenings'
        WEEKEND = 'weekend', 'Weekends'
        FLEXIBLE = 'flexible', 'Flexible / First Available'

    class Status(models.TextChoices):
        NEW = 'new', 'New'
        CONTACTED = 'contacted', 'Contacted'
        BOOKED = 'booked', 'Booked'
        ARCHIVED = 'archived', 'Archived'

    reference = models.CharField(max_length=20, unique=True, editable=False)
    full_name = models.CharField(max_length=120)
    email = models.EmailField()
    phone = models.CharField(max_length=25)
    postcode = models.CharField(max_length=12)
    transmission = models.CharField(
        max_length=16,
        choices=LessonPackage.Transmission.choices,
        default=LessonPackage.Transmission.MANUAL,
    )
    package = models.ForeignKey(
        LessonPackage,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='enquiries',
    )
    preferred_slot = models.CharField(
        max_length=32,
        choices=PreferredSlot.choices,
        default=PreferredSlot.FLEXIBLE,
    )
    notes = models.TextField(blank=True)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.NEW,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name_plural = 'Assessment enquiries'

    def save(self, *args, **kwargs):
        if not self.reference:
            self.reference = f'PD-{uuid.uuid4().hex[:8].upper()}'
        self.postcode = normalize_uk_postcode(self.postcode)
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.reference} — {self.full_name} ({self.postcode})'
