from rest_framework import serializers

from .models import LessonPackage


class LessonPackageSerializer(serializers.ModelSerializer):
    class Meta:
        model = LessonPackage
        fields = (
            'id',
            'slug',
            'name',
            'transmission',
            'hours',
            'price_gbp',
            'hourly_rate_gbp',
            'badge',
            'summary',
            'highlights',
            'is_featured',
        )
