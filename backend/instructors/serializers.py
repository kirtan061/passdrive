from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import InstructorProfile

User = get_user_model()


class InstructorProfileSerializer(serializers.ModelSerializer):
    user_id = serializers.IntegerField(source='user.id', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)
    full_name = serializers.SerializerMethodField()
    email = serializers.EmailField(source='user.email', read_only=True)
    phone = serializers.CharField(source='user.phone', read_only=True)

    class Meta:
        model = InstructorProfile
        fields = (
            'id',
            'user_id',
            'username',
            'full_name',
            'email',
            'phone',
            'dvsa_grade',
            'adi_badge_number',
            'transmission',
            'hourly_rate_gbp',
            'covered_postcodes',
            'vehicle_model',
            'rating',
            'bio',
            'is_active',
        )

    def get_full_name(self, obj):
        return obj.user.get_full_name() or obj.user.username


class InstructorCreateSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=6)
    first_name = serializers.CharField(max_length=100)
    last_name = serializers.CharField(max_length=100, required=False, default='')
    phone = serializers.CharField(max_length=25, required=False, default='')
    dvsa_grade = serializers.ChoiceField(choices=InstructorProfile.Grade.choices, default='A')
    adi_badge_number = serializers.CharField(max_length=24)
    transmission = serializers.ChoiceField(choices=InstructorProfile.Transmission.choices, default='both')
    hourly_rate_gbp = serializers.DecimalField(max_digits=6, decimal_places=2, default='36.00')
    covered_postcodes = serializers.CharField(max_length=160, default='SW1A, CR0, E14')
    vehicle_model = serializers.CharField(max_length=80, default='Volkswagen Golf (Dual Control)')
    bio = serializers.CharField(required=False, allow_blank=True, default='')

    def validate_username(self, value):
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError('Username already exists.')
        return value

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError('Email already exists.')
        return value

    def validate_adi_badge_number(self, value):
        if InstructorProfile.objects.filter(adi_badge_number__iexact=value).exists():
            raise serializers.ValidationError('ADI badge number already registered.')
        return value

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data['first_name'],
            last_name=validated_data.get('last_name', ''),
            phone=validated_data.get('phone', ''),
            role=User.Role.INSTRUCTOR,
        )
        return InstructorProfile.objects.create(
            user=user,
            dvsa_grade=validated_data['dvsa_grade'],
            adi_badge_number=validated_data['adi_badge_number'],
            transmission=validated_data['transmission'],
            hourly_rate_gbp=validated_data['hourly_rate_gbp'],
            covered_postcodes=validated_data['covered_postcodes'],
            vehicle_model=validated_data['vehicle_model'],
            bio=validated_data.get('bio', ''),
        )
