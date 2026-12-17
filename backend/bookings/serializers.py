import re

from rest_framework import serializers

from .models import (
    AssessmentEnquiry,
    LessonPackage,
    UK_POSTCODE_REGEX,
    normalize_uk_postcode,
)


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
            'is_active',
            'display_order',
        )


class AssessmentEnquiryCreateSerializer(serializers.ModelSerializer):
    package_slug = serializers.SlugRelatedField(
        source='package',
        slug_field='slug',
        queryset=LessonPackage.objects.filter(is_active=True),
        required=False,
        allow_null=True,
    )
    package_name = serializers.CharField(source='package.name', read_only=True, default=None)

    class Meta:
        model = AssessmentEnquiry
        fields = (
            'reference',
            'full_name',
            'email',
            'phone',
            'postcode',
            'transmission',
            'package_slug',
            'package_name',
            'preferred_slot',
            'notes',
            'status',
            'created_at',
        )
        read_only_fields = ('reference', 'package_name', 'status', 'created_at')

    def validate_full_name(self, value):
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError('Please enter your full name.')
        return cleaned

    def validate_postcode(self, value):
        normalized = normalize_uk_postcode(value)
        if not normalized or not UK_POSTCODE_REGEX.match(normalized):
            raise serializers.ValidationError(
                'Please enter a valid UK postcode (e.g. SW1A 1AA, CR0 2AB, or E14).'
            )
        return normalized

    def validate_phone(self, value):
        cleaned = value.strip()
        digits = re.sub(r'\D', '', cleaned)
        if len(digits) < 9 or len(digits) > 15:
            raise serializers.ValidationError('Please enter a valid UK contact telephone number.')
        return cleaned


class AssessmentEnquiryAdminSerializer(serializers.ModelSerializer):
    package_slug = serializers.SlugField(source='package.slug', read_only=True, default=None)
    package_name = serializers.CharField(source='package.name', read_only=True, default=None)

    class Meta:
        model = AssessmentEnquiry
        fields = (
            'id',
            'reference',
            'full_name',
            'email',
            'phone',
            'postcode',
            'transmission',
            'package_slug',
            'package_name',
            'preferred_slot',
            'notes',
            'status',
            'created_at',
        )
