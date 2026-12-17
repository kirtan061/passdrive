from django.contrib.auth import get_user_model
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from bookings.models import normalize_uk_postcode
from pupils.models import Notification, PupilProfile, create_notification

User = get_user_model()


class FlexibleTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Allow PassDrive users to authenticate using either username or email address."""

    def validate(self, attrs):
        identifier = (attrs.get('username') or '').strip()
        if '@' in identifier:
            matched = User.objects.filter(email__iexact=identifier).first()
            if matched:
                attrs['username'] = matched.get_username()
        return super().validate(attrs)


class UserSummarySerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 'full_name', 'role', 'phone', 'postcode')
        read_only_fields = ('id', 'username', 'role')

    def get_full_name(self, obj):
        return obj.get_full_name() or obj.username


class PupilRegisterSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=6)
    first_name = serializers.CharField(max_length=100)
    last_name = serializers.CharField(max_length=100, required=False, default='')
    phone = serializers.CharField(max_length=25, required=False, default='')
    postcode = serializers.CharField(max_length=12, required=False, default='SW1A 1AA')
    transmission_preference = serializers.ChoiceField(choices=('manual', 'automatic'), default='manual')
    preferred_test_centre = serializers.CharField(max_length=120, required=False, default='Morden Test Centre')

    def validate_username(self, value):
        if User.objects.filter(username__iexact=value.strip()).exists():
            raise serializers.ValidationError('Username already registered.')
        return value.strip()

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value.strip()).exists():
            raise serializers.ValidationError('Email address already registered.')
        return value.strip().lower()

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data['first_name'].strip(),
            last_name=validated_data.get('last_name', '').strip(),
            phone=validated_data.get('phone', '').strip(),
            postcode=normalize_uk_postcode(validated_data.get('postcode', 'SW1A 1AA')),
            role=User.Role.PUPIL,
        )
        PupilProfile.objects.create(
            user=user,
            transmission_preference=validated_data.get('transmission_preference', 'manual'),
            preferred_test_centre=validated_data.get('preferred_test_centre', 'Morden Test Centre'),
        )
        create_notification(
            user,
            'Welcome to PassDrive UK',
            'Your pupil account is ready. Book your starter assessment and track DVSA milestones live.',
            Notification.Category.SYSTEM,
        )
        return user
