from django.contrib import admin

from .models import InstructorProfile


@admin.register(InstructorProfile)
class InstructorProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'dvsa_grade', 'adi_badge_number', 'transmission', 'hourly_rate_gbp', 'rating', 'is_active')
    list_filter = ('dvsa_grade', 'transmission', 'is_active')
