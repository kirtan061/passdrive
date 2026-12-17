from django.contrib import admin

from .models import LessonBooking, MockTestRecord, SkillEvaluation


@admin.register(LessonBooking)
class LessonBookingAdmin(admin.ModelAdmin):
    list_display = ('reference', 'pupil', 'instructor', 'scheduled_date', 'start_time', 'duration_hours', 'status')
    list_filter = ('status', 'transmission')


@admin.register(SkillEvaluation)
class SkillEvaluationAdmin(admin.ModelAdmin):
    list_display = ('pupil', 'category', 'skill_name', 'rating', 'evaluated_at')
    list_filter = ('category', 'rating')


@admin.register(MockTestRecord)
class MockTestRecordAdmin(admin.ModelAdmin):
    list_display = ('pupil', 'test_centre', 'test_date', 'driving_faults', 'serious_faults', 'passed')
    list_filter = ('passed', 'test_centre')
