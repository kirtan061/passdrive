from django.contrib import admin

from .models import LessonPackage


@admin.register(LessonPackage)
class LessonPackageAdmin(admin.ModelAdmin):
    list_display = ('name', 'transmission', 'hours', 'price_gbp', 'is_featured', 'is_active', 'display_order')
    list_filter = ('transmission', 'is_featured', 'is_active')
    prepopulated_fields = {'slug': ('name',)}
