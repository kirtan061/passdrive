from django.contrib import admin

from .models import AssessmentEnquiry, CoverageZone, LessonPackage


@admin.register(LessonPackage)
class LessonPackageAdmin(admin.ModelAdmin):
    list_display = ('name', 'transmission', 'hours', 'price_gbp', 'is_featured', 'is_active', 'display_order')
    list_filter = ('transmission', 'is_featured', 'is_active')
    prepopulated_fields = {'slug': ('name',)}


@admin.register(CoverageZone)
class CoverageZoneAdmin(admin.ModelAdmin):
    list_display = (
        'prefix',
        'area_name',
        'active_instructors',
        'manual_available',
        'automatic_available',
        'next_available_days',
        'is_active',
    )
    list_filter = ('is_active', 'manual_available', 'automatic_available')
    search_fields = ('prefix', 'area_name', 'test_centres')


@admin.register(AssessmentEnquiry)
class AssessmentEnquiryAdmin(admin.ModelAdmin):
    list_display = ('reference', 'full_name', 'postcode', 'transmission', 'package', 'status', 'created_at')
    list_filter = ('status', 'transmission', 'preferred_slot')
    search_fields = ('reference', 'full_name', 'email', 'postcode')
    readonly_fields = ('reference', 'created_at')
