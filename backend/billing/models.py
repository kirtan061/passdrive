from django.conf import settings
from django.db import models

from bookings.models import LessonPackage
from progress.models import LessonBooking


class PaymentRecord(models.Model):
    """Lesson package / booking invoice and payment ledger entry."""

    class Method(models.TextChoices):
        CARD = 'card', 'Debit / Credit Card'
        BANK = 'bank_transfer', 'Bank Transfer'
        CASH = 'cash', 'Instructor Cash'

    class Status(models.TextChoices):
        PAID = 'paid', 'Paid'
        PENDING = 'pending', 'Pending'
        REFUNDED = 'refunded', 'Refunded'

    invoice_number = models.CharField(max_length=20, unique=True, editable=False)
    pupil = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='payments',
    )
    booking = models.ForeignKey(
        LessonBooking,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='payments',
    )
    package = models.ForeignKey(
        LessonPackage,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='payments',
    )
    description = models.CharField(max_length=160)
    amount_gbp = models.DecimalField(max_digits=8, decimal_places=2)
    method = models.CharField(max_length=20, choices=Method.choices, default=Method.CARD)
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.PENDING)
    paid_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        import uuid

        if not self.invoice_number:
            self.invoice_number = f'INV-{uuid.uuid4().hex[:7].upper()}'
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.invoice_number} — £{self.amount_gbp} ({self.status})'
