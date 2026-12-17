from django.contrib import admin

from .models import PaymentRecord


@admin.register(PaymentRecord)
class PaymentRecordAdmin(admin.ModelAdmin):
    list_display = ('invoice_number', 'pupil', 'amount_gbp', 'method', 'status', 'paid_at')
    list_filter = ('status', 'method')
