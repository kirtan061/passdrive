from django.contrib.auth import get_user_model
from rest_framework import serializers

from instructors.models import InstructorProfile

from .models import LessonBooking, MockTestRecord, SkillEvaluation

User = get_user_model()


class SkillEvaluationSerializer(serializers.ModelSerializer):
    pupil_name = serializers.SerializerMethodField()
    instructor_name = serializers.SerializerMethodField()

    class Meta:
        model = SkillEvaluation
        fields = (
            'id',
            'pupil',
            'pupil_name',
            'instructor',
            'instructor_name',
            'category',
            'skill_name',
            'rating',
            'notes',
            'evaluated_at',
        )
        read_only_fields = ('id', 'instructor', 'pupil_name', 'instructor_name', 'evaluated_at')

    def validate_rating(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError('Rating must be between 1 and 5.')
        return value

    def get_pupil_name(self, obj):
        return obj.pupil.get_full_name() or obj.pupil.username

    def get_instructor_name(self, obj):
        if not obj.instructor:
            return 'PassDrive ADI'
        return obj.instructor.user.get_full_name() or obj.instructor.user.username


class MockTestRecordSerializer(serializers.ModelSerializer):
    pupil_name = serializers.SerializerMethodField()
    instructor_name = serializers.SerializerMethodField()

    class Meta:
        model = MockTestRecord
        fields = (
            'id',
            'pupil',
            'pupil_name',
            'instructor',
            'instructor_name',
            'test_centre',
            'test_date',
            'driving_faults',
            'serious_faults',
            'dangerous_faults',
            'passed',
            'examiner_notes',
            'created_at',
        )
        read_only_fields = ('id', 'instructor', 'pupil_name', 'instructor_name', 'passed', 'created_at')

    def get_pupil_name(self, obj):
        return obj.pupil.get_full_name() or obj.pupil.username

    def get_instructor_name(self, obj):
        if not obj.instructor:
            return 'PassDrive Examiner'
        return obj.instructor.user.get_full_name() or obj.instructor.user.username


class LessonBookingSerializer(serializers.ModelSerializer):
    pupil_name = serializers.SerializerMethodField()
    instructor_name = serializers.SerializerMethodField()
    instructor_grade = serializers.CharField(source='instructor.dvsa_grade', read_only=True)
    package_name = serializers.CharField(source='package.name', read_only=True, default=None)

    class Meta:
        model = LessonBooking
        fields = (
            'id',
            'reference',
            'pupil',
            'pupil_name',
            'instructor',
            'instructor_name',
            'instructor_grade',
            'package',
            'package_name',
            'scheduled_date',
            'start_time',
            'duration_hours',
            'pickup_postcode',
            'transmission',
            'status',
            'lesson_notes',
            'created_at',
        )
        read_only_fields = (
            'id',
            'reference',
            'pupil',
            'pupil_name',
            'instructor_name',
            'instructor_grade',
            'package_name',
            'created_at',
        )

    def get_pupil_name(self, obj):
        return obj.pupil.get_full_name() or obj.pupil.username

    def get_instructor_name(self, obj):
        return obj.instructor.user.get_full_name() or obj.instructor.user.username

    def validate_instructor(self, value: InstructorProfile):
        if not value.is_active:
            raise serializers.ValidationError('Selected instructor is currently inactive.')
        return value
