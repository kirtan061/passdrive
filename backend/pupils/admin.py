from django.contrib import admin

from .models import Notification, PupilProfile


@admin.register(PupilProfile)
class PupilProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'transmission_preference', 'preferred_test_centre', 'target_test_date')


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('user', 'title', 'category', 'is_read', 'created_at')
    list_filter = ('category', 'is_read')
